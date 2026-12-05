// 引入共享优先级和任务类型显示名称映射常量
import { PRIORITIES, TASK_TYPES } from '../../data/mockData.js';

// 固定优先级进度条的展示顺序：高 -> 中 -> 低
const PRIORITY_ORDER = ['high', 'med', 'low'];

/**
 * Displays task-type ratio (Assignments vs Study Sessions) and priority distribution.
 * Owner: Feng Kaiduo
 * Props: { total, byType, byPriority }
 */
export function WorkloadBreakdown({ total, byType, byPriority }) {
  // 边界保护：total 为 0 时直接取 0，避免除以 0 产生 NaN
  const assignmentPercent = total === 0 ? 0 : Math.round((byType.assignment.total / total) * 100);
  // 用 100 减去作业占比而非再次四舍五入，保证有任务时两段比例严格相加等于 100%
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

      {/* 空状态分支：当前模块没有任务时给出引导文案，有任务时渲染双段比例条与优先级条 */}
      {total === 0 ? (
        <div className="panel-empty">
          <p>No tasks in this module scope yet. Switch modules or create a new task.</p>
        </div>
      ) : (
        <div className="breakdown-stack">
          {/* 上半部分：作业（Assignment）与学习时段（Study Session）双色比例条 */}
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

          {/* 下半部分：按 High / Medium / Low 统计各优先级活跃任务与总任务分布 */}
          <div className="breakdown-block">
            <h3 className="breakdown-subheading">Priority mix</h3>
            <div className="priority-bars">
              {PRIORITY_ORDER.map((key) => {
                const entry = byPriority[key];
                // 计算该优先级任务占当前总任务数的百分比，控制进度条宽度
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
