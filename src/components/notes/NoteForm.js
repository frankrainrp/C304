import { useState } from 'react';
import { MODULES } from '../../data/mockData.js';
import { validateNote } from '../../utils/taskUtils.js';

/**
 * Controlled form for creating or editing a plain-text revision note.
 * Owner: Paul Chin
 * Props: { initialNote, todayKey, onSave, onCancel }
 */
export function NoteForm({ initialNote, todayKey, onSave, onCancel }) {
  const isEditing = Boolean(initialNote?.id);
  const [title, setTitle] = useState(initialNote?.title ?? '');
  const [module, setModule] = useState(initialNote?.module ?? MODULES[0]);
  const [content, setContent] = useState(initialNote?.content ?? '');
  const [errors, setErrors] = useState({});

  function clearError(field) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    const draft = {
      id: initialNote?.id ?? `note-${Date.now()}`,
      title: title.trim(),
      module,
      content: content.trim(),
      updatedAt: todayKey,
    };

    // Validate required title and content before saving to App state.
    const nextErrors = validateNote(draft);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave(draft);
  }

  return (
    <form className="card form-panel" onSubmit={handleSubmit} noValidate>
      <div className="form-header">
        <h2>{isEditing ? 'Edit note' : 'New note'}</h2>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="note-title">Title *</label>
          <input
            id="note-title"
            type="text"
            value={title}
            placeholder="e.g. React hooks summary"
            onChange={(e) => {
              setTitle(e.target.value);
              clearError('title');
            }}
          />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="note-module">Module</label>
          <select id="note-module" value={module} onChange={(e) => setModule(e.target.value)}>
            {MODULES.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field form-span-2">
          <label htmlFor="note-content">Content *</label>
          <textarea
            id="note-content"
            rows={6}
            value={content}
            placeholder="Write your module summary, formulas, or key checkpoints..."
            onChange={(e) => {
              setContent(e.target.value);
              clearError('content');
            }}
          />
          {errors.content && <p className="field-error">{errors.content}</p>}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {isEditing ? 'Save changes' : 'Save note'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
