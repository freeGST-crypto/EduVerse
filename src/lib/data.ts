import type { User, Post as OldPost, Comment, StudyRoom, LeaderboardEntry, TalentEntry, Game, Reward, Post } from './types';

export const users: User[] = [
  {
    userId: 'parent01',
    name: 'Anjali Sharma',
    email: 'anjali.sharma@example.com',
    avatarUrl: 'https://picsum.photos/seed/parent01/200/200',
    age: 42,
    gender: 'Female',
    location: 'Mumbai, India',
    school: 'N/A',
    grade: 0,
    parentEmail: null,
    isParentalVerified: false,
    knowledgePoints: 0,
    wallet: {
      earned: 0,
      redeemed: 0,
      transactionHistory: [],
    },
    isParent: true,
    following: [],
    followers: ['child01', 'child02'],
  },
  {
    userId: 'child01',
    name: 'Rohan Sharma',
    email: 'rohan.sharma@example.com',
    avatarUrl: 'https://picsum.photos/seed/child01/200/200',
    age: 14,
    gender: 'Male',
    location: 'Mumbai, India',
    school: 'Mumbai Public School',
    grade: 9,
    parentEmail: 'anjali.sharma@example.com',
    isParentalVerified: true,
    knowledgePoints: 1250,
    wallet: {
      earned: 1500,
      redeemed: 250,
      transactionHistory: [
        { type: 'earn', source: 'quiz', points: 100, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
        { type: 'earn', source: 'post', points: 50, timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
        { type: 'redeem', source: 'purchase', points: 250, timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
        { type: 'earn', source: 'likes', points: 20, timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
      ],
    },
    isParent: false,
    following: ['child03'],
    followers: [],
  },
  {
    userId: 'child02',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    avatarUrl: 'https://picsum.photos/seed/child02/200/200',
    age: 11,
    gender: 'Female',
    location: 'Mumbai, India',
    school: 'Mumbai Public School',
    grade: 6,
    parentEmail: 'anjali.sharma@example.com',
    isParentalVerified: false,
    knowledgePoints: 340,
    wallet: {
      earned: 340,
      redeemed: 0,
      transactionHistory: [
        { type: 'earn', source: 'study_room', points: 200, timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
        { type: 'earn', source: 'quiz', points: 140, timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
      ],
    },
    isParent: false,
    following: ['child01'],
    followers: [],
  },
  {
    userId: 'child03',
    name: 'Arjun Verma',
    email: 'arjun.v@example.com',
    avatarUrl: 'https://picsum.photos/seed/child03/200/200',
    age: 16,
    gender: 'Male',
    location: 'Delhi, India',
    school: 'Delhi International School',
    grade: 11,
    parentEmail: 'sanjay.verma@example.com',
    isParentalVerified: true,
    knowledgePoints: 5000,
    wallet: {
        earned: 6000,
        redeemed: 1000,
        transactionHistory: [],
    },
    isParent: false,
    following: ['child01', 'child02'],
    followers: [],
  },
];

export const posts: OldPost[] = [
    {
        postId: 'post001',
        authorId: 'child03',
        content: 'Just finished a practice test for the upcoming Physics exam. Some of the questions on electromagnetism were tough! Anyone want to discuss?',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        likes: ['child01', 'child02'],
    },
    {
        postId: 'post002',
        authorId: 'child01',
        content: 'I found this amazing documentary about the history of the Indus Valley Civilization. It had some incredible animations. Highly recommend it if you\'re studying ancient history!',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        likes: ['child03'],
    }
];

export const comments: Comment[] = [
    {
        commentId: 'comment001',
        postId: 'post001',
        authorId: 'child01',
        text: 'Yeah, I struggled with the application of Lenz\'s Law. Maybe we can review it in the study room later?',
        timestamp: new Date(Date.now() - 0.5 * 60 * 60 * 1000).toISOString(),
    }
];

export const studyRooms: StudyRoom[] = [
    {
        roomId: 'room001',
        topic: 'Physics - Electromagnetism Q&A',
        hostId: 'child03',
        startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        description: 'Let\'s help each other tackle tough problems for the exam.',
        participants: ['child03', 'child01']
    },
    {
        roomId: 'room002',
        topic: 'History - Ancient Civilizations',
        hostId: 'child01',
        startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        description: 'Discussion group for the Indus Valley and Mesopotamian civilizations.',
        participants: ['child01']
    },
    {
        roomId: 'room003',
        topic: 'Mathematics - Calculus Practice',
        hostId: 'child03',
        startTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Working through practice problems for derivatives and integrals.',
        participants: ['child03']
    }
];

export const leaderboard: LeaderboardEntry[] = [
    { userId: 'child03', rank: 1, points: 6000, lastUpdated: new Date().toISOString() },
    { userId: 'child01', rank: 2, points: 1500, lastUpdated: new Date().toISOString() },
    { userId: 'child02', rank: 3, points: 340, lastUpdated: new Date().toISOString() },
];

export const talents: TalentEntry[] = [
    {
        entryId: 'talent01',
        userId: 'child03',
        mediaUrl: 'https://picsum.photos/seed/talent01/600/400',
        category: 'code',
        title: 'Python Sorting Algorithm Visualizer',
        description: 'A small web app I built to visualize how different sorting algorithms work. Built with Flask and p5.js.',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        likes: ['child01', 'parent01'],
    },
    {
        entryId: 'talent02',
        userId: 'child01',
        mediaUrl: 'https://picsum.photos/seed/talent02/600/400',
        category: 'art',
        title: 'Charcoal Sketch of a Tiger',
        description: 'Spent the weekend working on this. Pretty happy with how the stripes came out.',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        likes: [],
    },
];

export const games: Game[] = [
    { gameId: 'game01', title: 'Science Trivia', type: 'quiz', difficulty: 'easy' },
    { gameId: 'game02', title: 'History Riddles', type: 'riddle', difficulty: 'medium' },
    { gameId: 'game03', title: 'Math Memory Match', type: 'memory', difficulty: 'hard' },
];

export const rewards: Reward[] = [
    { rewardId: 'reward01', title: '20% Off Coupon for Bookstore', pointsRequired: 500, inventory: 100, type: 'coupon' },
    { rewardId: 'reward02', title: 'Certificate of Achievement in Science', pointsRequired: 2500, inventory: 50, type: 'certification' },
    { rewardId: 'reward03', title: 'Advanced Python Programming E-book', pointsRequired: 1500, inventory: 200, type: 'ebook' },
];
