// 引入共享优先级名称映射表
import { PRIORITIES } from '../../data/mockData.js';
// 引入日期格式化与统一截止状态判断函数
import { formatDisplayDate, getTaskDeadlineStatus } from '../../utils/dateUtils.js';

/**
 * Lists up to 5 upcoming active tasks with inline quick-complete checkboxes.
 * Owner: Feng Kaiduo
 * Props: { upcoming, todayKey, currentTime, onToggleTask, onNavigate }
 */
export function UpcomingDeadlines({ upcoming, todayKey, currentTime, onToggleTask, onNavigate }) {
  return (
    <section className="card panel-card" aria-labelledby="upcoming-heading">
      {/* 面板头部：标题 + 打开 Calendar 视图快捷按钮 */}
      <div className="panel-header">
        <div>
          <h2 id="upcoming-heading">Upcoming deadlines</h2>
          <p className="panel-subcaption">Check off tasks directly to update workspace stats live</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('calendar')}>
          Open calendar
        </button>
      </div>

      {/* 若当前范围没有未完成任务则显示空状态，否则渲染最多 5 条按截止时间排序的任务 */}
      {upcoming.length === 0 ? (
        <div className="panel-empty">
          <p>All tasks in this scope are complete. Add a new task or plan your next study session.</p>
        </div>
      ) : (
        <ul className="upcoming-list">
          {upcoming.map((task) => {
            // 调用统一时间状态机，保证与 Tasks 和 Calendar 页面的逾期/今日徽章完全一致
            const deadlineStatus = getTaskDeadlineStatus(task, todayKey, currentTime);
            const overdue = deadlineStatus === 'overdue';
            const dueToday = deadlineStatus === 'dueToday';

            return (
              <li key={task.id} className="upcoming-item">
                <div className="upcoming-left">
                  {/* 内联完成复选框：使用可选链 ?. 安全调用，直接回流 App.js 更新共享 tasks */}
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
                {/* 右侧截止日期：无日期时显示 No due date，逾期时附加红色高亮类 */}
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
