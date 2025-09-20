
"use client";

import React, { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useEffect } from 'react';
import type { User as AppUser } from '@/lib/types';
import { useCurrentUser } from './use-current-user';

// This is a temporary adapter to match the new UI's `useAuth` hook
// with the existing `useCurrentUser` hook, but modified to work with the login simulation
export const useAuth = () => {
  const { currentUser, loading, login: simLogin, logout: simLogout, setUser } = useCurrentUser();
  
  const logout = () => {
    // In a real Firebase app, you'd call signOut(auth) here.
    simLogout();
  }

  const login = (userId: string) => {
    simLogin(userId);
  }

  return { user: currentUser, authLoading: loading, login, logout, setUser };
};
