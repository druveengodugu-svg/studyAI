import { createContext, useCallback, useContext } from "react";
import useLocalStorage from "../hooks/useLocalStorage.js";

const AUTH_USER_STORAGE_KEY = "studyai_auth_user";
const REGISTERED_USERS_STORAGE_KEY = "studyai_registered_users";

// Default demo account for local frontend-only mock authentication (not production security)
const DEMO_ACCOUNT = {
  id: "stu_001",
  name: "Alice",
  email: "alice@example.com",
  password: "password123",
};

/**
 * Simple deterministic non-plaintext hash for local mock user registration.
 * Ensures plaintext passwords are never saved to localStorage.
 * Note: Frontend-only mock helper — not suitable for production security.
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
  return `stu_${Date.now()}`;
};

const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useLocalStorage(AUTH_USER_STORAGE_KEY, null);
  const [registeredUsers, setRegisteredUsers] = useLocalStorage(
    REGISTERED_USERS_STORAGE_KEY,
    []
  );

  const login = useCallback(
    (email, password) => {
      const normalizedEmail = String(email ?? "").trim().toLowerCase();
      const rawPassword = String(password ?? "");

      if (normalizedEmail === "" || rawPassword === "") {
        return {
          success: false,
          error: "Email and password are required.",
        };
      }

      if (
        normalizedEmail === DEMO_ACCOUNT.email &&
        rawPassword === DEMO_ACCOUNT.password
      ) {
        const authenticatedUser = {
          id: DEMO_ACCOUNT.id,
          name: DEMO_ACCOUNT.name,
          email: DEMO_ACCOUNT.email,
        };
        setUser(authenticatedUser);
        return { success: true, user: authenticatedUser };
      }

      const safeUsersList = Array.isArray(registeredUsers) ? registeredUsers : [];
      const matchedUser = safeUsersList.find(
        (account) =>
          account.email === normalizedEmail &&
          account.passwordHash === hashMockPassword(rawPassword)
      );

      if (matchedUser) {
        const authenticatedUser = {
          id: matchedUser.id,
          name: matchedUser.name,
          email: matchedUser.email,
        };
        setUser(authenticatedUser);
        return { success: true, user: authenticatedUser };
      }

      return {
        success: false,
        error: "Invalid email or password.",
      };
    },
    [registeredUsers, setUser]
  );

  const register = useCallback(
    (userData) => {
      const trimmedName = String(userData?.name ?? "").trim();
      const normalizedEmail = String(userData?.email ?? "").trim().toLowerCase();
      const rawPassword = String(userData?.password ?? "");

      if (trimmedName === "" || normalizedEmail === "" || rawPassword.length < 6) {
        return {
          success: false,
          error: "Valid name, email, and password (6+ chars) are required.",
        };
      }

      const safeUsersList = Array.isArray(registeredUsers) ? registeredUsers : [];
      const emailTaken =
        normalizedEmail === DEMO_ACCOUNT.email ||
        safeUsersList.some((account) => account.email === normalizedEmail);

      if (emailTaken) {
        return {
          success: false,
          error: "An account with this email already exists.",
        };
      }

      const newUser = {
        id: generateUserId(),
        name: trimmedName,
        email: normalizedEmail,
        createdAt: new Date().toISOString(),
      };

      // Store only hashed credential locally, never plaintext password
      setRegisteredUsers((prev) => [
        ...(Array.isArray(prev) ? prev : []),
        {
          ...newUser,
          passwordHash: hashMockPassword(rawPassword),
        },
      ]);

      setUser(newUser);
      return { success: true, user: newUser };
    },
    [registeredUsers, setRegisteredUsers, setUser]
  );

  const logout = useCallback(() => {
    setUser(null);
  }, [setUser]);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    loading: false,
    login,
    logout,
    register,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
};

export { AuthContext, AuthProvider, useAuth };
