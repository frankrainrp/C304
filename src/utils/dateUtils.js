/**
 * Pure date and calendar helper functions using local YYYY-MM-DD civil date keys.
 * Owner: Feng Kaiduo
 */

/** Formats a JavaScript Date object as a local YYYY-MM-DD string. */
export function getTodayKey(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses a YYYY-MM-DD key at local noon (12:00) to avoid midnight timezone shifts. */
export function parseDateKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(0);
  date.setHours(12, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date;
}

/** Checks that a string matches YYYY-MM-DD and represents a real calendar date (including leap days). */
export function isValidDateKey(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || key.startsWith('0000')) {
    return false;
  }
  return getTodayKey(parseDateKey(key)) === key;
}

/** Validates 24-hour HH:MM time format (00:00 to 23:59). */
export function isValidTime(time) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

/** Formats a JavaScript Date object as a local 24-hour HH:MM string. */
export function getCurrentTimeKey(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/** Returns a new YYYY-MM-DD key shifted by the given number of days. */
export function addDays(key, offset) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + offset);
  return getTodayKey(date);
}

/** Formats a YYYY-MM-DD key for display using Singapore English locale conventions. */
export function formatDisplayDate(key, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!key || !isValidDateKey(key)) {
    return 'No due date';
  }
  return new Intl.DateTimeFormat('en-SG', options).format(parseDateKey(key));
}

/** Shifts a month key (YYYY-MM-01) forward or backward by `offset` months. */
export function moveMonth(monthKey, offset) {
  const date = parseDateKey(monthKey);
  date.setMonth(date.getMonth() + offset, 1);
  return getTodayKey(date);
}

/**
 * Builds a Monday-first 7-column array of YYYY-MM-DD keys covering the full month,
 * including leading days from the previous month and trailing days from the next month.
 */
export function getMonthGrid(monthKey) {
  const firstDay = parseDateKey(monthKey);
  firstDay.setDate(1);
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6.
  const leadingDays = (firstDay.getDay() + 6) % 7;

  const lastDay = parseDateKey(moveMonth(monthKey, 1));
  lastDay.setDate(0);
  const totalCells = Math.ceil((leadingDays + lastDay.getDate()) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const cellDate = new Date(firstDay);
    cellDate.setDate(1 - leadingDays + index);
    return getTodayKey(cellDate);
  });
}

/**
 * Returns the task's mutually exclusive deadline status using local date and time keys.
 * Active is an umbrella filter for every status except completed.
 */
export function getTaskDeadlineStatus(task, todayKey, currentTime = getCurrentTimeKey()) {
  if (task.completed) {
    return 'completed';
  }

  if (!task.dueDate || task.dueDate > todayKey) {
    return 'pending';
  }

  if (task.dueDate < todayKey) {
    return 'overdue';
  }

  if (task.time && task.time < currentTime) {
    return 'overdue';
  }

  return 'dueToday';
}

/** A completed or undated task is never overdue. */
export function isOverdue(task, todayKey, currentTime = getCurrentTimeKey()) {
  return getTaskDeadlineStatus(task, todayKey, currentTime) === 'overdue';
}
