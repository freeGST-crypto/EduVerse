
"use client";

import { useState, useEffect, useCallback, ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/lib/types";
import { CurrentUserContext } from "@/hooks/use-current-user";
import { auth } from "@/lib/firebase/client-app";
import { onAuthStateChanged, User as FirebaseUser, signOut, getRedirectResult } from "firebase/auth";
import { getUserProfile } from "@/lib/services/users";

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // This effect handles the redirect result from Google Sign-In
    getRedirectResult(auth)
      .then(async (result) => {
        if (result) {
          // User has successfully signed in via redirect.
          // onAuthStateChanged will handle fetching the profile and setting the state.
          // We just need to ensure we redirect them to the dashboard.
          router.push('/dashboard');
        }
      })
      .catch((error) => {
        console.error("Error processing redirect result:", error);
      })
      .finally(() => {
        // Now, set up the regular auth state listener.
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
      });
  }, [router]);


  const login = useCallback(
    (userIdOrEmail: string, isSimulated: boolean = true) => {
      // This function is now effectively a placeholder as real auth is handled by onAuthStateChanged.
      // It could be used for specific re-authentication flows if needed.
      console.log("Login function called, but auth is managed by Firebase Auth state changes.");
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      // onAuthStateChanged will handle setting user to null and router.push
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }, [router]);

  const value = { currentUser, login, logout, loading, setUser: setCurrentUser };

  return <CurrentUserContext.Provider value={value}>{children}</CurrentUserContext.Provider>;
}
