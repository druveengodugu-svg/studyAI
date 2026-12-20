// ============================================================
// StudyAI - Day 15: Centralized Fetch API Client (ES Module)
// ============================================================

const API_BASE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  "http://localhost:5000/api";

const SUPPORTED_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];
const AUTH_TOKEN_STORAGE_KEY = "studyai_auth_token";

/**
 * Safely retrieves the bearer auth token from localStorage when available.
 * Note: localStorage is convenient for this learning project, though HttpOnly cookies
 * offer stronger XSS protection in production apps.
 * Never throws in environments where localStorage is absent or restricted.
 * @returns {string|null} Stored authentication token or null.
 */
const getStoredAuthToken = () => {
  try {
    if (
      typeof globalThis.localStorage !== "undefined" &&
      typeof globalThis.localStorage.getItem === "function"
    ) {
      return globalThis.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors (e.g., private browsing or Node.js)
  }
  return null;
};

/**
 * Safely stores the JWT bearer token in localStorage.
 * @param {string|null} token - JWT token string, or null to remove.
 */
const setStoredAuthToken = (token) => {
  try {
    if (typeof globalThis.localStorage === "undefined") {
      return;
    }
    if (token) {
      globalThis.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      globalThis.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage write errors
  }
};

/**
 * Safely removes the stored JWT bearer token from localStorage.
 */
const clearStoredAuthToken = () => {
  setStoredAuthToken(null);
};

/**
 * Finds a header value case-insensitively inside a plain headers object.
 */
const findHeaderKey = (headers, targetName) =>
  Object.keys(headers).find((key) => key.toLowerCase() === targetName.toLowerCase());

/**
 * Resolves a full request URL from a base URL and relative or absolute endpoint.
 */
const buildRequestUrl = (baseUrl, endpoint) => {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }

  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${normalizedBase}${normalizedEndpoint}`;
};

/**
 * Reusable Fetch API client supporting GET, POST, PUT, PATCH, and DELETE,
 * automatic JSON serialization/parsing, Authorization Bearer headers,
 * HTTP 204 empty responses, and descriptive HTTP/network error handling.
 *
 * @param {string} endpoint - API endpoint path (e.g., "/tasks") or full URL.
 * @param {Object} [options={}] - Request configuration options.
 * @returns {Promise<*>} Parsed response data (or null for 204/empty responses).
 */
const apiClient = async (endpoint, options = {}) => {
  if (typeof endpoint !== "string" || endpoint.trim() === "") {
    throw new TypeError("Invalid endpoint: expected a non-empty endpoint string.");
  }

  if (options === null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Invalid options: expected a configuration object.");
  }

  const {
    method = "GET",
    headers: customHeaders = {},
    body,
    token,
    baseUrl = API_BASE_URL,
  } = options;

  const normalizedMethod = String(method).toUpperCase();
  if (!SUPPORTED_METHODS.includes(normalizedMethod)) {
    throw new Error(
      `Unsupported HTTP method "${method}": expected one of ${SUPPORTED_METHODS.join(", ")}.`
    );
  }

  const headers = { ...customHeaders };

  // Attach Authorization Bearer header from explicit token or safe localStorage lookup
  const authToken = token ?? getStoredAuthToken();
  if (authToken && !findHeaderKey(headers, "Authorization")) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  // Serialize JSON payloads and ensure Content-Type is set unless provided
  let preparedBody;
  if (body !== undefined && body !== null) {
    const isSpecialBody =
      (typeof FormData !== "undefined" && body instanceof FormData) ||
      (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) ||
      (typeof Blob !== "undefined" && body instanceof Blob);

    if (isSpecialBody) {
      preparedBody = body;
    } else if (typeof body === "object") {
      preparedBody = JSON.stringify(body);
      if (!findHeaderKey(headers, "Content-Type")) {
        headers["Content-Type"] = "application/json";
      }
    } else {
      preparedBody = String(body);
      if (!findHeaderKey(headers, "Content-Type")) {
        headers["Content-Type"] = "application/json";
      }
    }
  }

  const requestUrl = buildRequestUrl(baseUrl, endpoint.trim());
  const fetchConfig = {
    method: normalizedMethod,
    headers,
    ...(preparedBody !== undefined && normalizedMethod !== "GET" ? { body: preparedBody } : {}),
  };

  let response;
  try {
    response = await fetch(requestUrl, fetchConfig);
  } catch (networkError) {
    const wrappedError = new Error(
      `Network error during ${normalizedMethod} ${requestUrl}: ${networkError.message}`
    );
    wrappedError.cause = networkError;
    throw wrappedError;
  }

  // Handle empty responses (such as HTTP 204 No Content) before attempting JSON parse
  let parsedData = null;
  let rawText = "";

  if (response.status !== 204) {
    const contentType =
      typeof response.headers?.get === "function"
        ? (response.headers.get("content-type") ?? "")
        : "";

    if (typeof response.text === "function") {
      rawText = await response.text();
    } else if (typeof response.json === "function") {
      try {
        parsedData = await response.json();
      } catch (jsonError) {
        if (response.ok) {
          const parseError = new Error(
            `Invalid JSON response from ${normalizedMethod} ${requestUrl}: ${jsonError.message}`
          );
          parseError.status = response.status;
          parseError.cause = jsonError;
          throw parseError;
        }
      }
    }

    if (rawText.trim() !== "") {
      const expectsJson = contentType.toLowerCase().includes("application/json");
      try {
        parsedData = JSON.parse(rawText);
      } catch (jsonError) {
        if (response.ok && expectsJson) {
          const parseError = new Error(
            `Invalid JSON response from ${normalizedMethod} ${requestUrl}: ${jsonError.message}`
          );
          parseError.status = response.status;
          parseError.cause = jsonError;
          throw parseError;
        }
        parsedData = rawText;
      }
    }
  }

  if (!response.ok) {
    const serverMessage =
      (parsedData && typeof parsedData === "object" && (parsedData.message || parsedData.error)) ||
      (typeof parsedData === "string" && parsedData.trim() !== "" ? parsedData : "") ||
      response.statusText ||
      "Request failed";

    const httpError = new Error(`HTTP ${response.status}: ${serverMessage}`);
    httpError.status = response.status;
    httpError.serverMessage = serverMessage;
    httpError.data = parsedData;
    throw httpError;
  }

  return parsedData;
};

export {
  API_BASE_URL,
  AUTH_TOKEN_STORAGE_KEY,
  getStoredAuthToken,
  setStoredAuthToken,
  clearStoredAuthToken,
  apiClient,
};
