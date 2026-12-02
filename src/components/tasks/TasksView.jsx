import { useState } from 'react';
import { MODULES } from '../../data/mockData.js';
import { formatDisplayDate, isOverdue } from '../../utils/dateUtils.js';
import { filterTasks, sortTasksByDeadline } from '../../utils/taskUtils.js';
import { TaskCard } from './TaskCard.jsx';
import { TaskFilters } from './TaskFilters.jsx';
import { TaskForm } from './TaskForm.jsx';

const DEFAULT_FILTERS = {
  search: '',
  module: 'all',
  priority: 'all',
  status: 'all',
};

const RAIL_VIEWS = [
  { id: 'pending', label: 'Active' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'all', label: 'All tasks' },
  { id: 'completed', label: 'Completed' },
];

/**
 * Main Tasks view: sidebar summary rail, module chips, filters, deadline sorting, and inline form.
 * Owner: Zheng Chengchao
 * Props: { tasks, todayKey, onAddTask, onUpdateTask, onDeleteTask, onToggleTask }
 */
export function TasksView({ tasks, todayKey, onAddTask, onUpdateTask, onDeleteTask, onToggleTask }) {
  // Default to showing active (pending) tasks so students immediately focus on upcoming work.
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, status: 'pending' });
  const [editingTask, setEditingTask] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Compute live counts for the sidebar view buttons and progress bars.
  const counts = {
    all: tasks.length,
    pending: tasks.filter((t) => !t.completed).length,
    overdue: tasks.filter((t) => isOverdue(t, todayKey)).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  const overallPercent = counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100);
  const todayTasks = tasks.filter((t) => t.dueDate === todayKey);
  const todayDone = todayTasks.filter((t) => t.completed).length;
  const todayPercent = todayTasks.length === 0 ? 0 : Math.round((todayDone / todayTasks.length) * 100);

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.module !== 'all' ||
    filters.priority !== 'all' ||
    filters.status !== 'pending';

  // Apply filter predicates first, then sort matching tasks by deadline and priority.
  const visibleTasks = sortTasksByDeadline(filterTasks(tasks, filters, todayKey));

  function handleSaveTask(draft) {
    if (editingTask) {
      onUpdateTask(draft);
      setEditingTask(null);
      setFeedback(`Updated "${draft.title}".`);
    } else {
      onAddTask(draft);
      setShowCreateForm(false);
      setFeedback(`Added "${draft.title}".`);
    }
  }

  function handleDelete(id) {
    const target = tasks.find((task) => task.id === id);
    onDeleteTask(id);
    // Close the edit form if the user deletes the task currently being edited.
    if (editingTask?.id === id) setEditingTask(null);
    setFeedback(target ? `Deleted "${target.title}".` : 'Task deleted.');
  }

  function openCreateForm() {
    setEditingTask(null);
    setShowCreateForm(true);
    setFeedback('');
  }

  const activeTitle = RAIL_VIEWS.find((v) => v.id === filters.status)?.label ?? 'Tasks';

  return (
    <section className="tasks-workspace" aria-labelledby="tasks-heading">
      {/* Left sidebar rail: quick views + overall and daily progress */}
      <aside className="card tasks-rail" aria-label="Task summary and views">
        <button type="button" className="btn btn-primary rail-cta" onClick={openCreateForm}>
          + New Task
        </button>

        <div className="rail-section">
          <p className="rail-heading">Views</p>
          <div className="rail-nav">
            {RAIL_VIEWS.map((view) => {
              const selected = filters.status === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  className={`rail-item ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => setFilters((prev) => ({ ...prev, status: view.id }))}
                >
                  <span>{view.label}</span>
                  <span className={`rail-count ${view.id === 'overdue' && counts.overdue > 0 ? 'is-alert' : ''}`}>
                    {counts[view.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rail-section">
          <p className="rail-heading">Task summary</p>
          <p className="rail-big-percent">{overallPercent}%</p>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${overallPercent}%` }} />
          </div>
          <p className="rail-tally">
            {counts.completed} of {counts.all} completed
          </p>
        </div>

        <div className="rail-section">
          <p className="rail-heading">Today’s progress</p>
          <p className="rail-today-text">
            {todayDone} of {todayTasks.length} done ({todayPercent}%)
          </p>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${todayPercent}%` }} />
          </div>
        </div>
      </aside>

      {/* Right main column: header, module chips, form, filters, and task list */}
      <div className="tasks-main">
        <div className="page-header">
          <div>
            <h1 id="tasks-heading" className="page-title">
              {activeTitle}
            </h1>
            <p className="page-subtitle">
              {formatDisplayDate(todayKey, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button type="button" className="btn btn-primary mobile-only-cta" onClick={openCreateForm}>
            + New Task
          </button>
        </div>

        {/* Module quick-filter chips showing completed/total per module */}
        <div className="chip-bar" role="group" aria-label="Filter by module">
          <button
            type="button"
            className={`module-chip ${filters.module === 'all' ? 'is-selected' : ''}`}
            onClick={() => setFilters((prev) => ({ ...prev, module: 'all' }))}
          >
            All modules
          </button>
          {MODULES.map((mod) => {
            const modTasks = tasks.filter((t) => t.module === mod);
            if (modTasks.length === 0) return null;
            const modDone = modTasks.filter((t) => t.completed).length;
            return (
              <button
                key={mod}
                type="button"
                className={`module-chip ${filters.module === mod ? 'is-selected' : ''}`}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, module: prev.module === mod ? 'all' : mod }))
                }
              >
                <span>#{mod}</span>
                <span className="chip-tally">
                  {modDone}/{modTasks.length}
                </span>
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

        {/* Conditionally render TaskForm when adding or editing a task */}
        {(showCreateForm || editingTask) && (
          <TaskForm
            key={editingTask?.id ?? 'new-task'}
            initialTask={editingTask ?? { dueDate: todayKey, type: 'assignment' }}
            onSave={handleSaveTask}
            onCancel={() => {
              setShowCreateForm(false);
              setEditingTask(null);
            }}
          />
        )}

        <TaskFilters
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters({ ...DEFAULT_FILTERS, status: 'pending' })}
          hasActiveFilters={hasActiveFilters}
        />

        <div className="list-summary">
          Showing <strong>{visibleTasks.length}</strong> of <strong>{tasks.length}</strong> tasks
        </div>

        {/* Distinguish between an empty workspace and a filter with zero matches */}
        {tasks.length === 0 ? (
          <div className="card empty-state">
            <h2>No tasks yet</h2>
            <p>Create your first assignment or study session to start organising your workload.</p>
            <button type="button" className="btn btn-primary" onClick={openCreateForm}>
              + Add your first task
            </button>
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="card empty-state">
            <h2>No matching tasks</h2>
            <p>No tasks match your current view or filter selection.</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFilters({ ...DEFAULT_FILTERS, status: 'all' })}
            >
              Show all tasks
            </button>
          </div>
        ) : (
          <div className="stack-list">
            {visibleTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                todayKey={todayKey}
                onToggle={onToggleTask}
                onEdit={(selected) => {
                  setShowCreateForm(false);
                  setEditingTask(selected);
                }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
