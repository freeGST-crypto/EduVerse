"use client";

import type { User, Transaction } from "@/lib/types";
import { users } from "@/lib/data";

// This is a simulation of a backend service.
// In a real app, this would be a Firebase Function.
let localUsers = [...users];

export function awardPoints(userId: string, points: number, source: string): User {
  const userIndex = localUsers.findIndex(u => u.userId === userId);

  if (userIndex === -1) {
    throw new Error("User not found");
  }

  const user = localUsers[userIndex];

  const newTransaction: Transaction = {
    type: 'earn',
    source,
    points,
    timestamp: new Date().toISOString()
  };

  const updatedUser: User = {
    ...user,
    knowledgePoints: user.knowledgePoints + points,
    wallet: {
      ...user.wallet,
      earned: user.wallet.earned + points,
      transactionHistory: [newTransaction, ...user.wallet.transactionHistory]
    }
  };

  localUsers[userIndex] = updatedUser;
  
  // In a real app, you'd just return the new transaction or a success status.
  // Here we return the whole user object for the simulation.
  return updatedUser;
}

export function getUser(userId: string): User | undefined {
    return localUsers.find(u => u.userId === userId);
}
