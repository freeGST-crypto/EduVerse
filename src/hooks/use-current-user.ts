"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { User } from "@/lib/types";
import { users } from "@/lib/data";

const USER_STORAGE_KEY = "eduverse-current-user-id";

export function useCurrentUser() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUserId = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUserId) {
        const user = users.find((u) => u.userId === storedUserId);
        setCurrentUser(user || null);
      }
    } catch (error) {
      console.error("Failed to access localStorage", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(
    (userId: string) => {
      const user = users.find((u) => u.userId === userId);
      if (user) {
        try {
          localStorage.setItem(USER_STORAGE_KEY, userId);
          setCurrentUser(user);
          router.push("/dashboard");
        } catch (error) {
          console.error("Failed to access localStorage", error);
        }
      }
    },
    [router]
  );

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      setCurrentUser(null);
      router.push("/");
    } catch (error) {
      console.error("Failed to access localStorage", error);
    }
  }, [router]);

  return { currentUser, login, logout, loading };
}
