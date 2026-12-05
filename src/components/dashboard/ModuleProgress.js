/**
 * Dashboard completion progress card with interactive per-module progress bars.
 * Owner: Feng Kaiduo
 * Props: { stats, selectedModule, onSelectModule }
 */
export function ModuleProgress({ stats, selectedModule, onSelectModule }) {
  return (
    <section className="card panel-card" aria-labelledby="progress-heading">
      {/* 面板头部：标题 + 当前统计范围说明 + 右侧完成百分比 */}
      <div className="panel-header">
        <div>
          <h2 id="progress-heading">Completion progress</h2>
          <p className="panel-subcaption">
            {selectedModule === 'all' ? 'All modules combined' : `Filtered by ${selectedModule}`}
          </p>
        </div>
        <span className="progress-percent">{stats.completionRate}%</span>
      </div>

      {/* 无障碍进度条容器：使用 role="progressbar" 和 aria-* 属性暴露当前百分比 */}
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={stats.completionRate}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Task completion rate"
      >
        <div className="progress-fill" style={{ width: `${stats.completionRate}%` }} />
      </div>

      {/* 进度条下方文字摘要：显示已完成/总数以及当前范围关联的笔记数 */}
      <p className="panel-caption">
        {stats.completed} of {stats.total} tasks completed · {stats.totalNotes} revision notes saved
      </p>

      {/* 各课程分项进度条：每行做成可点击按钮，点击即筛选对应课程，再次点击恢复 'all' */}
      {stats.byModule.length > 0 && (
        <div className="module-bars">
          <h3>Progress by module (click to filter)</h3>
          {stats.byModule.map((entry) => {
            const isSelected = selectedModule === entry.module;
            return (
              <button
                key={entry.module}
                type="button"
                className={`module-bar-button ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelectModule(isSelected ? 'all' : entry.module)}
              >
                <div className="module-bar-label">
                  <span>{entry.module}</span>
                  <span>
                    {entry.completed}/{entry.total} ({entry.percent}%)
                  </span>
                </div>
                <div className="mini-track">
                  <div className="mini-fill" style={{ width: `${entry.percent}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
