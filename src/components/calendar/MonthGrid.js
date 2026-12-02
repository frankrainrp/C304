import { formatDisplayDate, getMonthGrid, getTaskDeadlineStatus } from '../../utils/dateUtils.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Monthly calendar grid showing task counts and overdue indicators per day.
 * Owner: Zheng Chengchao
 * Props: { monthKey, selectedDate, todayKey, currentTime, tasks, onSelectDate, onChangeMonth, onJumpToday }
 */
export function MonthGrid({
  monthKey,
  selectedDate,
  todayKey,
  currentTime,
  tasks,
  onSelectDate,
  onChangeMonth,
  onJumpToday,
}) {
  const days = getMonthGrid(monthKey);
  const currentMonthPrefix = monthKey.slice(0, 7);
  const monthLabel = formatDisplayDate(monthKey, { month: 'long', year: 'numeric' });
  const scheduledDaysInMonth = days.filter(
    (day) => day.startsWith(currentMonthPrefix) && tasks.some((task) => task.dueDate === day)
  ).length;

  return (
    <div className="card calendar-card">
      <div className="calendar-toolbar">
        <div>
          <h2 className="calendar-month-title">{monthLabel}</h2>
          <p className="calendar-month-sub">
            {scheduledDaysInMonth} {scheduledDaysInMonth === 1 ? 'scheduled day' : 'scheduled days'}
          </p>
        </div>

        <div className="calendar-controls">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onChangeMonth(-1)}
            aria-label="Previous month"
          >
            &lt;
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onJumpToday}>
            Today
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onChangeMonth(1)}
            aria-label="Next month"
          >
            &gt;
          </button>
        </div>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="calendar-grid" role="grid" aria-label={monthLabel}>
        {days.map((dateKey) => {
          const dayTasks = tasks.filter((task) => task.dueDate === dateKey);
          const inMonth = dateKey.startsWith(currentMonthPrefix);
          const isToday = dateKey === todayKey;
          const isSelected = dateKey === selectedDate;
          const hasOverdue = dayTasks.some(
            (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'overdue'
          );
          const outstandingCount = dayTasks.filter((task) => !task.completed).length;
          const completedCount = dayTasks.filter((task) => task.completed).length;

          let taskSummary = `${outstandingCount} outstanding, ${completedCount} completed`;
          if (hasOverdue) {
            taskSummary += ', includes overdue tasks';
          }

          return (
            <button
              key={dateKey}
              type="button"
              className={[
                'calendar-cell',
                !inMonth ? 'is-outside' : '',
                isToday ? 'is-today' : '',
                isSelected ? 'is-selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => onSelectDate(dateKey)}
              aria-label={`${formatDisplayDate(dateKey)}, ${taskSummary}`}
              aria-pressed={isSelected}
              aria-current={isToday ? 'date' : undefined}
            >
              <span className="cell-day">{Number(dateKey.slice(8, 10))}</span>
              <span className="cell-indicators" aria-hidden="true">
                {outstandingCount > 0 && (
                  <span className={`cell-dot ${hasOverdue ? 'is-overdue' : ''}`}>
                    {outstandingCount}
                  </span>
                )}
                {completedCount > 0 && <span className="cell-completed">✓ {completedCount}</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="calendar-legend" aria-label="Calendar legend">
        <span><span className="legend-swatch legend-today" />Today</span>
        <span><span className="legend-swatch legend-selected" />Selected</span>
        <span><span className="legend-badge">2</span>Outstanding</span>
        <span><span className="legend-badge legend-overdue">2</span>Includes overdue</span>
        <span><span className="legend-completed">✓ 1</span>Completed</span>
      </div>
    </div>
  );
}
