"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api, ACCESS_TOKEN_KEY } from "@/lib/api";

const REFRESH_TOKEN_KEY = "ministry-hub.refreshToken";
const LAST_ACTIVITY_KEY = "ministry-hub.lastActivityAt";
const IDLE_TIMEOUT_MS = 20 * 60 * 1000;
const ACTIVITY_SYNC_INTERVAL_MS = 10 * 1000;
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const idleTimerRef = useRef(null);
  const lastSyncedActivityRef = useRef(0);

  const endSession = useCallback((notifyServer = true) => {
    if (notifyServer && localStorage.getItem(ACCESS_TOKEN_KEY)) {
      api.post("/auth/logout", {}).catch(() => {});
    }
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!accessToken) { setLoading(false); return; }
    const storedActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
    if (storedActivity && Date.now() - storedActivity >= IDLE_TIMEOUT_MS) {
      endSession();
      setLoading(false);
      return;
    }
    if (!storedActivity) localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
    api("/auth/me")
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(LAST_ACTIVITY_KEY);
      })
      .finally(() => setLoading(false));
  }, [endSession]);

  useEffect(() => {
    if (!user) return undefined;

    function expireIfInactive() {
      const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY)) || Date.now();
      const remaining = IDLE_TIMEOUT_MS - (Date.now() - lastActivity);
      window.clearTimeout(idleTimerRef.current);
      if (remaining <= 0) {
        endSession();
        return;
      }
      idleTimerRef.current = window.setTimeout(expireIfInactive, remaining);
    }

    function recordActivity() {
      const now = Date.now();
      if (now - lastSyncedActivityRef.current >= ACTIVITY_SYNC_INTERVAL_MS) {
        lastSyncedActivityRef.current = now;
        localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
      }
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(expireIfInactive, IDLE_TIMEOUT_MS);
    }

    function handleVisibilityChange() {
      if (document.visibilityState !== "visible") return;
      const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY)) || 0;
      if (lastActivity && Date.now() - lastActivity >= IDLE_TIMEOUT_MS) endSession();
      else recordActivity();
    }

    function handleStorage(event) {
      if (event.key === ACCESS_TOKEN_KEY && !event.newValue) {
        setUser(null);
        return;
      }
      if (event.key === LAST_ACTIVITY_KEY && event.newValue) expireIfInactive();
    }

    const activityEvents = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"];
    activityEvents.forEach((eventName) => window.addEventListener(eventName, recordActivity, { passive: true }));
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("storage", handleStorage);
    expireIfInactive();

    return () => {
      window.clearTimeout(idleTimerRef.current);
      activityEvents.forEach((eventName) => window.removeEventListener(eventName, recordActivity));
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [endSession, user]);

  async function login(identifier, password) {
    const result = await api.post("/auth/login", { identifier, password });
    localStorage.setItem(ACCESS_TOKEN_KEY, result.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, result.refreshToken);
    const now = Date.now();
    localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
    lastSyncedActivityRef.current = now;
    setUser(result.user);
    return result.user;
  }

  function logout() {
    endSession();
  }

  async function updateProfile(values) {
    const updated = await api.patch("/auth/me", values);
    setUser(updated);
    return updated;
  }

  async function changePassword(values) {
    await api.post("/auth/change-password", values);
  }

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: Boolean(user), login, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth requires AuthProvider");
  return context;
}
