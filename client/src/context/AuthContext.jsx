import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { clearStoredAuthToken, getStoredAuthToken } from "../services/api.js";
import * as authService from "../services/authService.js";

const AuthContext = createContext(null);

const formatApiErrorMessage = (error, fallbackMessage) => {
  if (error?.serverMessage) {
    return error.serverMessage;
  }
  if (error?.message) {
    return error.message.replace(/^HTTP \d+:\s*/, "");
  }
  return fallbackMessage;
};

const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getStoredAuthToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredAuthToken()));

  // Restore authenticated session via GET /api/auth/me on initial mount
  useEffect(() => {
    let isCancelled = false;

    const initializeAuth = async () => {
      const existingToken = getStoredAuthToken();
      if (!existingToken) {
        if (!isCancelled) {
          setToken(null);
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const currentUser = await authService.getCurrentUser(existingToken);
        if (!isCancelled) {
          setToken(existingToken);
          setUser(currentUser);
        }
      } catch {
        // Clear invalid or expired JWT so protected routes redirect cleanly
        clearStoredAuthToken();
        if (!isCancelled) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      isCancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const response = await authService.login(email, password);
      const nextToken = response?.token ?? null;
      const authenticatedUser = response?.user ?? null;

      if (!nextToken || !authenticatedUser) {
        throw new Error("Invalid authentication response from server.");
      }

      setToken(nextToken);
      setUser(authenticatedUser);
      return { success: true, user: authenticatedUser };
    } catch (error) {
      return {
        success: false,
        error: formatApiErrorMessage(error, "Invalid email or password."),
      };
    }
  }, []);

  const register = useCallback(async (userData) => {
    try {
      const response = await authService.register(userData);
      const nextToken = response?.token ?? null;
      const createdUser = response?.user ?? null;

      if (nextToken && createdUser) {
        setToken(nextToken);
        setUser(createdUser);
        return { success: true, authenticated: true, user: createdUser };
      }

      return { success: true, authenticated: false, user: createdUser };
    } catch (error) {
      return {
        success: false,
        error: formatApiErrorMessage(error, "Registration failed."),
      };
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    loading,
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
