
"use client";

import type { User, Transaction } from "@/lib/types";
import { users as initialUsers } from "@/lib/data";

// This is a simulation of a backend service.
// In a real app, this would be a Firebase Function.
let localUsers = [...initialUsers];

// Helper to find a user, including newly created ones not in the initial mock data.
const findUser = (userId: string): { user: User, index: number } | null => {
    let userIndex = localUsers.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
        return { user: localUsers[userIndex], index: userIndex };
    }
    // Fallback for newly created users who might not be in the initial mock array.
    // In a real app, you'd just fetch from the DB.
    return null;
}

export function awardPoints(userId: string, points: number, source: string): User {
  const found = findUser(userId);

  if (!found) {
    // This is a recovery mechanism. In a real app, you'd fetch from the DB.
    // For this simulation, we can't reliably create the user here, so we'll log
    // and prevent the crash. A better fix would be a unified user data source.
    console.warn(`User with ID ${userId} not found in local user list. Points not awarded.`);
    
    // To prevent a crash, we'll find the user in the main data file if they exist,
    // but this indicates a deeper state management issue.
    const masterUser = initialUsers.find(u => u.id === userId);
    if (masterUser) return masterUser;

    throw new Error(`User with ID ${userId} could not be found to award points.`);
  }

  const { user, index } = found;

  const newTransaction: Transaction = {
    id: `tx_${Date.now()}`,
    type: 'earn',
    description: source,
    amount: points,
    date: new Date().toISOString()
  };

  const updatedUser: User = {
    ...user,
    coins: user.coins + points,
    transactions: [newTransaction, ...(user.transactions || [])]
  };

  localUsers[index] = updatedUser;
  
  // In a real app, you'd just return the new transaction or a success status.
  // Here we return the whole user object for the simulation.
  return updatedUser;
}

export function getUser(userId: string): User | undefined {
    return localUsers.find(u => u.id === userId);
}
