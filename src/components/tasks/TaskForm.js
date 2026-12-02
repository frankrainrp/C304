import { useState } from "react";
import { MODULES, PRIORITIES, TASK_TYPES } from "../../data/mockData.js";
import { validateTask } from "../../utils/taskUtils.js";

export function TaskForm({ initialTask, onSave, onCancel }) {
  const task = initialTask || {};
  const isEditing = Boolean(task.id);

  // Controlled form inputs
  const [title, setTitle] = useState(task.title || "");
  const [module, setModule] = useState(task.module || MODULES[0]);
  const [type, setType] = useState(task.type || "assignment");
  const [dueDate, setDueDate] = useState(task.dueDate || "");
  const [time, setTime] = useState(task.time || "");
  const [priority, setPriority] = useState(task.priority || "med");
  const [description, setDescription] = useState(task.description || "");

  const [errors, setErrors] = useState({});

  // Derived values
  const isStudySession = type === "study";

  let formTitle = "New task";
  let submitLabel = "Add task";

  if (isEditing) {
    formTitle = isStudySession ? "Edit study session" : "Edit task";
    submitLabel = "Save changes";
  } else if (isStudySession) {
    formTitle = "New study session";
    submitLabel = "Add study session";
  }

  // Clear validation errors when an input changes
  function clearError(field) {
    setErrors((previousErrors) => ({
      ...previousErrors,
      [field]: undefined
    }));
  }

  // Handle input changes
  function handleTitleChange(event) {
    setTitle(event.target.value);
    clearError("title");
  }

  function handleTypeChange(event) {
    setType(event.target.value);
    clearError("dueDate");
  }

  function handleDateChange(event) {
    const selectedDate = event.target.value;

    setDueDate(selectedDate);

    // Time requires a selected date
    if (selectedDate === "") {
      setTime("");
    }

    clearError("dueDate");
    clearError("time");
  }

  function handleTimeChange(event) {
    setTime(event.target.value);
    clearError("time");
  }

  // Handle form submission
  function handleSubmit(event) {
    event.preventDefault();

    const draft = {
      id: isEditing ? task.id : `task-${Date.now()}`,
      title: title.trim(),
      module,
      type,
      dueDate,
      time,
      priority,
      completed: isEditing ? task.completed : false,
      description: description.trim()
    };

    const nextErrors = validateTask(draft);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave(draft);
  }

  return (
    <form
      className="card form-panel"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="form-header">
        <h2>{formTitle}</h2>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>

      <div className="form-grid">
        {/* Task title */}
        <div className="form-field form-span-2">
          <label htmlFor="task-title">Title *</label>

          <input
            id="task-title"
            type="text"
            value={title}
            placeholder={
              isStudySession
                ? "e.g. Revise React components"
                : "e.g. Complete C304 CA1 report"
            }
            onChange={handleTitleChange}
          />

          {errors.title && (
            <p className="field-error">{errors.title}</p>
          )}
        </div>

        {/* Module */}
        <div className="form-field">
          <label htmlFor="task-module">Module</label>

          <select
            id="task-module"
            value={module}
            onChange={(event) => setModule(event.target.value)}
          >
            {MODULES.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>
        </div>

        {/* Task type */}
        <div className="form-field">
          <label htmlFor="task-type">Type</label>

          <select
            id="task-type"
            value={type}
            onChange={handleTypeChange}
          >
            {Object.keys(TASK_TYPES).map((taskType) => (
              <option key={taskType} value={taskType}>
                {TASK_TYPES[taskType]}
              </option>
            ))}
          </select>
        </div>

        {/* Due date or study date */}
        <div className="form-field">
          <label htmlFor="task-date">
            {isStudySession
              ? "Study date *"
              : "Due date (optional)"}
          </label>

          <input
            id="task-date"
            type="date"
            value={dueDate}
            onChange={handleDateChange}
          />

          {errors.dueDate && (
            <p className="field-error">{errors.dueDate}</p>
          )}
        </div>

        {/* Time */}
        <div className="form-field">
          <label htmlFor="task-time">
            {isStudySession
              ? "Study time (optional)"
              : "Time (optional)"}
          </label>

          <input
            id="task-time"
            type="time"
            value={time}
            disabled={dueDate === ""}
            onChange={handleTimeChange}
          />

          {dueDate === "" && (
            <p className="field-hint">
              Select a date before setting a time.
            </p>
          )}

          {errors.time && (
            <p className="field-error">{errors.time}</p>
          )}
        </div>

        {/* Priority */}
        <div className="form-field">
          <label htmlFor="task-priority">Priority</label>

          <select
            id="task-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            {Object.keys(PRIORITIES).map((level) => (
              <option key={level} value={level}>
                {PRIORITIES[level]}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div className="form-field form-span-2">
          <label htmlFor="task-description">Description</label>

          <textarea
            id="task-description"
            rows={3}
            value={description}
            placeholder="Add details, deliverables, or study topics..."
            onChange={(event) => setDescription(event.target.value)}
          />

          <p className="character-count">
            {description.length} characters
          </p>
        </div>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
        >
          {submitLabel}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}