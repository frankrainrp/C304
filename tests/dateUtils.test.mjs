import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addDays,
  getMonthGrid,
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

test('addDays, moveMonth, and getMonthGrid cross year and leap boundaries cleanly', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(moveMonth('2026-12-01', 1), '2027-01-01');
  assert.equal(moveMonth('2026-01-01', -1), '2025-12-01');

  const feb2028 = getMonthGrid('2028-02-01');
  assert.equal(feb2028.length % 7, 0);
  assert.ok(feb2028.includes('2028-02-29'));
});

test('isOverdue flags only incomplete tasks with a dueDate earlier than today', () => {
  const today = '2026-12-02';
  assert.equal(isOverdue({ completed: false, dueDate: '2026-12-01' }, today), true);
  assert.equal(isOverdue({ completed: true, dueDate: '2026-12-01' }, today), false);
  assert.equal(isOverdue({ completed: false, dueDate: '2026-12-02' }, today), false);
  assert.equal(isOverdue({ completed: false, dueDate: '' }, today), false);
});
