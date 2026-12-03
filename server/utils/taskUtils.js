// ============================================================
// StudyAI - Day 2: Task Utility Functions (CommonJS)
// ============================================================

const PRIORITY_RANK = {
  high: 1,
  medium: 2,
  low: 3,
};

const VALID_LOG_OPERATIONS = ["added", "deleted", "updated"];

/**
 * Formats a Date object or date string into YYYY-MM-DD.
 * @param {Date|string} dateValue - Input date value.
 * @returns {string} Formatted date string.
 */
const formatDateToISO = (dateValue) => {
  if (typeof dateValue === "string") {
    const trimmed = dateValue.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const checkDate = new Date(`${trimmed}T00:00:00`);
      if (Number.isNaN(checkDate.getTime())) {
        throw new Error(`Invalid dueDate string: "${dateValue}".`);
      }
      return trimmed;
    }
  }

  const parsedDate = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error("Invalid dueDate: expected a valid Date or date string.");
  }

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

/**
 * Higher-order function that filters tasks using a custom criteria callback.
 * @param {Array<Object>} tasks - Array of task objects.
 * @param {Function} criteria - Predicate callback applied to each task.
 * @returns {Array<Object>} Filtered array of matching tasks.
 */
const filterTasks = (tasks, criteria) => {
  if (!Array.isArray(tasks)) {
    throw new TypeError("Invalid tasks argument: expected an array of tasks.");
  }

  if (typeof criteria !== "function") {
    throw new TypeError("Invalid criteria argument: expected a callback function.");
  }

  return tasks.filter(criteria);
};

/**
 * Returns a new sorted array of tasks by the specified key and order without mutating the original.
 * Supports priority (High -> Medium -> Low for asc), dueDate, title, and general comparable fields.
 * @param {Array<Object>} tasks - Array of task objects.
 * @param {string} key - Property name to sort by (e.g., "priority", "dueDate", "title").
 * @param {string} [order="asc"] - Sort direction: "asc" or "desc".
 * @returns {Array<Object>} New sorted array of tasks.
 */
const sortTasks = (tasks, key, order = "asc") => {
  if (!Array.isArray(tasks)) {
    throw new TypeError("Invalid tasks argument: expected an array of tasks.");
  }

  if (typeof key !== "string" || key.trim() === "") {
    throw new TypeError("Invalid sort key: expected a non-empty string.");
  }

  if (order !== "asc" && order !== "desc") {
    throw new Error('Invalid sort order: expected "asc" or "desc".');
  }

  const direction = order === "asc" ? 1 : -1;

  // Work on a shallow copy so the caller's original array is never mutated
  return [...tasks].sort((taskA, taskB) => {
    const valueA = taskA[key];
    const valueB = taskB[key];

    if (key === "priority") {
      const rankA = PRIORITY_RANK[String(valueA).toLowerCase()];
      const rankB = PRIORITY_RANK[String(valueB).toLowerCase()];

      if (rankA === undefined || rankB === undefined) {
        throw new Error(`Invalid priority value encountered during sort: "${valueA}", "${valueB}".`);
      }

      return (rankA - rankB) * direction;
    }

    if (key === "dueDate" || (valueA instanceof Date && valueB instanceof Date)) {
      const timeA = new Date(valueA).getTime();
      const timeB = new Date(valueB).getTime();

      if (Number.isNaN(timeA) || Number.isNaN(timeB)) {
        throw new Error("Invalid dueDate encountered during sort.");
      }

      return (timeA - timeB) * direction;
    }

    if (typeof valueA === "number" && typeof valueB === "number") {
      return (valueA - valueB) * direction;
    }

    return (
      String(valueA).localeCompare(String(valueB), undefined, {
        sensitivity: "base",
      }) * direction
    );
  });
};

/**
 * Closure factory that generates sequential task IDs (e.g., "task-001", "task-002").
 * The internal counter is private and cannot be accessed or modified externally.
 * @returns {Function} Generator function returning the next task ID string.
 */
const createTaskIdGenerator = () => {
  let counter = 0;

  return () => {
    counter += 1;
    const paddedNumber = String(counter).padStart(3, "0");
    return `task-${paddedNumber}`;
  };
};

/**
 * Dynamically calculates task counts grouped by status and priority using reduce().
 * @param {Array<Object>} tasks - Array of task objects.
 * @returns {{ byStatus: Object, byPriority: Object }} Aggregated task statistics.
 */
const taskStats = (tasks) => {
  if (!Array.isArray(tasks)) {
    throw new TypeError("Invalid tasks argument: expected an array of tasks.");
  }

  return tasks.reduce(
    (stats, task) => {
      if (task && typeof task === "object") {
        if (typeof task.status === "string" && task.status.trim() !== "") {
          stats.byStatus[task.status] = (stats.byStatus[task.status] || 0) + 1;
        }

        if (typeof task.priority === "string" && task.priority.trim() !== "") {
          stats.byPriority[task.priority] = (stats.byPriority[task.priority] || 0) + 1;
        }
      }

      return stats;
    },
    { byStatus: {}, byPriority: {} }
  );
};

/**
 * Formats a single task object into a readable summary line.
 * @param {Object} task - Task object containing id, title, subject, status, priority, and dueDate.
 * @returns {string} Formatted task display string.
 */
const formatTaskForDisplay = (task) => {
  if (!task || typeof task !== "object" || Array.isArray(task)) {
    throw new TypeError("Invalid task argument: expected a task object.");
  }

  const requiredFields = ["id", "title", "subject", "status", "priority", "dueDate"];
  for (const field of requiredFields) {
    if (task[field] === undefined || task[field] === null || task[field] === "") {
      throw new Error(`Invalid task object: missing required property "${field}".`);
    }
  }

  const formattedDueDate = formatDateToISO(task.dueDate);

  return `[${task.id}] ${task.title} | Subject: ${task.subject} | Status: ${task.status} | Priority: ${task.priority} | Due: ${formattedDueDate}`;
};

/**
 * Closure factory that creates a task activity logger with private history storage.
 * Supports "added", "deleted", and "updated" operations.
 * @returns {{ log: Function, getHistory: Function }} Logger interface.
 */
const createTaskLogger = () => {
  const history = [];

  const log = (operation, taskId) => {
    if (!VALID_LOG_OPERATIONS.includes(operation)) {
      throw new Error(
        `Invalid operation "${operation}": expected one of ${VALID_LOG_OPERATIONS.join(", ")}.`
      );
    }

    if (taskId === undefined || taskId === null || String(taskId).trim() === "") {
      throw new TypeError("Invalid taskId: expected a non-empty task ID.");
    }

    const record = {
      operation,
      taskId,
      timestamp: new Date().toISOString(),
    };

    history.push(record);
    return { ...record };
  };

  // Return copies so callers cannot mutate the private history array or its entries
  const getHistory = () => history.map((entry) => ({ ...entry }));

  return {
    log,
    getHistory,
  };
};

module.exports = {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger,
};
