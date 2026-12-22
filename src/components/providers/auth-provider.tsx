"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { API_URL, apiFetch as requestApi } from "@/lib/api";
import type { AppUser } from "@/lib/types";

type AuthenticatedApiFetch = <T>(path: string, init?: RequestInit) => Promise<T>;
type SessionStatus = "loading" | "authenticated" | "anonymous" | "unavailable";
type AuthContextValue = {
  user: AppUser | null;
  token: string | null;
  isLoading: boolean;
  sessionStatus: SessionStatus;
  sessionError: string | null;
  apiFetch: AuthenticatedApiFetch;
  refreshAuth: () => Promise<AppUser | null>;
  signOut: () => Promise<void>;
  updateUser: (user: AppUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asUser(value: unknown): AppUser | null {
  if (!isRecord(value)) return null;
  const { id, name, email, role } = value;
  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    typeof email !== "string" ||
    (role !== "user" && role !== "operator" && role !== "admin")
  ) {
    return null;
  }
  return {
    id,
    name,
    email,
    role,
    image: typeof value.image === "string" ? value.image : null,
    phone: typeof value.phone === "string" ? value.phone : "",
    district: typeof value.district === "string" ? value.district : "",
    address: typeof value.address === "string" ? value.address : "",
    farmName: typeof value.farmName === "string" ? value.farmName : "",
    isVerified: value.isVerified === true,
  };
}

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>("loading");
  const [sessionError, setSessionError] = useState<string | null>(null);
  const mounted = useRef(true);

  const refreshAuth = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/auth/jwt`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`Could not establish API session (${response.status})`);
      }
      const payload: unknown = await response.json();
      if (!isRecord(payload) || typeof payload.token !== "string") {
        throw new Error("The API returned an invalid session response");
      }
      const nextUser = asUser(payload.user);
      if (!nextUser) throw new Error("The API returned an invalid user profile");
      if (mounted.current) {
        setToken(payload.token);
        setUser(nextUser);
        setSessionStatus("authenticated");
        setSessionError(null);
      }
      return nextUser;
    } catch (error) {
      if (mounted.current) {
        setSessionStatus("unavailable");
        setSessionError(error instanceof Error ? error.message : "Could not establish your secure session.");
      }
      throw error;
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    authClient.getSession()
      .then(async (result) => {
        if (result.error) throw new Error(result.error.message ?? "Could not restore your session.");
        if (!result.data?.user) {
          if (!cancelled) {
            setUser(null);
            setToken(null);
            setSessionStatus("anonymous");
          }
          return;
        }
        const response = await fetch(`${API_URL}/auth/jwt`, {
          method: "POST",
          credentials: "include",
        });
        if (!response.ok) throw new Error(`Could not establish API session (${response.status})`);
        const payload: unknown = await response.json();
        if (!isRecord(payload) || typeof payload.token !== "string") {
          throw new Error("The API returned an invalid session response");
        }
        const nextUser = asUser(payload.user);
        if (!nextUser) throw new Error("The API returned an invalid user profile");
        if (!cancelled) {
          setToken(payload.token);
          setUser(nextUser);
          setSessionStatus("authenticated");
          setSessionError(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setUser(null);
          setToken(null);
          setSessionStatus("unavailable");
          setSessionError(error instanceof Error ? error.message : "Could not restore your secure session.");
          toast.error(
            error instanceof Error ? error.message : "Could not restore your secure session.",
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signOut = useCallback(async () => {
    const result = await authClient.signOut();
    if (result.error) throw new Error(result.error.message ?? "Could not sign out");
    setUser(null);
    setToken(null);
    setSessionStatus("anonymous");
    setSessionError(null);
  }, []);

  const updateUser = useCallback((nextUser: AppUser) => setUser(nextUser), []);
  const authenticatedFetch = useCallback<AuthenticatedApiFetch>(
    (path, init) => requestApi(path, token, init),
    [token],
  );
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading: sessionStatus === "loading",
      sessionStatus,
      sessionError,
      apiFetch: authenticatedFetch,
      refreshAuth,
      signOut,
      updateUser,
    }),
    [user, token, sessionStatus, sessionError, authenticatedFetch, refreshAuth, signOut, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
