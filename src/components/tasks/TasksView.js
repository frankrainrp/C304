import { useState } from 'react';
import { MODULES } from '../../data/mockData.js';
import { formatDisplayDate, getCurrentTimeKey } from '../../utils/dateUtils.js';
import { filterTasks, getTaskStatusCounts, sortTasks } from '../../utils/taskUtils.js';
import { TaskList } from "./TaskList.js";
import { TaskFilters } from './TaskFilters.js';
import { TaskForm } from './TaskForm.js';
import { TaskSummary } from "./TaskSummary.js";

const DEFAULT_FILTERS = {
  search: '',
  module: 'all',
  priority: 'all',
  status: 'active',
  sortBy: 'deadline',
};

const RAIL_VIEWS = [
  { id: 'active', label: 'Active' },
  { id: 'pending', label: 'Pending' },
  { id: 'dueToday', label: 'Due today' },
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
  // Default to all incomplete tasks, sorted by deadline.
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS });
  const [editingTask, setEditingTask] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [feedback, setFeedback] = useState('');
  const currentTime = getCurrentTimeKey();

  // Derive live sidebar counts from the shared status utility.
  const counts = getTaskStatusCounts(tasks, todayKey, currentTime);

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.module !== 'all' ||
    filters.priority !== 'all' ||
    filters.status !== 'active' ||
    filters.sortBy !== 'deadline';

  // Apply combined filters first, then sort a copied array using the selected order.
  const filteredTasks = filterTasks(tasks, filters, todayKey, currentTime);
  const visibleTasks = sortTasks(filteredTasks, filters.sortBy);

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

  function handleEditTask(selectedTask) {
    setShowCreateForm(false);
    setEditingTask(selectedTask);
  }

  function handleShowAllTasks() {
    setFilters({
      ...DEFAULT_FILTERS,
      status: "all"
    });
  }

  function handleResetFilters() {
    setFilters({ ...DEFAULT_FILTERS });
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
        <TaskSummary
          tasks={tasks}
          todayKey={todayKey}
        />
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
          onReset={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
        />

        <TaskList
          tasks={tasks}
          visibleTasks={visibleTasks}
          todayKey={todayKey}
          currentTime={currentTime}
          onToggle={onToggleTask}
          onEdit={handleEditTask}
          onDelete={handleDelete}
          onAddTask={openCreateForm}
          onShowAll={handleShowAllTasks}
        />
      </div>
    </section>
  );
}
