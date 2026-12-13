import { createContext, useCallback, useContext, useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage.js";
import * as authService from "../services/authService.js";

const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useLocalStorage(authService.AUTH_USER_STORAGE_KEY, null);
  const [loading, setLoading] = useState(false);

  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      try {
        const authenticatedUser = await authService.login(email, password);
        setUser(authenticatedUser);
        return { success: true, user: authenticatedUser };
      } catch (error) {
        return {
          success: false,
          error: error?.message || "Invalid email or password.",
        };
      } finally {
        setLoading(false);
      }
    },
    [setUser]
  );

  const register = useCallback(
    async (userData) => {
      setLoading(true);
      try {
        const newUser = await authService.register(userData);
        setUser(newUser);
        return { success: true, user: newUser };
      } catch (error) {
        return {
          success: false,
          error: error?.message || "Registration failed.",
        };
      } finally {
        setLoading(false);
      }
    },
    [setUser]
  );

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  const value = {
    user,
    isAuthenticated: Boolean(user),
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
