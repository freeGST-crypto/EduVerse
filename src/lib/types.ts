export interface Transaction {
  type: 'earn' | 'redeem';
  source: string;
  points: number;
  timestamp: string;
}

export interface Wallet {
  earned: number;
  redeemed: number;
  transactionHistory: Transaction[];
}

export interface User {
  userId: string;
  name: string;
  email: string;
  avatarUrl: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  location: string;
  school: string;
  grade: number;
  parentEmail: string | null;
  isParentalVerified: boolean;
  knowledgePoints: number;
  wallet: Wallet;
  isParent: boolean;
}
