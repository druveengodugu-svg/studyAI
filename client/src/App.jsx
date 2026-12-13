import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import AddTaskForm from "./components/AddTaskForm.jsx";
import EditTaskForm from "./components/EditTaskForm.jsx";
import SearchBar from "./components/SearchBar.jsx";
import FilterTabs from "./components/FilterTabs.jsx";
import TaskList from "./components/TaskList.jsx";

const STORAGE_KEY = "studyai_tasks";

const generateTaskId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageWarning, setStorageWarning] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");

  // Effect 1: Load persisted tasks from localStorage once on initial mount
  useEffect(() => {
    try {
      const savedTasksRaw = localStorage.getItem(STORAGE_KEY);
      if (savedTasksRaw !== null) {
        const parsedTasks = JSON.parse(savedTasksRaw);
        if (Array.isArray(parsedTasks)) {
          setTasks(parsedTasks);
        } else {
          setStorageWarning("Saved tasks data had an invalid format. Starting with an empty list.");
        }
      }
    } catch {
      setStorageWarning("Saved tasks in localStorage were corrupted. Starting with an empty list.");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Effect 2: Save tasks to localStorage whenever tasks change after initial load completes
  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      setStorageWarning("Unable to save tasks to localStorage.");
    }
  }, [tasks, isLoaded]);

  const handleAddTask = (taskData) => {
    const newTask = {
      id: generateTaskId(),
      title: taskData.title,
      subject: taskData.subject,
      priority: taskData.priority,
      status: "Pending",
    };

    setTasks((prevTasks) => [...prevTasks, newTask]);
    setStorageWarning("");
  };

  const handleStartEdit = (task) => {
    setEditingTask(task);
  };

  const handleUpdateTask = (updatedTask) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === updatedTask.id
          ? { ...task, ...updatedTask, id: task.id }
          : task
      )
    );
    setEditingTask(null);
    setStorageWarning("");
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
    if (editingTask?.id === taskId) {
      setEditingTask(null);
    }
    setStorageWarning("");
  };

  const handleSearchChange = useCallback((debouncedValue) => {
    setSearchQuery(debouncedValue);
  }, []);

  // Derive visible tasks by combining status filter and debounced search simultaneously
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      selectedFilter === "All" || task.status === selectedFilter;

    const matchesSearch =
      normalizedQuery === "" ||
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.subject.toLowerCase().includes(normalizedQuery);

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="app-shell">
      <Header />

      <main className="main-content" id="tasks">
        {storageWarning ? (
          <div className="storage-warning" role="alert">
            <span>{storageWarning}</span>
            <button
              type="button"
              className="dismiss-warning-btn"
              onClick={() => setStorageWarning("")}
            >
              Dismiss
            </button>
          </div>
        ) : null}

        <AddTaskForm onAddTask={handleAddTask} />

        {editingTask ? (
          <EditTaskForm
            key={editingTask.id}
            task={editingTask}
            onUpdateTask={handleUpdateTask}
            onCancel={handleCancelEdit}
          />
        ) : null}

        <section className="controls-section" aria-label="Search and filter tasks">
          <SearchBar searchValue={searchQuery} onSearchChange={handleSearchChange} />
          <FilterTabs
            selectedFilter={selectedFilter}
            onFilterChange={setSelectedFilter}
          />
        </section>

        <TaskList
          tasks={filteredTasks}
          totalTasksCount={tasks.length}
          searchQuery={searchQuery}
          selectedFilter={selectedFilter}
          onEditTask={handleStartEdit}
          onDeleteTask={handleDeleteTask}
        />
      </main>
    </div>
  );
};

export default App;
