/**
 * Mock workspace data and shared constants aligned with the planned CA2 backend entities.
 * Owner: Feng Kaiduo
 *
 * Task shape: { id, title, module, type, dueDate, time, priority, completed, description }
 * Note shape: { id, title, module, content, updatedAt }
 */
import { addDays } from '../utils/dateUtils.js';

export const MODULES = ['C304', 'C206', 'C339', 'C237', 'General'];

export const PRIORITIES = {
  high: 'High',
  med: 'Medium',
  low: 'Low',
};

// Study sessions share the Task entity using type='study' instead of duplicating calendar records.
export const TASK_TYPES = {
  assignment: 'Assignment',
  study: 'Study Session',
};

/**
 * Generates initial tasks relative to todayKey so overdue, today, upcoming,
 * and completed states are all visible immediately on first load.
 */
export function createInitialTasks(todayKey) {
  return [
    {
      id: 'task-1',
      title: 'Submit C206 sprint retrospective notes',
      module: 'C206',
      type: 'assignment',
      dueDate: addDays(todayKey, -2),
      time: '18:00',
      priority: 'high',
      completed: false,
      description: 'Summarise team blockers, test coverage, and next sprint goals.',
    },
    {
      id: 'task-2',
      title: 'Complete C304 CA1 frontend prototype',
      module: 'C304',
      type: 'assignment',
      dueDate: todayKey,
      time: '17:00',
      priority: 'high',
      completed: false,
      description: 'Verify shared task state across Tasks, Calendar, and Dashboard views.',
    },
    {
      id: 'task-3',
      title: 'Group study session: React props & state',
      module: 'C304',
      type: 'study',
      dueDate: todayKey,
      time: '14:30',
      priority: 'med',
      completed: false,
      description: 'Prepare 3-minute code walkthrough examples for each team member.',
    },
    {
      id: 'task-4',
      title: 'Draft C339 database schema diagram',
      module: 'C339',
      type: 'assignment',
      dueDate: addDays(todayKey, 2),
      time: '23:59',
      priority: 'med',
      completed: false,
      description: 'Outline User, Workspace, Task, and Note entities with foreign keys.',
    },
    {
      id: 'task-5',
      title: 'Revise C237 REST API status codes',
      module: 'C237',
      type: 'study',
      dueDate: addDays(todayKey, 3),
      time: '15:00',
      priority: 'low',
      completed: false,
      description: 'Review 200, 201, 204, 400, 401, and 404 responses for CA2 planning.',
    },
    {
      id: 'task-6',
      title: 'Prepare C304 checkpoint demo slides',
      module: 'C304',
      type: 'assignment',
      dueDate: addDays(todayKey, 5),
      time: '08:00',
      priority: 'high',
      completed: false,
      description: 'Document problem statement, component tree, and planned CA2 endpoints.',
    },
    {
      id: 'task-7',
      title: 'Set up GitHub repo & CRA project structure',
      module: 'C304',
      type: 'assignment',
      dueDate: addDays(todayKey, -3),
      time: '12:00',
      priority: 'med',
      completed: true,
      description: 'Confirm npm start and npm run build work cleanly on all laptops.',
    },
    {
      id: 'task-8',
      title: 'Review C206 user story acceptance criteria',
      module: 'C206',
      type: 'study',
      dueDate: addDays(todayKey, -1),
      time: '16:00',
      priority: 'low',
      completed: true,
      description: 'Checked edge cases for empty states and form validation feedback.',
    },
  ];
}

/**
 * Generates sample module revision notes for the Notes view.
 */
export function createInitialNotes(todayKey) {
  return [
    {
      id: 'note-1',
      title: 'React state & lifting props revision',
      module: 'C304',
      content:
        'Keep shared state (tasks and notes) in App.jsx so Tasks, Calendar, Notes, and Dashboard stay synchronised.\n\nUse map() for immutable updates and filter() for search and deletion.',
      updatedAt: todayKey,
    },
    {
      id: 'note-2',
      title: 'Planned CA2 REST endpoints checklist',
      module: 'C304',
      content:
        'Core routes to implement in CA2:\n- GET /api/workspaces/:wid/tasks\n- POST /api/workspaces/:wid/tasks\n- PATCH /api/workspaces/:wid/tasks/:id\n- DELETE /api/workspaces/:wid/tasks/:id',
      updatedAt: addDays(todayKey, -1),
    },
    {
      id: 'note-3',
      title: 'Agile sprint review questions',
      module: 'C206',
      content:
        '1. Which user flow still feels unclear to a first-time student?\n2. Do all forms show clear validation feedback before submitting?\n3. Are empty states actionable?',
      updatedAt: addDays(todayKey, -2),
    },
    {
      id: 'note-4',
      title: 'Normalisation & entity keys reminder',
      module: 'C339',
      content:
        'A study session shares the Task entity using a type field ("assignment" or "study") instead of duplicating calendar tables.',
      updatedAt: addDays(todayKey, -3),
    },
  ];
}
