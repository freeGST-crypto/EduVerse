
"use client";

import type { User, Transaction } from "@/lib/types";
import { getUserProfile, updateUserProfile } from "./services/users";


export async function awardPoints(userId: string, points: number, source: string): Promise<User> {
  console.log("Awarding points to userId:", userId);
  const user = await getUserProfile(userId);
  
  if (!user) {
    throw new Error(`User with ID ${userId} could not be found to award points.`);
  }

  const newTransaction: Transaction = {
    id: `tx_${Date.now()}`,
    type: 'earn',
    description: source,
    amount: points,
    date: new Date().toISOString()
  };

  const updatedCoins = (user.coins || 0) + points;
  const updatedTransactions = [newTransaction, ...(user.transactions || [])];

  const updatedUser = await updateUserProfile(userId, {
    coins: updatedCoins,
    transactions: updatedTransactions,
  });
  
  return updatedUser;
}

export async function getUser(userId: string): Promise<User | null> {
    return await getUserProfile(userId);
}
