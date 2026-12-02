import { MODULES, PRIORITIES } from '../../data/mockData.js';

/**
 * Controlled filter bar for searching, filtering, and sorting tasks.
 * Owner: Zheng Chengchao
 * Props: { filters, onChange, onReset, hasActiveFilters }
 */
export function TaskFilters({ filters, onChange, onReset, hasActiveFilters }) {
  function updateField(field, value) {
    onChange({ ...filters, [field]: value });
  }

  return (
    <section className="filter-bar card" aria-label="Task filters">
      <div className="filter-field filter-search">
        <label htmlFor="task-search">Search</label>
        <input
          id="task-search"
          type="search"
          placeholder="Search title, module, or description..."
          value={filters.search}
          onChange={(e) => updateField('search', e.target.value)}
        />
      </div>

      <div className="filter-field">
        <label htmlFor="task-filter-module">Module</label>
        <select
          id="task-filter-module"
          value={filters.module}
          onChange={(e) => updateField('module', e.target.value)}
        >
          <option value="all">All modules</option>
          {MODULES.map((mod) => (
            <option key={mod} value={mod}>
              {mod}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="task-filter-priority">Priority</label>
        <select
          id="task-filter-priority"
          value={filters.priority}
          onChange={(e) => updateField('priority', e.target.value)}
        >
          <option value="all">All priorities</option>
          {Object.entries(PRIORITIES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="task-filter-status">Status</label>
        <select
          id="task-filter-status"
          value={filters.status}
          onChange={(e) => updateField('status', e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="dueToday">Due today</option>
          <option value="completed">Completed</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      <div className="filter-field filter-sort">
        <label htmlFor="task-sort">Sort by</label>
        <select
          id="task-sort"
          value={filters.sortBy}
          onChange={(e) => updateField('sortBy', e.target.value)}
        >
          <option value="deadline">Deadline</option>
          <option value="priority">Priority</option>
          <option value="title-asc">Title (A–Z)</option>
          <option value="title-desc">Title (Z–A)</option>
        </select>
      </div>

      {/* Show reset button only when filters differ from the default view */}
      {hasActiveFilters && (
        <div className="filter-reset">
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            Reset filters
          </button>
        </div>
      )}
    </section>
  );
}
