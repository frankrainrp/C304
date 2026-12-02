/**
 * Pure Dashboard statistics and calculation helpers.
 * Logic moved from the original shared utility collection by Feng Kaiduo.
 * Dashboard maintenance responsibility: Feng Kaiduo
 */
import { getTaskDeadlineStatus } from './dateUtils.js';
import { sortTasksByDeadline } from './taskUtils.js';

/**
 * Derives all Dashboard summary metrics from the shared tasks and notes arrays,
 * ensuring metrics never go out of sync with edits in other views.
 */
export function computeDashboardStats(tasks, notes, todayKey, currentTime) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;
  const pending = tasks.filter(
    (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'pending'
  ).length;
  const overdue = tasks.filter(
    (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'overdue'
  ).length;
  const dueToday = tasks.filter(
    (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'dueToday'
  ).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Show the top 5 active tasks ordered by earliest deadline.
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
    active,
    pending,
    overdue,
    dueToday,
    completionRate,
    upcoming,
    byModule,
    totalNotes: notes.length,
  };
}
