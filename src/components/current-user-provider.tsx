
"use client";

import { useState, useEffect, useCallback, ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/lib/types";
import { users as initialUsers } from "@/lib/data";
import { CurrentUserContext } from "@/hooks/use-current-user";

const USER_STORAGE_KEY = "eduverse-current-user-id";

// In a real app, user data would be fetched from a database.
// For this simulation, we're modifying a mutable array.
let users = [...initialUsers];

export function CurrentUserProvider({ children }: { children: ReactNode }) {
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
    (userIdOrEmail: string, isSimulated: boolean = true) => {
      // Find user by ID for selection, or by email for form login
      const user = isSimulated ? users.find(u => u.id === userIdOrEmail) : users.find(u => u.email.toLowerCase() === userIdOrEmail.toLowerCase());
      
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, user.id);
        setCurrentUser(user);
        router.push('/dashboard');
      } else if (!isSimulated) {
          // If it's a form login and user not found, simulate creating a new user
          const newUser = users.find(u => u.role === 'student') || users[0]; // Fallback
          localStorage.setItem(USER_STORAGE_KEY, newUser.id);
          setCurrentUser(newUser);
          router.push('/dashboard');
      }
    },
    [router]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(USER_STORAGE_KEY);
    setCurrentUser(null);
    router.push("/");
  }, [router]);

  const value = { currentUser, login, logout, loading, setUser: setCurrentUser };

  return <CurrentUserContext.Provider value={value}>{children}</CurrentUserContext.Provider>;
}
