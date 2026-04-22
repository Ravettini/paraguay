import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiJson, ApiError } from "./api";

export type Role = "ADMIN" | "COORDINADOR" | "REFERENTE";

export type AuthUser = {
  id: string;
  documento: string;
  nombres: string;
  apellidos: string;
  email?: string | null;
  role: Role;
  roleNombre: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  login: (documento: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const me = await apiJson<AuthUser>("/api/auth/me");
      setUser(me);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        try {
          await apiJson("/api/auth/refresh", { method: "POST" });
          const me = await apiJson<AuthUser>("/api/auth/me");
          setUser(me);
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (documento: string, password: string) => {
    await apiJson("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ documento, password }),
    });
    await refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await apiJson("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, refresh, login, logout }),
    [user, loading, refresh, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth fuera de provider");
  return ctx;
}

export function canSeeAdmin(role: Role): boolean {
  return role === "ADMIN";
}

export function canCoordinate(role: Role): boolean {
  return role === "ADMIN" || role === "COORDINADOR";
}
