# BiTo — Study Workspace

C304 Cloud Application Development | CA1: Frontend Solution Proposal and Prototype | Republic Polytechnic

## 1. Background and research

Polytechnic students need to organise their academic responsibilities independently while balancing coursework, projects and other commitments.

- **Local news [1]:** The Straits Times reports student experiences of academic overload, tight deadlines and late submissions, including an account from a Republic Polytechnic student.
- **Local news [2]:** The Straits Times describes variable polytechnic timetables and the expectation that students take responsibility for their own learning.
- **Academic research [3]:** A meta-analysis of 31 studies involving 13,506 participants found a positive association between time management and college students’ learning outcomes (r = 0.250). The results varied considerably across studies, so they should not be interpreted as proof that a particular application improves grades.

These findings motivate a tool for organising deadlines, allocating study time and monitoring workload. The need to consolidate notes and tasks in one workspace remains a design hypothesis that should be validated with students. No primary survey results are claimed.

## 2. Problem statement

Polytechnic students may find it difficult to manage overlapping assignment deadlines and plan their study time around changing schedules. When they maintain tasks, schedules and notes separately, they may also need to update the same information in multiple places.

How might we help polytechnic students organise their academic responsibilities and monitor their progress through a single, easy-to-use workspace?

## 3. Target users

The primary users are Singapore polytechnic students, particularly RP students managing multiple modules, assessments and independent study sessions. The secondary audience is other tertiary students with similar planning needs.

## 4. Pain points and user needs

| Pain point | User need | Application feature | Evidence |
| --- | --- | --- | --- |
| Overlapping deadlines and workload pressure | See upcoming work and prioritise it | Tasks, priority filters and overdue indicators | [1] |
| Irregular schedules and independent learning | Plan study time around commitments | Calendar and study sessions | [2], [3] |
| Difficulty keeping track of progress | See completed and outstanding work | Dashboard summary | Design inference from [1], [3] |
| Tasks and dates maintained separately | Avoid duplicated updates | Shared task records across views | Design hypothesis; validate with users |
| Notes organised separately | Find revision notes by module | Searchable Notes | Design hypothesis; validate with users |

## 5. Solution

BiTo is a browser-based study workspace that brings assignments, study schedules, revision notes and progress summaries together. Its core design uses a shared task list so that changes to deadlines and completion status are reflected across relevant views.

A web application provides access through a browser without a dedicated installation. React supports reusable components, interactive forms and immediate updates. In CA2, a backend and authentication can support persistent, user-specific data.

BiTo aims to support planning and organisation; it does not claim to prevent burnout or improve grades without evaluation.

## 6. CA1 scope and features

| View | Core CA1 features | Owner |
| --- | --- | --- |
| Tasks | Add, edit, delete and complete assignments or study sessions; validated controlled form; search title, module and description; combine module, priority and status filters; sort by deadline, priority or title; reset/show-all actions; consistent deadline statuses and empty states | Zheng Chengchao |
| Calendar | Monthly view with previous/next/Today navigation, adjacent-month dates, selected-day agenda, status legend and task indicators; create study sessions; edit, reschedule, complete and delete dated tasks through shared task state | Zheng Chengchao |
| Notes | Add, edit and delete plain-text notes; module categories; search; validation and empty states | Paul Chin |
| Dashboard | Total, completed, active and overdue tasks; module-scoped filtering; completion rate and interactive module progress bars; assignment vs study & priority workload breakdown; inline task completion on upcoming deadlines; recent revision notes; shared navigation bar with `Ctrl+K` global search and delete-undo toast | Feng Kaiduo |

## 7. Component tree

```text
App
├── Navigation
├── TasksView
│   ├── TaskSummary
│   ├── TaskFilters
│   ├── TaskForm
│   └── TaskList
│       └── TaskCard (repeated)
├── CalendarView
│   ├── MonthGrid
│   ├── DailyTasks
│   └── TaskForm (reused)
├── NotesView
│   ├── NoteForm
│   └── NoteCard (repeated)
├── DashboardView
│   ├── StatCard (repeated)
│   ├── ModuleProgress
│   ├── WorkloadBreakdown
│   ├── UpcomingDeadlines
│   └── RecentNotesCard
├── GlobalSearchModal
└── UndoToast
```

## 8. Technical structure

### Technology stack

- React 19 and React DOM for the application and browser rendering.
- Create React App (`react-scripts` 5.0.1) for the development server and production build.
- Standard responsive CSS (`src/index.css`) for layout, typography and BiTo styling.
- Node's built-in test runner (`node --test`) for unit testing pure utility and mock data modules.

### Development commands

Requires Node.js 20 or later and npm.

```bash
npm ci
npm start
npm test
npm run build
```

