import { useNavigate, useParams } from "react-router-dom";
import { useTasks } from "../context/TaskContext.jsx";

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTaskById } = useTasks();

  const task = getTaskById(id);

  const handleBackToDashboard = () => {
    navigate("/dashboard");
  };

  if (!task) {
    return (
      <section className="detail-card" aria-label="Task not found">
        <h2 className="section-title">Task Not Found</h2>
        <p className="detail-not-found-text">
          No task was found with ID &ldquo;{id}&rdquo;. It may have been deleted.
        </p>
        <button
          type="button"
          className="submit-btn"
          onClick={handleBackToDashboard}
        >
          Back to Dashboard
        </button>
      </section>
    );
  }

  const normalizedPriority = (task.priority || "Medium").toLowerCase();
  let priorityBadgeClass = "badge badge-medium";
  if (normalizedPriority === "high") {
    priorityBadgeClass = "badge badge-high";
  } else if (normalizedPriority === "low") {
    priorityBadgeClass = "badge badge-low";
  }

  return (
    <section className="detail-card" aria-label="Task details">
      <div className="detail-header">
        <h2 className="detail-title">{task.title}</h2>
        <span className={priorityBadgeClass}>{task.priority}</span>
      </div>

      <dl className="detail-list">
        <div className="detail-row">
          <dt>Task ID</dt>
          <dd>{task.id}</dd>
        </div>
        <div className="detail-row">
          <dt>Title</dt>
          <dd>{task.title}</dd>
        </div>
        <div className="detail-row">
          <dt>Subject</dt>
          <dd>{task.subject}</dd>
        </div>
        <div className="detail-row">
          <dt>Priority</dt>
          <dd>{task.priority}</dd>
        </div>
        <div className="detail-row">
          <dt>Status</dt>
          <dd>
            <span className="status-pill">{task.status}</span>
          </dd>
        </div>
      </dl>

      <button
        type="button"
        className="submit-btn"
        onClick={handleBackToDashboard}
      >
        Back to Dashboard
      </button>
    </section>
  );
};

export default TaskDetail;
