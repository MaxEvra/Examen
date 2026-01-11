"use client";

import { useEffect } from "react";
import { useUserStore } from "./userStore";

export function useCurrentUser() {
  const { user, loading, setUser, clearUser } = useUserStore();

  useEffect(() => {
    // si on a déjà chargé un user, on ne rappelle pas /me
    if (!loading && user) return;

    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
        });

        if (res.status === 401) {
          clearUser();
          return;
        }

        const data = await res.json();
        setUser(data.user);
      } catch {
        clearUser();
      }
    }

    fetchUser();
  }, []);

  return { user, loading };
}
