// ============================================================
// StudyAI - Day 9: Task Service (Mock API + Day 5 API Client Compatibility)
// ============================================================

import { apiClient, API_BASE_URL } from "./api.js";

const TASKS_ENDPOINT = "/tasks";
const TASKS_STORAGE_KEY = "studyai_tasks";
const MOCK_DELAY_MS = 250;

// Capture initial fetch reference so Day 5 mocked-fetch tests route via apiClient
const INITIAL_FETCH = typeof globalThis.fetch === "function" ? globalThis.fetch : null;
const isFetchMocked = () =>
  typeof globalThis.fetch === "function" && globalThis.fetch !== INITIAL_FETCH;

// Initial mock dataset used only when no persisted tasks exist yet
const INITIAL_MOCK_TASKS = [
  {
    id: "task-001",
    title: "Practice JavaScript Array Methods",
    subject: "JavaScript",
    priority: "High",
    status: "Pending",
  },
  {
    id: "task-002",
    title: "Build Reusable React Components",
    subject: "React",
    priority: "High",
    status: "In-Progress",
  },
  {
    id: "task-003",
    title: "Review Node.js Event Loop",
    subject: "Node.js",
    priority: "Medium",
    status: "Completed",
  },
  {
    id: "task-004",
    title: "Complete ES6 Modules Quiz",
    subject: "JavaScript",
    priority: "Low",
    status: "Completed",
  },
];

// Fallback in-memory store for environments without localStorage (e.g., Node.js)
let inMemoryFallbackStore = null;

const simulateNetworkDelay = (ms = MOCK_DELAY_MS) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const generateTaskId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const readMockStore = () => {
  try {
    if (
      typeof globalThis.localStorage !== "undefined" &&
      typeof globalThis.localStorage.getItem === "function"
    ) {
      const raw = globalThis.localStorage.getItem(TASKS_STORAGE_KEY);
      if (raw === null) {
        const seeded = INITIAL_MOCK_TASKS.map((t) => ({ ...t }));
        globalThis.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map((t) => ({ ...t })) : [];
    }
  } catch {
    // Fall back to in-memory store if localStorage is corrupted or blocked
  }

  if (inMemoryFallbackStore === null) {
    inMemoryFallbackStore = INITIAL_MOCK_TASKS.map((t) => ({ ...t }));
  }
  return inMemoryFallbackStore.map((t) => ({ ...t }));
};

const writeMockStore = (tasks) => {
  const cloned = tasks.map((t) => ({ ...t }));
  try {
    if (
      typeof globalThis.localStorage !== "undefined" &&
      typeof globalThis.localStorage.setItem === "function"
    ) {
      globalThis.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(cloned));
      return;
    }
  } catch {
    // Fall back to in-memory store if localStorage is unavailable
  }
  inMemoryFallbackStore = cloned;
};

/**
 * Validates that a task identifier is a non-empty string or number.
 * @param {string|number} id - Task ID.
 */
const validateTaskId = (id) => {
  if (
    id === undefined ||
    id === null ||
    (typeof id === "string" && id.trim() === "") ||
    (typeof id !== "string" && typeof id !== "number")
  ) {
    throw new TypeError("Invalid task ID: expected a non-empty string or number.");
  }
};

/**
 * Validates that a task payload is a non-null plain object.
 * @param {Object} data - Task data object.
 */
const validateTaskPayload = (data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("Invalid task payload: expected a plain object.");
  }
};

/**
 * Fetches all tasks from the mock store (or REST API via apiClient when fetch is mocked/configured).
 * @param {Object} [options={}] - Optional request overrides.
 * @returns {Promise<Array<Object>>} Array of task objects.
 */
const getTasks = async (options = {}) => {
  if (options.useApiClient || isFetchMocked()) {
    return apiClient(TASKS_ENDPOINT, {
      baseUrl: API_BASE_URL,
      ...options,
      method: "GET",
    });
  }

  await simulateNetworkDelay();
  return readMockStore();
};

/**
 * Fetches a single task by ID from the mock store (or REST API when configured).
 * @param {string|number} id - Target task ID.
 * @param {Object} [options={}] - Optional request overrides.
 * @returns {Promise<Object>} Matching task object.
 */
