/**
 * 顶部导航栏静态标签配置：按顺序对应 App.js 中的四个工作区视图
 */
const NAV_ITEMS = [
  { id: 'tasks', label: 'Tasks' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'notes', label: 'Notes' },
  { id: 'dashboard', label: 'Dashboard' },
];

/**
 * Top navigation bar switching between the four core workspace views and global search.
 * Owner: Feng Kaiduo
 * Props: { activeView, onSelectView, activeCount, onOpenSearch }
 */
export function Navigation({ activeView, onSelectView, activeCount, onOpenSearch }) {
  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        {/* 左侧品牌区域：读取 public/bito-logo.png，使用 PUBLIC_URL 确保相对部署路径可用 */}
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

        {/* 右侧导航标签组 + 全局搜索触发按钮 */}
        <nav className="nav-tabs" aria-label="Workspace views">
          {NAV_ITEMS.map((item) => {
            // 判断当前遍历到的标签是否为正在显示的视图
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
                {/* 仅在 Tasks 标签且存在未完成任务时显示实时数量徽章 */}
                {item.id === 'tasks' && activeCount > 0 && (
                  <span className="nav-badge" aria-label={`${activeCount} active tasks`}>
                    {activeCount}
                  </span>
                )}
              </button>
            );
          })}

          {/* 若父组件传入了搜索打开回调，则在导航栏末尾渲染 Search (Ctrl+K) 按钮 */}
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
