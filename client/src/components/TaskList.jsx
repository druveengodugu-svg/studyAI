import { useTasks } from "../context/TaskContext.jsx";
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
  tasks: propTasks,
  totalTasksCount: propTotalCount,
  searchQuery: propSearchQuery,
  selectedFilter: propSelectedFilter,
  onEditTask,
  onDeleteTask,
}) => {
  const {
    tasks: allTasks,
    filteredTasks,
    searchTerm,
    filter,
    deleteTask,
  } = useTasks();

  const displayTasks = propTasks ?? filteredTasks;
  const totalTasksCount = propTotalCount ?? allTasks.length;
  const searchQuery = propSearchQuery ?? searchTerm;
  const selectedFilter = propSelectedFilter ?? filter;
  const handleDeleteTask = onDeleteTask ?? deleteTask;

  if (!Array.isArray(displayTasks) || displayTasks.length === 0) {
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
          Your Study Tasks ({displayTasks.length}
          {totalTasksCount !== displayTasks.length ? ` of ${totalTasksCount}` : ""})
        </h2>
      </div>
      <div className="task-grid">
        {displayTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEditTask={onEditTask}
            onDeleteTask={handleDeleteTask}
          />
        ))}
      </div>
    </section>
  );
};

export default TaskList;
