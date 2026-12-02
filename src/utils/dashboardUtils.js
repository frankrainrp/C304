/**
 * Pure Dashboard statistics and calculation helpers.
 * Logic moved from the original shared utility collection by Feng Kaiduo.
 * Dashboard maintenance responsibility: Feng Kaiduo
 */
import { isOverdue } from './dateUtils.js';
import { sortTasksByDeadline } from './taskUtils.js';

/**
 * Derives all Dashboard summary metrics from the shared tasks and notes arrays,
 * ensuring metrics never go out of sync with edits in other views.
 */
export function computeDashboardStats(tasks, notes, todayKey) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const overdue = tasks.filter((task) => isOverdue(task, todayKey)).length;
  const dueToday = tasks.filter((task) => !task.completed && task.dueDate === todayKey).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Show the top 5 pending tasks ordered by earliest deadline.
  const upcoming = sortTasksByDeadline(tasks.filter((task) => !task.completed)).slice(0, 5);

  // Aggregate total and completed counts per module using reduce().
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

  return {
    total,
    completed,
    pending,
    overdue,
    dueToday,
    completionRate,
    upcoming,
    byModule,
    totalNotes: notes.length,
  };
}
