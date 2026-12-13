import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const data = await apiRequest("/auth/me");
    setUser(data.user);
    return data.user;
  };

  useEffect(() => {
    apiRequest("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    const ping = () => apiRequest("/auth/heartbeat", { method: "POST" }).catch(() => {});
    ping();
    const timer = setInterval(ping, 60 * 1000);
    return () => clearInterval(timer);
  }, [user?.id]);

  const login = async (credentials) => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    setUser(data.user);
    return data;
  };

  const register = (details) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(details),
    });

  const verifyEmail = (details) =>
    apiRequest("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(details),
    });

  const logout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
