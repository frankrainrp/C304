import { useState } from 'react';
import { PRIORITIES, TASK_TYPES } from '../../data/mockData.js';
import { formatDisplayDate, getTaskDeadlineStatus } from '../../utils/dateUtils.js';

function getStatusLabel(status) {
  if (status === 'dueToday') return 'Due today';
  if (status === 'overdue') return 'Overdue';
  if (status === 'completed') return 'Completed';
  return 'Pending';
}

/**
 * Displays all tasks and study sessions scheduled on the selected calendar date.
 * Owner: Zheng Chengchao
 * Props: { selectedDate, todayKey, currentTime, tasks, onToggle, onEdit, onDelete, onAddStudySession }
 */
export function DailyTasks({
  selectedDate,
  todayKey,
  currentTime,
  tasks,
  onToggle,
  onEdit,
  onDelete,
  onAddStudySession,
}) {
  // Tracks which task ID is currently showing inline Delete confirmation.
  const [confirmingId, setConfirmingId] = useState(null);
  const heading = formatDisplayDate(selectedDate, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <aside className="navy-panel daily-panel" aria-label="Selected day tasks">
      <div className="daily-header">
        <div>
          <p className="daily-eyebrow">
            {selectedDate === todayKey ? 'Today' : 'Selected Date'} · {tasks.length}{' '}
            {tasks.length === 1 ? 'item' : 'items'}
          </p>
          <h2 className="daily-title">{heading}</h2>
        </div>

        <button type="button" className="btn btn-light btn-sm" onClick={onAddStudySession}>
          + Add Study Session
        </button>
      </div>

      {/* Empty state for dates with no scheduled assignments or study sessions */}
      {tasks.length === 0 ? (
        <div className="daily-empty">
          <p>No assignments or study sessions scheduled for this day.</p>
        </div>
      ) : (
        <ul className="daily-list">
          {tasks.map((task) => {
            const status = getTaskDeadlineStatus(task, todayKey, currentTime);
            return (
              <li key={task.id} className={`daily-item ${task.completed ? 'is-completed' : ''}`}>
                <div className="daily-item-main">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    aria-label={`Mark "${task.title}" as ${task.completed ? 'active' : 'completed'}`}
                    onChange={() => onToggle(task.id)}
                  />
                  <div className="daily-item-text">
                    <div className="daily-item-title">{task.title}</div>
                    <div className="daily-item-meta">
                      <span>{task.module}</span>
                      <span>{TASK_TYPES[task.type]}</span>
                      <span>{PRIORITIES[task.priority]}</span>
                      {task.time && <span>{task.time}</span>}
                      <span className={`daily-status is-${status}`}>{getStatusLabel(status)}</span>
                    </div>
                  </div>
                </div>

                <div className="daily-item-actions">
                  {confirmingId === task.id ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          onDelete(task.id);
                          setConfirmingId(null);
                        }}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setConfirmingId(null)}
                      >
                        Keep
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-light btn-sm"
                        onClick={() => onEdit(task)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost-light btn-sm"
                        onClick={() => setConfirmingId(task.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
