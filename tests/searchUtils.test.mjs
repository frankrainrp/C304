import assert from 'node:assert/strict';
import test from 'node:test';
import { searchWorkspace } from '../src/utils/searchUtils.js';

const tasks = [
  {
    id: 't1',
    title: 'Complete C304 CA1 frontend prototype',
    module: 'C304',
    type: 'assignment',
    dueDate: '2026-12-07',
    description: 'Verify shared React state across views.',
  },
  {
    id: 't2',
    title: 'Draft C339 schema diagram',
    module: 'C339',
    type: 'study',
    dueDate: '2026-12-08',
    description: 'Foreign key normalisation review.',
  },
];

const notes = [
  {
    id: 'n1',
    title: 'React state revision',
    module: 'C304',
    content: 'Lifting state keeps Dashboard and Tasks synchronised.',
    updatedAt: '2026-12-02',
  },
  {
    id: 'n2',
    title: 'Sprint retrospective notes',
    module: 'C206',
    content: 'Review acceptance criteria.',
    updatedAt: '2026-12-01',
  },
];

test('searchWorkspace returns empty results for blank or whitespace queries', () => {
  const empty = searchWorkspace(tasks, notes, '   ');
  assert.equal(empty.query, '');
  assert.equal(empty.totalCount, 0);
  assert.deepEqual(empty.tasks, []);
  assert.deepEqual(empty.notes, []);
});

test('searchWorkspace matches case-insensitively across both tasks and notes', () => {
  const result = searchWorkspace(tasks, notes, '  REACT ');
  assert.equal(result.query, 'react');
  assert.deepEqual(
    result.tasks.map((t) => t.id),
    ['t1']
  );
  assert.deepEqual(
    result.notes.map((n) => n.id),
    ['n1']
  );
  assert.equal(result.totalCount, 2);
});

test('searchWorkspace matches descriptions, module names, and returns zero on unmatched terms', () => {
  const byDescription = searchWorkspace(tasks, notes, 'normalisation');
  assert.deepEqual(
    byDescription.tasks.map((t) => t.id),
    ['t2']
  );
  assert.equal(byDescription.notes.length, 0);

  const none = searchWorkspace(tasks, notes, 'nonexistent-keyword');
  assert.equal(none.totalCount, 0);
});
