function DashboardHeader({ onAddSession }) {
  return (
    <header className="dashboard-header">
      <div>
        <h1>Study Sprint Tracker</h1>
        <p>Plan your study. Track your progress.</p>
      </div>

      <button type="button" onClick={onAddSession}>
        + Add Session
      </button>
    </header>
  )
}

export default DashboardHeader