// 引入 React 的状态钩子（useState）和副作用钩子（useEffect）
import { useEffect, useState } from 'react';
// 引入四个核心功能视图组件
import { CalendarView } from './components/calendar/CalendarView.js';
import { DashboardView } from './components/dashboard/DashboardView.js';
import { GlobalSearchModal } from './components/GlobalSearchModal.js';
import { Navigation } from './components/Navigation.js';
import { NotesView } from './components/notes/NotesView.js';
import { TasksView } from './components/tasks/TasksView.js';
import { UndoToast } from './components/UndoToast.js';
// 引入初始模拟数据工厂函数
import { createInitialNotes, createInitialTasks } from './data/mockData.js';
// 引入获取本地当天日期字符串（YYYY-MM-DD）的工具函数
import { getTodayKey } from './utils/dateUtils.js';

/**
 * Root BiTo application component.
 * Owner: Feng Kaiduo
 *
 * 根组件采用“状态提升（Lifting State Up）”设计：
 * 把 tasks、notes 和视图状态集中保存在 App 中，确保四个视图共享同一份数据源。
 */
export default function App() {
  // 每次渲染时获取本地当天日期键，保证跨午夜时“今天/逾期”判断保持最新
  const todayKey = getTodayKey();
  // 当前激活的页面视图，默认打开任务列表页（'tasks' | 'calendar' | 'notes' | 'dashboard'）
  const [activeView, setActiveView] = useState('tasks');
  // 控制全站跨视图搜索弹窗是否打开
  const [searchOpen, setSearchOpen] = useState(false);
  // 记录最近一次被删除的任务或笔记（{ kind: 'task' | 'note', item }），用于 6 秒内撤销恢复
  const [lastDeleted, setLastDeleted] = useState(null);

  // 使用箭头函数做懒初始化：仅在首次挂载时生成初始任务与笔记，避免每次重渲染重复创建
  const [tasks, setTasks] = useState(() => createInitialTasks(todayKey));
  const [notes, setNotes] = useState(() => createInitialNotes(todayKey));

  // 派生状态：直接由 tasks 实时统计未完成任务数，不单独存 state 防止数据不同步
  const activeCount = tasks.filter((task) => !task.completed).length;

  // 副作用 1：仅在组件首次挂载时（依赖为 []）绑定全局 Ctrl+K / Cmd+K 快捷键打开搜索弹窗
  useEffect(() => {
    /** 键盘快捷键处理函数：拦截 Ctrl+K / Cmd+K 组合键 */
    function handleShortcut(event) {
      // 同时兼容 Windows/Linux 的 Ctrl 和 macOS 的 Cmd（metaKey）
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); // 阻止浏览器默认的地址栏搜索快捷键行为
        setSearchOpen(true); // 打开全站搜索弹窗
      }
    }

    window.addEventListener('keydown', handleShortcut);
    // 清理函数：组件卸载时移除事件监听，防止内存泄漏
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  // 副作用 2：每当 lastDeleted 变化时，启动一个 6 秒倒计时自动关闭撤销横幅
  useEffect(() => {
    // 若当前没有待恢复的删除记录，则无需创建定时器
    if (!lastDeleted) {
      return undefined;
    }

    // 6000 毫秒（6 秒）后清空 lastDeleted，隐藏 UndoToast
    const timer = window.setTimeout(() => setLastDeleted(null), 6000);
    // 清理函数：如果用户在 6 秒内再次删除了另一条记录，先取消旧定时器再重新计时
    return () => window.clearTimeout(timer);
  }, [lastDeleted]);

  // --- 以下为不可变任务 CRUD 回调（通过 props 传给 Tasks / Calendar / Dashboard） ---

  /** 新增任务：用展开运算符把新任务放到数组最前面，返回全新数组触发 React 重渲染 */
  function handleAddTask(newTask) {
    setTasks((prev) => [newTask, ...prev]);
  }

  /** 更新任务：用 map 遍历替换 id 匹配的项，其余项保持原引用不变 */
  function handleUpdateTask(updatedTask) {
    setTasks((prev) => prev.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
  }

  /** 删除任务：先查找目标记录缓存到 lastDeleted 供撤销，再用 filter 不可变移除 */
  function handleDeleteTask(id) {
    const target = tasks.find((task) => task.id === id);
    setTasks((prev) => prev.filter((task) => task.id !== id));
    if (target) {
      setLastDeleted({ kind: 'task', item: target });
    }
  }

  /** 切换任务完成状态：仅翻转目标任务对象的 completed 布尔值（拷贝新对象） */
  function handleToggleTask(id) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  }

  // --- 以下为不可变笔记 CRUD 回调（通过 props 传给 NotesView） ---

  /** 新增笔记：插入到 notes 数组头部 */
  function handleAddNote(newNote) {
    setNotes((prev) => [newNote, ...prev]);
  }

  /** 更新笔记：替换对应 id 的笔记对象 */
  function handleUpdateNote(updatedNote) {
    setNotes((prev) => prev.map((note) => (note.id === updatedNote.id ? updatedNote : note)));
  }

  /** 删除笔记：先记录被删笔记用于 UndoToast，再从 notes 中过滤移除 */
  function handleDeleteNote(id) {
    const target = notes.find((note) => note.id === id);
    setNotes((prev) => prev.filter((note) => note.id !== id));
    if (target) {
      setLastDeleted({ kind: 'note', item: target });
    }
  }

  /** 撤销最近一次删除：按记录类型恢复到原列表顶部，并带去重保护防止快速连点产生重复项 */
  function handleUndoDelete() {
    if (!lastDeleted) {
      return;
    }

    if (lastDeleted.kind === 'task') {
      // 若同 id 已存在则保持原样，否则把被删任务放回头部
      setTasks((prev) =>
        prev.some((task) => task.id === lastDeleted.item.id) ? prev : [lastDeleted.item, ...prev]
      );
    } else {
      // 同理恢复被删笔记
      setNotes((prev) =>
        prev.some((note) => note.id === lastDeleted.item.id) ? prev : [lastDeleted.item, ...prev]
      );
    }
    // 恢复完成后立刻关闭撤销条
    setLastDeleted(null);
  }

  /** 从全局搜索弹窗点击某条结果后：切换到目标视图并关闭弹窗 */
  function handleSelectSearchResult(targetView) {
    setActiveView(targetView);
    setSearchOpen(false);
  }

  return (
    <div className="app-shell">
      {/* 顶部共享导航栏：传递当前视图、切换回调、实时未完成数和搜索弹窗触发器 */}
      <Navigation
        activeView={activeView}
        onSelectView={setActiveView}
        activeCount={activeCount}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="app-main">
        {/* 基于 activeView 状态的条件渲染：同一时间只挂载当前选中的工作区视图 */}
        {activeView === 'tasks' && (
          <TasksView
            tasks={tasks}
            todayKey={todayKey}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onToggleTask={handleToggleTask}
          />
        )}

        {activeView === 'calendar' && (
          <CalendarView
            tasks={tasks}
            todayKey={todayKey}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onToggleTask={handleToggleTask}
          />
        )}

        {activeView === 'notes' && (
          <NotesView
            notes={notes}
            todayKey={todayKey}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
          />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            tasks={tasks}
            notes={notes}
            todayKey={todayKey}
            onNavigate={setActiveView}
            onToggleTask={handleToggleTask}
          />
        )}
      </main>

      {/* 全站跨视图搜索弹窗 */}
      <GlobalSearchModal
        isOpen={searchOpen}
        tasks={tasks}
        notes={notes}
        onSelectResult={handleSelectSearchResult}
        onClose={() => setSearchOpen(false)}
      />

      {/* 删除操作后的 6 秒撤销恢复横幅 */}
      <UndoToast
        deletedItem={lastDeleted}
        onUndo={handleUndoDelete}
        onDismiss={() => setLastDeleted(null)}
      />
    </div>
  );
}
