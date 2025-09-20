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
  sudoName?: string;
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
  following: string[]; // Array of userIds
  followers: string[]; // Array of userIds
}

// Community Modules

// This is the new Post type based on your provided UI code
export interface Post {
  id: string;
  authorInfo: {
    name: string;
    avatar: string;
  };
  content: string;
  subject: string;
  likes: number;
  shares: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
  // fields from old post type
  postId: string;
  authorId: string;
}

// This is the new Tutor type from your UI code
export interface Tutor {
  userId: string;
  name: string;
  avatar: string;
  sudoName: string;
  subjects: string[];
}


// Old Post type - will be replaced
export interface OldPost {
  postId: string;
  authorId: string;
  content: string;
  timestamp: string;
  likes: string[]; // Array of userIds
  isFlagged?: boolean;
  flagReason?: string;
}

export interface Comment {
  commentId: string;
  postId: string;
  authorId: string;
  text: string;
  timestamp: string;
  isFlagged?: boolean;
  flagReason?: string;
}


// Stories
export interface Story {
  storyId: string;
  userId: string;
  mediaUrl: string;
  type: 'image' | 'video';
  caption: string;
  timestamp: string; // Used for auto-deletion logic
  isFlagged?: boolean;
  flagReason?: string;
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

// Gamification
export interface LeaderboardEntry {
    userId: string;
    rank: number;
    points: number;
    lastUpdated: string;
}

export interface Game {
    gameId: string;
    title: string;
    type: "quiz" | "riddle" | "memory";
    difficulty: "easy" | "medium" | "hard";
    questions?: any[]; // Simplified for now
}

// Skill Showcase / Talent Hub
export interface TalentEntry {
    entryId: string;
    userId: string;
    mediaUrl: string;
    category: "science" | "art" | "code" | "music" | "writing";
    title: string;
    description: string;
    timestamp: string;
    likes: string[]; // Array of userIds
    isFlagged?: boolean;
    flagReason?: string;
}

// Redemption System
export interface Reward {
    rewardId: string;
    title: string;
    pointsRequired: number;
    inventory: number;
    type: "coupon" | "certification" | "ebook";
}

// Moderation
export interface ModerationQueueItem {
    itemId: string;
    itemType: "post" | "comment" | "story" | "talent";
    reason: string;
    reportedBy: string; // userId
    timestamp: string;
}
