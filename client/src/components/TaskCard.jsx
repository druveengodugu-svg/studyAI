import { memo } from "react";
import { Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext.jsx";

const formatLabel = (value, fallback) => {
  const raw = String(value || fallback);
  if (raw.toLowerCase() === "in-progress") {
    return "In-Progress";
  }
  return raw.charAt(0).toUpperCase() + raw.slice(1);
};

const TaskCard = memo(({ task, onEditTask, onDeleteTask }) => {
  const { deleteTask } = useTasks();

  const taskId = task?.id ?? task?._id;
  const title = task?.title || "Untitled Task";
  const subject = task?.subjectDetails?.name || task?.subject || "General";
  const priority = formatLabel(task?.priority, "Medium");
  const status = formatLabel(task?.status, "Pending");
  const dueDate = task?.dueDate || null;

  const normalizedPriority = priority.toLowerCase();

  let priorityBadgeClass = "badge badge-medium";
  if (normalizedPriority === "high") {
    priorityBadgeClass = "badge badge-high";
  } else if (normalizedPriority === "low") {
    priorityBadgeClass = "badge badge-low";
  }

  const handleDelete = () => {
    if (onDeleteTask) {
      onDeleteTask(taskId);
    } else {
      deleteTask(taskId);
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
          {dueDate ? ` · Due: ${dueDate}` : ""}
        </span>
        <span className="status-pill">{status}</span>
      </div>

      <div className="task-card-actions">
        <Link to={`/tasks/${taskId}`} className="card-action-btn view-btn">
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
