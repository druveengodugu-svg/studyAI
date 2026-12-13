// ============================================================
// StudyAI - Day 9: Mock Authentication Service (ES Module)
// Frontend-only mock authentication for learning React Context.
// Not suitable for production security.
// ============================================================

const AUTH_USER_STORAGE_KEY = "studyai_auth_user";
const REGISTERED_USERS_STORAGE_KEY = "studyai_registered_users";
const MOCK_AUTH_DELAY_MS = 200;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_ACCOUNT = {
  id: "stu_001",
  name: "Alice",
  email: "alice@example.com",
  password: "password123",
};

// In-memory fallback for environments without localStorage (e.g., Node tests)
let inMemoryRegisteredUsers = [];

const simulateDelay = (ms = MOCK_AUTH_DELAY_MS) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Simple deterministic non-plaintext hash for local mock user registration.
 * Ensures plaintext passwords are never saved to localStorage.
 * @param {string} rawPassword - Password string.
 * @returns {string} Hashed representation.
 */
const hashMockPassword = (rawPassword) => {
  let hash = 0;
  const input = String(rawPassword);
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `mock_${Math.abs(hash).toString(16)}`;
};

const generateUserId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `stu_${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
};

const readRegisteredUsers = () => {
  try {
    if (
      typeof globalThis.localStorage !== "undefined" &&
      typeof globalThis.localStorage.getItem === "function"
    ) {
      const raw = globalThis.localStorage.getItem(REGISTERED_USERS_STORAGE_KEY);
      if (raw === null) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Fall back to in-memory store
  }
  return [...inMemoryRegisteredUsers];
};

const writeRegisteredUsers = (users) => {
  try {
    if (
      typeof globalThis.localStorage !== "undefined" &&
      typeof globalThis.localStorage.setItem === "function"
    ) {
      globalThis.localStorage.setItem(
        REGISTERED_USERS_STORAGE_KEY,
        JSON.stringify(users)
      );
      return;
    }
  } catch {
    // Fall back to in-memory store
  }
  inMemoryRegisteredUsers = [...users];
};

/**
 * Authenticates a user asynchronously against the demo account or registered mock users.
 * @param {string} email - User email address.
 * @param {string} password - User password.
 * @returns {Promise<Object>} Authenticated safe user profile (never includes password).
 */
const login = async (email, password) => {
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  const rawPassword = String(password ?? "");

  if (normalizedEmail === "" || rawPassword === "") {
    throw new Error("Email and password are required.");
  }

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  await simulateDelay();

  if (
    normalizedEmail === DEMO_ACCOUNT.email &&
    rawPassword === DEMO_ACCOUNT.password
  ) {
    return {
      id: DEMO_ACCOUNT.id,
      name: DEMO_ACCOUNT.name,
      email: DEMO_ACCOUNT.email,
    };
  }

  const registeredUsers = readRegisteredUsers();
  const matchedUser = registeredUsers.find(
    (account) =>
      account.email === normalizedEmail &&
      account.passwordHash === hashMockPassword(rawPassword)
  );

  if (!matchedUser) {
    throw new Error("Invalid email or password.");
  }

  return {
    id: matchedUser.id,
    name: matchedUser.name,
    email: matchedUser.email,
  };
};

/**
 * Registers a new mock user asynchronously without storing plaintext passwords.
 * @param {{ name: string, email: string, password: string }} userData - Registration details.
 * @returns {Promise<Object>} Newly created safe user profile.
 */
const register = async (userData) => {
  const trimmedName = String(userData?.name ?? "").trim();
  const normalizedEmail = String(userData?.email ?? "").trim().toLowerCase();
  const rawPassword = String(userData?.password ?? "");

  if (trimmedName === "") {
    throw new Error("Name is required.");
  }

  if (normalizedEmail === "" || !EMAIL_REGEX.test(normalizedEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  if (rawPassword.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  await simulateDelay();

  const registeredUsers = readRegisteredUsers();
  const emailTaken =
    normalizedEmail === DEMO_ACCOUNT.email ||
    registeredUsers.some((account) => account.email === normalizedEmail);

  if (emailTaken) {
    throw new Error("An account with this email already exists.");
  }

  const newUser = {
    id: generateUserId(),
    name: trimmedName,
    email: normalizedEmail,
    createdAt: new Date().toISOString(),
  };

  writeRegisteredUsers([
    ...registeredUsers,
    {
      ...newUser,
      passwordHash: hashMockPassword(rawPassword),
    },
  ]);

  return newUser;
};

/**
 * Performs a clean mock logout and clears stored session user if present.
 * @returns {Promise<{ success: boolean }>} Logout confirmation.
 */
const logout = async () => {
  await simulateDelay(100);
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
  return { success: true };
};

export {
  AUTH_USER_STORAGE_KEY,
  REGISTERED_USERS_STORAGE_KEY,
  login,
  register,
  logout,
};
