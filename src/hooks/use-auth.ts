"use client";
import { useCurrentUser } from './use-current-user';

// This is a temporary adapter to match the new UI's `useAuth` hook
// with the existing `useCurrentUser` hook.
export const useAuth = () => {
  const { currentUser, loading, login, logout } = useCurrentUser();
  
  return { user: currentUser, authLoading: loading, login, logout };
};
