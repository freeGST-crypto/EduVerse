
"use client";

import { useState, useEffect, useCallback, Dispatch, SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { User } from "@/lib/types";
import { users } from "@/lib/data";

const USER_STORAGE_KEY = "eduverse-current-user-id";

// In a real app, user data would be fetched from a database.
// For this simulation, we're modifying a mutable array.
let localUsers = [...users];

export function useCurrentUser(): { 
    currentUser: User | null; 
    login: (userId: string) => void; 
    logout: () => void; 
    loading: boolean; 
    updateUser: (userId: string, updatedUserData: Partial<User>) => User;
    setUser: Dispatch<SetStateAction<User | null>>
} {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const updateUser = (userId: string, updatedUserData: Partial<User>) => {
    const userIndex = localUsers.findIndex(u => u.id === userId);
    if (userIndex > -1) {
        localUsers[userIndex] = { ...localUsers[userIndex], ...updatedUserData };
    }
    return localUsers[userIndex];
  }

  useEffect(() => {
    try {
      const storedUserId = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUserId) {
        const user = localUsers.find((u) => u.id === storedUserId);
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
      const user = localUsers.find((u) => u.id === userId);
      if (user) {
        try {
          localStorage.setItem(USER_STORAGE_KEY, userId);
          setCurrentUser(user);
        } catch (error) {
          console.error("Failed to access localStorage", error);
        }
      }
    },
    []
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

  return { currentUser, login, logout, loading, updateUser, setUser: setCurrentUser };
}
