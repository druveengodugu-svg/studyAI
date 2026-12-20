// ============================================================
// StudyAI - Day 3: In-Memory Database Layer (ES Module)
// ============================================================

import taskUtils from "../utils/taskUtils.js";

const { createTaskIdGenerator } = taskUtils;

const VALID_STATUSES = ["pending", "completed", "in-progress"];
const VALID_PRIORITIES = ["high", "medium", "low"];

const PRIORITY_RANK = {
  high: 1,
  medium: 2,
  low: 3,
};

/**
 * Recursively freezes an object or array so initial sample data cannot be mutated.
 * @param {*} value - Value to freeze.
 * @returns {*} The frozen value.
 */
const deepFreeze = (value) => {
  if (value === null || typeof value !== "object" || value instanceof Date) {
    return value;
  }

  Object.freeze(value);

  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }

  return value;
};

/**
 * Recursively clones objects, arrays, and Date instances for safe immutable operations.
 * @param {*} value - Value to clone.
 * @returns {*} Deep-cloned value.
 */
const cloneValue = (value) => {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (value instanceof Date) {
    return new Date(value.getTime());
  }

  if (Array.isArray(value)) {
    return value.map(cloneValue);
  }

  const clonedObject = {};
  for (const [key, entryValue] of Object.entries(value)) {
    clonedObject[key] = cloneValue(entryValue);
  }
  return clonedObject;
};

/**
 * Validates that a value is a non-null plain object (not an array).
 * @param {*} value - Value to check.
 * @returns {boolean} True if plain object.
 */
const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date);

/**
 * Validates required properties and allowed values on a new task object.
 * @param {Object} task - Task input object.
 */
const validateNewTask = (task) => {
  if (!isPlainObject(task)) {
    throw new TypeError("Invalid task: expected a plain task object.");
  }

  const requiredStringFields = ["title", "subject", "priority", "status"];
  for (const field of requiredStringFields) {
    if (typeof task[field] !== "string" || task[field].trim() === "") {
      throw new Error(`Invalid task: missing or empty required property "${field}".`);
    }
  }

  if (!VALID_STATUSES.includes(task.status)) {
    throw new Error(
      `Invalid status "${task.status}": expected one of ${VALID_STATUSES.join(", ")}.`
    );
  }

  if (!VALID_PRIORITIES.includes(task.priority)) {
    throw new Error(
      `Invalid priority "${task.priority}": expected one of ${VALID_PRIORITIES.join(", ")}.`
    );
  }

  if (task.dueDate !== undefined && task.dueDate !== null) {
    const parsedDate = new Date(task.dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new Error("Invalid task: dueDate must be a valid Date or date string.");
    }
  }
};

/**
 * Compares two tasks by a given field and sort direction.
 * @param {Object} taskA - First task.
 * @param {Object} taskB - Second task.
 * @param {string} sortBy - Field name to sort on.
 * @param {string} order - Sort direction ("asc" or "desc").
 * @returns {number} Comparator result.
 */
const compareTasks = (taskA, taskB, sortBy, order) => {
  const direction = order === "asc" ? 1 : -1;
  const valueA = taskA?.[sortBy];
  const valueB = taskB?.[sortBy];

  if (sortBy === "priority") {
    const rankA = PRIORITY_RANK[String(valueA).toLowerCase()] ?? Number.MAX_SAFE_INTEGER;
    const rankB = PRIORITY_RANK[String(valueB).toLowerCase()] ?? Number.MAX_SAFE_INTEGER;
    return (rankA - rankB) * direction;
  }

  if (sortBy === "dueDate" || (valueA instanceof Date && valueB instanceof Date)) {
    const timeA = valueA ? new Date(valueA).getTime() : Number.MAX_SAFE_INTEGER;
    const timeB = valueB ? new Date(valueB).getTime() : Number.MAX_SAFE_INTEGER;
    return (timeA - timeB) * direction;
  }

  if (typeof valueA === "number" && typeof valueB === "number") {
    return (valueA - valueB) * direction;
  }

  return (
    String(valueA ?? "").localeCompare(String(valueB ?? ""), undefined, {
      sensitivity: "base",
    }) * direction
  );
};

/**
 * Creates an in-memory database backed by closure-scoped private arrays.
 * Deep-freezes the initial sampleData snapshot and clones all entries so the
 * original sample data is never mutated.
 *
 * @param {Object} [sampleData={}] - Optional seed data containing tasks, student/students, and subjects.
 * @returns {Object} Database API with CRUD and statistics methods.
 */
