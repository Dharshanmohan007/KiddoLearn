import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";
export const TOKEN_STORAGE_KEY = "kiddo_key";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Directly fetch current user using stored kiddo_key on app start
  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/auth/me`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${storedToken}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success && data.user) {
        setUser(data.user);
        return data.user;
      } else {
        // Token invalid or expired
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        setUser(null);
        return null;
      }
    } catch (err) {
      console.warn("Session check failed:", err.message);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Save session when login or signup succeeds
  const saveAuthSession = (newToken, newUser) => {
    if (newToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      setToken(newToken);
    }
    if (newUser) {
      setUser(newUser);
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  };

  // Route selector based on user role
  const getRoleDashboardPath = (userObj = user) => {
    if (!userObj) return "/";
    switch (userObj.role) {
      case "admin":
        return "/admin";
      case "instructor":
        return "/instructor";
      case "user":
      default:
        return "/student";
    }
  };

  const value = {
    token,
    user,
    setUser,
    setToken,
    loading,
    saveAuthSession,
    logout,
    refreshUser,
    getRoleDashboardPath,
    isAuthenticated: !!token && !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