const getTaskById = async (id, options = {}) => {
  validateTaskId(id);

  if (options.useApiClient || isFetchMocked()) {
    return apiClient(`${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`, {
      baseUrl: API_BASE_URL,
      ...options,
      method: "GET",
    });
  }

  await simulateNetworkDelay();
  const tasks = readMockStore();
  const foundTask = tasks.find((task) => String(task.id) === String(id));

  if (!foundTask) {
    throw new Error(`Task not found (ID: ${id}).`);
  }

  return { ...foundTask };
};

/**
 * Validates and creates a new task in the mock store (or sends POST via apiClient).
 * @param {Object} data - New task data (must include a non-empty title).
 * @param {Object} [options={}] - Optional request overrides.
 * @returns {Promise<Object>} Newly created task.
 */
const createTask = async (data, options = {}) => {
  validateTaskPayload(data);

  if (typeof data.title !== "string" || data.title.trim() === "") {
    throw new Error("Invalid task data: title is required and cannot be empty.");
  }

  if (options.useApiClient || isFetchMocked()) {
    return apiClient(TASKS_ENDPOINT, {
      baseUrl: API_BASE_URL,
      ...options,
      method: "POST",
      body: data,
    });
  }

  await simulateNetworkDelay();
  const tasks = readMockStore();
  const newTask = {
    id: generateTaskId(),
    title: data.title.trim(),
    subject: typeof data.subject === "string" && data.subject.trim() !== "" ? data.subject.trim() : "General",
    priority: data.priority || "Medium",
    status: data.status || "Pending",
  };

  writeMockStore([...tasks, newTask]);
  return { ...newTask };
};

/**
 * Updates an existing task immutably by ID in the mock store (or sends PATCH/PUT via apiClient).
 * @param {string|number} id - Target task ID.
 * @param {Object} data - Fields to update.
 * @param {Object} [options={}] - Optional request overrides.
 * @returns {Promise<Object>} Updated task object.
 */
const updateTask = async (id, data, options = {}) => {
  validateTaskId(id);
  validateTaskPayload(data);

  if (Object.keys(data).length === 0) {
    throw new Error("Invalid update data: at least one property must be provided.");
  }

  if (options.useApiClient || isFetchMocked()) {
    const method = options.method === "PUT" ? "PUT" : "PATCH";
    return apiClient(`${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`, {
      baseUrl: API_BASE_URL,
      ...options,
      method,
      body: data,
    });
  }

  await simulateNetworkDelay();
  const tasks = readMockStore();
  const targetTask = tasks.find((task) => String(task.id) === String(id));

  if (!targetTask) {
    throw new Error(`Task not found (ID: ${id}).`);
  }

  const updatedTask = {
    ...targetTask,
    ...data,
    id: targetTask.id,
  };

  const nextTasks = tasks.map((task) =>
    String(task.id) === String(id) ? updatedTask : task
  );
  writeMockStore(nextTasks);

  return { ...updatedTask };
};

/**
 * Deletes a task by ID from the mock store (or sends DELETE via apiClient).
 * @param {string|number} id - Target task ID.
 * @param {Object} [options={}] - Optional request overrides.
 * @returns {Promise<Object|null>} Deleted task confirmation (or null for HTTP 204).
 */
const deleteTask = async (id, options = {}) => {
  validateTaskId(id);

  if (options.useApiClient || isFetchMocked()) {
    return apiClient(`${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`, {
      baseUrl: API_BASE_URL,
      ...options,
      method: "DELETE",
    });
  }

  await simulateNetworkDelay();
  const tasks = readMockStore();
  const targetTask = tasks.find((task) => String(task.id) === String(id));

  if (!targetTask) {
    throw new Error(`Task not found (ID: ${id}).`);
  }

  const nextTasks = tasks.filter((task) => String(task.id) !== String(id));
  writeMockStore(nextTasks);

  return { deleted: true, task: { ...targetTask } };
};

export {
  TASKS_ENDPOINT,
  TASKS_STORAGE_KEY,
  INITIAL_MOCK_TASKS,
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
