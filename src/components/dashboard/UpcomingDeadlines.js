import { PRIORITIES } from '../../data/mockData.js';
import { formatDisplayDate, getTaskDeadlineStatus } from '../../utils/dateUtils.js';

/**
 * Lists up to 5 upcoming active tasks with inline quick-complete checkboxes.
 * Owner: Feng Kaiduo
 * Props: { upcoming, todayKey, currentTime, onToggleTask, onNavigate }
 */
export function UpcomingDeadlines({ upcoming, todayKey, currentTime, onToggleTask, onNavigate }) {
  return (
    <section className="card panel-card" aria-labelledby="upcoming-heading">
      <div className="panel-header">
        <div>
          <h2 id="upcoming-heading">Upcoming deadlines</h2>
          <p className="panel-subcaption">Check off tasks directly to update workspace stats live</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('calendar')}>
          Open calendar
        </button>
      </div>

      {upcoming.length === 0 ? (
        <div className="panel-empty">
          <p>All tasks in this scope are complete. Add a new task or plan your next study session.</p>
        </div>
      ) : (
        <ul className="upcoming-list">
          {upcoming.map((task) => {
            const deadlineStatus = getTaskDeadlineStatus(task, todayKey, currentTime);
            const overdue = deadlineStatus === 'overdue';
            const dueToday = deadlineStatus === 'dueToday';

            return (
              <li key={task.id} className="upcoming-item">
                <div className="upcoming-left">
                  <label className="upcoming-check">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask?.(task.id)}
                      aria-label={`Mark "${task.title}" as complete`}
                    />
                  </label>
                  <div>
                    <div className="upcoming-title">{task.title}</div>
                    <div className="upcoming-sub">
                      <span className="badge badge-module">{task.module}</span>
                      <span className={`badge badge-priority-${task.priority}`}>
                        {PRIORITIES[task.priority] ?? task.priority}
                      </span>
                      {overdue && <span className="badge badge-overdue">Overdue</span>}
                      {dueToday && <span className="badge badge-today">Due today</span>}
                    </div>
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
  );
}
