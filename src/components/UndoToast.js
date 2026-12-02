/**
 * Transient toast allowing the user to undo the most recent task or note deletion.
 * Owner: Feng Kaiduo
 * Props: { deletedItem, onUndo, onDismiss }
 */
export function UndoToast({ deletedItem, onUndo, onDismiss }) {
  if (!deletedItem) {
    return null;
  }

  const label = deletedItem.kind === 'note' ? 'note' : 'task';

  return (
    <div className="undo-toast card" role="status" aria-live="polite">
      <div className="undo-toast-text">
        Deleted {label} <strong>"{deletedItem.item.title}"</strong>
      </div>
      <div className="undo-toast-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={onUndo}>
          Undo
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