`npm start` runs the CRA development server. `npm run build` creates the deployable production output in `build/`. The `homepage` setting in `package.json` keeps generated asset paths relative for portable static deployment.

### Folder structure

The current frontend structure is:

```text
C304/
├── .env.production                 # CRA production build setting
├── package.json
├── package-lock.json
├── public/
│   ├── index.html                  # CRA HTML template
│   └── bito-logo.png               # Browser icon and header logo
├── src/
│   ├── index.js                    # CRA JavaScript entry point
│   ├── index.css                   # Responsive BiTo styles and typography
│   ├── App.js                      # Shared tasks/notes state, callbacks and view switching
│   ├── assets/
│   │   └── fonts/                  # LarkeNeue fonts and notice
│   ├── data/
│   │   └── mockData.js             # Sample RP tasks, notes, modules and constants
│   ├── utils/
│   │   ├── dateUtils.js            # Local date/time keys, calendar grid and shared deadline statuses
│   │   ├── taskUtils.js            # Task sorting, filtering, status counts and validation
│   │   ├── noteUtils.js            # Note validation
│   │   ├── dashboardUtils.js       # Dashboard statistics, module scope, workload and recent notes
│   │   └── searchUtils.js          # Cross-workspace search across tasks and notes
│   └── components/
│       ├── Navigation.js           # Top header bar, view tabs and global search trigger
│       ├── GlobalSearchModal.js    # Ctrl+K / click cross-workspace search modal
│       ├── UndoToast.js            # Transient undo recovery banner for deleted tasks/notes
│       ├── tasks/
│       │   ├── TasksView.js        # Tasks page, filters, list and empty states
│       │   ├── TaskFilters.js      # Controlled search, module, priority, status and sort controls
│       │   ├── TaskForm.js         # Reusable task/study session form with validation
│       │   ├── TaskList.js         # Result count, empty states and task-card list
│       │   ├── TaskSummary.js      # Overall and today completion progress
│       │   └── TaskCard.js         # Task item row with status, completion and delete confirmation
│       ├── calendar/
│       │   ├── CalendarView.js     # Monthly calendar and daily schedule coordinator
│       │   ├── MonthGrid.js        # Interactive monthly date grid
│       │   └── DailyTasks.js       # Selected-day agenda panel
│       ├── notes/
│       │   ├── NotesView.js        # Notes page, search, module filter and grid
│       │   ├── NoteForm.js         # Plain-text note form with validation
│       │   └── NoteCard.js         # Module note card with edit/delete actions
│       └── dashboard/
│           ├── DashboardView.js    # Module-scoped workload hub coordinator
│           ├── StatCard.js         # Reusable summary metric card
│           ├── ModuleProgress.js   # Completion bar and interactive module progress bars
│           ├── WorkloadBreakdown.js # Assignment/study ratio and priority distribution
│           ├── UpcomingDeadlines.js # Next 5 active deadlines with inline completion checkboxes
│           └── RecentNotesCard.js  # Latest 3 revision notes for the selected module scope
├── tests/                          # Node unit tests for dates, tasks, dashboard, search and mock data
├── docs/
│   ├── Individual_Contribution.txt
│   ├── Verification_Results.txt
│   ├── GitHub_Evidence.md
│   ├── github_insights_contributors.png
│   └── screenshots/                # Current desktop and mobile UI
├── build/                          # Generated CRA production output; not committed
└── README.md
```

`public/index.html` supplies the root HTML element. CRA injects the generated scripts, which start from `src/index.js`; that entry renders `src/App.js` with React's `createRoot()` API.

### State and data flow

`App` owns the shared tasks and notes arrays. Tasks and Calendar receive task records and update callbacks through props. Dashboard derives statistics from the same tasks array instead of storing duplicate counts. Notes receives notes and update callbacks. Individual forms manage their draft inputs using `useState()`.

- `map()` renders lists and updates matching records immutably.
- `filter()` searches, filters and removes records.
- `reduce()` may calculate summary values where useful.
- Conditional rendering displays selected views, validation messages and empty states.
- Controlled inputs use `value` and `onChange`; form submission uses `onSubmit` and `preventDefault()`.

## 9. Mock data and CA2 entities

CA1 uses fictional local data, held in React state. Changes persist while navigating but are not guaranteed to survive a page refresh. Tasks and notes use the same shared schemas across the views. A study session is a task with a different `type`, not a duplicate calendar record.

The current records are created by `createInitialTasks(todayKey)` and `createInitialNotes(todayKey)` in `src/data/mockData.js`. Dates are seeded relative to the local `todayKey`.

| Record | Actual fields |
| --- | --- |
| Task | String id, title, module, type, dueDate, time, priority, completed, description |
| Note | String id, title, module, content, updatedAt |

