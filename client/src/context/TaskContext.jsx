import { createContext, useCallback, useContext, useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage.js";
import { TASKS_STORAGE_KEY } from "../services/taskService.js";

const generateTaskId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const TaskContext = createContext(null);

const TaskProvider = ({ children }) => {
  const [storedTasks, setStoredTasks] = useLocalStorage(TASKS_STORAGE_KEY, []);
  const tasks = Array.isArray(storedTasks) ? storedTasks : [];

  const [filter, setFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  /**
   * Synchronizes tasks fetched from the service layer into shared TaskContext state.
   * @param {Array<Object>} fetchedTasks - Tasks returned by taskService.getTasks().
   */
  const hydrateTasks = useCallback(
    (fetchedTasks) => {
      if (Array.isArray(fetchedTasks)) {
        setStoredTasks(fetchedTasks.map((task) => ({ ...task })));
      }
    },
    [setStoredTasks]
  );

  const addTask = useCallback(
    (taskData) => {
      const newTask = {
        id: generateTaskId(),
        title: taskData.title,
        subject: taskData.subject,
        priority: taskData.priority,
        status: "Pending",
      };

      setStoredTasks((prevTasks) => [
        ...(Array.isArray(prevTasks) ? prevTasks : []),
        newTask,
      ]);

      return newTask;
    },
    [setStoredTasks]
  );

  const updateTask = useCallback(
    (id, updates) => {
      setStoredTasks((prevTasks) =>
        (Array.isArray(prevTasks) ? prevTasks : []).map((task) =>
          task.id === id ? { ...task, ...updates, id: task.id } : task
        )
      );
    },
    [setStoredTasks]
  );

  const deleteTask = useCallback(
    (id) => {
      setStoredTasks((prevTasks) =>
        (Array.isArray(prevTasks) ? prevTasks : []).filter(
          (task) => task.id !== id
        )
      );
    },
    [setStoredTasks]
  );

  const getTaskById = useCallback(
    (id) => tasks.find((task) => String(task.id) === String(id)) ?? null,
    [tasks]
  );

  // Derive filtered tasks combining status filter and debounced search term
  const normalizedQuery = searchTerm.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = filter === "All" || task.status === filter;
    const matchesSearch =
      normalizedQuery === "" ||
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.subject.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesSearch;
  });

  // Compute live task statistics dynamically
  const stats = tasks.reduce(
    (acc, task) => {
      acc.total += 1;
      if (task.status === "Pending") acc.pending += 1;
      else if (task.status === "In-Progress") acc.inProgress += 1;
      else if (task.status === "Completed") acc.completed += 1;
      return acc;
    },
    { total: 0, pending: 0, inProgress: 0, completed: 0 }
  );

  const value = {
    tasks,
    filteredTasks,
    filter,
    setFilter,
    searchTerm,
    setSearchTerm,
    stats,
    hydrateTasks,
    addTask,
    updateTask,
    deleteTask,
    getTaskById,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTasks must be used within a TaskProvider.");
  }
  return context;
};

export { TaskContext, TaskProvider, useTasks };
