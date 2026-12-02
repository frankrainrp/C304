import { useState } from 'react';
import { PRIORITIES, TASK_TYPES } from '../../data/mockData.js';
import { formatDisplayDate, isOverdue } from '../../utils/dateUtils.js';

/**
 * Displays a single task or study session with completion toggle, edit, and inline delete confirmation.
 * Owner: Zheng Chengchao
 * Props: { task, todayKey, onToggle, onEdit, onDelete }
 */
export function TaskCard({ task, todayKey, onToggle, onEdit, onDelete }) {
  // Local state prevents accidental one-click deletion by prompting Confirm / Keep inline.
  const [confirmDelete, setConfirmDelete] = useState(false);
  const overdue = isOverdue(task, todayKey);
  const dateLabel = task.dueDate ? formatDisplayDate(task.dueDate) : 'No due date';

  return (
    <article className={`card task-card ${task.completed ? 'is-completed' : ''}`}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.completed}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
          onChange={() => onToggle(task.id)}
        />
      </label>

      <div className="task-body">
        <div className="task-title-row">
          <h3 className="task-title">{task.title}</h3>
          <div className="badge-row">
            <span className="badge badge-module">{task.module}</span>
            <span className="badge badge-type">{TASK_TYPES[task.type] ?? 'Assignment'}</span>
            <span className={`badge badge-priority-${task.priority}`}>
              {PRIORITIES[task.priority] ?? 'Medium'}
            </span>
            {overdue && <span className="badge badge-overdue">Overdue</span>}
          </div>
        </div>

        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-meta">
          <span className={overdue ? 'meta-overdue' : undefined}>
            {dateLabel}
            {task.time ? ` · ${task.time}` : ''}
          </span>
          <span>{task.completed ? 'Completed' : 'Pending'}</span>
        </div>
      </div>

      <div className="task-actions">
        {confirmDelete ? (
          <>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(task.id)}>
              Confirm
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmDelete(false)}
            >
              Keep
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(task)}>
              Edit
            </button>
            <button
              type="button"
              className="btn btn-ghost-danger btn-sm"
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
}
