import assert from 'node:assert/strict';
import test from 'node:test';
import { computeDashboardStats } from '../src/utils/dashboardUtils.js';
import { validateNote } from '../src/utils/noteUtils.js';
import {
  filterTasks,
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

test('filterTasks supports search, module, priority, and status including overdue', () => {
  const today = '2026-12-02';
  assert.deepEqual(
    filterTasks(sampleTasks, { search: 'props', module: 'all', priority: 'all', status: 'all' }, today).map(
      (t) => t.id
    ),
    ['3']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { search: '', module: 'C304', priority: 'all', status: 'pending' }, today).map(
      (t) => t.id
    ),
    ['3']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { search: '', module: 'all', priority: 'all', status: 'overdue' }, today).map(
      (t) => t.id
    ),
    ['1']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { search: '', module: 'all', priority: 'high', status: 'all' }, today).map(
      (t) => t.id
    ),
    ['1']
  );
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
