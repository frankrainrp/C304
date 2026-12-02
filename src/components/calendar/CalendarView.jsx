import { useState } from 'react';
import { moveMonth } from '../../utils/dateUtils.js';
import { sortTasksByDeadline } from '../../utils/taskUtils.js';
import { TaskForm } from '../tasks/TaskForm.jsx';
import { DailyTasks } from './DailyTasks.jsx';
import { MonthGrid } from './MonthGrid.jsx';

/**
 * Calendar view: monthly grid, date selection, daily agenda, and study session scheduling.
 * Reuses TaskForm so dated assignments and study sessions update the same shared tasks state.
 * Owner: Zheng Chengchao
 * Props: { tasks, todayKey, onAddTask, onUpdateTask, onDeleteTask, onToggleTask }
 */
export function CalendarView({ tasks, todayKey, onAddTask, onUpdateTask, onDeleteTask, onToggleTask }) {
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [monthKey, setMonthKey] = useState(`${todayKey.slice(0, 7)}-01`);
  const [formTask, setFormTask] = useState(null);
  const [feedback, setFeedback] = useState('');

  // Group all dated tasks into a Map keyed by YYYY-MM-DD for quick calendar lookup.
  const tasksByDate = tasks.reduce((map, task) => {
    if (!task.dueDate) return map;
    const list = map.get(task.dueDate) ?? [];
    list.push(task);
    map.set(task.dueDate, list);
    return map;
  }, new Map());

  const selectedDayTasks = sortTasksByDeadline(tasksByDate.get(selectedDate) ?? []);

  function handleSelectDate(dateKey) {
    setSelectedDate(dateKey);
    // Automatically jump the visible month when clicking a leading/trailing day from an adjacent month.
    setMonthKey(`${dateKey.slice(0, 7)}-01`);
  }

  function handleJumpToday() {
    setSelectedDate(todayKey);
    setMonthKey(`${todayKey.slice(0, 7)}-01`);
  }

  function handleSaveTask(draft) {
    if (formTask?.id) {
      onUpdateTask(draft);
      setFeedback(`Updated "${draft.title}".`);
    } else {
      onAddTask(draft);
      setFeedback(`Scheduled "${draft.title}" on ${draft.dueDate}.`);
    }
    if (draft.dueDate) {
      handleSelectDate(draft.dueDate);
    }
    setFormTask(null);
  }

  function handleDeleteTask(id) {
    const target = tasks.find((task) => task.id === id);
    onDeleteTask(id);
    if (formTask?.id === id) setFormTask(null);
    setFeedback(target ? `Deleted "${target.title}".` : 'Task deleted.');
  }

  return (
    <section className="page-section" aria-labelledby="calendar-heading">
      <div className="page-header">
        <div>
          <h1 id="calendar-heading" className="page-title">
            Calendar
          </h1>
          <p className="page-subtitle">See deadlines by date and plan study sessions.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setFormTask({ dueDate: selectedDate, type: 'study' })}
        >
          + Add Study Session
        </button>
      </div>

      {feedback && (
        <div className="feedback-banner" role="status">
          <span>{feedback}</span>
          <button type="button" className="banner-close" onClick={() => setFeedback('')} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      {/* Reuse TaskForm pre-filled with the selected date for study sessions or existing tasks */}
      {formTask && (
        <TaskForm
          key={formTask.id ?? `new-session-${selectedDate}`}
          initialTask={formTask}
          onSave={handleSaveTask}
          onCancel={() => setFormTask(null)}
        />
      )}

      <div className="calendar-layout">
        <MonthGrid
          monthKey={monthKey}
          selectedDate={selectedDate}
          todayKey={todayKey}
          tasksByDate={tasksByDate}
          onSelectDate={handleSelectDate}
          onChangeMonth={(offset) => setMonthKey((prev) => moveMonth(prev, offset))}
          onJumpToday={handleJumpToday}
        />

        <DailyTasks
          selectedDate={selectedDate}
          todayKey={todayKey}
          tasks={selectedDayTasks}
          onToggle={onToggleTask}
          onEdit={(task) => setFormTask(task)}
          onDelete={handleDeleteTask}
          onAddStudySession={() => setFormTask({ dueDate: selectedDate, type: 'study' })}
        />
      </div>
    </section>
  );
}
