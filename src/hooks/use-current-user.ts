
"use client";

import { useState, useEffect, useCallback, Dispatch, SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { User } from "@/lib/types";
import { users as initialUsers } from "@/lib/data";

const USER_STORAGE_KEY = "eduverse-current-user-id";

// In a real app, user data would be fetched from a database.
// For this simulation, we're modifying a mutable array.
let users = [...initialUsers];

export function useCurrentUser(): { 
    currentUser: User | null; 
    login: (userId: string) => void; 
    logout: () => void; 
    loading: boolean; 
    setUser: Dispatch<SetStateAction<User | null>>
} {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUserId = localStorage.getItem(USER_STORAGE_KEY);
    if (storedUserId) {
        const user = users.find(u => u.id === storedUserId);
        setCurrentUser(user || null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // This effect ensures that any state updates to a user (like from the wallet)
    // are reflected in our mock 'database'.
    if (currentUser) {
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = currentUser;
        }
    }
  }, [currentUser]);

  const login = useCallback(
    (userId: string) => {
      const user = users.find((u) => u.id === userId);
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, userId);
        setCurrentUser(user);
      }
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(USER_STORAGE_KEY);
    setCurrentUser(null);
    router.push("/");
  }, [router]);

  return { currentUser, login, logout, loading, setUser: setCurrentUser };
}
