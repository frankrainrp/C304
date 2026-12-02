import { TaskCard } from "./TaskCard.js";

export function TaskList({
  tasks,
  visibleTasks,
  todayKey,
  currentTime,
  onToggle,
  onEdit,
  onDelete,
  onAddTask,
  onShowAll
}) {
  return (
    <>
      <div className="list-summary">
        Showing <strong>{visibleTasks.length}</strong> of{" "}
        <strong>{tasks.length}</strong> tasks
      </div>

      {tasks.length === 0 ? (
        <div className="card empty-state">
          <h2>No tasks yet</h2>
          <p>
            Create your first assignment or study session
            to start organising your workload.
          </p>

          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddTask}
          >
            + Add your first task
          </button>
        </div>
      ) : visibleTasks.length === 0 ? (
        <div className="card empty-state">
          <h2>No matching tasks</h2>
          <p>
            No tasks match your search and filter selection. Try changing a filter or show all tasks.
          </p>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onShowAll}
          >
            Show all tasks
          </button>
        </div>
      ) : (
        <div className="stack-list">
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              todayKey={todayKey}
              currentTime={currentTime}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </>
  );
}
