import { memo } from "react";
import { Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext.jsx";

const TaskCard = memo(({ task, onEditTask, onDeleteTask }) => {
  const { deleteTask } = useTasks();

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

  const handleDelete = () => {
    if (onDeleteTask) {
      onDeleteTask(task.id);
    } else {
      deleteTask(task.id);
    }
  };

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

      <div className="task-card-actions">
        <Link to={`/tasks/${task.id}`} className="card-action-btn view-btn">
          View Details
        </Link>
        <button
          type="button"
          className="card-action-btn edit-btn"
          onClick={() => onEditTask?.(task)}
        >
          Edit
        </button>
        <button
          type="button"
          className="card-action-btn delete-btn"
          onClick={handleDelete}
        >
          Delete
        </button>
      </div>
    </article>
  );
});

TaskCard.displayName = "TaskCard";

export default TaskCard;
