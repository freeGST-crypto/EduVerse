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

// Community Modules

// Posts Feed
export interface Comment {
  commentId: string;
  authorId: string;
  text: string;
  timestamp: string;
}

export interface Post {
  postId: string;
  authorId: string;
  content: string;
  timestamp: string;
  likes: string[]; // Array of userIds
  // comments are a subcollection
}

// Stories
export interface Story {
  storyId: string;
  userId: string;
  mediaUrl: string;
  type: 'image' | 'video';
  caption: string;
  timestamp: string; // Used for auto-deletion logic
}

// Study Rooms
export interface StudyRoom {
  roomId: string;
  topic: string;
  hostId: string;
  startTime: string;
  description: string;
  participants: string[]; // Array of userIds
}

// Chat System
export interface Message {
  messageId: string;
  senderId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface ChatThread {
  threadId: string;
  participants: string[]; // Array of userIds
  // messages are a subcollection or an array of message objects
}
