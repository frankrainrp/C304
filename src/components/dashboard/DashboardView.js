import { formatDisplayDate, getCurrentTimeKey, getTaskDeadlineStatus } from '../../utils/dateUtils.js';
import { computeDashboardStats } from '../../utils/dashboardUtils.js';
import { StatCard } from './StatCard.js';

/**
 * Dashboard view: derives progress statistics and upcoming deadlines directly from shared state.
 * Owner: Feng Kaiduo
 * Props: { tasks, notes, todayKey, onNavigate }
 */
export function DashboardView({ tasks, notes, todayKey, onNavigate }) {
  const currentTime = getCurrentTimeKey();
  // Compute all statistics on demand so counts stay consistent with Tasks and Notes.
  const stats = computeDashboardStats(tasks, notes, todayKey, currentTime);

  return (
    <section className="page-section" aria-labelledby="dashboard-heading">
      <div className="page-header">
        <div>
          <h1 id="dashboard-heading" className="page-title">
            Dashboard
          </h1>
          <p className="page-subtitle">Live academic workload summary derived from your tasks and notes.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => onNavigate('tasks')}>
          Manage tasks
        </button>
      </div>

      {/* Top summary cards rendered with reusable StatCard components */}
      <div className="stats-grid">
        <StatCard label="Total tasks" value={stats.total} detail={`${stats.dueToday} due today`} />
        <StatCard
          label="Completed"
          value={stats.completed}
          detail={`${stats.completionRate}% completion rate`}
          tone="success"
        />
        <StatCard
          label="Active"
          value={stats.active}
          detail="Active assignments & study sessions"
          tone="accent"
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          detail={stats.overdue > 0 ? 'Needs immediate attention' : 'Everything on track'}
          tone={stats.overdue > 0 ? 'danger' : 'default'}
        />
      </div>

      <div className="dashboard-panels">
        {/* Left panel: overall completion bar and per-module breakdown */}
        <section className="card panel-card" aria-labelledby="progress-heading">
          <div className="panel-header">
            <h2 id="progress-heading">Completion progress</h2>
            <span className="progress-percent">{stats.completionRate}%</span>
          </div>

          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={stats.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall task completion"
          >
            <div className="progress-fill" style={{ width: `${stats.completionRate}%` }} />
          </div>

          <p className="panel-caption">
            {stats.completed} of {stats.total} tasks completed · {stats.totalNotes} revision notes saved
          </p>

          {stats.byModule.length > 0 && (
            <div className="module-bars">
              <h3>Progress by module</h3>
              {stats.byModule.map((entry) => (
                <div key={entry.module} className="module-bar-row">
                  <div className="module-bar-label">
                    <span>{entry.module}</span>
                    <span>
                      {entry.completed}/{entry.total}
                    </span>
                  </div>
                  <div className="mini-track">
                    <div className="mini-fill" style={{ width: `${entry.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right panel: next 5 active tasks ordered by earliest deadline */}
        <section className="card panel-card" aria-labelledby="upcoming-heading">
          <div className="panel-header">
            <h2 id="upcoming-heading">Upcoming deadlines</h2>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('calendar')}>
              Open calendar
            </button>
          </div>

          {stats.upcoming.length === 0 ? (
            <div className="panel-empty">
              <p>All tasks are complete. Add a new task or plan your next study session.</p>
            </div>
          ) : (
            <ul className="upcoming-list">
              {stats.upcoming.map((task) => {
                const deadlineStatus = getTaskDeadlineStatus(task, todayKey, currentTime);
                const overdue = deadlineStatus === 'overdue';
                const dueToday = deadlineStatus === 'dueToday';
                return (
                  <li key={task.id} className="upcoming-item">
                    <div>
                      <div className="upcoming-title">{task.title}</div>
                      <div className="upcoming-sub">
                        <span className="badge badge-module">{task.module}</span>
                        {overdue && <span className="badge badge-overdue">Overdue</span>}
                        {dueToday && <span className="badge badge-today">Due today</span>}
                      </div>
                    </div>
                    <span className={`upcoming-date ${overdue ? 'meta-overdue' : ''}`}>
                      {task.dueDate ? formatDisplayDate(task.dueDate) : 'No due date'}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}
