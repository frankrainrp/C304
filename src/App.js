import { useEffect, useState } from 'react';
import { CalendarView } from './components/calendar/CalendarView.js';
import { DashboardView } from './components/dashboard/DashboardView.js';
import { GlobalSearchModal } from './components/GlobalSearchModal.js';
import { Navigation } from './components/Navigation.js';
import { NotesView } from './components/notes/NotesView.js';
import { TasksView } from './components/tasks/TasksView.js';
import { UndoToast } from './components/UndoToast.js';
import { createInitialNotes, createInitialTasks } from './data/mockData.js';
import { getTodayKey } from './utils/dateUtils.js';

/**
 * Root BiTo application component.
 * Owner: Feng Kaiduo
 *
 * State is lifted here so Tasks, Calendar, Notes, and Dashboard share a single
 * source of truth: updating or completing a task immediately reflects across all views.
 */
export default function App() {
  // Recalculate the local date whenever React renders the application.
  const todayKey = getTodayKey();
  const [activeView, setActiveView] = useState('tasks');
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastDeleted, setLastDeleted] = useState(null);

  // Lazy initializers populate realistic CA1 mock data once when the app starts.
  const [tasks, setTasks] = useState(() => createInitialTasks(todayKey));
  const [notes, setNotes] = useState(() => createInitialNotes(todayKey));

  // Derived count passed to Navigation rather than stored in duplicate state.
  const activeCount = tasks.filter((task) => !task.completed).length;

  // Bind Ctrl+K / Cmd+K globally to open the cross-workspace search modal.
  useEffect(() => {
    function handleShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    }

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  // Automatically dismiss the delete-recovery banner after 6 seconds.
  useEffect(() => {
    if (!lastDeleted) {
      return undefined;
    }

    const timer = window.setTimeout(() => setLastDeleted(null), 6000);
    return () => window.clearTimeout(timer);
  }, [lastDeleted]);

  // --- Immutable task CRUD handlers passed down via props ---
  function handleAddTask(newTask) {
    setTasks((prev) => [newTask, ...prev]);
  }

  function handleUpdateTask(updatedTask) {
    setTasks((prev) => prev.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
  }

  function handleDeleteTask(id) {
    const target = tasks.find((task) => task.id === id);
    setTasks((prev) => prev.filter((task) => task.id !== id));
    if (target) {
      setLastDeleted({ kind: 'task', item: target });
    }
  }

  function handleToggleTask(id) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  }

  // --- Immutable note CRUD handlers passed down via props ---
  function handleAddNote(newNote) {
    setNotes((prev) => [newNote, ...prev]);
  }

  function handleUpdateNote(updatedNote) {
    setNotes((prev) => prev.map((note) => (note.id === updatedNote.id ? updatedNote : note)));
  }

  function handleDeleteNote(id) {
    const target = notes.find((note) => note.id === id);
    setNotes((prev) => prev.filter((note) => note.id !== id));
    if (target) {
      setLastDeleted({ kind: 'note', item: target });
    }
  }

  function handleUndoDelete() {
    if (!lastDeleted) {
      return;
    }

    if (lastDeleted.kind === 'task') {
      setTasks((prev) =>
        prev.some((task) => task.id === lastDeleted.item.id) ? prev : [lastDeleted.item, ...prev]
      );
    } else {
      setNotes((prev) =>
        prev.some((note) => note.id === lastDeleted.item.id) ? prev : [lastDeleted.item, ...prev]
      );
    }
    setLastDeleted(null);
  }

  function handleSelectSearchResult(targetView) {
    setActiveView(targetView);
    setSearchOpen(false);
  }

  return (
    <div className="app-shell">
      <Navigation
        activeView={activeView}
        onSelectView={setActiveView}
        activeCount={activeCount}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="app-main">
        {/* Conditional rendering displays the currently selected workspace view */}
        {activeView === 'tasks' && (
          <TasksView
            tasks={tasks}
            todayKey={todayKey}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onToggleTask={handleToggleTask}
          />
        )}

        {activeView === 'calendar' && (
          <CalendarView
            tasks={tasks}
            todayKey={todayKey}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onToggleTask={handleToggleTask}
          />
        )}

        {activeView === 'notes' && (
          <NotesView
            notes={notes}
            todayKey={todayKey}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
          />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            tasks={tasks}
            notes={notes}
            todayKey={todayKey}
            onNavigate={setActiveView}
            onToggleTask={handleToggleTask}
          />
        )}
      </main>

      <GlobalSearchModal
        isOpen={searchOpen}
        tasks={tasks}
        notes={notes}
        onSelectResult={handleSelectSearchResult}
        onClose={() => setSearchOpen(false)}
      />

      <UndoToast
        deletedItem={lastDeleted}
        onUndo={handleUndoDelete}
        onDismiss={() => setLastDeleted(null)}
      />
    </div>
  );
}
