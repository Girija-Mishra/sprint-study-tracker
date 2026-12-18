function DashboardHeader({ onAddSession }) {
  const today = new Date()
  const formattedDate = new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(today)

  return (
    <header className="dashboard-header">
      <div className="welcome-copy">
        <p className="welcome-date">{formattedDate}</p>
        <h1>Welcome back<span className="welcome-period">.</span></h1>
        <p>Make today count. Every focused minute moves you forward.</p>
      </div>

      <div className="header-actions">
        <button className="quick-add-button" type="button" onClick={onAddSession}>
          <span aria-hidden="true">+</span> Quick add session
        </button>
        <div aria-label="Student profile" className="profile-placeholder" role="img">
          <span>S</span>
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader