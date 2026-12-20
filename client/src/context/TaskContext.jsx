import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import {
  createTask as apiCreateTask,
  deleteTask as apiDeleteTask,
  getDashboardStats as apiGetDashboardStats,
  getSubjects as apiGetSubjects,
  getTaskById as apiGetTaskById,
  getTasksPaginated as apiGetTasksPaginated,
  updateTask as apiUpdateTask,
} from "../services/taskService.js";

const DEFAULT_STATS = {
  totalTasks: 0,
  tasksByStatus: {
    pending: 0,
    "in-progress": 0,
    completed: 0,
  },
  completionRate: 0,
  subjectBreakdown: [],
  weeklyProgress: [],
};

const DEFAULT_LIMIT = 10;

const TaskContext = createContext(null);

const TaskProvider = ({ children }) => {
  const { isAuthenticated, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalTasks: 0,
    limit: DEFAULT_LIMIT,
  });
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [filter, setFilterState] = useState("All");
  const [searchTerm, setSearchTermState] = useState("");
  const [sortBy, setSortByState] = useState("createdAt");
  const [sortOrder, setSortOrderState] = useState("desc");
  const [page, setPage] = useState(1);

  const requestCounterRef = useRef(0);

  const handleUnauthorized = useCallback(
    async (err) => {
      if (err?.status === 401) {
        await logout();
        return true;
      }
      return false;
    },
    [logout]
  );

  const fetchDashboardData = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    const requestId = requestCounterRef.current + 1;
    requestCounterRef.current = requestId;

    setLoading(true);
    setError(null);

    try {
      const [tasksResponse, statsResponse, subjectsResponse] = await Promise.all([
        apiGetTasksPaginated({
          status: filter,
          search: searchTerm,
          sort: sortBy,
          order: sortOrder,
          page,
          limit: DEFAULT_LIMIT,
        }),
        apiGetDashboardStats(),
        apiGetSubjects(),
      ]);

      if (requestCounterRef.current !== requestId) {
        return;
      }

      setTasks(tasksResponse.tasks);
      setPagination(
        tasksResponse.pagination ?? {
          currentPage: page,
          totalPages: tasksResponse.tasks.length > 0 ? 1 : 0,
          totalTasks: tasksResponse.tasks.length,
          limit: DEFAULT_LIMIT,
        }
      );
      setStats(statsResponse ?? DEFAULT_STATS);
      setSubjects(Array.isArray(subjectsResponse) ? subjectsResponse : []);
    } catch (err) {
      if (requestCounterRef.current !== requestId) {
        return;
      }
      const wasUnauthorized = await handleUnauthorized(err);
      if (!wasUnauthorized) {
        setError(err?.serverMessage || err?.message || "Failed to load tasks.");
      }
    } finally {
      if (requestCounterRef.current === requestId) {
        setLoading(false);
      }
    }
  }, [isAuthenticated, filter, searchTerm, sortBy, sortOrder, page, handleUnauthorized]);

  // Clear task state on logout; fetch real backend tasks/stats when authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      requestCounterRef.current += 1;
      setTasks([]);
      setPagination({
        currentPage: 1,
        totalPages: 0,
        totalTasks: 0,
        limit: DEFAULT_LIMIT,
      });
      setStats(DEFAULT_STATS);
      setSubjects([]);
      setError(null);
      setLoading(false);
      setFilterState("All");
      setSearchTermState("");
      setPage(1);
      return;
    }

    fetchDashboardData();
  }, [isAuthenticated, fetchDashboardData]);

  const setFilter = useCallback((nextFilter) => {
    setFilterState(nextFilter);
    setPage(1);
  }, []);

  const setSearchTerm = useCallback((nextSearch) => {
    setSearchTermState((prev) => {
      if (prev !== nextSearch) {
        setPage(1);
      }
      return nextSearch;
    });
  }, []);

  const setSort = useCallback((nextSortBy, nextSortOrder = "asc") => {
    setSortByState(nextSortBy);
    setSortOrderState(nextSortOrder);
    setPage(1);
  }, []);

  const addTask = useCallback(
    async (taskData) => {
      try {
        const created = await apiCreateTask(taskData);
        await fetchDashboardData();
        return created;
      } catch (err) {
        await handleUnauthorized(err);
        throw err;
      }
    },
    [fetchDashboardData, handleUnauthorized]
  );

  const updateTask = useCallback(
    async (id, updates) => {
      try {
        const updated = await apiUpdateTask(id, updates);
        await fetchDashboardData();
        return updated;
      } catch (err) {
        await handleUnauthorized(err);
        throw err;
      }
    },
    [fetchDashboardData, handleUnauthorized]
  );

  const deleteTask = useCallback(
    async (id) => {
      try {
        await apiDeleteTask(id);
        await fetchDashboardData();
      } catch (err) {
        await handleUnauthorized(err);
        throw err;
      }
    },
    [fetchDashboardData, handleUnauthorized]
  );

  const getTaskById = useCallback(
    async (id) => {
      try {
        return await apiGetTaskById(id);
      } catch (err) {
        await handleUnauthorized(err);
        throw err;
      }
    },
    [handleUnauthorized]
  );

  const value = {
    tasks,
    filteredTasks: tasks,
    pagination,
    stats,
    subjects,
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
    refreshDashboard: fetchDashboardData,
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
