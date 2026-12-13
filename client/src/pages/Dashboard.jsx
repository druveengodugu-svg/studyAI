import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTasks } from "../context/TaskContext.jsx";
import AddTaskForm from "../components/AddTaskForm.jsx";
import EditTaskForm from "../components/EditTaskForm.jsx";
import SearchBar from "../components/SearchBar.jsx";
import FilterTabs from "../components/FilterTabs.jsx";
import TaskList from "../components/TaskList.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const {
    stats,
    addTask,
    updateTask,
    deleteTask,
    filter,
    setFilter,
    searchTerm,
    setSearchTerm,
  } = useTasks();

  const [editingTask, setEditingTask] = useState(null);

  const handleUpdateTask = (updatedTask) => {
    updateTask(updatedTask.id, updatedTask);
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId) => {
    deleteTask(taskId);
    if (editingTask?.id === taskId) {
      setEditingTask(null);
    }
  };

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

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Total Tasks</span>
            <strong className="stat-value">{stats.total}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Pending</span>
            <strong className="stat-value">{stats.pending}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">In-Progress</span>
            <strong className="stat-value">{stats.inProgress}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{stats.completed}</strong>
          </div>
        </div>
      </section>

      <AddTaskForm onAddTask={addTask} />

      {editingTask ? (
        <EditTaskForm
          key={editingTask.id}
          task={editingTask}
          onUpdateTask={handleUpdateTask}
          onCancel={() => setEditingTask(null)}
        />
      ) : null}

      <section className="controls-section" aria-label="Search and filter tasks">
        <SearchBar searchValue={searchTerm} onSearchChange={setSearchTerm} />
        <FilterTabs selectedFilter={filter} onFilterChange={setFilter} />
      </section>

      <TaskList
        onEditTask={setEditingTask}
        onDeleteTask={handleDeleteTask}
      />
    </div>
  );
};

export default Dashboard;
