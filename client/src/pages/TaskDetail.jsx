import { useNavigate, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch.js";
import { useTasks } from "../context/TaskContext.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTaskById } = useTasks();

  const { data: task, loading, error, refetch } = useFetch(
    () => getTaskById(id),
    [id]
  );

  const handleBackToDashboard = () => {
    navigate("/dashboard");
  };

  if (loading) {
    return (
      <section className="detail-card" aria-label="Loading task details">
        <LoadingSpinner message="Loading task details..." />
      </section>
    );
  }

  if (error || !task) {
    return (
      <section className="detail-card" aria-label="Task unavailable">
        <ErrorMessage
          error={error}
          message={error || `Task not found (ID: ${id}).`}
          onRetry={refetch}
        />
        <div className="detail-back-wrapper">
          <button
            type="button"
            className="submit-btn"
            onClick={handleBackToDashboard}
          >
            Back to Dashboard
          </button>
        </div>
      </section>
    );
  }

  const normalizedPriority = (task.priority || "medium").toLowerCase();
  let priorityBadgeClass = "badge badge-medium";
  if (normalizedPriority === "high") {
    priorityBadgeClass = "badge badge-high";
  } else if (normalizedPriority === "low") {
    priorityBadgeClass = "badge badge-low";
  }

  const displaySubject = task.subjectDetails?.name || task.subject;

  return (
    <section className="detail-card" aria-label="Task details">
      <div className="detail-header">
        <h2 className="detail-title">{task.title}</h2>
        <span className={priorityBadgeClass}>{task.priority}</span>
      </div>

      <dl className="detail-list">
        <div className="detail-row">
          <dt>Task ID</dt>
          <dd>{task.id ?? task._id}</dd>
        </div>
        <div className="detail-row">
          <dt>Title</dt>
          <dd>{task.title}</dd>
        </div>
        <div className="detail-row">
          <dt>Subject</dt>
          <dd>{displaySubject}</dd>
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
        {task.dueDate ? (
          <div className="detail-row">
            <dt>Due Date</dt>
            <dd>{task.dueDate}</dd>
          </div>
        ) : null}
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
