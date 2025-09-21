
"use client";

import type { User, Transaction } from "@/lib/types";
import { users } from "@/lib/data";

// This is a simulation of a backend service.
// In a real app, this would be a Firebase Function.
let localUsers = [...users];

export function awardPoints(userId: string, points: number, source: string): User {
  const userIndex = localUsers.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    throw new Error("User not found");
  }

  const user = localUsers[userIndex];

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
    transactions: [newTransaction, ...user.transactions]
  };

  localUsers[userIndex] = updatedUser;
  
  // In a real app, you'd just return the new transaction or a success status.
  // Here we return the whole user object for the simulation.
  return updatedUser;
}

export function getUser(userId: string): User | undefined {
    return localUsers.find(u => u.id === userId);
}
