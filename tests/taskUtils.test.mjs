import assert from 'node:assert/strict';
import test from 'node:test';
import { computeDashboardStats } from '../src/utils/dashboardUtils.js';
import { validateNote } from '../src/utils/noteUtils.js';
import {
  filterTasks,
  getTaskStatusCounts,
  sortTasks,
  sortTasksByDeadline,
  validateTask,
} from '../src/utils/taskUtils.js';

const sampleTasks = [
  {
    id: '1',
    title: 'Overdue report',
    module: 'C206',
    type: 'assignment',
    dueDate: '2026-11-30',
    time: '18:00',
    priority: 'high',
    completed: false,
    description: 'Draft sprint notes',
  },
  {
    id: '2',
    title: 'Completed task',
    module: 'C304',
    type: 'assignment',
    dueDate: '2026-11-29',
    time: '10:00',
    priority: 'med',
    completed: true,
    description: 'Initial setup',
  },
  {
    id: '3',
    title: 'Study session today',
    module: 'C304',
    type: 'study',
    dueDate: '2026-12-02',
    time: '14:00',
    priority: 'low',
    completed: false,
    description: 'Props and state',
  },
  {
    id: '4',
    title: 'Undated backlog item',
    module: 'C339',
    type: 'assignment',
    dueDate: '',
    time: '',
    priority: 'med',
    completed: false,
    description: 'Read notes',
  },
];

test('sortTasksByDeadline orders pending dated tasks before undated and completed tasks', () => {
  const ordered = sortTasksByDeadline(sampleTasks).map((t) => t.id);
  assert.deepEqual(ordered, ['1', '3', '4', '2']);
});

test('filterTasks searches title, module, and description without case or surrounding-space differences', () => {
  const today = '2026-12-02';
  assert.deepEqual(
    filterTasks(sampleTasks, { search: '  PROPS  ', module: 'all', priority: 'all', status: 'all' }, today, '13:00').map(
      (t) => t.id
    ),
    ['3']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { search: 'c304', module: 'all', priority: 'all', status: 'all' }, today, '13:00').map(
      (t) => t.id
    ),
    ['2', '3']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { search: 'SPRINT NOTES', module: 'all', priority: 'all', status: 'all' }, today, '13:00').map(
      (t) => t.id
    ),
    ['1']
  );
});

test('filterTasks combines search, module, priority, and status', () => {
  const filters = { search: 'props', module: 'C304', priority: 'low', status: 'dueToday' };

  assert.deepEqual(
    filterTasks(sampleTasks, filters, '2026-12-02', '13:00').map((task) => task.id),
    ['3']
  );
});

test('Active includes every incomplete task while Pending excludes due-today and overdue tasks', () => {
  const baseFilters = { search: '', module: 'all', priority: 'all' };

  assert.deepEqual(
    filterTasks(sampleTasks, { ...baseFilters, status: 'active' }, '2026-12-02', '13:00').map((task) => task.id),
    ['1', '3', '4']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { ...baseFilters, status: 'pending' }, '2026-12-02', '13:00').map((task) => task.id),
    ['4']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { ...baseFilters, status: 'dueToday' }, '2026-12-02', '13:00').map((task) => task.id),
    ['3']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { ...baseFilters, status: 'overdue' }, '2026-12-02', '15:00').map((task) => task.id),
    ['1', '3']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { ...baseFilters, status: 'completed' }, '2026-12-02', '15:00').map((task) => task.id),
    ['2']
  );
});

test('getTaskStatusCounts uses the same status definitions as filtering', () => {
  assert.deepEqual(getTaskStatusCounts(sampleTasks, '2026-12-02', '13:00'), {
    all: 4,
    active: 3,
    pending: 1,
    dueToday: 1,
    overdue: 1,
    completed: 1,
  });
});

