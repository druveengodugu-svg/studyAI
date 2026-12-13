const TaskCard = ({ task }) => {
  const title = task?.title || "Untitled Task";
  const subject = task?.subject || "General";
  const priority = task?.priority || "Medium";
  const status = task?.status || "Pending";

  const normalizedPriority = priority.toLowerCase();

  let priorityBadgeClass = "badge badge-medium";
  if (normalizedPriority === "high") {
    priorityBadgeClass = "badge badge-high";
  } else if (normalizedPriority === "low") {
    priorityBadgeClass = "badge badge-low";
  }

  return (
    <article className="task-card">
      <div className="task-card-header">
        <h3 className="task-card-title">{title}</h3>
        <span className={priorityBadgeClass}>{priority}</span>
      </div>

      <div className="task-card-meta">
        <span className="task-meta-item">
          <strong>Subject:</strong> {subject}
        </span>
        <span className="status-pill">{status}</span>
      </div>
    </article>
  );
};

export default TaskCard;
