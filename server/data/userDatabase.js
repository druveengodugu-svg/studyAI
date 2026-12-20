// ============================================================
// StudyAI - Day 12: In-Memory User Data Storage (ES Module)
// ============================================================

/**
 * Normalizes email addresses consistently (trimmed and lowercased).
 * @param {string} email - Raw email string.
 * @returns {string} Normalized email.
 */
const normalizeEmail = (email) => String(email ?? "").trim().toLowerCase();

/**
 * Strips sensitive fields (such as password hash) before returning user data.
 * @param {Object|null} user - Internal user record.
 * @returns {Object|null} Safe public user object or null.
 */
const getSafeUser = (user) => {
  if (!user || typeof user !== "object") {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
};

/**
 * Creates a closure-backed in-memory user database.
 * Keeps the internal users array private and enforces unique normalized emails.
 */
const createUserDatabase = () => {
  let usersStore = [];
  let userCounter = 0;

  const generateUserId = () => {
    userCounter += 1;
    return `user-${String(userCounter).padStart(3, "0")}`;
  };

  /**
   * Creates a new user record with a bcrypt-hashed password.
   * @param {{ name: string, email: string, password: string }} userData - Validated user payload.
   * @returns {Object} Safe user object without password hash.
   */
  const createUser = ({ name, email, password }) => {
    const normalizedEmail = normalizeEmail(email);

    if (usersStore.some((existing) => existing.email === normalizedEmail)) {
      const duplicateError = new Error("Email is already registered");
      duplicateError.status = 409;
      throw duplicateError;
    }

    const newUser = {
      id: generateUserId(),
      name: String(name ?? "").trim(),
      email: normalizedEmail,
      password, // Expected to be a bcrypt hash
      createdAt: new Date().toISOString(),
    };

    usersStore = [...usersStore, newUser];
    return getSafeUser(newUser);
  };

  /**
   * Internal lookup by normalized email (includes password hash for bcrypt verification).
   * @param {string} email - Email address.
   * @returns {Object|null} Cloned user record or null.
   */
  const findUserByEmail = (email) => {
    const normalizedEmail = normalizeEmail(email);
    const foundUser = usersStore.find((user) => user.email === normalizedEmail);
    return foundUser ? { ...foundUser } : null;
  };

  /**
   * Finds a user by ID and returns only safe public user fields.
   * @param {string} id - User ID.
   * @returns {Object|null} Safe user object or null.
   */
  const findUserById = (id) => {
    if (!id) {
      return null;
    }

    const foundUser = usersStore.find((user) => user.id === id);
    return getSafeUser(foundUser);
  };

  return {
    createUser,
    findUserByEmail,
    findUserById,
    getSafeUser,
  };
};

// Shared user database instance for Express auth controllers
const userDatabase = createUserDatabase();

export {
  createUserDatabase,
  userDatabase,
  normalizeEmail,
  getSafeUser,
};