test('sortTasks supports all selected orders without mutating the original array', () => {
  const originalOrder = sampleTasks.map((task) => task.id);

  assert.deepEqual(sortTasks(sampleTasks, 'deadline').map((task) => task.id), ['1', '3', '4', '2']);
  assert.deepEqual(sortTasks(sampleTasks, 'priority').map((task) => task.id), ['1', '2', '4', '3']);
  assert.deepEqual(sortTasks(sampleTasks, 'title-asc').map((task) => task.id), ['2', '1', '3', '4']);
  assert.deepEqual(sortTasks(sampleTasks, 'title-desc').map((task) => task.id), ['4', '3', '1', '2']);
  assert.deepEqual(sampleTasks.map((task) => task.id), originalOrder);
});

function validTask(overrides = {}) {
  return {
    title: 'Build UI',
    description: 'Complete the assigned interface.',
    module: 'C304',
    type: 'assignment',
    dueDate: '2026-12-07',
    time: '08:00',
    priority: 'med',
    ...overrides,
  };
}

test('validateTask rejects empty and whitespace-only titles', () => {
  assert.ok(validateTask(validTask({ title: '' })).title);
  assert.ok(validateTask(validTask({ title: '   ' })).title);
});

test('validateTask accepts 99 and 100 title characters and rejects 101', () => {
  assert.equal(validateTask(validTask({ title: 'a'.repeat(99) })).title, undefined);
  assert.equal(validateTask(validTask({ title: 'a'.repeat(100) })).title, undefined);
  assert.ok(validateTask(validTask({ title: 'a'.repeat(101) })).title);
});

test('validateTask accepts 499 and 500 description characters and rejects 501', () => {
  assert.equal(validateTask(validTask({ description: 'a'.repeat(499) })).description, undefined);
  assert.equal(validateTask(validTask({ description: 'a'.repeat(500) })).description, undefined);
  assert.ok(validateTask(validTask({ description: 'a'.repeat(501) })).description);
});

test('validateTask requires a study date but allows assignment deadlines to be empty or past', () => {
  assert.ok(validateTask(validTask({ type: 'study', dueDate: '', time: '' })).dueDate);
  assert.deepEqual(validateTask(validTask({ dueDate: '', time: '' })), {});
  assert.deepEqual(validateTask(validTask({ dueDate: '2020-01-01', time: '' })), {});
});

test('validateTask rejects unsupported module, priority, and task type values', () => {
  assert.ok(validateTask(validTask({ module: 'C999' })).module);
  assert.ok(validateTask(validTask({ priority: 'urgent' })).priority);
  assert.ok(validateTask(validTask({ type: 'meeting' })).type);
});

test('validateTask rejects invalid dates, invalid times, and time without a date', () => {
  assert.ok(validateTask(validTask({ dueDate: '2026-02-29', time: '' })).dueDate);
  assert.ok(validateTask(validTask({ time: '24:00' })).time);
  assert.ok(validateTask(validTask({ dueDate: '', time: '14:00' })).time);
});

test('validateNote keeps the existing required title and content rules', () => {

  assert.deepEqual(validateNote({ title: 'Summary', content: 'Key points' }), {});
  assert.ok(validateNote({ title: '', content: '' }).title);
  assert.ok(validateNote({ title: '', content: '' }).content);
});

test('computeDashboardStats derives counts, rates, upcoming tasks, and module progress', () => {
  const stats = computeDashboardStats(sampleTasks, [{ id: 'n1' }, { id: 'n2' }], '2026-12-02', '13:00');
  assert.equal(stats.total, 4);
  assert.equal(stats.completed, 1);
  assert.equal(stats.active, 3);
  assert.equal(stats.pending, 1);
  assert.equal(stats.overdue, 1);
  assert.equal(stats.dueToday, 1);
  assert.equal(stats.completionRate, 25);
  assert.equal(stats.totalNotes, 2);
  assert.deepEqual(
    stats.upcoming.map((t) => t.id),
    ['1', '3', '4']
  );
  const c304 = stats.byModule.find((m) => m.module === 'C304');
  assert.deepEqual(c304, { module: 'C304', total: 2, completed: 1, percent: 50 });
});
