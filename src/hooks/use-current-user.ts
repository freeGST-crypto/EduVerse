"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { User } from "@/lib/types";
import { users } from "@/lib/data";

const USER_STORAGE_KEY = "eduverse-current-user-id";

// In a real app, user data would be fetched from a database.
// For this simulation, we're modifying a mutable array.
let localUsers = [...users];

export function useCurrentUser() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const updateUser = (userId: string, updatedUserData: Partial<User>) => {
    const userIndex = localUsers.findIndex(u => u.userId === userId);
    if (userIndex > -1) {
        localUsers[userIndex] = { ...localUsers[userIndex], ...updatedUserData };
    }
    return localUsers[userIndex];
  }

  useEffect(() => {
    try {
      const storedUserId = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUserId) {
        const user = localUsers.find((u) => u.userId === storedUserId);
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
      const user = localUsers.find((u) => u.userId === userId);
      if (user) {
        try {
          localStorage.setItem(USER_STORAGE_KEY, userId);
          setCurrentUser(user);
          // Only navigate if not already on a dashboard page
          if (!window.location.pathname.startsWith('/dashboard')) {
            router.push("/dashboard");
          }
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

  return { currentUser, login, logout, loading, updateUser };
}