const createDatabase = (sampleData = {}) => {
  if (sampleData !== null && typeof sampleData !== "object") {
    throw new TypeError("Invalid sampleData: expected an object.");
  }

  const safeSampleData = sampleData ?? {};

  // Freeze initial seed data and all nested structures to prevent accidental mutation
  deepFreeze(safeSampleData);

  // Private closure state cloned independently from the frozen sampleData
  let tasksStore = Array.isArray(safeSampleData?.tasks)
    ? safeSampleData.tasks.map(cloneValue)
    : [];

  let studentsStore = Array.isArray(safeSampleData?.students)
    ? safeSampleData.students.map(cloneValue)
    : isPlainObject(safeSampleData?.student)
      ? [cloneValue(safeSampleData.student)]
      : [];

  let subjectsStore = Array.isArray(safeSampleData?.subjects)
    ? [...safeSampleData.subjects]
    : [
        ...new Set([
          ...studentsStore.flatMap((s) =>
            Array.isArray(s?.enrolledSubjects) ? s.enrolledSubjects : []
          ),
          ...tasksStore.map((t) => t?.subject).filter(Boolean),
        ]),
      ];

  // Reuse Day 2 ID generator while skipping any IDs already present in seeded tasks
  const generateSequentialId = createTaskIdGenerator();
  const generateUniqueTaskId = () => {
    let nextId = generateSequentialId();
    while (tasksStore.some((existing) => existing.id === nextId)) {
      nextId = generateSequentialId();
    }
    return nextId;
  };

  /**
   * Adds a new task to the database and returns a clone of the created record.
   * Generates a unique ID if one is not supplied.
   * @param {Object} task - New task payload.
   * @returns {Object} Newly created task.
   */
  const addTask = (task) => {
    validateNewTask(task);

    const assignedId = task.id ?? generateUniqueTaskId();
    if (tasksStore.some((existing) => existing.id === assignedId)) {
      throw new Error(`Duplicate task ID "${assignedId}": task already exists.`);
    }

    const newTask = {
      ...cloneValue(task),
      id: assignedId,
      dueDate: task.dueDate !== undefined ? cloneValue(task.dueDate) : null,
    };

    tasksStore = [...tasksStore, newTask];

    if (newTask.subject && !subjectsStore.includes(newTask.subject)) {
      subjectsStore = [...subjectsStore, newTask.subject];
    }

    return cloneValue(newTask);
  };

  /**
   * Retrieves a single task by ID, or null if not found.
   * @param {string|number} id - Task identifier.
   * @returns {Object|null} Cloned matching task or null.
   */
  const getTask = (id) => {
    if (id === undefined || id === null) {
      return null;
    }

    const foundTask = tasksStore.find((task) => task.id === id);
    return foundTask ? cloneValue(foundTask) : null;
  };

  /**
   * Retrieves a single student by ID, or null if not found.
   * @param {string|number} id - Student identifier.
   * @returns {Object|null} Cloned matching student or null.
   */
  const getStudent = (id) => {
    if (id === undefined || id === null) {
      return null;
    }

    const foundStudent = studentsStore.find((student) => student.id === id);
    return foundStudent ? cloneValue(foundStudent) : null;
  };

  /**
   * Immutably updates an existing task with the supplied properties.
   * @param {string|number} id - Target task ID.
   * @param {Object} updates - Fields to update.
   * @returns {Object|null} Cloned updated task, or null if the task does not exist.
   */
  const updateTask = (id, updates) => {
    if (!isPlainObject(updates)) {
      throw new TypeError("Invalid updates: expected a plain object.");
    }

    const existingTask = tasksStore.find((task) => task.id === id);
    if (!existingTask) {
      return null;
    }

    if (updates.status !== undefined && !VALID_STATUSES.includes(updates.status)) {
      throw new Error(
        `Invalid status "${updates.status}": expected one of ${VALID_STATUSES.join(", ")}.`
      );
    }

    if (updates.priority !== undefined && !VALID_PRIORITIES.includes(updates.priority)) {
      throw new Error(
        `Invalid priority "${updates.priority}": expected one of ${VALID_PRIORITIES.join(", ")}.`
      );
    }

    if (updates.dueDate !== undefined && updates.dueDate !== null) {
      const parsedDate = new Date(updates.dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        throw new Error("Invalid updates: dueDate must be a valid Date or date string.");
      }
    }

    const updatedTask = {
      ...existingTask,
      ...cloneValue(updates),
      id: existingTask.id, // Keep original ID immutable
      ...(existingTask.userId !== undefined ? { userId: existingTask.userId } : {}),
    };

    tasksStore = tasksStore.map((task) => (task.id === id ? updatedTask : task));
    return cloneValue(updatedTask);
  };

  /**
   * Deletes a task by ID using filter() without mutating previous array references.
   * @param {string|number} id - Task ID to remove.
   * @returns {Object|null} Cloned deleted task, or null if not found.
   */
  const deleteTask = (id) => {
    const taskToDelete = tasksStore.find((task) => task.id === id);
    if (!taskToDelete) {
      return null;
    }

    tasksStore = tasksStore.filter((task) => task.id !== id);
    return cloneValue(taskToDelete);
  };

  /**
   * Queries tasks with optional filtering (status, priority, subject, or custom filter),
   * sorting (sortBy, order), and result limiting (limit) using chained array methods.
   * @param {Object} [options={}] - Query options.
   * @returns {Array<Object>} Cloned array of matching tasks.
   */
  const getAllTasks = (options = {}) => {
    if (options !== null && typeof options !== "object") {
      throw new TypeError("Invalid options: expected an options object.");
    }

    const {
      filter: filterOption,
      status,
      priority,
      subject,
      userId,
      sortBy,
      order = "asc",
      limit,
    } = options ?? {};

    if (order !== "asc" && order !== "desc") {
      throw new Error('Invalid order: expected "asc" or "desc".');
    }

    if (limit !== undefined && (typeof limit !== "number" || limit < 0 || Number.isNaN(limit))) {
      throw new TypeError("Invalid limit: expected a non-negative number.");
    }

    const filterObj = isPlainObject(filterOption) ? filterOption : {};
    const targetStatus = status ?? filterObj.status;
    const targetPriority = priority ?? filterObj.priority;
    const targetSubject = subject ?? filterObj.subject;
    const targetUserId = userId ?? filterObj.userId;
    const sliceEnd = limit !== undefined ? limit : tasksStore.length;

    return tasksStore
      .filter((task) => {
        if (typeof filterOption === "function" && !filterOption(cloneValue(task))) {
          return false;
        }
        if (targetUserId !== undefined && task.userId !== targetUserId) {
          return false;
        }
        if (targetStatus !== undefined && task.status !== targetStatus) {
          return false;
        }
        if (targetPriority !== undefined && task.priority !== targetPriority) {
          return false;
        }
        if (targetSubject !== undefined && task.subject !== targetSubject) {
          return false;
        }
        return true;
      })
      .sort((taskA, taskB) => (sortBy ? compareTasks(taskA, taskB, sortBy, order) : 0))
      .slice(0, sliceEnd)
      .map(cloneValue);
  };

  /**
   * Computes dynamic task statistics across the database using reduce().
   * Tie-breaking for mostActiveSubject uses deterministic alphabetical order.
   * @returns {Object} Summary statistics object.
   */
  const getStats = () => {
    const initialStats = {
      totalTasks: 0,
      tasksPerStatus: {},
      tasksPerPriority: {},
      subjectCounts: {},
    };

    const aggregated = tasksStore.reduce((acc, task) => {
      acc.totalTasks += 1;

      if (task?.status) {
        acc.tasksPerStatus[task.status] = (acc.tasksPerStatus[task.status] || 0) + 1;
      }

      if (task?.priority) {
        acc.tasksPerPriority[task.priority] = (acc.tasksPerPriority[task.priority] || 0) + 1;
      }

      if (task?.subject) {
        acc.subjectCounts[task.subject] = (acc.subjectCounts[task.subject] || 0) + 1;
      }

      return acc;
    }, initialStats);

    const completedCount = aggregated.tasksPerStatus.completed ?? 0;
    const completionRate =
      aggregated.totalTasks === 0
        ? 0
        : Number(((completedCount / aggregated.totalTasks) * 100).toFixed(2));

    // Determine most active subject; break ties deterministically in alphabetical order
    const mostActiveSubject = Object.entries(aggregated.subjectCounts).reduce(
      (bestSubject, [subjectName, count]) => {
        if (bestSubject === null) {
          return subjectName;
        }
        const bestCount = aggregated.subjectCounts[bestSubject];
        if (count > bestCount) {
          return subjectName;
        }
        if (count === bestCount && subjectName.localeCompare(bestSubject) < 0) {
          return subjectName;
        }
        return bestSubject;
      },
      null
    );

    return {
      totalTasks: aggregated.totalTasks,
      tasksPerStatus: aggregated.tasksPerStatus,
      tasksPerPriority: aggregated.tasksPerPriority,
      completionRate,
      mostActiveSubject,
    };
  };

  return {
    addTask,
    getTask,
    getStudent,
    updateTask,
    deleteTask,
    getAllTasks,
    getStats,
  };
};

export { createDatabase };