Task types are `assignment` and `study`. Notes and tasks are stored once in App state and passed to the relevant views.

| Planned entity | Main fields and relationships |
| --- | --- |
| User | id, name, email, password hash (CA2 only) |
| Workspace | id, userId, name; belongs to a user |
| Task | id, workspaceId, title, module, type, dueDate, time, priority, completed, description |
| Note | id, workspaceId, title, module, content, updatedAt |

Dashboard metrics are derived from tasks rather than stored as separate records. The schema above defines the target data model for CA1 and CA2.

## 10. Planned CA2 API endpoints

All workspace endpoints will require authentication and ownership checks in CA2. Backend endpoint implementation is reserved for CA2.

| Method | Path | Purpose | Expected data |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Register user | Name, email, password → user summary |
| POST | `/api/auth/login` | Authenticate user | Email, password → authenticated session |
| GET | `/api/workspaces` | Load user's workspaces | Array of workspace summaries |
| GET | `/api/workspaces/:wid/tasks` | Retrieve tasks for list/calendar/dashboard | Optional date/status filters → task array |
| POST | `/api/workspaces/:wid/tasks` | Create assignment or study session | Task fields excluding ID → saved task |
| PATCH | `/api/workspaces/:wid/tasks/:id` | Edit, reschedule or complete task | Changed fields → updated task |
| DELETE | `/api/workspaces/:wid/tasks/:id` | Delete task | Record ID → 204 response |
| GET | `/api/workspaces/:wid/notes` | Retrieve notes | Optional module/search filters → note array |
| POST | `/api/workspaces/:wid/notes` | Create note | Title, module, content → saved note |
| PATCH | `/api/workspaces/:wid/notes/:id` | Update note | Changed fields → updated note |
| DELETE | `/api/workspaces/:wid/notes/:id` | Delete note | Record ID → 204 response |

## 11. Page and navigation flow

The Navigation component switches between Tasks, Calendar, Notes and Dashboard through App state. Tasks and Calendar operate on the same task records. Dashboard module controls update the page-local selectedModule filter and recalculate the displayed statistics. Global search opens through the header or Ctrl+K. Search results open Tasks, Calendar or Notes according to the result type; a dated study session opens Calendar. Deleted records can be restored through UndoToast.

### Current frontend

Dashboard at desktop width:

<img src="docs/screenshots/desktop-dashboard.png" width="640" alt="BiTo Dashboard with module filters, shared task statistics and recent notes">

<details>
<summary>Tasks, Notes and mobile Calendar</summary>

<p>Tasks</p>
<img src="docs/screenshots/desktop-tasks.png" width="640" alt="BiTo Tasks showing task filters, status and task actions">

<p>Notes</p>
<img src="docs/screenshots/desktop-notes.png" width="640" alt="BiTo Notes showing module search and revision notes">

<p>Calendar at a 390-pixel viewport</p>
<img src="docs/screenshots/mobile-calendar.png" width="280" alt="BiTo mobile Calendar and selected-day study tasks">

</details>

## 12. Repository and individual evidence

Repository: https://github.com/frankrainrp/C304

Live frontend: https://c304.vercel.app

The C304 lecturer account `eaint-thiri-khit` is an existing collaborator with write permission.

- [Individual contribution, files, commits and improvement](docs/Individual_Contribution.txt): Feng Kaiduo, student ID 25031750.
- [GitHub Insights contributor distribution and collaborator evidence](docs/GitHub_Evidence.md).
- [Final tests and production build](docs/Verification_Results.txt).

The individual submission ZIP contains `video/C304_CA1_25031750_FengKaiduo.mp4` and its English subtitles, `video/C304_CA1_25031750_FengKaiduo.srt`. The video is 2 minutes 49.367 seconds long.

Team ownership is listed in Section 6. The submitted source is the final local working-tree snapshot, including source comments, based on commit `8f8f91a`.

## 13. AI assistance

AI assistance was used for project-wide code comments and the organisation of the project architecture.

## References

[1] Satria, A. S. (2024, July 26). [Picking yourself up after burning out](https://www.straitstimes.com/singapore/picking-yourself-up-after-burning-out). *The Straits Times*.

[2] Wong, C. (2025, January 10). [Poly survival guide: 5 things every freshman should know](https://www.straitstimes.com/singapore/poly-survival-guide-5-things-every-freshman-should-know). *The Straits Times*.

[3] Liu, B., Ma, P., & Jia, F. (2026, March 26). [Systematic review and meta-analysis of the impact of time management on college students’ learning outcomes](https://doi.org/10.3389/fpsyg.2026.1700298). *Frontiers in Psychology, 17*, 1700298.
