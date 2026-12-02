import { useState } from 'react';
import { formatDisplayDate } from '../../utils/dateUtils.js';

/**
 * Displays a single module revision note with edit and inline delete confirmation.
 * Owner: Paul Chin
 * Props: { note, onEdit, onDelete }
 */
export function NoteCard({ note, onEdit, onDelete }) {
  // Local confirmation flag prevents accidental deletion on a single click.
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <article className="card note-card">
      <div className="note-card-header">
        <span className="badge badge-module">{note.module}</span>
        <span className="note-date">Updated {formatDisplayDate(note.updatedAt)}</span>
      </div>

      <h3 className="note-title">{note.title}</h3>
      <p className="note-content">{note.content}</p>

      <div className="note-actions">
        {confirmDelete ? (
          <>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(note.id)}>
              Confirm delete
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
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(note)}>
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
