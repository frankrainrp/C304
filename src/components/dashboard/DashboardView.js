import { useState } from 'react';
import { MODULES } from '../../data/mockData.js';
import { getCurrentTimeKey } from '../../utils/dateUtils.js';
import { computeDashboardStats } from '../../utils/dashboardUtils.js';
import { ModuleProgress } from './ModuleProgress.js';
import { RecentNotesCard } from './RecentNotesCard.js';
import { StatCard } from './StatCard.js';
import { UpcomingDeadlines } from './UpcomingDeadlines.js';
import { WorkloadBreakdown } from './WorkloadBreakdown.js';

/**
 * Dashboard view: module-scoped academic workload hub derived directly from shared state.
 * Owner: Feng Kaiduo
 * Props: { tasks, notes, todayKey, onNavigate, onToggleTask }
 */
export function DashboardView({ tasks, notes, todayKey, onNavigate, onToggleTask }) {
  const [selectedModule, setSelectedModule] = useState('all');
  const currentTime = getCurrentTimeKey();

  // Compute all statistics on demand so counts stay consistent with Tasks, Calendar, and Notes.
  const stats = computeDashboardStats(tasks, notes, todayKey, currentTime, selectedModule);

  return (
    <section className="page-section" aria-labelledby="dashboard-heading">
      <div className="page-header">
        <div>
          <h1 id="dashboard-heading" className="page-title">
            Dashboard
          </h1>
          <p className="page-subtitle">
            Live academic workload summary derived from your shared tasks and revision notes.
          </p>
        </div>
        <div className="header-actions">
          {selectedModule !== 'all' && (
            <button type="button" className="btn btn-secondary" onClick={() => setSelectedModule('all')}>
              Reset scope
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('tasks')}>
            Manage tasks
          </button>
        </div>
      </div>

      {/* Module filter chips scope all KPIs, breakdowns, deadlines, and recent notes */}
      <div className="chip-bar" role="group" aria-label="Filter dashboard by module">
        <button
          type="button"
          className={`module-chip ${selectedModule === 'all' ? 'is-selected' : ''}`}
          aria-pressed={selectedModule === 'all'}
          onClick={() => setSelectedModule('all')}
        >
          <span>All modules</span>
          <span className="chip-tally">{tasks.length}</span>
        </button>
        {MODULES.map((mod) => {
          const count = stats.moduleCounts[mod] ?? 0;
          const active = selectedModule === mod;
          return (
            <button
              key={mod}
              type="button"
              className={`module-chip ${active ? 'is-selected' : ''}`}
              aria-pressed={active}
              onClick={() => setSelectedModule(mod)}
            >
              <span>{mod}</span>
              <span className="chip-tally">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Top summary cards rendered with reusable StatCard components */}
      <div className="stats-grid">
        <StatCard label="Total tasks" value={stats.total} detail={`${stats.dueToday} due today`} />
        <StatCard
          label="Completed"
          value={stats.completed}
          detail={`${stats.completionRate}% completion rate`}
          tone="success"
        />
        <StatCard
          label="Active"
          value={stats.active}
          detail="Active assignments & study sessions"
          tone="accent"
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          detail={stats.overdue > 0 ? 'Needs immediate attention' : 'Everything on track'}
          tone={stats.overdue > 0 ? 'danger' : 'default'}
        />
      </div>

      <div className="dashboard-panels">
        <ModuleProgress
          stats={stats}
          selectedModule={selectedModule}
          onSelectModule={setSelectedModule}
        />
        <WorkloadBreakdown
          total={stats.total}
          byType={stats.byType}
          byPriority={stats.byPriority}
        />
        <UpcomingDeadlines
          upcoming={stats.upcoming}
          todayKey={todayKey}
          currentTime={currentTime}
          onToggleTask={onToggleTask}
          onNavigate={onNavigate}
        />
        <RecentNotesCard
          notes={stats.recentNotes}
          totalNotes={stats.totalNotes}
          selectedModule={selectedModule}
          onNavigate={onNavigate}
        />
      </div>
    </section>
  );
}
