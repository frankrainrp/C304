/**
 * Pure task & note business logic: sorting, filtering, form validation, and dashboard metrics.
 * Owner: Feng Kaiduo
 */
import { isOverdue, isValidDateKey, isValidTime } from './dateUtils.js';

const PRIORITY_RANK = { high: 0, med: 1, low: 2 };

/**
 * Returns a new sorted array without mutating the input:
 * 1. Pending tasks before completed tasks
 * 2. Earlier due dates first (undated tasks placed last)
 * 3. Earlier times first
 * 4. Higher priority first, then alphabetical by title
 */
export function sortTasksByDeadline(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return Number(a.completed) - Number(b.completed);
    }
    const dateCompare = (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
    if (dateCompare !== 0) return dateCompare;

    const timeCompare = (a.time || '99:99').localeCompare(b.time || '99:99');
    if (timeCompare !== 0) return timeCompare;

    const priorityCompare = (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3);
    if (priorityCompare !== 0) return priorityCompare;

    return a.title.localeCompare(b.title);
  });
}

/**
 * Filters tasks by search text, module, priority, and completion/overdue status.
 */
export function filterTasks(tasks, filters, todayKey) {
  const query = (filters.search || '').trim().toLowerCase();

  return tasks.filter((task) => {
    if (filters.module && filters.module !== 'all' && task.module !== filters.module) {
      return false;
    }
    if (filters.priority && filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    if (filters.status === 'pending' && task.completed) {
      return false;
    }
    if (filters.status === 'completed' && !task.completed) {
      return false;
    }
    if (filters.status === 'overdue' && !isOverdue(task, todayKey)) {
      return false;
    }
    if (query) {
      const haystack = `${task.title} ${task.module} ${task.description}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Validates a task or study session draft and returns field-level error messages.
 * An empty object indicates the draft is valid.
 */
export function validateTask(draft) {
  const errors = {};
  const title = (draft.title || '').trim();
  const dueDate = (draft.dueDate || '').trim();
  const time = (draft.time || '').trim();

  if (!title) {
    errors.title = 'Enter a task title.';
  }
  // Study sessions appear on the calendar, so a date is mandatory for type='study'.
  if (draft.type === 'study' && !dueDate) {
    errors.dueDate = 'Select a date for a study session.';
  } else if (dueDate && !isValidDateKey(dueDate)) {
    errors.dueDate = 'Enter a valid date (YYYY-MM-DD).';
  }
  if (time) {
    if (!dueDate) {
      errors.time = 'Choose a due date before setting a time.';
    } else if (!isValidTime(time)) {
      errors.time = 'Enter a valid 24-hour time (HH:MM).';
    }
  }

  return errors;
}

/**
 * Validates a plain-text note draft and returns field-level error messages.
 */
export function validateNote(draft) {
  const errors = {};
  if (!(draft.title || '').trim()) {
    errors.title = 'Enter a note title.';
  }
  if (!(draft.content || '').trim()) {
    errors.content = 'Enter some revision notes before saving.';
  }
  return errors;
}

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
