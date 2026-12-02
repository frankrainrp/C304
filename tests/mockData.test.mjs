import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialNotes, createInitialTasks, MODULES } from '../src/data/mockData.js';
import { isOverdue, isValidDateKey, isValidTime } from '../src/utils/dateUtils.js';

test('createInitialTasks matches README schema and covers overdue, today, upcoming, and done states', () => {
  const today = '2026-12-02';
  const tasks = createInitialTasks(today);

  assert.ok(tasks.length >= 6);
  const ids = new Set(tasks.map((t) => t.id));
  assert.equal(ids.size, tasks.length);

  for (const task of tasks) {
    assert.equal(typeof task.title, 'string');
    assert.ok(task.title.length > 0);
    assert.ok(MODULES.includes(task.module));
    assert.ok(['assignment', 'study'].includes(task.type));
    assert.ok(['high', 'med', 'low'].includes(task.priority));
    assert.equal(typeof task.completed, 'boolean');
    if (task.dueDate) assert.equal(isValidDateKey(task.dueDate), true);
    if (task.time) assert.equal(isValidTime(task.time), true);
  }

  assert.ok(tasks.some((t) => isOverdue(t, today)), 'includes at least one overdue task');
  assert.ok(tasks.some((t) => !t.completed && t.dueDate === today), 'includes a task due today');
  assert.ok(tasks.some((t) => !t.completed && t.dueDate > today), 'includes an upcoming task');
  assert.ok(tasks.some((t) => t.completed), 'includes at least one completed task');
});

test('createInitialNotes matches README schema with unique IDs and valid modules', () => {
  const today = '2026-12-02';
  const notes = createInitialNotes(today);

  assert.ok(notes.length >= 3);
  const ids = new Set(notes.map((n) => n.id));
  assert.equal(ids.size, notes.length);

  for (const note of notes) {
    assert.ok(note.title.length > 0);
    assert.ok(MODULES.includes(note.module));
    assert.ok(note.content.length > 0);
    assert.equal(isValidDateKey(note.updatedAt), true);
  }
});
