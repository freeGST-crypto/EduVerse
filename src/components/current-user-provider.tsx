
"use client";

import { useState, useEffect, useCallback, ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/lib/types";
import { users as initialUsers } from "@/lib/data";
import { CurrentUserContext } from "@/hooks/use-current-user";
import { auth } from "@/lib/firebase/client-app";
import { onAuthStateChanged, User as FirebaseUser, signOut } from "firebase/auth";
import { getUserProfile } from "@/lib/services/users";

// In a real app, user data would be fetched from a database.
// For this simulation, we're modifying a mutable array.
let users = [...initialUsers];

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // User is signed in, get our app-specific user profile from Firestore
        const userProfile = await getUserProfile(firebaseUser.uid);
        setCurrentUser(userProfile);
      } else {
        // User is signed out
        setCurrentUser(null);
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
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

  // The login function is now handled by the login page using Firebase SDK directly
  const login = useCallback(
    (userIdOrEmail: string, isSimulated: boolean = true) => {
      // This is now a legacy function for simulation, real auth is handled by Firebase UI
      const user = isSimulated ? users.find(u => u.id === userIdOrEmail) : users.find(u => u.email.toLowerCase() === userIdOrEmail.toLowerCase());
      
      if (user) {
        setCurrentUser(user);
        router.push('/dashboard');
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      // onAuthStateChanged will handle setting user to null
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }, [router]);

  const value = { currentUser, login, logout, loading, setUser: setCurrentUser };

  return <CurrentUserContext.Provider value={value}>{children}</CurrentUserContext.Provider>;
}
