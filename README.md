# BiTo — Study Workspace

C304 CA1 — Frontend Solution Proposal and Prototype

Student: Feng Kaiduo · 25031750

Repository: https://github.com/frankrainrp/C304

Live application: https://c304.vercel.app/

## 1. Setup

Requires Node.js 20 or later and npm.

```sh
npm ci
npm start
npm test
npm run build
```

The project uses React 19, JavaScript and Create React App (`react-scripts` 5.0.1). `npm start` runs the development server; `npm run build` creates the production files in `build/`.

## 2. Problem, users and needs

Polytechnic students manage overlapping assignments, changing timetables and independent study. BiTo brings tasks, study sessions, revision notes and workload summaries into one browser workspace.

The primary users are Singapore polytechnic students, particularly RP students managing several modules. They need to see deadlines, plan study time, find notes by module and review completed and outstanding work.

| User need | BiTo feature |
| --- | --- |
| Prioritise overlapping deadlines | Tasks with dates, priorities, search and filters |
| Plan study time around commitments | Calendar with a selected-day agenda and study sessions |
| Find revision material | Notes organised and searched by module |
| Review progress and workload | Dashboard summaries and module filtering |
| Avoid updating the same task in several places | Shared task records across Tasks, Calendar and Dashboard |

Local reporting describes workload pressure and irregular polytechnic schedules [1, 2]. Research associates time management with learning outcomes [3]. These motivate the planning features; they do not establish that BiTo improves grades. A browser application provides access without a dedicated installation, while React supports reusable components and immediate feedback.

## 3. Features, ownership and navigation

| View | Implemented features | Owner |
| --- | --- | --- |
| Tasks | Add, edit, delete and complete assignments/study sessions; validated form; search; module, priority and status filters; sorting and empty states | Zheng Chengchao |
| Calendar | Monthly navigation, task indicators and selected-day agenda; add study sessions; edit, reschedule, complete and delete shared task records | Zheng Chengchao |
| Notes | Add, edit and delete plain-text revision notes; module categories; search, validation and empty states | Paul Chin |
| Dashboard | Total/completed/active/overdue counts; module scope; completion progress, workload breakdown, upcoming deadlines and recent notes | Feng Kaiduo |

The header switches between these four views through `App` state. Tasks and Calendar update the same records; Dashboard derives its figures from those records. Dashboard module controls change its local `selectedModule` filter.

Header search opens by click or `Ctrl+K`. Results open Tasks, Calendar or Notes according to their type; a dated study session opens Calendar. `Esc` closes search. A delete-undo toast can restore the latest deleted task or note. Feng Kaiduo also contributed this shared navigation, search, undo and state integration.

## 4. Component tree

```text
App
├── Navigation
├── TasksView
│   ├── TaskSummary
│   ├── TaskFilters
│   ├── TaskForm
│   └── TaskList
│       └── TaskCard
├── CalendarView
│   ├── MonthGrid
│   ├── DailyTasks
│   └── TaskForm (reused)
├── NotesView
│   ├── NoteForm
│   └── NoteCard
├── DashboardView
│   ├── StatCard (reused)
│   ├── ModuleProgress
│   ├── WorkloadBreakdown
│   ├── UpcomingDeadlines
│   └── RecentNotesCard
├── GlobalSearchModal
└── UndoToast
```

## 5. State and mock data

`src/App.js` owns the task and note arrays and passes records and update callbacks through props. Forms keep controlled draft inputs in state. Lists render arrays with stable IDs; conditional rendering handles view selection, validation, task statuses and empty/no-result states. Dashboard statistics are derived rather than stored as duplicate state.

`src/data/mockData.js` supplies fictional RP tasks and notes through `createInitialTasks(todayKey)` and `createInitialNotes(todayKey)`. Dates are relative to the local day.

| Record | Current fields |
| --- | --- |
| Task | String id, title, module, type, dueDate, time, priority, completed, description |
| Note | String id, title, module, content, updatedAt |

Task types are `assignment` and `study`. A study session is one task record, shared with Calendar. Edits remain available while navigating but are held in memory and reset on refresh.

## 6. Planned CA2 data entities

| Entity | Planned fields and relationships |
| --- | --- |
| User | id, name, email, password hash |
| Workspace | id, userId, name; belongs to a user |
| Task | id, workspaceId, title, module, type, dueDate, time, priority, completed, description |
| Note | id, workspaceId, title, module, content, updatedAt |

CA2 will add persistent storage, authentication and workspace ownership checks. Dashboard metrics remain derived from task records. Backend implementation is outside CA1.

## 7. Planned CA2 API

