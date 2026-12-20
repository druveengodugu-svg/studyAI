// ============================================================
// StudyAI - Day 15: Task, Subject & Analytics API Service (ES Module)
// Connects to Express /api/tasks, /api/subjects, and /api/stats endpoints.
// ============================================================

import { apiClient, API_BASE_URL } from "./api.js";

const TASKS_ENDPOINT = "/tasks";
const SUBJECTS_ENDPOINT = "/subjects";
const STATS_ENDPOINT = "/stats/dashboard";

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

const validateTaskPayload = (data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("Invalid task payload: expected a plain object.");
  }
};

/**
 * Normalizes outgoing task status/priority fields to lowercase to match backend enums.
 */
const normalizeOutgoingTaskPayload = (data) => {
  const payload = { ...data };

  if (typeof payload.title === "string") {
    payload.title = payload.title.trim();
  }
  if (typeof payload.subject === "string") {
    payload.subject = payload.subject.trim();
  }
  if (typeof payload.status === "string") {
    payload.status = payload.status.trim().toLowerCase();
  }
  if (typeof payload.priority === "string") {
    payload.priority = payload.priority.trim().toLowerCase();
  }
  if (payload.dueDate === "" || payload.dueDate === null) {
    delete payload.dueDate;
  }

  return payload;
};

/**
 * Builds URL query string from task filter/sort/pagination parameters.
 */
const buildTasksEndpoint = (params = {}) => {
  const searchParams = new URLSearchParams();

  const {
    status,
    priority,
    subject,
    subjectId,
    search,
    startDate,
    endDate,
    sort,
    order,
    page,
    limit,
  } = params;

  if (status && status !== "All") {
    searchParams.set("status", String(status).toLowerCase());
  }
  if (priority && priority !== "All") {
    searchParams.set("priority", String(priority).toLowerCase());
  }
  if (subject) searchParams.set("subject", subject);
  if (subjectId) searchParams.set("subjectId", subjectId);
  if (search && search.trim() !== "") searchParams.set("search", search.trim());
  if (startDate) searchParams.set("startDate", startDate);
  if (endDate) searchParams.set("endDate", endDate);
  if (sort) searchParams.set("sort", sort);
  if (order) searchParams.set("order", order);
  if (page !== undefined) searchParams.set("page", String(page));
  if (limit !== undefined) searchParams.set("limit", String(limit));

  const queryString = searchParams.toString();
  return queryString ? `${TASKS_ENDPOINT}?${queryString}` : TASKS_ENDPOINT;
};

/**
 * Fetches tasks along with pagination metadata from GET /api/tasks.
 */
const getTasksPaginated = async (params = {}, options = {}) => {
  const endpoint = buildTasksEndpoint(params);
  const response = await apiClient(endpoint, {
    baseUrl: API_BASE_URL,
    ...options,
    method: "GET",
  });

  if (Array.isArray(response)) {
    return { tasks: response, pagination: null };
  }

  return {
    tasks: Array.isArray(response?.data) ? response.data : [],
    pagination: response?.pagination ?? null,
  };
};

/**
 * Fetches all tasks as an array from GET /api/tasks.
 */
const getTasks = async (params = {}, options = {}) => {
  // Support calling getTasks(options) when first arg looks like apiClient options
  const isOptionsOnly =
    params &&
    typeof params === "object" &&
    ("headers" in params || "baseUrl" in params || "token" in params);

  const queryParams = isOptionsOnly ? {} : params;
  const requestOptions = isOptionsOnly ? params : options;

  const { tasks } = await getTasksPaginated(queryParams, requestOptions);
  return tasks;
};

/**
 * Fetches a single task by ID via GET /api/tasks/:id.
 */
const getTaskById = async (id, options = {}) => {
  validateTaskId(id);

  const response = await apiClient(
    `${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`,
    {
      baseUrl: API_BASE_URL,
      ...options,
      method: "GET",
    }
  );

  return response?.data ?? response;
};

/**
 * Creates a new task via POST /api/tasks.
 */
const createTask = async (data, options = {}) => {
  validateTaskPayload(data);

  if (typeof data.title !== "string" || data.title.trim() === "") {
    throw new Error("Invalid task data: title is required and cannot be empty.");
  }

  const normalizedBody = normalizeOutgoingTaskPayload(data);

  const response = await apiClient(TASKS_ENDPOINT, {
    baseUrl: API_BASE_URL,
    ...options,
    method: "POST",
    body: normalizedBody,
  });

  return response?.data ?? response;
};

/**
 * Updates an existing task by ID via PUT /api/tasks/:id (or custom method override).
 */
const updateTask = async (id, data, options = {}) => {
  validateTaskId(id);
  validateTaskPayload(data);

  if (Object.keys(data).length === 0) {
    throw new Error("Invalid update data: at least one property must be provided.");
  }

  const normalizedBody = normalizeOutgoingTaskPayload(data);
  const method = options.method ? String(options.method).toUpperCase() : "PUT";

  const response = await apiClient(
    `${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`,
    {
      baseUrl: API_BASE_URL,
      ...options,
      method,
      body: normalizedBody,
    }
  );

  return response?.data ?? response;
};

/**
 * Deletes a task by ID via DELETE /api/tasks/:id.
 */
const deleteTask = async (id, options = {}) => {
  validateTaskId(id);

  return apiClient(`${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`, {
    baseUrl: API_BASE_URL,
    ...options,
    method: "DELETE",
  });
};

/**
 * Fetches dashboard statistics via GET /api/stats/dashboard.
 */
const getDashboardStats = async (options = {}) => {
  const response = await apiClient(STATS_ENDPOINT, {
    baseUrl: API_BASE_URL,
    ...options,
    method: "GET",
  });

  return response?.data ?? response;
};

/**
 * Fetches the authenticated user's subjects via GET /api/subjects.
 */
const getSubjects = async (options = {}) => {
  const response = await apiClient(SUBJECTS_ENDPOINT, {
    baseUrl: API_BASE_URL,
    ...options,
    method: "GET",
  });

  return Array.isArray(response?.data) ? response.data : [];
};

/**
 * Creates a subject via POST /api/subjects.
 */
const createSubject = async (data, options = {}) => {
  const response = await apiClient(SUBJECTS_ENDPOINT, {
    baseUrl: API_BASE_URL,
    ...options,
    method: "POST",
    body: data,
  });

  return response?.data ?? response;
};

export {
  TASKS_ENDPOINT,
  SUBJECTS_ENDPOINT,
  STATS_ENDPOINT,
  getTasks,
  getTasksPaginated,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getDashboardStats,
  getSubjects,
  createSubject,
};
