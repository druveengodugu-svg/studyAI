// ============================================================
// StudyAI - Day 3: Data Transformation Layer (CommonJS)
// ============================================================

/**
 * Formats a Date instance or date string into a clean YYYY-MM-DD value.
 * Returns null when dueDate is absent.
 * @param {Date|string|null|undefined} dueDate - Raw dueDate field.
 * @returns {string|null} Normalized date string or null.
 */
const normalizeDueDate = (dueDate) => {
  if (dueDate === undefined || dueDate === null || dueDate === "") {
    return null;
  }

  if (typeof dueDate === "string") {
    const trimmed = dueDate.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
  }

  const parsed = dueDate instanceof Date ? dueDate : new Date(dueDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Transforms a single task into a clean, API-friendly object without mutating the source.
 * @param {Object} task - Raw task object.
 * @returns {Object} Normalized task object with id, title, subject, status, priority, and dueDate.
 */
const transformTask = (task) => {
  if (!task || typeof task !== "object" || Array.isArray(task)) {
    throw new TypeError("Invalid task: expected a task object.");
  }

  const {
    id = null,
    title = "",
    subject = "",
    status = "pending",
    priority = "medium",
    dueDate = null,
  } = task;

  return {
    id: id ?? null,
    title: title?.trim?.() ?? String(title),
    subject: subject?.trim?.() ?? String(subject),
    status: status ?? "pending",
    priority: priority ?? "medium",
    dueDate: normalizeDueDate(dueDate),
  };
};

/**
 * Transforms a student object into a clean, API-friendly shape without mutating the source.
 * @param {Object} student - Raw student object.
 * @returns {Object} Normalized student object with id, name, email, enrolledSubjects, and createdAt.
 */
const transformStudent = (student) => {
  if (!student || typeof student !== "object" || Array.isArray(student)) {
    throw new TypeError("Invalid student: expected a student object.");
  }

  const {
    id = null,
    name = "",
    email = "",
    enrolledSubjects,
    createdAt = null,
  } = student;

  const safeSubjects = Array.isArray(enrolledSubjects) ? [...enrolledSubjects] : [];
  const safeCreatedAt =
    createdAt instanceof Date
      ? createdAt.toISOString()
      : (createdAt?.toString?.() ?? null);

  return {
    id: id ?? null,
    name: name?.trim?.() ?? String(name),
    email: email?.trim?.() ?? String(email),
    enrolledSubjects: [...safeSubjects],
    createdAt: safeCreatedAt,
  };
};

/**
 * Transforms an array of tasks into clean API-friendly objects using map().
 * @param {Array<Object>} tasks - Array of raw task objects.
 * @returns {Array<Object>} New array of transformed tasks.
 */
const transformTasks = (tasks) => {
  if (!Array.isArray(tasks)) {
    throw new TypeError("Invalid tasks: expected an array of tasks.");
  }

  return tasks.map((task) => transformTask(task));
};

/**
 * Filters tasks matching a specific subject using strict equality (===).
 * @param {Array<Object>} tasks - Array of task objects.
 * @param {string} subject - Target subject name.
 * @returns {Array<Object>} Tasks belonging to the specified subject.
 */
const getTasksBySubject = (tasks, subject) => {
  if (!Array.isArray(tasks)) {
    throw new TypeError("Invalid tasks: expected an array of tasks.");
  }

  if (typeof subject !== "string") {
    throw new TypeError("Invalid subject: expected a subject string.");
  }

  return tasks.filter((task) => task?.subject === subject);
};

/**
 * Calculates the percentage (0-100) of tasks whose status is "completed".
 * Handles empty arrays safely by returning 0.
 * @param {Array<Object>} tasks - Array of task objects.
 * @returns {number} Completion percentage between 0 and 100.
 */
const getCompletedTaskPercentage = (tasks) => {
  if (!Array.isArray(tasks)) {
    throw new TypeError("Invalid tasks: expected an array of tasks.");
  }

  if (tasks.length === 0) {
    return 0;
  }

  const completedCount = tasks.reduce(
    (count, task) => (task?.status === "completed" ? count + 1 : count),
    0
  );

  return Number(((completedCount / tasks.length) * 100).toFixed(2));
};

module.exports = {
  transformTask,
  transformStudent,
  transformTasks,
  getTasksBySubject,
  getCompletedTaskPercentage,
};
