const navigationItems = [
  { label: 'Overview', page: 'overview', icon: 'grid' },
  { label: 'My Sessions', page: 'sessions', icon: 'book' },
  { label: 'Calendar', page: 'calendar', icon: 'calendar' },
  { label: 'Analytics', icon: 'chart', active: false },
  { label: 'Goals', icon: 'target', active: false },
  { label: 'Settings', icon: 'settings', active: false },
]

function NavigationIcon({ name }) {
  const iconPaths = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    book: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" />
        <path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V5M4 19h17" />
        <path d="m7 15 4-4 3 2 6-7" />
      </>
    ),
    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" />
      </>
    ),
  }

  return (
    <svg
      aria-hidden="true"
      className="sidebar-icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {iconPaths[name]}
    </svg>
  )
}

function DashboardSidebar({ activePage, onNavigate }) {
  return (
    <aside className="dashboard-sidebar">
      <a aria-label="Study Sprint Tracker home" className="sidebar-brand" href="#overview">
        <span className="brand-mark" aria-hidden="true">
          <svg fill="none" viewBox="0 0 24 24">
            <path
              d="M13.2 2.8 5.6 13h5.1l-.7 8.2L18.4 11h-5.1l-.1-8.2Z"
              fill="currentColor"
            />
          </svg>
        </span>
        <span>
          <strong>Study Sprint</strong>
          <small>TRACKER</small>
        </span>
      </a>

      <div className="sidebar-section-label">Workspace</div>
      <nav aria-label="Main navigation" className="sidebar-navigation">
        {navigationItems.map((item) =>
          item.page ? (
            <button
              aria-current={activePage === item.page ? 'page' : undefined}
              className={`sidebar-nav-item${activePage === item.page ? ' active' : ''}`}
              key={item.label}
              onClick={() => onNavigate(item.page)}
              type="button"
            >
              <NavigationIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ) : (
            <button
              aria-disabled="true"
              className="sidebar-nav-item"
              key={item.label}
              title={`${item.label} is coming soon`}
              type="button"
            >
              <NavigationIcon name={item.icon} />
              <span>{item.label}</span>
              <span className="nav-soon">Soon</span>
            </button>
          ),
        )}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-mark" aria-hidden="true">✦</span>
        <p>Small steps add up to big progress.</p>
      </div>
    </aside>
  )
}

export default DashboardSidebar
