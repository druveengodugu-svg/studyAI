// ============================================================
// StudyAI - Day 5: Task API Service (ES Module)
// Note: Targets configurable REST endpoints under API_BASE_URL.
// Kept separate from prototype.html's mock data until backend
// HTTP routes are mounted in Express.
// ============================================================

import { apiClient, API_BASE_URL } from "./api.js";

const TASKS_ENDPOINT = "/tasks";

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
 * Fetches all tasks from the configured tasks endpoint.
 * @param {Object} [options={}] - Optional request overrides (e.g., baseUrl, token, headers).
 * @returns {Promise<Array<Object>>} Array of task objects from the server.
 */
const getTasks = async (options = {}) => {
  try {
    return await apiClient(TASKS_ENDPOINT, {
      baseUrl: API_BASE_URL,
      ...options,
      method: "GET",
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Sends a POST request to create a new task.
 * @param {Object} data - New task data (must include a non-empty title).
 * @param {Object} [options={}] - Optional request overrides.
 * @returns {Promise<Object>} Newly created task returned by the server.
 */
const createTask = async (data, options = {}) => {
  validateTaskPayload(data);

  if (typeof data.title !== "string" || data.title.trim() === "") {
    throw new Error("Invalid task data: title is required and cannot be empty.");
  }

  try {
    return await apiClient(TASKS_ENDPOINT, {
      baseUrl: API_BASE_URL,
      ...options,
      method: "POST",
      body: data,
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Sends a PATCH request to update an existing task by ID.
 * @param {string|number} id - Target task ID.
 * @param {Object} data - Fields to update.
 * @param {Object} [options={}] - Optional request overrides (supports method: "PUT" | "PATCH").
 * @returns {Promise<Object>} Updated task returned by the server.
 */
const updateTask = async (id, data, options = {}) => {
  validateTaskId(id);
  validateTaskPayload(data);

  if (Object.keys(data).length === 0) {
    throw new Error("Invalid update data: at least one property must be provided.");
  }

  try {
    const method = options.method === "PUT" ? "PUT" : "PATCH";
    return await apiClient(`${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`, {
      baseUrl: API_BASE_URL,
      ...options,
      method,
      body: data,
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Sends a DELETE request to remove a task by ID.
 * @param {string|number} id - Target task ID.
 * @param {Object} [options={}] - Optional request overrides.
 * @returns {Promise<*>} Server response (or null for HTTP 204).
 */
const deleteTask = async (id, options = {}) => {
  validateTaskId(id);

  try {
    return await apiClient(`${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`, {
      baseUrl: API_BASE_URL,
      ...options,
      method: "DELETE",
    });
  } catch (error) {
    throw error;
  }
};

export {
  TASKS_ENDPOINT,
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
