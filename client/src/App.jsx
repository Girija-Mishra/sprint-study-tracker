import { useEffect, useRef, useState } from 'react'
import DashboardHeader from './components/DashboardHeader'
import WeeklySummary from './components/WeeklySummary'
import Analytics from './components/Analytics'
import SessionForm from './components/SessionForm'
import SessionList from './components/SessionList'
import {
  createSession,
  deleteSession,
  getSessions,
  updateSession,
} from './services/sessionsApi'
import './App.css'

function App() {
  const [sessions, setSessions] = useState([])
  const [isFormVisible, setIsFormVisible] = useState(false)
  const [sessionBeingEdited, setSessionBeingEdited] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const saveInProgress = useRef(false)

  useEffect(() => {
    async function loadSessions() {
      try {
        const result = await getSessions()

        if (!Array.isArray(result.data)) {
          throw new Error('The server returned an invalid sessions response.')
        }

        setSessions(result.data)
      } catch (error) {
        setErrorMessage(error.message || 'Could not load study sessions.')
      } finally {
        setIsLoading(false)
      }
    }

    loadSessions()
  }, [])

  function handleAddSession() {
    setSessionBeingEdited(null)
    setErrorMessage('')
    setIsFormVisible(true)
  }

  async function handleSaveSession(sessionDetails) {
    if (saveInProgress.current) {
      return
    }

    saveInProgress.current = true
    setIsSaving(true)
    setErrorMessage('')

    try {
      if (sessionBeingEdited) {
        const result = await updateSession(
          sessionBeingEdited._id,
          sessionDetails,
        )

        setSessions((currentSessions) =>
          currentSessions.map((session) =>
            session._id === sessionBeingEdited._id ? result.data : session,
          ),
        )
      } else {
        const result = await createSession(sessionDetails)

        setSessions((currentSessions) =>
          [...currentSessions, result.data].sort(
            (first, second) =>
              new Date(second.date).getTime() - new Date(first.date).getTime(),
          ),
        )
      }

      setSessionBeingEdited(null)
      setIsFormVisible(false)
    } catch (error) {
      setErrorMessage(error.message || 'Could not save the study session.')
    } finally {
      saveInProgress.current = false
      setIsSaving(false)
    }
  }

  function handleEditSession(session) {
    setSessionBeingEdited(session)
    setErrorMessage('')
    setIsFormVisible(true)
  }

  async function handleDeleteSession(sessionId) {
    if (!window.confirm('Are you sure you want to delete this study session?')) {
      return
    }

    setErrorMessage('')

    try {
      await deleteSession(sessionId)

      setSessions((currentSessions) =>
        currentSessions.filter((session) => session._id !== sessionId),
      )
    } catch (error) {
      setErrorMessage(error.message || 'Could not delete the study session.')
    }
  }

  // Count sessions whose local calendar dates fall between Monday and Sunday.
  const today = new Date()
  const monday = new Date(today)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))

  const nextMonday = new Date(monday)
  nextMonday.setDate(nextMonday.getDate() + 7)

  const totalMinutes = sessions.reduce((total, session) => {
    // MongoDB returns dates as ISO strings, so use their date part.
    const [year, month, day] = session.date.slice(0, 10).split('-').map(Number)
    const sessionDate = new Date(year, month - 1, day)

    if (sessionDate >= monday && sessionDate < nextMonday) {
      return total + session.duration
    }

    return total
  }, 0)

  function handleCancelForm() {
    setSessionBeingEdited(null)
    setIsFormVisible(false)
  }

  return (
    <main className="app">
      <DashboardHeader onAddSession={handleAddSession} />
      <WeeklySummary totalMinutes={totalMinutes} />
      {!isLoading && <Analytics sessions={sessions} />}

      {errorMessage && (
        <p className="error-message" role="alert">
          {errorMessage}
        </p>
      )}

      {isFormVisible && (
        <>
          {isSaving && <p>Saving session...</p>}
          <SessionForm
            key={sessionBeingEdited?._id ?? 'new-session'}
            initialValues={
              sessionBeingEdited
                ? {
                    ...sessionBeingEdited,
                    date: sessionBeingEdited.date.slice(0, 10),
                  }
                : null
            }
            onSave={handleSaveSession}
            onCancel={handleCancelForm}
          />
        </>
      )}

      {isLoading ? (
        <p>Loading study sessions...</p>
      ) : (
        <SessionList
          sessions={sessions}
          onEdit={handleEditSession}
          onDelete={handleDeleteSession}
        />
      )}
    </main>
  )
}

export default App
