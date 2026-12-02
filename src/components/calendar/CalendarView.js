import { useState } from 'react';
import { getCurrentTimeKey, moveMonth } from '../../utils/dateUtils.js';
import { sortTasksByDeadline } from '../../utils/taskUtils.js';
import { TaskForm } from '../tasks/TaskForm.js';
import { DailyTasks } from './DailyTasks.js';
import { MonthGrid } from './MonthGrid.js';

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
  const currentTime = getCurrentTimeKey();

  // Match tasks to the selected date without keeping a second calendar task array in state.
  const selectedDayTasks = sortTasksByDeadline(
    tasks.filter((task) => task.dueDate === selectedDate)
  );

  function handleSelectDate(dateKey) {
    setSelectedDate(dateKey);
    // Automatically jump the visible month when clicking a leading/trailing day from an adjacent month.
    setMonthKey(`${dateKey.slice(0, 7)}-01`);
  }

  function handleJumpToday() {
    setSelectedDate(todayKey);
    setMonthKey(`${todayKey.slice(0, 7)}-01`);
  }

  function handleChangeMonth(offset) {
    const nextMonth = moveMonth(monthKey, offset);
    setMonthKey(nextMonth);
    setSelectedDate(nextMonth);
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
          currentTime={currentTime}
          tasks={tasks}
          onSelectDate={handleSelectDate}
          onChangeMonth={handleChangeMonth}
          onJumpToday={handleJumpToday}
        />

        <DailyTasks
          selectedDate={selectedDate}
          todayKey={todayKey}
          currentTime={currentTime}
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
