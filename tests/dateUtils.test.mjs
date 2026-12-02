import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addDays,
  getCurrentTimeKey,
  getMonthGrid,
  getTaskDeadlineStatus,
  getTodayKey,
  isOverdue,
  isValidDateKey,
  isValidTime,
  moveMonth,
} from '../src/utils/dateUtils.js';

test('getTodayKey and isValidDateKey handle civil dates and leap years', () => {
  assert.equal(getTodayKey(new Date(2026, 11, 2, 10, 30)), '2026-12-02');
  assert.equal(isValidDateKey('2028-02-29'), true);
  assert.equal(isValidDateKey('2026-02-29'), false);
  assert.equal(isValidDateKey('2026-13-01'), false);
  assert.equal(isValidDateKey('0000-01-01'), false);
});

test('isValidTime validates 24-hour HH:MM values', () => {
  assert.equal(isValidTime('08:00'), true);
  assert.equal(isValidTime('23:59'), true);
  assert.equal(isValidTime('24:00'), false);
  assert.equal(isValidTime('9:30'), false);
});

test('getCurrentTimeKey formats a local Date as HH:MM', () => {
  assert.equal(getCurrentTimeKey(new Date(2026, 11, 2, 9, 5)), '09:05');
  assert.equal(getCurrentTimeKey(new Date(2026, 11, 2, 23, 59)), '23:59');
});

test('addDays, moveMonth, and getMonthGrid cross year and leap boundaries cleanly', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2028-02-29', 1), '2028-03-01');
  assert.equal(moveMonth('2026-12-01', 1), '2027-01-01');
  assert.equal(moveMonth('2026-01-01', -1), '2025-12-01');

  const feb2028 = getMonthGrid('2028-02-01');
  assert.equal(feb2028.length % 7, 0);
  assert.ok(feb2028.includes('2028-02-29'));
});

test('getMonthGrid includes the correct adjacent-month dates', () => {
  const december2026 = getMonthGrid('2026-12-01');
  assert.equal(december2026.length, 35);
  assert.equal(december2026[0], '2026-11-30');
  assert.equal(december2026[december2026.length - 1], '2027-01-03');

  const january2027 = getMonthGrid('2027-01-01');
  assert.equal(january2027.length, 35);
  assert.equal(january2027[0], '2026-12-28');
  assert.equal(january2027[january2027.length - 1], '2027-01-31');

  const february2028 = getMonthGrid('2028-02-01');
  assert.equal(february2028[0], '2028-01-31');
  assert.equal(february2028[february2028.length - 1], '2028-03-05');

  const march2026 = getMonthGrid('2026-03-01');
  assert.equal(march2026.length, 42);
  assert.equal(march2026[0], '2026-02-23');
  assert.equal(march2026[march2026.length - 1], '2026-04-05');
});

test('deadline status handles past, future, today, completed, and undated tasks', () => {
  const today = '2026-12-02';
  const time = '14:00';

  assert.equal(getTaskDeadlineStatus({ completed: false, dueDate: '2026-12-01' }, today, time), 'overdue');
  assert.equal(getTaskDeadlineStatus({ completed: false, dueDate: '2026-12-03' }, today, time), 'pending');
  assert.equal(getTaskDeadlineStatus({ completed: false, dueDate: '' }, today, time), 'pending');
  assert.equal(getTaskDeadlineStatus({ completed: false, dueDate: today, time: '' }, today, time), 'dueToday');
  assert.equal(getTaskDeadlineStatus({ completed: false, dueDate: today, time: '' }, today, '23:59'), 'dueToday');
  assert.equal(getTaskDeadlineStatus({ completed: true, dueDate: '2026-12-01' }, today, time), 'completed');
});

test('a timed task becomes overdue only after its exact deadline minute', () => {
  const task = { completed: false, dueDate: '2026-12-02', time: '14:00' };

  assert.equal(isOverdue(task, '2026-12-02', '13:59'), false);
  assert.equal(isOverdue(task, '2026-12-02', '14:00'), false);
  assert.equal(isOverdue(task, '2026-12-02', '14:01'), true);
  assert.equal(isOverdue({ ...task, completed: true }, '2026-12-02', '14:01'), false);
  assert.equal(isOverdue({ ...task, dueDate: '' }, '2026-12-02', '14:01'), false);
});
