import { useState } from "react";
import { PRIORITIES, TASK_TYPES } from "../../data/mockData.js";
import { formatDisplayDate, getTaskDeadlineStatus } from "../../utils/dateUtils.js";

/**
 * Displays a single task or study session with completion toggle, edit, and inline delete confirmation.
 * Owner: Zheng Chengchao
 * Props: { task, todayKey, currentTime, onToggle, onEdit, onDelete }
 */
export function TaskCard({ task, todayKey, currentTime, onToggle, onEdit, onDelete }) {
  // Local state prevents accidental one-click deletion by prompting Confirm / Keep inline.
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Derived values
  const deadlineStatus = getTaskDeadlineStatus(task, todayKey, currentTime);
  const overdue = deadlineStatus === "overdue";
  const dueToday = deadlineStatus === "dueToday";

  const dateLabel = task.dueDate
    ? formatDisplayDate(task.dueDate)
    : "No due date";

  const typeLabel = TASK_TYPES[task.type] || "Assignment";
  const priorityLabel = PRIORITIES[task.priority] || "Medium";

  // Determine task status
  let status = "Pending";

  if (deadlineStatus === "completed") {
    status = "Completed";
  } else if (deadlineStatus === "overdue") {
    status = "Overdue";
  } else if (deadlineStatus === "dueToday") {
    status = "Due today";
  }

  // Event handlers
  function handleToggle() {
    onToggle(task.id);
  }

  function handleEdit() {
    onEdit(task);
  }

  function handleDelete() {
    setConfirmDelete(true);
  }

  function handleConfirmDelete() {
    onDelete(task.id);
  }

  function handleCancelDelete() {
    setConfirmDelete(false);
  }

  return (
    <article className={`card task-card ${task.completed ? "is-completed" : ""}`}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.completed}
          aria-label={`Mark "${task.title}" as ${
            task.completed ? "active" : "completed"
          }`}
          onChange={handleToggle}
        />
      </label>

      <div className="task-body">
        <div className="task-title-row">
          <h3 className="task-title">{task.title}</h3>

          <div className="badge-row">
            <span className="badge badge-module">
              {task.module}
            </span>

            <span className="badge badge-type">
              {typeLabel}
            </span>

            <span className={`badge badge-priority-${task.priority}`}>
              {priorityLabel}
            </span>

            {overdue && (
              <span className="badge badge-overdue">
                Overdue
              </span>
            )}

            {dueToday && (
              <span className="badge badge-today">
                Due today
              </span>
            )}
          </div>
        </div>

        {task.description && (
          <p className="task-desc">{task.description}</p>
        )}

        <div className="task-meta">
          <span className={overdue ? "meta-overdue" : ""}>
            {dateLabel}
            {task.time ? ` · ${task.time}` : ""}
          </span>

          <span>{status}</span>
        </div>
      </div>

      <div className="task-actions">
        {confirmDelete ? (
          <>
            <p className="delete-message" role="status">
              Delete this task?
            </p>

            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleConfirmDelete}
            >
              Confirm
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleCancelDelete}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleEdit}
            >
              Edit
            </button>

            <button
              type="button"
              className="btn btn-ghost-danger btn-sm"
              onClick={handleDelete}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
}
