import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeDashboardStats,
  getModuleTaskCounts,
  getRecentNotes,
} from '../src/utils/dashboardUtils.js';

const sampleTasks = [
  {
    id: 't1',
    title: 'Submit C304 checkpoint',
    module: 'C304',
    type: 'assignment',
    dueDate: '2026-12-01',
    time: '18:00',
    priority: 'high',
    completed: false,
    description: 'Overdue assignment',
  },
  {
    id: 't2',
    title: 'Study React hooks',
    module: 'C304',
    type: 'study',
    dueDate: '2026-12-02',
    time: '17:00',
    priority: 'med',
    completed: false,
    description: 'Due later today',
  },
  {
    id: 't3',
    title: 'Finish C304 wireframe',
    module: 'C304',
    type: 'assignment',
    dueDate: '2026-11-30',
    time: '10:00',
    priority: 'low',
    completed: true,
    description: 'Completed earlier',
  },
  {
    id: 't4',
    title: 'Revise C206 sprint goals',
    module: 'C206',
    type: 'study',
    dueDate: '2026-12-05',
    time: '15:00',
    priority: 'high',
    completed: false,
    description: 'Upcoming study block',
  },
];

const sampleNotes = [
  { id: 'n1', title: 'Old note', module: 'C304', content: 'A', updatedAt: '2026-11-28' },
  { id: 'n2', title: 'Newest C206', module: 'C206', content: 'B', updatedAt: '2026-12-02' },
  { id: 'n3', title: 'Mid C304', module: 'C304', content: 'C', updatedAt: '2026-12-01' },
  { id: 'n4', title: 'Latest C304', module: 'C304', content: 'D', updatedAt: '2026-12-02' },
];

test('computeDashboardStats handles empty arrays safely without division by zero', () => {
  const stats = computeDashboardStats([], [], '2026-12-02', '12:00');
  assert.equal(stats.total, 0);
  assert.equal(stats.completed, 0);
  assert.equal(stats.active, 0);
  assert.equal(stats.completionRate, 0);
  assert.deepEqual(stats.upcoming, []);
  assert.deepEqual(stats.byModule, []);
  assert.deepEqual(stats.recentNotes, []);
  assert.equal(stats.totalNotes, 0);
});

test('computeDashboardStats scopes KPIs, breakdowns, and notes to selected module while keeping byModule', () => {
  const stats = computeDashboardStats(sampleTasks, sampleNotes, '2026-12-02', '13:00', 'C304');
  assert.equal(stats.selectedModule, 'C304');
  assert.equal(stats.total, 3);
  assert.equal(stats.completed, 1);
  assert.equal(stats.active, 2);
  assert.equal(stats.overdue, 1);
  assert.equal(stats.dueToday, 1);
  assert.equal(stats.pending, 0);
  assert.equal(stats.completionRate, 33);
  assert.equal(stats.totalNotes, 3);
  assert.deepEqual(
    stats.upcoming.map((t) => t.id),
    ['t1', 't2']
  );
  // Workspace-wide module breakdown stays available for module switching.
  assert.equal(stats.byModule.length, 2);
  assert.deepEqual(stats.byType, {
    assignment: { total: 2, completed: 1, active: 1 },
    study: { total: 1, completed: 0, active: 1 },
  });
  assert.deepEqual(stats.byPriority, {
    high: { total: 1, active: 1 },
    med: { total: 1, active: 1 },
    low: { total: 1, active: 0 },
  });
});

test('getModuleTaskCounts aggregates workspace totals per module', () => {
  assert.deepEqual(getModuleTaskCounts(sampleTasks), { C304: 3, C206: 1 });
});

test('getRecentNotes sorts newest-first and respects the limit without mutating input', () => {
  const originalOrder = sampleNotes.map((n) => n.id);
  const recent = getRecentNotes(sampleNotes, 2);
  assert.equal(recent.length, 2);
  assert.equal(recent[0].updatedAt, '2026-12-02');
  assert.deepEqual(
    sampleNotes.map((n) => n.id),
    originalOrder
  );
});
