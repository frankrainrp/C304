// 引入日期格式化函数展示笔记更新日期
import { formatDisplayDate } from '../../utils/dateUtils.js';

/**
 * Displays the most recently updated revision notes within the active module scope.
 * Owner: Feng Kaiduo
 * Props: { notes, totalNotes, selectedModule, onNavigate }
 */
export function RecentNotesCard({ notes, totalNotes, selectedModule, onNavigate }) {
  return (
    <section className="card panel-card" aria-labelledby="recent-notes-heading">
      {/* 面板头部：显示当前模块范围内的笔记总数 + 一键跳去 Notes 视图 */}
      <div className="panel-header">
        <div>
          <h2 id="recent-notes-heading">Recent revision notes</h2>
          <p className="panel-subcaption">
            {totalNotes} {totalNotes === 1 ? 'note' : 'notes'}
            {selectedModule === 'all' ? ' across all modules' : ` in ${selectedModule}`}
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('notes')}>
          Open notes
        </button>
      </div>

      {/* 空状态分支：当前课程暂无笔记时提示前往 Notes 记录，有笔记时展示最多 3 条摘要 */}
      {notes.length === 0 ? (
        <div className="panel-empty">
          <p>No revision notes found for this module yet. Capture key takeaways in Notes.</p>
        </div>
      ) : (
        <ul className="recent-notes-list">
          {notes.map((note) => {
            // 超过 110 个字符时截断并追加省略号，保持仪表盘卡片高度紧凑
            const snippet = note.content.length > 110 ? `${note.content.slice(0, 110)}...` : note.content;
            return (
              <li key={note.id} className="recent-note-item">
                <div className="recent-note-top">
                  <span className="badge badge-module">{note.module}</span>
                  <span className="note-date">{formatDisplayDate(note.updatedAt)}</span>
                </div>
                <div className="recent-note-title">{note.title}</div>
                <p className="recent-note-snippet">{snippet}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
