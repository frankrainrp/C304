/**
 * Transient toast allowing the user to undo the most recent task or note deletion.
 * Owner: Feng Kaiduo
 * Props: { deletedItem, onUndo, onDismiss }
 */
export function UndoToast({ deletedItem, onUndo, onDismiss }) {
  // 没有待撤销的删除记录时提前返回 null，不占用页面空间
  if (!deletedItem) {
    return null;
  }

  // 根据删除对象类型动态生成文案（'note' 或 'task'）
  const label = deletedItem.kind === 'note' ? 'note' : 'task';

  return (
    /* role="status" + aria-live="polite" 让屏幕阅读器在横幅弹出时温和播报 */
    <div className="undo-toast card" role="status" aria-live="polite">
      <div className="undo-toast-text">
        Deleted {label} <strong>"{deletedItem.item.title}"</strong>
      </div>
      <div className="undo-toast-actions">
        {/* 点击 Undo 触发 App.js 的 handleUndoDelete 恢复原记录 */}
        <button type="button" className="btn btn-primary btn-sm" onClick={onUndo}>
          Undo
        </button>
        {/* 点击 Dismiss 提前手动关闭横幅 */}
        <button type="button" className="btn btn-secondary btn-sm" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
