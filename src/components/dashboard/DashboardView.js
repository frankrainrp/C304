// 引入 React 状态钩子，用于管理当前 Dashboard 选中的课程模块筛选范围
import { useState } from 'react';
// 引入共享课程模块常量列表
import { MODULES } from '../../data/mockData.js';
// 引入获取当前 24 小时制 HH:MM 时间键的工具函数
import { getCurrentTimeKey } from '../../utils/dateUtils.js';
// 引入 Dashboard 统计派生计算函数
import { computeDashboardStats } from '../../utils/dashboardUtils.js';
// 引入拆分后的 5 个专注于单一展示职责的 Dashboard 子组件
import { ModuleProgress } from './ModuleProgress.js';
import { RecentNotesCard } from './RecentNotesCard.js';
import { StatCard } from './StatCard.js';
import { UpcomingDeadlines } from './UpcomingDeadlines.js';
import { WorkloadBreakdown } from './WorkloadBreakdown.js';

/**
 * Dashboard view: module-scoped academic workload hub derived directly from shared state.
 * Owner: Feng Kaiduo
 * Props: { tasks, notes, todayKey, onNavigate, onToggleTask }
 */
export function DashboardView({ tasks, notes, todayKey, onNavigate, onToggleTask }) {
  // 当前筛选的课程模块（'all' 表示查看全工作区，否则为具体课程名如 'C304'）
  const [selectedModule, setSelectedModule] = useState('all');
  // 获取当前分钟时间，用于判断今天到期的任务是否已过具体时间点而成为 overdue
  const currentTime = getCurrentTimeKey();

  // 按需实时派生全部统计指标（不单独存重复 state，确保与 Tasks/Calendar/Notes 零延迟同步）
  const stats = computeDashboardStats(tasks, notes, todayKey, currentTime, selectedModule);

  return (
    <section className="page-section" aria-labelledby="dashboard-heading">
      {/* 页面头部：标题 + 范围重置（仅筛选单课时出现）+ 跳转到 Tasks 页按钮 */}
      <div className="page-header">
        <div>
          <h1 id="dashboard-heading" className="page-title">
            Dashboard
          </h1>
          <p className="page-subtitle">
            Live academic workload summary derived from your shared tasks and revision notes.
          </p>
        </div>
        <div className="header-actions">
          {/* 仅当选中了特定课程模块时显示 Reset scope 快捷还原按钮 */}
          {selectedModule !== 'all' && (
            <button type="button" className="btn btn-secondary" onClick={() => setSelectedModule('all')}>
              Reset scope
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('tasks')}>
            Manage tasks
          </button>
        </div>
      </div>

      {/* 顶部课程筛选芯片栏：切换后下面的 4 张统计卡与 4 个面板全部同步重算 */}
      <div className="chip-bar" role="group" aria-label="Filter dashboard by module">
        <button
          type="button"
          className={`module-chip ${selectedModule === 'all' ? 'is-selected' : ''}`}
          aria-pressed={selectedModule === 'all'}
          onClick={() => setSelectedModule('all')}
        >
          <span>All modules</span>
          <span className="chip-tally">{tasks.length}</span>
        </button>
        {/* 遍历共享 MODULES 数组生成各课程芯片，并显示该课程任务总数 */}
        {MODULES.map((mod) => {
          const count = stats.moduleCounts[mod] ?? 0;
          const active = selectedModule === mod;
          return (
            <button
              key={mod}
              type="button"
              className={`module-chip ${active ? 'is-selected' : ''}`}
              aria-pressed={active}
              onClick={() => setSelectedModule(mod)}
            >
              <span>{mod}</span>
              <span className="chip-tally">{count}</span>
            </button>
          );
        })}
      </div>

      {/* 顶部 4 张核心 KPI 统计卡：复用 StatCard 组件并通过 tone 传入语义颜色 */}
      <div className="stats-grid">
        <StatCard label="Total tasks" value={stats.total} detail={`${stats.dueToday} due today`} />
        <StatCard
          label="Completed"
          value={stats.completed}
          detail={`${stats.completionRate}% completion rate`}
          tone="success"
        />
        <StatCard
          label="Active"
          value={stats.active}
          detail="Active assignments & study sessions"
          tone="accent"
        />
        {/* 存在逾期任务时自动切换为 danger 红色警戒样式 */}
        <StatCard
          label="Overdue"
          value={stats.overdue}
          detail={stats.overdue > 0 ? 'Needs immediate attention' : 'Everything on track'}
          tone={stats.overdue > 0 ? 'danger' : 'default'}
        />
      </div>

      {/* 下方 2×2 面板网格：分别展示完成进度、负荷构成、近期截止待办与最新笔记 */}
      <div className="dashboard-panels">
        <ModuleProgress
          stats={stats}
          selectedModule={selectedModule}
          onSelectModule={setSelectedModule}
        />
        <WorkloadBreakdown
          total={stats.total}
          byType={stats.byType}
          byPriority={stats.byPriority}
        />
        <UpcomingDeadlines
          upcoming={stats.upcoming}
          todayKey={todayKey}
          currentTime={currentTime}
          onToggleTask={onToggleTask}
          onNavigate={onNavigate}
        />
        <RecentNotesCard
          notes={stats.recentNotes}
          totalNotes={stats.totalNotes}
          selectedModule={selectedModule}
          onNavigate={onNavigate}
        />
      </div>
    </section>
  );
}
