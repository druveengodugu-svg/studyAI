import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTasks } from "../context/TaskContext.jsx";
import useFetch from "../hooks/useFetch.js";
import { getTasks } from "../services/taskService.js";
import AddTaskForm from "../components/AddTaskForm.jsx";
import EditTaskForm from "../components/EditTaskForm.jsx";
import SearchBar from "../components/SearchBar.jsx";
import FilterTabs from "../components/FilterTabs.jsx";
import StatsBar from "../components/StatsBar.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import TaskList from "../components/TaskList.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const {
    tasks,
    hydrateTasks,
    addTask,
    updateTask,
    deleteTask,
    filter,
    setFilter,
    searchTerm,
    setSearchTerm,
  } = useTasks();

  const { data: fetchedTasks, loading, error, refetch } = useFetch(getTasks);
  const [editingTask, setEditingTask] = useState(null);

  // Sync service-layer response into TaskContext without keeping duplicate Dashboard state
  useEffect(() => {
    if (Array.isArray(fetchedTasks)) {
      hydrateTasks(fetchedTasks);
    }
  }, [fetchedTasks, hydrateTasks]);

  const handleEditTask = useCallback((task) => {
    setEditingTask(task);
  }, []);

  const handleUpdateTask = useCallback(
    (updatedTask) => {
      updateTask(updatedTask.id, updatedTask);
      setEditingTask(null);
    },
    [updateTask]
  );

  const handleCancelEdit = useCallback(() => {
    setEditingTask(null);
  }, []);

  const handleDeleteTask = useCallback(
    (taskId) => {
      deleteTask(taskId);
      setEditingTask((current) => (current?.id === taskId ? null : current));
    },
    [deleteTask]
  );

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome" aria-label="Welcome summary">
        <div>
          <h2 className="welcome-heading">
            Welcome back, {user?.name || "Student"}!
          </h2>
          <p className="welcome-subtitle">
            Manage your study tasks and track completion progress.
          </p>
        </div>

        <StatsBar tasks={tasks} />
      </section>

      <AddTaskForm onAddTask={addTask} />

      {editingTask ? (
        <EditTaskForm
          key={editingTask.id}
          task={editingTask}
          onUpdateTask={handleUpdateTask}
          onCancel={handleCancelEdit}
        />
      ) : null}

      <section className="controls-section" aria-label="Search and filter tasks">
        <SearchBar searchValue={searchTerm} onSearchChange={setSearchTerm} />
        <FilterTabs selectedFilter={filter} onFilterChange={setFilter} />
      </section>

      {loading ? (
        <LoadingSpinner message="Loading tasks..." />
      ) : error ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : (
        <TaskList
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
        />
      )}
    </div>
  );
};

export default Dashboard;
