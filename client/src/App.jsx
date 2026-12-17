import { useState } from 'react'
import DashboardHeader from './components/DashboardHeader'
import WeeklySummary from './components/WeeklySummary'
import SessionForm from './components/SessionForm'
import SessionList from './components/SessionList'
import './App.css'

function App() {
  const [sessions, setSessions] = useState([])
  const [isFormVisible, setIsFormVisible] = useState(false)
  const [sessionBeingEdited, setSessionBeingEdited] = useState(null)

  function handleAddSession() {
    setSessionBeingEdited(null)
    setIsFormVisible(true)
  }

  function handleSaveSession(sessionDetails) {
    if (sessionBeingEdited) {
      setSessions((currentSessions) =>
        currentSessions.map((session) =>
          session._id === sessionBeingEdited._id
            ? { ...session, ...sessionDetails }
            : session,
        ),
      )
    } else {
      const newSession = {
        ...sessionDetails,
        _id:
          globalThis.crypto?.randomUUID?.() ??
          `session-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      }

      setSessions((currentSessions) => [...currentSessions, newSession])
    }

    setSessionBeingEdited(null)
    setIsFormVisible(false)
  }

  function handleEditSession(session) {
    setSessionBeingEdited(session)
    setIsFormVisible(true)
  }

  function handleDeleteSession(sessionId) {
    if (window.confirm('Are you sure you want to delete this study session?')) {
      setSessions((currentSessions) =>
        currentSessions.filter((session) => session._id !== sessionId),
      )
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
    const [year, month, day] = session.date.split('-').map(Number)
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

      {isFormVisible && (
        <SessionForm
          key={sessionBeingEdited?._id ?? 'new-session'}
          initialValues={sessionBeingEdited}
          onSave={handleSaveSession}
          onCancel={handleCancelForm}
        />
      )}

      <SessionList
        sessions={sessions}
        onEdit={handleEditSession}
        onDelete={handleDeleteSession}
      />
    </main>
  )
}

export default App
