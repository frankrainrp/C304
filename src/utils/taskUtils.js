/**
 * Pure task filtering, sorting, and validation helpers.
 * Original shared utility collection: Feng Kaiduo
 * Task utility maintenance responsibility: Zheng Chengchao
 */
import { MODULES, PRIORITIES, TASK_TYPES } from '../data/mockData.js';
import { getTaskDeadlineStatus, isValidDateKey, isValidTime } from './dateUtils.js';

const PRIORITY_RANK = { high: 0, med: 1, low: 2 };

export const TASK_TITLE_MAX_LENGTH = 100;
export const TASK_DESCRIPTION_MAX_LENGTH = 500;

/**
 * Returns a new sorted array without mutating the input:
 * 1. Active tasks before completed tasks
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
 * Returns a new sorted array using the selected Tasks view order.
 */
export function sortTasks(tasks, sortBy = 'deadline') {
  if (sortBy === 'priority') {
    return [...tasks].sort((a, b) => {
      const priorityCompare = (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3);
      if (priorityCompare !== 0) return priorityCompare;
      return a.title.localeCompare(b.title);
    });
  }

  if (sortBy === 'title-asc') {
    return [...tasks].sort((a, b) => a.title.localeCompare(b.title));
  }

  if (sortBy === 'title-desc') {
    return [...tasks].sort((a, b) => b.title.localeCompare(a.title));
  }

  return sortTasksByDeadline(tasks);
}

/**
 * Filters tasks by search text, module, priority, and completion/overdue status.
 */
export function filterTasks(tasks, filters, todayKey, currentTime) {
  const query = (filters.search || '').trim().toLowerCase();

  return tasks.filter((task) => {
    if (filters.module && filters.module !== 'all' && task.module !== filters.module) {
      return false;
    }
    if (filters.priority && filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    const status = getTaskDeadlineStatus(task, todayKey, currentTime);

    if (filters.status === 'active' && status === 'completed') {
      return false;
    }
    if (filters.status !== 'all' && filters.status !== 'active' && filters.status !== status) {
      return false;
    }
    if (query) {
      const haystack = `${task.title || ''} ${task.module || ''} ${task.description || ''}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Derives sidebar counts from the same status calculation used by filters and cards.
 */
export function getTaskStatusCounts(tasks, todayKey, currentTime) {
  return tasks.reduce(
    (counts, task) => {
      const status = getTaskDeadlineStatus(task, todayKey, currentTime);
      counts.all += 1;

      if (status === 'completed') {
        counts.completed += 1;
      } else {
        counts.active += 1;

        if (status === 'pending') counts.pending += 1;
        if (status === 'dueToday') counts.dueToday += 1;
        if (status === 'overdue') counts.overdue += 1;
      }

      return counts;
    },
    { all: 0, active: 0, pending: 0, dueToday: 0, overdue: 0, completed: 0 }
  );
}

/**
 * Validates a task or study session draft and returns field-level error messages.
 * An empty object indicates the draft is valid.
 */
export function validateTask(draft) {
  const errors = {};
  const title = String(draft.title || '');
  const description = String(draft.description || '');
  const dueDate = String(draft.dueDate || '').trim();
  const time = String(draft.time || '').trim();

  if (!title.trim()) {
    errors.title = 'Enter a task title.';
  } else if (title.length > TASK_TITLE_MAX_LENGTH) {
    errors.title = `Keep the title within ${TASK_TITLE_MAX_LENGTH} characters.`;
  }

  if (description.length > TASK_DESCRIPTION_MAX_LENGTH) {
    errors.description = `Keep the description within ${TASK_DESCRIPTION_MAX_LENGTH} characters.`;
  }

  if (!MODULES.includes(draft.module)) {
    errors.module = 'Select a valid module.';
  }

  if (!Object.keys(PRIORITIES).includes(draft.priority)) {
    errors.priority = 'Select a valid priority.';
  }

  if (!Object.keys(TASK_TYPES).includes(draft.type)) {
    errors.type = 'Select a valid task type.';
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
