import React, { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";
import type { Teacher } from "@/lib/types";

interface AuthContextValue {
  teacher: Teacher | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page refresh
  useEffect(() => {
    api
      .get<Teacher>("/me")
      .then((res) => setTeacher(res.data))
      .catch(() => setTeacher(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (username: string, password: string) => {
    const res = await api.post<{ username: string }>("/login", {
      username,
      password,
    });
    // Fetch full teacher object after login
    const me = await api.get<Teacher>("/me");
    setTeacher(me.data);
    void res; // suppress unused-var warning
  };

  const logout = async () => {
    await api.post("/logout");
    setTeacher(null);
  };

  return (
    <AuthContext.Provider value={{ teacher, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
