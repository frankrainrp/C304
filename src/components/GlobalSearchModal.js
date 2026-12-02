import { useEffect, useState } from 'react';
import { formatDisplayDate } from '../utils/dateUtils.js';
import { searchWorkspace } from '../utils/searchUtils.js';

/**
 * Global search overlay querying shared tasks and notes from the top navigation bar.
 * Owner: Feng Kaiduo
 * Props: { isOpen, tasks, notes, onSelectResult, onClose }
 */
export function GlobalSearchModal({ isOpen, tasks, notes, onSelectResult, onClose }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const results = searchWorkspace(tasks, notes, query);

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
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

        <div className="search-results">
          {!results.query ? (
            <p className="search-hint">
              Start typing to search across {tasks.length} tasks and {notes.length} notes. Press Esc to close.
            </p>
          ) : results.totalCount === 0 ? (
            <p className="search-hint">No tasks or notes matched "{query.trim()}".</p>
          ) : (
            <>
              {results.tasks.length > 0 && (
                <div className="search-group">
                  <h3>Tasks &amp; study sessions ({results.tasks.length})</h3>
                  <ul>
                    {results.tasks.slice(0, 6).map((task) => {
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
