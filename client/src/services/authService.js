// ============================================================
// StudyAI - Day 15: Authentication API Service (ES Module)
// Connects directly to Express /api/auth/* endpoints via apiClient.
// ============================================================

import {
  apiClient,
  AUTH_TOKEN_STORAGE_KEY,
  clearStoredAuthToken,
  getStoredAuthToken,
  setStoredAuthToken,
} from "./api.js";

const AUTH_USER_STORAGE_KEY = "studyai_auth_user";

const clearStoredUser = () => {
  try {
    if (
      typeof globalThis.localStorage !== "undefined" &&
      typeof globalThis.localStorage.removeItem === "function"
    ) {
      globalThis.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage removal errors
  }
};

/**
 * Registers a new user account via POST /api/auth/register.
 * Returns the backend's { token, user, message } payload without storing plaintext passwords.
 */
const register = async ({ name, email, password }) => {
  const response = await apiClient("/auth/register", {
    method: "POST",
    body: {
      name: String(name ?? "").trim(),
      email: String(email ?? "").trim().toLowerCase(),
      password,
    },
  });

  if (response?.token) {
    setStoredAuthToken(response.token);
  }

  return response;
};

/**
 * Authenticates an existing user via POST /api/auth/login.
 * Stores the returned JWT in localStorage and returns { token, user, message }.
 */
const login = async (email, password) => {
  const response = await apiClient("/auth/login", {
    method: "POST",
    body: {
      email: String(email ?? "").trim().toLowerCase(),
      password,
    },
  });

  if (response?.token) {
    setStoredAuthToken(response.token);
  }

  return response;
};

/**
 * Fetches the authenticated user's profile via GET /api/auth/me.
 * @param {string} [token] - Optional explicit JWT token override.
 * @returns {Promise<Object>} Authenticated safe user object.
 */
const getCurrentUser = async (token) => {
  const activeToken = token ?? getStoredAuthToken();
  if (!activeToken) {
    throw new Error("No authentication token found.");
  }

  const response = await apiClient("/auth/me", {
    method: "GET",
    token: activeToken,
  });

  return response?.user ?? response;
};

/**
 * Clears stored JWT token and legacy auth user entries from localStorage.
 */
const logout = async () => {
  clearStoredAuthToken();
  clearStoredUser();
  return { success: true };
};

export {
  AUTH_TOKEN_STORAGE_KEY,
  AUTH_USER_STORAGE_KEY,
  register,
  login,
  getCurrentUser,
  logout,
};
