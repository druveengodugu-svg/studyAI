import { useCallback, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTasks } from "../context/TaskContext.jsx";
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
    pagination,
    stats,
    loading,
    error,
    filter,
    setFilter,
    searchTerm,
    setSearchTerm,
    sortBy,
    sortOrder,
    setSort,
    page,
    setPage,
    refreshDashboard,
    addTask,
    updateTask,
    deleteTask,
  } = useTasks();

  const [editingTask, setEditingTask] = useState(null);
  const [actionError, setActionError] = useState("");

  const handleEditTask = useCallback((task) => {
    setActionError("");
    setEditingTask(task);
  }, []);

  const handleUpdateTask = useCallback(
    async (updatedTask) => {
      const targetId = updatedTask.id ?? updatedTask._id;
      await updateTask(targetId, {
        title: updatedTask.title,
        subject: updatedTask.subject,
        priority: updatedTask.priority,
        status: updatedTask.status,
      });
      setEditingTask(null);
      setActionError("");
    },
    [updateTask]
  );

  const handleCancelEdit = useCallback(() => {
    setEditingTask(null);
  }, []);

  const handleDeleteTask = useCallback(
    async (taskId) => {
      setActionError("");
      try {
        await deleteTask(taskId);
        setEditingTask((current) => {
          const currentId = current?.id ?? current?._id;
          return currentId === taskId ? null : current;
        });
      } catch (err) {
        setActionError(err?.serverMessage || err?.message || "Failed to delete task.");
      }
    },
    [deleteTask]
  );

  const handleSortChange = (event) => {
    const [nextField, nextOrder] = event.target.value.split(":");
    setSort(nextField, nextOrder);
  };

  const totalTasksOverall = stats?.totalTasks ?? pagination?.totalTasks ?? tasks.length;
  const totalPages = pagination?.totalPages ?? 0;

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome" aria-label="Welcome summary">
        <div className="welcome-top-row">
          <div>
            <h2 className="welcome-heading">
              Welcome back, {user?.name || "Student"}!
            </h2>
            <p className="welcome-subtitle">
              Manage your study tasks and track completion progress (
              {stats?.completionRate ?? 0}% complete).
            </p>
          </div>
        </div>

        <StatsBar stats={stats} />
      </section>

      <AddTaskForm onAddTask={addTask} />

      {editingTask ? (
        <EditTaskForm
          key={editingTask.id ?? editingTask._id}
          task={editingTask}
          onUpdateTask={handleUpdateTask}
          onCancel={handleCancelEdit}
        />
      ) : null}

      {actionError ? (
        <ErrorMessage error={actionError} />
      ) : null}

      <section className="controls-section" aria-label="Search, sort, and filter tasks">
        <SearchBar searchValue={searchTerm} onSearchChange={setSearchTerm} />

        <div className="sort-control">
          <label htmlFor="sort-tasks" className="sort-label">
            Sort:
          </label>
          <select
            id="sort-tasks"
            className="sort-select"
            value={`${sortBy}:${sortOrder}`}
            onChange={handleSortChange}
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="dueDate:asc">Due Date (Earliest)</option>
            <option value="dueDate:desc">Due Date (Latest)</option>
            <option value="priority:asc">Priority (A–Z)</option>
            <option value="title:asc">Title (A–Z)</option>
          </select>
        </div>

        <FilterTabs selectedFilter={filter} onFilterChange={setFilter} />
      </section>

      {loading ? (
        <LoadingSpinner message="Loading tasks..." />
      ) : error ? (
        <ErrorMessage error={error} onRetry={refreshDashboard} />
      ) : (
        <>
          <TaskList
            tasks={tasks}
            totalTasksCount={totalTasksOverall}
            searchQuery={searchTerm}
            selectedFilter={filter}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
          />

          {totalPages > 1 ? (
            <nav className="pagination-bar" aria-label="Task pagination">
              <button
                type="button"
                className="cancel-btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {pagination.currentPage} of {totalPages}
              </span>
              <button
                type="button"
                className="cancel-btn"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
};

export default Dashboard;
