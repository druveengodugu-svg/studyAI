import { useTasks } from "../context/TaskContext.jsx";
import EmptyState from "./EmptyState.jsx";
import TaskCard from "./TaskCard.jsx";

const getEmptyStateProps = ({ totalTasksCount, searchQuery, selectedFilter, onResetFilters }) => {
  if (totalTasksCount === 0) {
    return {
      title: "No tasks available",
      description: "You haven't created any tasks yet. Add your first study task above!",
    };
  }

  const trimmedSearch = searchQuery.trim();
  if (trimmedSearch !== "" && selectedFilter !== "All") {
    return {
      title: "No matching tasks",
      description: `No ${selectedFilter} tasks match "${trimmedSearch}".`,
      actionLabel: "Reset Search & Filters",
      onAction: onResetFilters,
    };
  }

  if (trimmedSearch !== "") {
    return {
      title: "No tasks match your search",
      description: `No study tasks matched "${trimmedSearch}".`,
      actionLabel: "Clear Search",
      onAction: onResetFilters,
    };
  }

  return {
    title: `No ${selectedFilter} tasks`,
    description: `There are currently no tasks with status "${selectedFilter}".`,
    actionLabel: "Show All Tasks",
    onAction: onResetFilters,
  };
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
    setSearchTerm,
    filter,
    setFilter,
    deleteTask,
  } = useTasks();

  const displayTasks = propTasks ?? filteredTasks;
  const totalTasksCount = propTotalCount ?? allTasks.length;
  const searchQuery = propSearchQuery ?? searchTerm;
  const selectedFilter = propSelectedFilter ?? filter;
  const handleDeleteTask = onDeleteTask ?? deleteTask;

  const handleResetFilters = () => {
    setSearchTerm("");
    setFilter("All");
  };

  if (!Array.isArray(displayTasks) || displayTasks.length === 0) {
    const emptyProps = getEmptyStateProps({
      totalTasksCount,
      searchQuery,
      selectedFilter,
      onResetFilters: handleResetFilters,
    });

    return (
      <section className="task-list-section" aria-label="Study tasks">
        <EmptyState {...emptyProps} />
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
