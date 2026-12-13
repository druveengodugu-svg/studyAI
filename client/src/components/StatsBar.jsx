const calculateTaskStats = (tasks) => {
  if (!Array.isArray(tasks)) {
    return { total: 0, pending: 0, inProgress: 0, completed: 0 };
  }

  return tasks.reduce(
    (counts, task) => {
      counts.total += 1;
      if (task?.status === "Pending") {
        counts.pending += 1;
      } else if (task?.status === "In-Progress") {
        counts.inProgress += 1;
      } else if (task?.status === "Completed") {
        counts.completed += 1;
      }
      return counts;
    },
    { total: 0, pending: 0, inProgress: 0, completed: 0 }
  );
};

const StatsBar = ({ tasks, stats: providedStats }) => {
  const computedStats = Array.isArray(tasks)
    ? calculateTaskStats(tasks)
    : providedStats ?? { total: 0, pending: 0, inProgress: 0, completed: 0 };

  return (
    <section className="stats-grid" aria-label="Task statistics">
      <div className="stat-card">
        <span className="stat-label">Total Tasks</span>
        <strong className="stat-value">{computedStats.total}</strong>
      </div>
      <div className="stat-card">
        <span className="stat-label">Pending</span>
        <strong className="stat-value">{computedStats.pending}</strong>
      </div>
      <div className="stat-card">
        <span className="stat-label">In-Progress</span>
        <strong className="stat-value">{computedStats.inProgress}</strong>
      </div>
      <div className="stat-card">
        <span className="stat-label">Completed</span>
        <strong className="stat-value">{computedStats.completed}</strong>
      </div>
    </section>
  );
};

export { calculateTaskStats };
export default StatsBar;
