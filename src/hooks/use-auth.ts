"use client";

import React, { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useEffect } from 'react';
import type { User as AppUser } from '@/lib/types';
import { useCurrentUser } from './use-current-user';

// This is a temporary adapter to match the new UI's `useAuth` hook
// with the existing `useCurrentUser` hook.
export const useAuth = () => {
  const { currentUser, loading, login, logout } = useCurrentUser();
  
  return { user: currentUser, authLoading: loading, login, logout };
};
