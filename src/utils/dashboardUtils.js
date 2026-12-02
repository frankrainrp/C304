/**
 * Pure Dashboard statistics, workload breakdown, and note summary helpers.
 * Logic moved from the original shared utility collection by Feng Kaiduo.
 * Dashboard maintenance responsibility: Feng Kaiduo
 */
import { getTaskDeadlineStatus } from './dateUtils.js';
import { sortTasksByDeadline } from './taskUtils.js';

/**
 * Counts total tasks per module across the workspace for filter chip tallies.
 */
export function getModuleTaskCounts(tasks) {
  return tasks.reduce((counts, task) => {
    const key = task.module || 'General';
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {});
}

/**
 * Returns the most recently updated notes sorted newest-first without mutating the input.
 */
export function getRecentNotes(notes, limit = 3) {
  return [...notes]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, limit);
}

/**
 * Derives all Dashboard summary metrics from the shared tasks and notes arrays.
 * Supports optional module scoping while preserving workspace-wide byModule progress.
 */
export function computeDashboardStats(
  tasks,
  notes,
  todayKey,
  currentTime,
  moduleFilter = 'all'
) {
  const activeScope = moduleFilter && moduleFilter !== 'all' ? moduleFilter : 'all';
  const scopedTasks =
    activeScope === 'all' ? tasks : tasks.filter((task) => task.module === activeScope);
  const scopedNotes =
    activeScope === 'all' ? notes : notes.filter((note) => note.module === activeScope);

  const total = scopedTasks.length;
  const completed = scopedTasks.filter((task) => task.completed).length;
  const active = total - completed;
  const pending = scopedTasks.filter(
    (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'pending'
  ).length;
  const overdue = scopedTasks.filter(
    (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'overdue'
  ).length;
  const dueToday = scopedTasks.filter(
    (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'dueToday'
  ).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Show the top 5 active tasks in the current scope ordered by earliest deadline.
  const upcoming = sortTasksByDeadline(scopedTasks.filter((task) => !task.completed)).slice(0, 5);

  // Keep per-module progress across all workspace tasks so module switching stays informative.
  const moduleMap = tasks.reduce((acc, task) => {
    const key = task.module || 'General';
    const entry = acc.get(key) ?? { module: key, total: 0, completed: 0 };
    entry.total += 1;
    if (task.completed) entry.completed += 1;
    acc.set(key, entry);
    return acc;
  }, new Map());

  const byModule = [...moduleMap.values()].map((entry) => ({
    ...entry,
    percent: entry.total === 0 ? 0 : Math.round((entry.completed / entry.total) * 100),
  }));

  // Aggregate assignment vs study session counts within the active scope.
  const byType = scopedTasks.reduce(
    (acc, task) => {
      const key = task.type === 'study' ? 'study' : 'assignment';
      acc[key].total += 1;
      if (task.completed) {
        acc[key].completed += 1;
      } else {
        acc[key].active += 1;
      }
      return acc;
    },
    {
      assignment: { total: 0, completed: 0, active: 0 },
      study: { total: 0, completed: 0, active: 0 },
    }
  );

  // Aggregate priority distribution within the active scope.
  const byPriority = scopedTasks.reduce(
    (acc, task) => {
      const key = acc[task.priority] ? task.priority : 'med';
      acc[key].total += 1;
      if (!task.completed) acc[key].active += 1;
      return acc;
    },
    {
      high: { total: 0, active: 0 },
      med: { total: 0, active: 0 },
      low: { total: 0, active: 0 },
    }
  );

  return {
    selectedModule: activeScope,
    total,
    completed,
    active,
    pending,
    overdue,
    dueToday,
    completionRate,
    upcoming,
    byModule,
    byType,
    byPriority,
    moduleCounts: getModuleTaskCounts(tasks),
    recentNotes: getRecentNotes(scopedNotes, 3),
    totalNotes: scopedNotes.length,
  };
}
