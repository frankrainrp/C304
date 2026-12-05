/**
 * Pure Dashboard statistics, workload breakdown, and note summary helpers.
 * Logic moved from the original shared utility collection by Feng Kaiduo.
 * Dashboard maintenance responsibility: Feng Kaiduo
 */
// 引入统一截止状态机，保证统计计数与 Tasks/Calendar 页面严格一致
import { getTaskDeadlineStatus } from './dateUtils.js';
// 引入截止时间排序函数，用来排出最近 5 条即将到期任务
import { sortTasksByDeadline } from './taskUtils.js';

/**
 * 统计全工作区每门课程模块的任务总数，供 Dashboard 顶部筛选芯片显示角标数字。
 */
export function getModuleTaskCounts(tasks) {
  return tasks.reduce((counts, task) => {
    const key = task.module || 'General';
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {});
}

/**
 * 按更新时间（updatedAt）倒序排列并返回最新 limit 条笔记，同时用展开语法保护原数组不被修改。
 */
export function getRecentNotes(notes, limit = 3) {
  return [...notes]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, limit);
}

/**
 * 根据共享 tasks 与 notes 数组实时派生 Dashboard 全部指标：
 * 当传入 moduleFilter（非 'all'）时将各项 KPI、负荷分布、近期截止和笔记缩小到指定课程，
 * 同时保留全工作区的 byModule 统计，方便用户在仪表盘内随时点击切换课程。
 */
export function computeDashboardStats(
  tasks,
  notes,
  todayKey,
  currentTime,
  moduleFilter = 'all'
) {
  // 规范化当前筛选范围：仅当非空且不为 'all' 时按具体课程过滤
  const activeScope = moduleFilter && moduleFilter !== 'all' ? moduleFilter : 'all';
  const scopedTasks =
    activeScope === 'all' ? tasks : tasks.filter((task) => task.module === activeScope);
  const scopedNotes =
    activeScope === 'all' ? notes : notes.filter((note) => note.module === activeScope);

  // 计算当前范围内的核心计数与整体完成率（total 为 0 时防除零返回 0）
  const total = scopedTasks.length;
  const completed = scopedTasks.filter((task) => task.completed).length;
  const active = total - completed;
  const pending = scopedTasks.filter(
    (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'pending'
  ).length;
  const overdue = scopedTasks.filter(
    (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'overdue'
  ).length;
  const dueToday = scopedTasks.filter(
    (task) => getTaskDeadlineStatus(task, todayKey, currentTime) === 'dueToday'
  ).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  // 选出当前范围内未完成且截止时间最早的前 5 条任务
  const upcoming = sortTasksByDeadline(scopedTasks.filter((task) => !task.completed)).slice(0, 5);

  // 使用 Map 聚合全工作区各课程的总任务数和已完成数（保持全局可点击切换视角）
  const moduleMap = tasks.reduce((acc, task) => {
    const key = task.module || 'General';
    const entry = acc.get(key) ?? { module: key, total: 0, completed: 0 };
    entry.total += 1;
    if (task.completed) entry.completed += 1;
    acc.set(key, entry);
    return acc;
  }, new Map());

  // 为每个课程模块补上完成百分比
  const byModule = [...moduleMap.values()].map((entry) => ({
    ...entry,
    percent: entry.total === 0 ? 0 : Math.round((entry.completed / entry.total) * 100),
  }));

  // 统计当前范围内作业（assignment）与学习时段（study）的总数、已完成数与活跃数
  const byType = scopedTasks.reduce(
    (acc, task) => {
      const key = task.type === 'study' ? 'study' : 'assignment';
      acc[key].total += 1;
      if (task.completed) {
        acc[key].completed += 1;
      } else {
        acc[key].active += 1;
      }
      return acc;
    },
    {
      assignment: { total: 0, completed: 0, active: 0 },
      study: { total: 0, completed: 0, active: 0 },
    }
  );

  // 统计当前范围内 High / Medium / Low 三档优先级的总数与未完成数
  const byPriority = scopedTasks.reduce(
    (acc, task) => {
      // 兜底归类到 'med'，防止异常数据引起属性读取报错
      const key = acc[task.priority] ? task.priority : 'med';
      acc[key].total += 1;
      if (!task.completed) acc[key].active += 1;
      return acc;
    },
    {
      high: { total: 0, active: 0 },
      med: { total: 0, active: 0 },
      low: { total: 0, active: 0 },
    }
  );

  return {
    selectedModule: activeScope,
    total,
    completed,
    active,
    pending,
    overdue,
    dueToday,
    completionRate,
    upcoming,
    byModule,
    byType,
    byPriority,
    moduleCounts: getModuleTaskCounts(tasks),
    recentNotes: getRecentNotes(scopedNotes, 3),
    totalNotes: scopedNotes.length,
  };
}
