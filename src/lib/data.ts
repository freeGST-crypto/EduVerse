import type { User, Post, Comment, StudyRoom } from './types';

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
  },
];

export const posts: Post[] = [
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
]
