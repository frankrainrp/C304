/**
 * Top navigation bar switching between the four core workspace views and global search.
 * Owner: Feng Kaiduo
 * Props: { activeView, onSelectView, activeCount, onOpenSearch }
 */
const NAV_ITEMS = [
  { id: 'tasks', label: 'Tasks' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'notes', label: 'Notes' },
  { id: 'dashboard', label: 'Dashboard' },
];

export function Navigation({ activeView, onSelectView, activeCount, onOpenSearch }) {
  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <div className="brand">
          <img
            src={`${process.env.PUBLIC_URL}/bito-logo.png`}
            alt="BiTo logo"
            className="brand-logo"
          />
          <div>
            <span className="brand-name">BiTo</span>
            <span className="brand-sub">Study Workspace</span>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Workspace views">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-tab ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectView(item.id)}
              >
                <span>{item.label}</span>
                {/* Show the live active-task count on the Tasks tab */}
                {item.id === 'tasks' && activeCount > 0 && (
                  <span className="nav-badge" aria-label={`${activeCount} active tasks`}>
                    {activeCount}
                  </span>
                )}
              </button>
            );
          })}

          {onOpenSearch && (
            <button
              type="button"
              className="btn btn-secondary btn-sm nav-search-btn"
              onClick={onOpenSearch}
              aria-label="Search workspace"
            >
              Search (Ctrl+K)
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
