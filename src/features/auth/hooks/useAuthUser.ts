"use client";

import { useEffect, useState } from "react";
import { authServices } from "../services/authServices";
import type { AuthRole, AuthUser } from "../types/authTypes";

let cachedUser: AuthUser | null | undefined;
let inflight: Promise<AuthUser | null> | null = null;

const AUTH_USER_EVENT = "auth-user-updated";

function loadProfile(): Promise<AuthUser | null> {
  if (cachedUser !== undefined) return Promise.resolve(cachedUser);
  inflight ??= authServices
    .getProfile()
    .then((profile) => {
      cachedUser = profile;
      return profile;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export function resetAuthUserCache() {
  cachedUser = undefined;
  inflight = null;
}

export function notifyAuthUserUpdated() {
  resetAuthUserCache();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_USER_EVENT));
  }
}

export function useAuthUser() {
  const [user, setUser] = useState<AuthUser | null>(cachedUser ?? null);
  const [loading, setLoading] = useState(cachedUser === undefined);

  useEffect(() => {
    let active = true;

    const sync = () => {
      void loadProfile().then((profile) => {
        if (!active) return;
        setUser(profile);
        setLoading(false);
      });
    };

    sync();
    window.addEventListener(AUTH_USER_EVENT, sync);
    return () => {
      active = false;
      window.removeEventListener(AUTH_USER_EVENT, sync);
    };
  }, []);

  return {
    user,
    loading,
    role: (user?.role ?? null) as AuthRole | null,
    isTeacher: user?.role === "teacher",
    isAdmin: user?.role === "admin",
    isStudent: user?.role === "student",
  };
}

export default useAuthUser;
