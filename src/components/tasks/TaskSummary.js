export function TaskSummary({ tasks, todayKey }) {
  // Overall task progress
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const overallPercent =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  // Today's task progress
  const todayTasks = tasks.filter(
    (task) => task.dueDate === todayKey
  );

  const todayDone = todayTasks.filter(
    (task) => task.completed
  ).length;

  const todayPercent =
    todayTasks.length === 0
      ? 0
      : Math.round((todayDone / todayTasks.length) * 100);

  return (
    <>
      <div className="rail-section">
        <p className="rail-heading">Task summary</p>

        <p className="rail-big-percent">
          {overallPercent}%
        </p>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${overallPercent}%` }}
          />
        </div>

        <p className="rail-tally">
          {completedTasks} of {totalTasks} completed
        </p>
      </div>

      <div className="rail-section">
        <p className="rail-heading">Today’s progress</p>

        <p className="rail-today-text">
          {todayDone} of {todayTasks.length} done ({todayPercent}%)
        </p>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${todayPercent}%` }}
          />
        </div>
      </div>
    </>
  );
}