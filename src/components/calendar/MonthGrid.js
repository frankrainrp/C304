import { formatDisplayDate, getMonthGrid, isOverdue } from '../../utils/dateUtils.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Monthly calendar grid showing task counts and overdue indicators per day.
 * Owner: Zheng Chengchao
 * Props: { monthKey, selectedDate, todayKey, currentTime, tasksByDate, onSelectDate, onChangeMonth, onJumpToday }
 */
export function MonthGrid({
  monthKey,
  selectedDate,
  todayKey,
  currentTime,
  tasksByDate,
  onSelectDate,
  onChangeMonth,
  onJumpToday,
}) {
  const days = getMonthGrid(monthKey);
  const currentMonthPrefix = monthKey.slice(0, 7);
  const monthLabel = formatDisplayDate(monthKey, { month: 'long', year: 'numeric' });
  const activeDaysInMonth = days.filter(
    (day) => day.startsWith(currentMonthPrefix) && (tasksByDate.get(day)?.length ?? 0) > 0
  ).length;

  return (
    <div className="card calendar-card">
      <div className="calendar-toolbar">
        <div>
          <h2 className="calendar-month-title">{monthKey.slice(0, 7).replace('-', ' / ')}</h2>
          <p className="calendar-month-sub">
            {monthLabel} · {activeDaysInMonth} {activeDaysInMonth === 1 ? 'active day' : 'active days'}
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
          const dayTasks = tasksByDate.get(dateKey) ?? [];
          const inMonth = dateKey.startsWith(currentMonthPrefix);
          const isToday = dateKey === todayKey;
          const isSelected = dateKey === selectedDate;
          const hasOverdue = dayTasks.some((task) => isOverdue(task, todayKey, currentTime));
          const activeCount = dayTasks.filter((task) => !task.completed).length;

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
              aria-label={`${formatDisplayDate(dateKey)}, ${dayTasks.length} tasks`}
              aria-pressed={isSelected}
            >
              <span className="cell-day">{Number(dateKey.slice(8, 10))}</span>
              {/* Show active task count or checkmark if all tasks on that day are completed */}
              {dayTasks.length > 0 && (
                <span className={`cell-dot ${hasOverdue ? 'is-overdue' : ''}`}>
                  {activeCount > 0 ? activeCount : '✓'}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
