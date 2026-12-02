import { useState } from 'react';
import { CalendarView } from './components/calendar/CalendarView.jsx';
import { DashboardView } from './components/dashboard/DashboardView.jsx';
import { Navigation } from './components/Navigation.jsx';
import { NotesView } from './components/notes/NotesView.jsx';
import { TasksView } from './components/tasks/TasksView.jsx';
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
  // Capture today's local YYYY-MM-DD key once on mount for consistent overdue/today checks.
  const [todayKey] = useState(() => getTodayKey());
  const [activeView, setActiveView] = useState('tasks');

  // Lazy initializers populate realistic CA1 mock data once when the app starts.
  const [tasks, setTasks] = useState(() => createInitialTasks(todayKey));
  const [notes, setNotes] = useState(() => createInitialNotes(todayKey));

  // Derived count passed to Navigation rather than stored in duplicate state.
  const pendingCount = tasks.filter((task) => !task.completed).length;

  // --- Immutable task CRUD handlers passed down via props ---
  function handleAddTask(newTask) {
    setTasks((prev) => [newTask, ...prev]);
  }

  function handleUpdateTask(updatedTask) {
    setTasks((prev) => prev.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
  }

  function handleDeleteTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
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
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }

  return (
    <div className="app-shell">
      <Navigation activeView={activeView} onSelectView={setActiveView} pendingCount={pendingCount} />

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
          />
        )}
      </main>
    </div>
  );
}
