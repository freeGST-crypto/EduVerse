
"use client";

import { createContext, useContext } from "react";
import type { User } from "@/lib/types";
import type { Dispatch, SetStateAction } from "react";

export interface CurrentUserContextType {
    currentUser: User | null;
    login: (userId: string, isSimulated?: boolean) => void;
    logout: () => void;
    loading: boolean;
    setUser: Dispatch<SetStateAction<User | null>>;
}

export const CurrentUserContext = createContext<CurrentUserContextType | undefined>(undefined);

export function useCurrentUser(): CurrentUserContextType {
    const context = useContext(CurrentUserContext);
    if (context === undefined) {
        throw new Error('useCurrentUser must be used within a CurrentUserProvider');
    }
    return context;
}
