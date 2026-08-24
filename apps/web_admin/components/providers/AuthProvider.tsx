"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { ApiError } from "../../lib/api/client";
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from "../../lib/api/auth";
import type { AdminRole, AdminUser, LoginPayload } from "../../lib/auth/types";

type AuthContextValue = {
  user: AdminUser | null;
  role: AdminRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<AdminUser | null>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const currentUser = await getCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch (err) {
      setUser(null);

      if (err instanceof ApiError && err.status !== 401) {
        setError(err.message);
      }

      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await loginRequest(payload);
        setUser(response.user);
        await refreshSession();
      } catch (err) {
        setUser(null);
        setError(err instanceof Error ? err.message : "Falha ao autenticar.");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [refreshSession],
  );

  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      await logoutRequest();
    } catch {
      // The backend owns httpOnly cookie cleanup. Local state is cleared either way.
    } finally {
      setUser(null);
      setIsLoading(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: Boolean(user),
      isLoading,
      error,
      login,
      logout,
      refreshSession,
      clearError: () => setError(null),
    }),
    [error, isLoading, login, logout, refreshSession, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
