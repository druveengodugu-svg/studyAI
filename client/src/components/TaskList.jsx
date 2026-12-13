import TaskCard from "./TaskCard.jsx";

const TaskList = ({ tasks = [] }) => {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return (
      <section className="task-list-section" aria-label="Study tasks">
        <p className="empty-tasks-message">
          No tasks available. Add your first task!
        </p>
      </section>
    );
  }

  return (
    <section className="task-list-section" aria-label="Study tasks">
      <div className="task-list-header">
        <h2>Your Study Tasks ({tasks.length})</h2>
      </div>
      <div className="task-grid">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </section>
  );
};

export default TaskList;
