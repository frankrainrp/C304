import { useState } from 'react';
import { MODULES } from '../../data/mockData.js';
import { NoteCard } from './NoteCard.jsx';
import { NoteForm } from './NoteForm.jsx';

/**
 * Notes view: plain-text revision notes organised by module with search and CRUD.
 * Owner: Paul Chin
 * Props: { notes, todayKey, onAddNote, onUpdateNote, onDeleteNote }
 */
export function NotesView({ notes, todayKey, onAddNote, onUpdateNote, onDeleteNote }) {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [editingNote, setEditingNote] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Filter notes by selected module and case-insensitive search text across title, module, and content.
  const query = search.trim().toLowerCase();
  const visibleNotes = notes.filter((note) => {
    if (moduleFilter !== 'all' && note.module !== moduleFilter) return false;
    if (query) {
      const text = `${note.title} ${note.module} ${note.content}`.toLowerCase();
      if (!text.includes(query)) return false;
    }
    return true;
  });

  const hasFilters = query !== '' || moduleFilter !== 'all';

  function handleSaveNote(draft) {
    if (editingNote) {
      onUpdateNote(draft);
      setEditingNote(null);
      setFeedback(`Updated "${draft.title}".`);
    } else {
      onAddNote(draft);
      setShowCreateForm(false);
      setFeedback(`Saved "${draft.title}".`);
    }
  }

  function handleDeleteNote(id) {
    const target = notes.find((note) => note.id === id);
    onDeleteNote(id);
    if (editingNote?.id === id) setEditingNote(null);
    setFeedback(target ? `Deleted "${target.title}".` : 'Note deleted.');
  }

  return (
    <section className="page-section" aria-labelledby="notes-heading">
      <div className="page-header">
        <div>
          <h1 id="notes-heading" className="page-title">
            Notes
          </h1>
          <p className="page-subtitle">Revision summaries and study checkpoints organised by module.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingNote(null);
            setShowCreateForm(true);
            setFeedback('');
          }}
        >
          + New Note
        </button>
      </div>

      {/* Quick module filter chips with note counts per module */}
      <div className="chip-bar" role="group" aria-label="Filter notes by module">
        <button
          type="button"
          className={`module-chip ${moduleFilter === 'all' ? 'is-selected' : ''}`}
          onClick={() => setModuleFilter('all')}
        >
          All modules
        </button>
        {MODULES.map((mod) => {
          const count = notes.filter((note) => note.module === mod).length;
          if (count === 0) return null;
          return (
            <button
              key={mod}
              type="button"
              className={`module-chip ${moduleFilter === mod ? 'is-selected' : ''}`}
              onClick={() => setModuleFilter((prev) => (prev === mod ? 'all' : mod))}
            >
              <span>#{mod}</span>
              <span className="chip-tally">{count}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="feedback-banner" role="status">
          <span>{feedback}</span>
          <button type="button" className="banner-close" onClick={() => setFeedback('')} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      {/* Conditionally render NoteForm when creating or editing a note */}
      {(showCreateForm || editingNote) && (
        <NoteForm
          key={editingNote?.id ?? 'new-note'}
          initialNote={editingNote}
          todayKey={todayKey}
          onSave={handleSaveNote}
          onCancel={() => {
            setShowCreateForm(false);
            setEditingNote(null);
          }}
        />
      )}

      <section className="filter-bar card" aria-label="Note filters">
        <div className="filter-field filter-search">
          <label htmlFor="note-search">Search notes</label>
          <input
            id="note-search"
            type="search"
            placeholder="Search by title, module, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="note-module-filter">Module</label>
          <select
            id="note-module-filter"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
          >
            <option value="all">All modules</option>
            {MODULES.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="filter-reset">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearch('');
                setModuleFilter('all');
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      <div className="list-summary">
        Showing <strong>{visibleNotes.length}</strong> of <strong>{notes.length}</strong> notes
      </div>

      {/* Handle empty workspace vs no-matching-filter states */}
      {notes.length === 0 ? (
        <div className="card empty-state">
          <h2>No revision notes yet</h2>
          <p>Capture key module concepts or meeting notes so everything stays in one workspace.</p>
          <button type="button" className="btn btn-primary" onClick={() => setShowCreateForm(true)}>
            + Add your first note
          </button>
        </div>
      ) : visibleNotes.length === 0 ? (
        <div className="card empty-state">
          <h2>No matching notes</h2>
          <p>Try another keyword or clear your module filter.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearch('');
              setModuleFilter('all');
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="notes-grid">
          {visibleNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onEdit={(selected) => {
                setShowCreateForm(false);
                setEditingNote(selected);
              }}
              onDelete={handleDeleteNote}
            />
          ))}
        </div>
      )}
    </section>
  );
}
