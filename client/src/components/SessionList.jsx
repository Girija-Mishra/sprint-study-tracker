import SessionItem from './SessionItem'

function SessionList({ sessions, onEdit, onDelete }) {
  return (
    <section className="session-list">
      <h2>Your Study Sessions</h2>

      {sessions.length === 0 ? (
        <p>No study sessions yet. Add your first session!</p>
      ) : (
        sessions.map((session) => (
          <SessionItem
            key={session._id}
            session={session}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      )}
    </section>
  )
}

export default SessionList