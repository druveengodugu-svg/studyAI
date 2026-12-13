import TaskCard from "./TaskCard.jsx";

const getEmptyMessage = ({ totalTasksCount, searchQuery, selectedFilter }) => {
  if (totalTasksCount === 0) {
    return "No tasks available. Add your first task!";
  }

  const trimmedSearch = searchQuery.trim();
  if (trimmedSearch !== "" && selectedFilter !== "All") {
    return `No ${selectedFilter} tasks match "${trimmedSearch}".`;
  }

  if (trimmedSearch !== "") {
    return `No tasks match your search "${trimmedSearch}".`;
  }

  return `No tasks found with status "${selectedFilter}".`;
};

const TaskList = ({
  tasks = [],
  totalTasksCount = 0,
  searchQuery = "",
  selectedFilter = "All",
  onEditTask,
  onDeleteTask,
}) => {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    const emptyMessage = getEmptyMessage({
      totalTasksCount,
      searchQuery,
      selectedFilter,
    });

    return (
      <section className="task-list-section" aria-label="Study tasks">
        <p className="empty-tasks-message">{emptyMessage}</p>
      </section>
    );
  }

  return (
    <section className="task-list-section" aria-label="Study tasks">
      <div className="task-list-header">
        <h2>
          Your Study Tasks ({tasks.length}
          {totalTasksCount !== tasks.length ? ` of ${totalTasksCount}` : ""})
        </h2>
      </div>
      <div className="task-grid">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
          />
        ))}
      </div>
    </section>
  );
};

export default TaskList;
