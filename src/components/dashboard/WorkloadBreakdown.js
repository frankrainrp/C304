import { PRIORITIES, TASK_TYPES } from '../../data/mockData.js';

const PRIORITY_ORDER = ['high', 'med', 'low'];

/**
 * Displays task-type ratio (Assignments vs Study Sessions) and priority distribution.
 * Owner: Feng Kaiduo
 * Props: { total, byType, byPriority }
 */
export function WorkloadBreakdown({ total, byType, byPriority }) {
  const assignmentPercent = total === 0 ? 0 : Math.round((byType.assignment.total / total) * 100);
  const studyPercent = total === 0 ? 0 : 100 - assignmentPercent;

  return (
    <section className="card panel-card" aria-labelledby="workload-heading">
      <div className="panel-header">
        <div>
          <h2 id="workload-heading">Workload breakdown</h2>
          <p className="panel-subcaption">Balance between coursework deadlines and study blocks</p>
        </div>
        <span className="panel-badge">{total} tasks</span>
      </div>

      {total === 0 ? (
        <div className="panel-empty">
          <p>No tasks in this module scope yet. Switch modules or create a new task.</p>
        </div>
      ) : (
        <div className="breakdown-stack">
          <div className="breakdown-block">
            <div className="breakdown-title-row">
              <span>{TASK_TYPES.assignment} vs {TASK_TYPES.study}</span>
              <span>
                {assignmentPercent}% / {studyPercent}%
              </span>
            </div>
            <div className="split-track" aria-label="Assignment and study session ratio">
              <div
                className="split-fill is-assignment"
                style={{ width: `${assignmentPercent}%` }}
                title={`${TASK_TYPES.assignment}: ${byType.assignment.total}`}
              />
              <div
                className="split-fill is-study"
                style={{ width: `${studyPercent}%` }}
                title={`${TASK_TYPES.study}: ${byType.study.total}`}
              />
            </div>
            <div className="split-legend">
              <span>
                <i className="legend-dot is-assignment" aria-hidden="true" />
                {TASK_TYPES.assignment}: {byType.assignment.active} active / {byType.assignment.total}
              </span>
              <span>
                <i className="legend-dot is-study" aria-hidden="true" />
                {TASK_TYPES.study}: {byType.study.active} active / {byType.study.total}
              </span>
            </div>
          </div>

          <div className="breakdown-block">
            <h3 className="breakdown-subheading">Priority mix</h3>
            <div className="priority-bars">
              {PRIORITY_ORDER.map((key) => {
                const entry = byPriority[key];
                const share = total === 0 ? 0 : Math.round((entry.total / total) * 100);
                return (
                  <div key={key} className="priority-bar-row">
                    <div className="module-bar-label">
                      <span>{PRIORITIES[key]}</span>
                      <span>
                        {entry.active} active · {entry.total} total
                      </span>
                    </div>
                    <div className="mini-track">
                      <div className={`mini-fill is-priority-${key}`} style={{ width: `${share}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
