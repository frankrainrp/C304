// 引入 React 状态与副作用钩子
import { useEffect, useState } from 'react';
// 引入日期格式化函数，用于在搜索结果右侧展示截止/更新日期
import { formatDisplayDate } from '../utils/dateUtils.js';
// 引入跨工作区纯搜索函数
import { searchWorkspace } from '../utils/searchUtils.js';

/**
 * Global search overlay querying shared tasks and notes from the top navigation bar.
 * Owner: Feng Kaiduo
 * Props: { isOpen, tasks, notes, onSelectResult, onClose }
 */
export function GlobalSearchModal({ isOpen, tasks, notes, onSelectResult, onClose }) {
  // 受控搜索输入框的当前关键词
  const [query, setQuery] = useState('');

  // 每次 isOpen 变化时：关闭则清空输入框；打开则监听 Esc 键以关闭弹窗
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return undefined;
    }

    /** 监听键盘按下事件，按下 Escape 键时触发关闭回调 */
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    // 清理函数：弹窗关闭或组件卸载时解绑 keydown 监听
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // 弹窗未打开时不渲染任何 DOM 节点（提前返回）
  if (!isOpen) {
    return null;
  }

  // 实时调用纯函数同时检索 tasks 与 notes
  const results = searchWorkspace(tasks, notes, query);

  return (
    /* 点击半透明遮罩层直接关闭弹窗 */
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      {/* 对话框主体：调用 stopPropagation 阻止点击内部区域冒泡触发遮罩层的关闭逻辑 */}
      <div
        className="card search-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="global-search-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-modal-header">
          <div>
            <h2 id="global-search-title">Search workspace</h2>
            <p className="panel-subcaption">Find tasks, study sessions, and revision notes in one place</p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        {/* 受控搜索输入框：打开弹窗时自动聚焦 */}
        <div className="search-input-wrap">
          <label htmlFor="global-search-input" className="sr-only">
            Search tasks and notes
          </label>
          <input
            id="global-search-input"
            type="search"
            autoFocus
            value={query}
            placeholder="Type module (e.g. C304), task title, or note keyword..."
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* 根据搜索词是否为空、是否有匹配项分三种分支渲染 */}
        <div className="search-results">
          {!results.query ? (
            /* 分支 1：尚未输入关键词时提示可搜总数 */
            <p className="search-hint">
              Start typing to search across {tasks.length} tasks and {notes.length} notes. Press Esc to close.
            </p>
          ) : results.totalCount === 0 ? (
            /* 分支 2：输入了关键词但没有任何匹配结果 */
            <p className="search-hint">No tasks or notes matched "{query.trim()}".</p>
          ) : (
            /* 分支 3：分“任务/学习时段”和“复习笔记”两组展示，每组最多显示前 6 条 */
            <>
              {results.tasks.length > 0 && (
                <div className="search-group">
                  <h3>Tasks &amp; study sessions ({results.tasks.length})</h3>
                  <ul>
                    {results.tasks.slice(0, 6).map((task) => {
                      // 有日期的 study 类型任务点击跳转到日历视图，其余任务跳转到任务列表视图
                      const targetView = task.type === 'study' && task.dueDate ? 'calendar' : 'tasks';
                      return (
                        <li key={task.id}>
                          <button
                            type="button"
                            className="search-result-btn"
                            onClick={() => onSelectResult(targetView)}
                          >
                            <span className="search-result-main">
                              <span className="badge badge-module">{task.module}</span>
                              <span>{task.title}</span>
                            </span>
                            <span className="search-result-meta">
                              {task.dueDate ? formatDisplayDate(task.dueDate) : 'No due date'} · Open {targetView}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {results.notes.length > 0 && (
                <div className="search-group">
                  <h3>Revision notes ({results.notes.length})</h3>
                  <ul>
                    {results.notes.slice(0, 6).map((note) => (
                      <li key={note.id}>
                        <button
                          type="button"
                          className="search-result-btn"
                          onClick={() => onSelectResult('notes')}
                        >
                          <span className="search-result-main">
                            <span className="badge badge-module">{note.module}</span>
                            <span>{note.title}</span>
                          </span>
                          <span className="search-result-meta">
                            Updated {formatDisplayDate(note.updatedAt)} · Open notes
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
