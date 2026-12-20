const calculateTaskStats = (tasks) => {
  if (!Array.isArray(tasks)) {
    return { total: 0, pending: 0, inProgress: 0, completed: 0 };
  }

  return tasks.reduce(
    (counts, task) => {
      counts.total += 1;
      const status = String(task?.status ?? "").toLowerCase();
      if (status === "pending") {
        counts.pending += 1;
      } else if (status === "in-progress") {
        counts.inProgress += 1;
      } else if (status === "completed") {
        counts.completed += 1;
      }
      return counts;
    },
    { total: 0, pending: 0, inProgress: 0, completed: 0 }
  );
};

const normalizeStatsInput = ({ tasks, providedStats }) => {
  if (providedStats && typeof providedStats === "object") {
    if (providedStats.tasksByStatus) {
      return {
        total: providedStats.totalTasks ?? 0,
        pending: providedStats.tasksByStatus.pending ?? 0,
        inProgress: providedStats.tasksByStatus["in-progress"] ?? 0,
        completed: providedStats.tasksByStatus.completed ?? 0,
      };
    }

    return {
      total: providedStats.total ?? 0,
      pending: providedStats.pending ?? 0,
      inProgress: providedStats.inProgress ?? 0,
      completed: providedStats.completed ?? 0,
    };
  }

  if (Array.isArray(tasks)) {
    return calculateTaskStats(tasks);
  }

  return { total: 0, pending: 0, inProgress: 0, completed: 0 };
};

const StatsBar = ({ tasks, stats: providedStats }) => {
  const computedStats = normalizeStatsInput({ tasks, providedStats });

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