| Method | Path | Purpose | Expected data |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Register a user | Name, email, password → user summary |
| POST | `/api/auth/login` | Authenticate | Email, password → authenticated session |
| GET | `/api/workspaces` | Load the user's workspaces | Workspace summary array |
| GET | `/api/workspaces/:wid/tasks` | Retrieve shared task records | Optional date/status filters → task array |
| POST | `/api/workspaces/:wid/tasks` | Create an assignment or study session | Task fields without ID → saved task |
| PATCH | `/api/workspaces/:wid/tasks/:id` | Edit, reschedule or complete a task | Changed fields → updated task |
| DELETE | `/api/workspaces/:wid/tasks/:id` | Delete a task | Record ID → 204 response |
| GET | `/api/workspaces/:wid/notes` | Retrieve notes | Optional module/search filters → note array |
| POST | `/api/workspaces/:wid/notes` | Create a note | Title, module, content → saved note |
| PATCH | `/api/workspaces/:wid/notes/:id` | Update a note | Changed fields → updated note |
| DELETE | `/api/workspaces/:wid/notes/:id` | Delete a note | Record ID → 204 response |

All workspace endpoints will require authentication and ownership checks.

## 8. Individual contribution and improvement

My main feature is the Dashboard. I implemented its module filtering, summary cards, progress, workload, upcoming deadlines and recent-note panels, and contributed shared navigation, workspace search, undo and application integration.

| Contribution | Files |
| --- | --- |
| Dashboard composition and panels | `src/components/dashboard/DashboardView.js`, `StatCard.js`, `ModuleProgress.js`, `WorkloadBreakdown.js`, `UpcomingDeadlines.js`, `RecentNotesCard.js` |
| Navigation, search and undo | `src/components/Navigation.js`, `GlobalSearchModal.js`, `UndoToast.js` |
| Shared state and calculations | `src/App.js`, `src/utils/dashboardUtils.js`, `src/utils/searchUtils.js` |

The Dashboard was improved from workspace-wide figures to module-scoped statistics so students can inspect one module's workload and notes. It filters the shared records and retains the workspace module-progress overview. Commit `73504af` records this improvement; `8a7fd30` separates the Dashboard panels. Commit `d7e4d11` adds workspace search and undo.

Commit `db02969` adds Dashboard and search regression tests. `tests/dashboardUtils.test.mjs` checks module-scoped totals, completion rate, note counts and the retained workspace breakdown, plus empty-data behaviour. This verifies the improvement without duplicating statistics in component state.

The personal ZIP includes `video/C304_CA1_25031750_FengKaiduo.mp4` (2 minutes 49.367 seconds). It explains the Dashboard structure, mock records, module filtering, summary cards, search and shared state/utilities. English captions are included in the video.

## 9. GitHub evidence

Lecturer account `eaint-thiri-khit` is a collaborator with write permission, rechecked through the GitHub API on 5 December 2026.

[GitHub Insights contributor distribution](https://github.com/frankrainrp/C304/graphs/contributors), snapshot captured on 3 December 2026:

| Account | Insights commits |
| --- | ---: |
| ZhengChengchao | 17 |
| frankrainrp | 6 |
| Total | 23 |

These dated statistics exclude merge and empty commits and describe commit activity rather than ownership or effort.

<img src="docs/github_insights_contributors.png" width="640" alt="GitHub Insights snapshot dated 3 December 2026: ZhengChengchao 17 commits and frankrainrp 6 commits">

## 10. Current frontend

<img src="docs/screenshots/desktop-dashboard.png" width="640" alt="Dashboard module scope, task statistics, workload, deadlines and notes">

<details>
<summary>Tasks, Notes and mobile Calendar</summary>

<p>Tasks</p>
<img src="docs/screenshots/desktop-tasks.png" width="640" alt="Tasks with search, filters, status and editing actions">

<p>Notes</p>
<img src="docs/screenshots/desktop-notes.png" width="640" alt="Module-based revision notes with search and editing actions">

<p>Mobile Calendar</p>
<img src="docs/screenshots/mobile-calendar.png" width="280" alt="Calendar at a 390-pixel viewport with the selected-day agenda">

</details>

## 11. AI assistance

AI-assisted work includes project-wide code comments and organisation of the project architecture.

## References

[1] Satria, A. S. (2024, July 26). [Picking yourself up after burning out](https://www.straitstimes.com/singapore/picking-yourself-up-after-burning-out). The Straits Times.

[2] Wong, C. (2025, January 10). [Poly survival guide: 5 things every freshman should know](https://www.straitstimes.com/singapore/poly-survival-guide-5-things-every-freshman-should-know). The Straits Times.

[3] Liu, B., Ma, P., & Jia, F. (2026). [Systematic review and meta-analysis of the impact of time management on college students' learning outcomes](https://doi.org/10.3389/fpsyg.2026.1700298). Frontiers in Psychology, 17, 1700298.
