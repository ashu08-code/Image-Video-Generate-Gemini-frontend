import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import getApiUrl from "./utils/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(() => localStorage.getItem("generatekro_token"));
  const [loading, setLoading] = useState(true);

  // Fetch fresh user data from /api/auth/me
  const refreshUser = useCallback(async (t = token) => {
    if (!t) { setLoading(false); return; }
    try {
      const res  = await fetch(getApiUrl("api/auth/me"), { headers: { Authorization: `Bearer ${t}` } });
      if (!res.ok) throw new Error("unauthorized");
      const data = await res.json();
      setUser(data.user);
    } catch {
      localStorage.removeItem("generatekro_token");
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { 
    const activeToken = localStorage.getItem("generatekro_token");
    if (activeToken) {
      setToken(activeToken);
      refreshUser(activeToken);
    } else {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  const login = (newToken, newUser) => {
    localStorage.setItem("generatekro_token", newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem("generatekro_token");
    setToken(null);
    setUser(null);
  };

  // Merge partial user updates (e.g. after credit purchase)
  const updateUser = (partial) => setUser((u) => ({ ...u, ...partial }));

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
