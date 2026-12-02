import { useState } from 'react';
import { MODULES, PRIORITIES, TASK_TYPES } from '../../data/mockData.js';
import { validateTask } from '../../utils/taskUtils.js';

/**
 * Controlled form for creating or editing an assignment or study session.
 * Reused by both TasksView and CalendarView.
 * Owner: Zheng Chengchao
 * Props: { initialTask, onSave, onCancel }
 */
export function TaskForm({ initialTask, onSave, onCancel }) {
  const isEditing = Boolean(initialTask?.id);

  // Controlled form state initialized from initialTask (or sensible defaults for new records).
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [module, setModule] = useState(initialTask?.module ?? MODULES[0]);
  const [type, setType] = useState(initialTask?.type ?? 'assignment');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate ?? '');
  const [time, setTime] = useState(initialTask?.time ?? '');
  const [priority, setPriority] = useState(initialTask?.priority ?? 'med');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [errors, setErrors] = useState({});

  function clearError(field) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    const draft = {
      id: initialTask?.id ?? `task-${Date.now()}`,
      title: title.trim(),
      module,
      type,
      dueDate: dueDate.trim(),
      time: time.trim(),
      priority,
      completed: initialTask?.completed ?? false,
      description: description.trim(),
    };

    // Validate before passing the cleaned record back to the parent state handler.
    const nextErrors = validateTask(draft);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave(draft);
  }

  return (
    <form className="card form-panel" onSubmit={handleSubmit} noValidate>
      <div className="form-header">
        <h2>{isEditing ? 'Edit task' : type === 'study' ? 'New study session' : 'New task'}</h2>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>

      <div className="form-grid">
        <div className="form-field form-span-2">
          <label htmlFor="task-title">Title *</label>
          <input
            id="task-title"
            type="text"
            value={title}
            placeholder="e.g. Complete C304 CA1 report"
            onChange={(e) => {
              setTitle(e.target.value);
              clearError('title');
            }}
          />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="task-module">Module</label>
          <select id="task-module" value={module} onChange={(e) => setModule(e.target.value)}>
            {MODULES.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="task-type">Type</label>
          <select
            id="task-type"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              clearError('dueDate');
            }}
          >
            {Object.entries(TASK_TYPES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="task-date">Due date {type === 'study' ? '*' : ''}</label>
          <input
            id="task-date"
            type="date"
            value={dueDate}
            onChange={(e) => {
              setDueDate(e.target.value);
              clearError('dueDate');
              clearError('time');
            }}
          />
          {errors.dueDate && <p className="field-error">{errors.dueDate}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="task-time">Time (optional)</label>
          <input
            id="task-time"
            type="time"
            value={time}
            onChange={(e) => {
              setTime(e.target.value);
              clearError('time');
            }}
          />
          {errors.time && <p className="field-error">{errors.time}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="task-priority">Priority</label>
          <select id="task-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            {Object.entries(PRIORITIES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field form-span-2">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            rows={3}
            value={description}
            placeholder="Add details, deliverables, or study topics..."
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {isEditing ? 'Save changes' : 'Add task'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
