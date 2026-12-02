/**
 * Top navigation bar switching between the four core workspace views.
 * Owner: Feng Kaiduo
 * Props: { activeView, onSelectView, pendingCount }
 */
const NAV_ITEMS = [
  { id: 'tasks', label: 'Tasks' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'notes', label: 'Notes' },
  { id: 'dashboard', label: 'Dashboard' },
];

export function Navigation({ activeView, onSelectView, pendingCount }) {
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
                {/* Show live pending task count badge on the Tasks tab */}
                {item.id === 'tasks' && pendingCount > 0 && (
                  <span className="nav-badge" aria-label={`${pendingCount} pending tasks`}>
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
