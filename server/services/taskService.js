// ============================================================
// StudyAI - Day 4: Async Service Layer (ES Module)
// ============================================================

import { createDatabase } from "../data/database.js";
import { student as sampleStudent, tasks as sampleTasks } from "../data/sampleData.js";

const VALID_STATUSES = ["pending", "completed", "in-progress"];
const VALID_PRIORITIES = ["high", "medium", "low"];

const MIN_DELAY_MS = 200;
const MAX_DELAY_MS = 500;

/**
 * Simulates a realistic network or database operation delay between minMs and maxMs.
 * @param {number} [minMs=200] - Minimum delay in milliseconds.
 * @param {number} [maxMs=500] - Maximum delay in milliseconds.
 * @returns {Promise<number>} Resolves with the chosen delay duration in milliseconds.
 */
const simulateDelay = (minMs = MIN_DELAY_MS, maxMs = MAX_DELAY_MS) => {
  const delayMs = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => {
    setTimeout(() => resolve(delayMs), delayMs);
  });
};

/**
 * Validates that a value is a non-null plain object (not an array).
 * @param {*} value - Input value to check.
 * @returns {boolean} True when plain object.
 */
const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date);

/**
 * Synchronously validates task input before performing any async database delay.
 * @param {Object} taskData - Task payload to validate.
 */
const validateTaskInput = (taskData) => {
  if (!isPlainObject(taskData)) {
    throw new TypeError("Invalid task data: expected a task object.");
  }

  const requiredFields = ["title", "subject", "status", "priority"];
  for (const field of requiredFields) {
    if (typeof taskData[field] !== "string" || taskData[field].trim() === "") {
      throw new Error(`Missing or invalid required field: "${field}".`);
    }
  }

  if (!VALID_STATUSES.includes(taskData.status)) {
    throw new Error(
      `Invalid status "${taskData.status}": expected one of ${VALID_STATUSES.join(", ")}.`
    );
  }

  if (!VALID_PRIORITIES.includes(taskData.priority)) {
    throw new Error(
      `Invalid priority "${taskData.priority}": expected one of ${VALID_PRIORITIES.join(", ")}.`
    );
  }

  if (taskData.dueDate !== undefined && taskData.dueDate !== null) {
    const parsedDate = new Date(taskData.dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new Error("Invalid dueDate: expected a valid Date or date string.");
    }
  }
};

/**
 * Builds the default initial seed dataset using Day 1 sampleData.
 * Normalizes numeric task IDs into "task-001" format for service consistency.
 * @returns {{ student: Object, tasks: Array<Object> }} Seed data object.
 */
const buildDefaultSeedData = () => ({
  student: {
    ...sampleStudent,
    enrolledSubjects: [...sampleStudent.enrolledSubjects],
    createdAt: new Date(sampleStudent.createdAt.getTime()),
  },
  tasks: sampleTasks.map((task) => ({
    ...task,
    id: typeof task.id === "number" ? `task-${String(task.id).padStart(3, "0")}` : task.id,
    dueDate: new Date(task.dueDate.getTime()),
  })),
});

/**
 * Factory creating the async task service bound to a database instance.
 * @param {Object} [db] - Database instance created via createDatabase().
 * @param {Function} [delayFn=simulateDelay] - Async delay helper.
 * @returns {Object} Async service methods.
 */
const createTaskService = (db = createDatabase(buildDefaultSeedData()), delayFn = simulateDelay) => {
  /**
   * Fetches a task by ID after a simulated async delay.
   * @param {string|number} id - Task identifier.
   * @returns {Promise<Object>} Found task object.
   */
  const getTaskById = async (id) => {
    if (
      id === undefined ||
      id === null ||
      (typeof id === "string" && id.trim() === "") ||
      (typeof id !== "string" && typeof id !== "number")
    ) {
      throw new TypeError("Invalid task ID: expected a non-empty string or number.");
    }

    try {
      await delayFn();
      const task = db.getTask(id);

      if (!task) {
        throw new Error("Task not found");
      }

      return task;
    } catch (error) {
      throw error;
    }
  };

  /**
   * Validates and creates a new task asynchronously in the database.
   * @param {Object} taskData - New task payload.
   * @returns {Promise<Object>} Newly created task object.
   */
  const createTask = async (taskData) => {
    validateTaskInput(taskData);

    try {
      await delayFn();
      return db.addTask(taskData);
    } catch (error) {
      throw error;
    }
  };

  /**
   * Loads student profile, tasks, and task statistics concurrently using Promise.all.
   * @param {string|number} studentId - Student identifier.
   * @returns {Promise<{ student: Object, tasks: Array<Object>, stats: Object }>} Dashboard payload.
   */
  const getDashboardData = async (studentId) => {
    if (
      studentId === undefined ||
      studentId === null ||
      (typeof studentId === "string" && studentId.trim() === "") ||
      (typeof studentId !== "string" && typeof studentId !== "number")
    ) {
      throw new TypeError("Invalid student ID: expected a non-empty string or number.");
    }

    const fetchStudent = async () => {
      await delayFn();
      const student = db.getStudent(studentId);
      if (!student) {
        throw new Error("Student not found");
      }
      return student;
    };

    const fetchStudentTasks = async () => {
      await delayFn();
      const allTasks = db.getAllTasks();
      return allTasks.filter((task) =>
        task.studentId !== undefined ? task.studentId === studentId : true
      );
    };

    const fetchTaskStats = async () => {
      await delayFn();
      return db.getStats();
    };

    try {
      const [student, tasks, stats] = await Promise.all([
        fetchStudent(),
        fetchStudentTasks(),
        fetchTaskStats(),
      ]);

      return {
        student,
        tasks,
        stats,
      };
    } catch (error) {
      throw error;
    }
  };

  return {
    getTaskById,
    createTask,
    getDashboardData,
  };
};

// Default service instance wired to the seeded in-memory database
const defaultService = createTaskService();
const { getTaskById, createTask, getDashboardData } = defaultService;

export {
  simulateDelay,
  createTaskService,
  getTaskById,
  createTask,
  getDashboardData,
};
