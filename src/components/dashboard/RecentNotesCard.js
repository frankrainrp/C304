import { formatDisplayDate } from '../../utils/dateUtils.js';

/**
 * Displays the most recently updated revision notes within the active module scope.
 * Owner: Feng Kaiduo
 * Props: { notes, totalNotes, selectedModule, onNavigate }
 */
export function RecentNotesCard({ notes, totalNotes, selectedModule, onNavigate }) {
  return (
    <section className="card panel-card" aria-labelledby="recent-notes-heading">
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

      {notes.length === 0 ? (
        <div className="panel-empty">
          <p>No revision notes found for this module yet. Capture key takeaways in Notes.</p>
        </div>
      ) : (
        <ul className="recent-notes-list">
          {notes.map((note) => {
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
