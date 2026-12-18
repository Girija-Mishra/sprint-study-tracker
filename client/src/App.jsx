import { useEffect, useRef, useState } from 'react'
import DashboardSidebar from './components/DashboardSidebar'
import DashboardHeader from './components/DashboardHeader'
import WeeklySummary from './components/WeeklySummary'
import Analytics from './components/Analytics'
import SessionForm from './components/SessionForm'
import SessionList from './components/SessionList'
import SessionsPage from './components/SessionsPage'
import CalendarPage from './components/CalendarPage'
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
  const [activePage, setActivePage] = useState('overview')
  const [newSessionDate, setNewSessionDate] = useState('')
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

  function handleAddSession(date = '') {
    setSessionBeingEdited(null)
    setNewSessionDate(date)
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
      setNewSessionDate('')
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
    setNewSessionDate('')
    setIsFormVisible(false)
  }

  return (
    <div className="dashboard-layout">
      <DashboardSidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="app" id="overview">
        <DashboardHeader onAddSession={handleAddSession} />

        {errorMessage && (
          <p className="error-message" role="alert">
            {errorMessage}
          </p>
        )}

        {isFormVisible && (
          <section aria-label="Study session editor" className="session-editor">
            <div className="editor-heading">
              <div>
                <p className="section-eyebrow">
                  {sessionBeingEdited ? 'Update your progress' : 'Make it count'}
                </p>
                <h2>{sessionBeingEdited ? 'Edit session' : 'Plan a study sprint'}</h2>
              </div>
              {isSaving && <span className="saving-indicator">Saving…</span>}
            </div>
            <SessionForm
              key={sessionBeingEdited?._id ?? `new-session-${newSessionDate}`}
              initialValues={
                sessionBeingEdited
                  ? {
                      ...sessionBeingEdited,
                      date: sessionBeingEdited.date.slice(0, 10),
                    }
                  : newSessionDate
                    ? { date: newSessionDate }
                    : null
              }
              onSave={handleSaveSession}
              onCancel={handleCancelForm}
            />
          </section>
        )}

        <section aria-label="Weekly study progress" className="weekly-overview">
          <div className="overview-section-heading">
            <div>
              <p className="section-eyebrow">Your week at a glance</p>
              <h2>Overview</h2>
            </div>
            {isLoading && <span className="loading-indicator">Loading your progress…</span>}
          </div>
          <WeeklySummary totalMinutes={totalMinutes} />
        </section>

        {isLoading ? (
          <div aria-live="polite" className="dashboard-loading">
            <span className="loading-spinner" />
            <p>Loading your study dashboard…</p>
          </div>
        ) : activePage === 'overview' ? (
          <>
            <Analytics sessions={sessions} />
            <SessionList
              sessions={sessions}
              onEdit={handleEditSession}
              onDelete={handleDeleteSession}
            />
          </>
        ) : activePage === 'sessions' ? (
          <SessionsPage
            sessions={sessions}
            onEdit={handleEditSession}
            onDelete={handleDeleteSession}
          />
        ) : (
          <CalendarPage
            sessions={sessions}
            onAddSession={handleAddSession}
            onEdit={handleEditSession}
            onDelete={handleDeleteSession}
          />
        )}
      </main>
    </div>
  )
}

export default App
