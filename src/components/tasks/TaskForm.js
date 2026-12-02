import { useState } from "react";
import { MODULES, PRIORITIES, TASK_TYPES } from "../../data/mockData.js";
import {
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  validateTask
} from "../../utils/taskUtils.js";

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
  const errorFields = Object.keys(errors);
  const titleCountClass = title.length > TASK_TITLE_MAX_LENGTH
    ? "character-count is-over-limit"
    : "character-count";
  const descriptionCountClass = description.length > TASK_DESCRIPTION_MAX_LENGTH
    ? "character-count is-over-limit"
    : "character-count";

  let titleDescriptionId = "task-title-count";
  if (errors.title) {
    titleDescriptionId = "task-title-error task-title-count";
  }

  let descriptionDescriptionId = "task-description-count";
  if (errors.description) {
    descriptionDescriptionId = "task-description-error task-description-count";
  }

  let timeDescriptionId = "";
  if (dueDate === "") {
    timeDescriptionId = "task-time-hint";
  }
  if (errors.time) {
    timeDescriptionId = timeDescriptionId
      ? `${timeDescriptionId} task-time-error`
      : "task-time-error";
  }

  let formTitle = "New assignment";
  let submitLabel = "Add assignment";

  if (isEditing) {
    formTitle = isStudySession ? "Edit study session" : "Edit assignment";
    submitLabel = "Save changes";
  } else if (isStudySession) {
    formTitle = "New study session";
    submitLabel = "Add study session";
  }

  // Clear validation errors when an input changes
  function clearError(field) {
    setErrors((previousErrors) => {
      const nextErrors = { ...previousErrors };
      delete nextErrors[field];
      return nextErrors;
    });
  }

  // Handle input changes
  function handleTitleChange(event) {
    setTitle(event.target.value);
    clearError("title");
  }

  function handleModuleChange(event) {
    setModule(event.target.value);
    clearError("module");
  }

  function handleTypeChange(event) {
    setType(event.target.value);
    clearError("type");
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

  function handlePriorityChange(event) {
    setPriority(event.target.value);
    clearError("priority");
  }

  function handleDescriptionChange(event) {
    setDescription(event.target.value);
    clearError("description");
  }

  // Handle form submission
  function handleSubmit(event) {
    event.preventDefault();

    const draft = {
      id: isEditing ? task.id : `task-${Date.now()}`,
      title,
      module,
      type,
      dueDate,
      time,
      priority,
      completed: isEditing ? task.completed : false,
      description
    };

    const nextErrors = validateTask(draft);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const savedTask = {
      ...draft,
      title: title.trim(),
      description: description.trim()
    };

    onSave(savedTask);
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

      {errorFields.length > 0 && (
        <div className="form-error-summary" role="alert" aria-labelledby="task-error-summary-title">
          <p id="task-error-summary-title">Please correct the following:</p>
          <ul>
            {errorFields.map((field) => (
              <li key={field}>{errors[field]}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="form-grid">
        {/* Task title */}
        <div className="form-field form-span-2">
          <label htmlFor="task-title">
            {isStudySession ? "Study session title *" : "Assignment title *"}
          </label>

          <input
            id="task-title"
            type="text"
            value={title}
            className={errors.title ? "is-invalid" : ""}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={titleDescriptionId}
            placeholder={
              isStudySession
                ? "e.g. Revise React components"
                : "e.g. Complete C304 CA1 report"
            }
            onChange={handleTitleChange}
          />

          {errors.title && (
            <p id="task-title-error" className="field-error">{errors.title}</p>
          )}

          <p id="task-title-count" className={titleCountClass} aria-live="polite">
            {title.length} / {TASK_TITLE_MAX_LENGTH} characters
          </p>
        </div>

        {/* Module */}
        <div className="form-field">
          <label htmlFor="task-module">Module</label>

          <select
            id="task-module"
            value={module}
            className={errors.module ? "is-invalid" : ""}
            aria-invalid={Boolean(errors.module)}
            aria-describedby={errors.module ? "task-module-error" : undefined}
            onChange={handleModuleChange}
          >
            {MODULES.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>

          {errors.module && (
            <p id="task-module-error" className="field-error">{errors.module}</p>
          )}
        </div>

        {/* Task type */}
        <div className="form-field">
          <label htmlFor="task-type">Type</label>

          <select
            id="task-type"
            value={type}
            className={errors.type ? "is-invalid" : ""}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={errors.type ? "task-type-error" : undefined}
            onChange={handleTypeChange}
          >
            {Object.keys(TASK_TYPES).map((taskType) => (
              <option key={taskType} value={taskType}>
                {TASK_TYPES[taskType]}
              </option>
            ))}
          </select>

          {errors.type && (
            <p id="task-type-error" className="field-error">{errors.type}</p>
          )}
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
            className={errors.dueDate ? "is-invalid" : ""}
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={errors.dueDate ? "task-date-error" : undefined}
            onChange={handleDateChange}
          />

          {errors.dueDate && (
            <p id="task-date-error" className="field-error">{errors.dueDate}</p>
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
            className={errors.time ? "is-invalid" : ""}
            aria-invalid={Boolean(errors.time)}
            aria-describedby={timeDescriptionId || undefined}
            onChange={handleTimeChange}
          />

          {dueDate === "" && (
            <p id="task-time-hint" className="field-hint">
              Select a date before setting a time.
            </p>
          )}

          {errors.time && (
            <p id="task-time-error" className="field-error">{errors.time}</p>
          )}
        </div>

        {/* Priority */}
        <div className="form-field">
          <label htmlFor="task-priority">Priority</label>

          <select
            id="task-priority"
            value={priority}
            className={errors.priority ? "is-invalid" : ""}
            aria-invalid={Boolean(errors.priority)}
            aria-describedby={errors.priority ? "task-priority-error" : undefined}
            onChange={handlePriorityChange}
          >
            {Object.keys(PRIORITIES).map((level) => (
              <option key={level} value={level}>
                {PRIORITIES[level]}
              </option>
            ))}
          </select>

          {errors.priority && (
            <p id="task-priority-error" className="field-error">{errors.priority}</p>
          )}
        </div>

        {/* Description */}
        <div className="form-field form-span-2">
          <label htmlFor="task-description">Description</label>

          <textarea
            id="task-description"
            rows={3}
            value={description}
            className={errors.description ? "is-invalid" : ""}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={descriptionDescriptionId}
            placeholder="Add details, deliverables, or study topics..."
            onChange={handleDescriptionChange}
          />

          {errors.description && (
            <p id="task-description-error" className="field-error">{errors.description}</p>
          )}

          <p id="task-description-count" className={descriptionCountClass} aria-live="polite">
            {description.length} / {TASK_DESCRIPTION_MAX_LENGTH} characters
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
