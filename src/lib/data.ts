
import type { User, Post, Comment, StudyRoom, LeaderboardEntry, TalentEntry, Game, Reward, GameScore, TeacherClass, Product, Partner, PointsConfig, CoinUsageConfig, CoinPackage, Achievement, Story, LogicPuzzle, SequenceLevel, WordNinjaLevel, FocusTapsLevel, Contest, ChessPuzzle } from './types';
import { Timestamp } from 'firebase/firestore';

const now = new Date();

export let users: User[] = [
  {
    id: 'parent01',
    userId: 'parent01',
    name: 'Anjali Sharma',
    sudoName: 'Anjali S.',
    email: 'anjali.sharma@example.com',
    role: 'parent',
    avatar: 'https://picsum.photos/seed/parent01/200/200',
    avatarUrl: 'https://picsum.photos/seed/parent01/200/200',
    class: '',
    school: 'N/A',
    syllabus: '',
    area: 'Mumbai',
    state: 'Maharashtra',
    languages: ['English', 'Hindi', 'Marathi'],
    sports: [],
    willing_to_tutor: false,
    coins: 0,
    subscription_status: 'free',
    transactions: [],
    parental_controls: { max_screen_time: 120, history_enabled: true },
    achievements: [],
    following: ['child01', 'child02'],
    followers: [],
    createdAt: Timestamp.fromDate(new Date(now.setDate(now.getDate() - 30))),
    updatedAt: Timestamp.fromDate(new Date()),
    isParent: true,
    parentEmail: null,
    isParentalVerified: true,
    bio: 'Parent of Rohan and Priya, focused on providing them a safe and enriching digital learning environment.',
    subjects: [],
  },
  {
    id: 'child01',
    userId: 'child01',
    name: 'Rohan Sharma',
    sudoName: 'Rohan_Rocks',
    email: 'rohan.sharma@example.com',
    role: 'student',
    avatar: 'https://picsum.photos/seed/child01/200/200',
    avatarUrl: 'https://picsum.photos/seed/child01/200/200',
    class: '9',
    school: 'Mumbai Public School',
    syllabus: 'CBSE',
    area: 'Mumbai',
    state: 'Maharashtra',
    languages: ['English', 'Hindi'],
    sports: ['Cricket'],
    willing_to_tutor: false,
    coins: 1250,
    subscription_status: 'premium',
    transactions: [
      { id: 't1', type: 'earn', description: 'Quiz reward', amount: 100, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 't2', type: 'spend', description: 'E-book purchase', amount: 250, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    ],
    parental_controls: { max_screen_time: 90, history_enabled: true },
    achievements: ['bronze_quiz_master'],
    following: ['child03'],
    followers: ['child03'],
    createdAt: Timestamp.fromDate(new Date(now.setDate(now.getDate() - 45))),
    updatedAt: Timestamp.fromDate(new Date()),
    isParent: false,
    parentEmail: 'anjali.sharma@example.com',
    isParentalVerified: true,
    grade: 9,
    location: 'Mumbai, India',
    gender: 'Male',
    age: 14,
    bio: 'Aspiring cricketer and history buff. Always ready for a quiz challenge!',
    subjects: ['History', 'Geography'],
  },
  {
    id: 'child02',
    userId: 'child02',
    name: 'Priya Sharma',
    sudoName: 'Priya_Learns',
    email: 'priya.sharma@example.com',
    role: 'student',
    avatar: 'https://picsum.photos/seed/child02/200/200',
    avatarUrl: 'https://picsum.photos/seed/child02/200/200',
    class: '6',
    school: 'Mumbai Public School',
    syllabus: 'CBSE',
    area: 'Mumbai',
    state: 'Maharashtra',
    languages: ['English', 'Hindi'],
    sports: ['Badminton'],
    willing_to_tutor: false,
    coins: 340,
    subscription_status: 'free',
    transactions: [],
    parental_controls: { max_screen_time: 60, history_enabled: true },
    achievements: [],
    following: ['child01'],
    followers: [],
    createdAt: Timestamp.fromDate(new Date(now.setDate(now.getDate() - 50))),
    updatedAt: Timestamp.fromDate(new Date()),
    isParent: false,
    parentEmail: 'anjali.sharma@example.com',
    isParentalVerified: false,
    grade: 6,
    location: 'Mumbai, India',
    gender: 'Female',
    age: 11,
    bio: 'Love learning new things, especially about animals and art.',
    subjects: ['Art', 'Biology'],
  },
  {
    id: 'child03',
    userId: 'child03',
    name: 'Arjun Verma',
    sudoName: 'Arjun_Codes',
    email: 'arjun.v@example.com',
    role: 'student',
    avatar: 'https://picsum.photos/seed/child03/200/200',
    avatarUrl: 'https://picsum.photos/seed/child03/200/200',
    class: '11',
    school: 'Delhi International School',
    syllabus: 'ICSE',
    area: 'Delhi',
    state: 'Delhi',
    languages: ['English', 'Hindi', 'Punjabi'],
    sports: ['Football', 'Chess'],
    willing_to_tutor: true,
    coins: 5000,
    subscription_status: 'premium',
    transactions: [],
    parental_controls: { max_screen_time: 150, history_enabled: true },
    achievements: ['gold_coding_champ', 'silver_problem_solver'],
    following: ['child01', 'child02'],
    followers: ['child01'],
    createdAt: Timestamp.fromDate(new Date(now.setDate(now.getDate() - 100))),
    updatedAt: Timestamp.fromDate(new Date()),
    isParent: false,
    parentEmail: 'sanjay.verma@example.com',
    isParentalVerified: true,
    grade: 11,
    location: 'Delhi, India',
    gender: 'Male',
    age: 16,
    subjects: ['Computer Science', 'Physics'],
    bio: 'Future software engineer. I enjoy building cool projects and helping others with Physics problems.',
    isVerified: true,
  },
  {
    id: 'teacher01',
    userId: 'teacher01',
    name: 'Meera Kapoor',
    sudoName: 'MeeraK',
    email: 'meera.k@example.com',
    role: 'teacher',
    avatar: 'https://picsum.photos/seed/teacher01/200/200',
    avatarUrl: 'https://picsum.photos/seed/teacher01/200/200',
    class: 'N/A',
    school: 'Kendriya Vidyalaya',
    syllabus: 'CBSE',
    area: 'Bangalore',
    state: 'Karnataka',
    languages: ['English', 'Hindi', 'Kannada'],
    sports: [],
    willing_to_tutor: true,
    coins: 10000,
    subscription_status: 'premium',
    transactions: [],
    parental_controls: { max_screen_time: 0, history_enabled: true },
    achievements: [],
    following: [],
    followers: ['child01', 'child03'],
    createdAt: Timestamp.fromDate(new Date(now.setDate(now.getDate() - 200))),
    updatedAt: Timestamp.fromDate(new Date()),
    isParent: false,
    parentEmail: null,
    isParentalVerified: true,
    grade: 0,
    location: 'Bangalore, India',
    gender: 'Female',
    age: 34,
    subjects: ['Mathematics', 'Science'],
    bio: 'Passionate math and science teacher with over 10 years of experience. I believe in making learning fun and interactive.',
    isVerified: true,
  },
    {
    id: 'teacher02',
    userId: 'teacher02',
    name: 'Vikram Singh',
    sudoName: 'VikramS',
    email: 'vikram.s@example.com',
    role: 'teacher',
    avatar: 'https://picsum.photos/seed/teacher02/200/200',
    avatarUrl: 'https://picsum.photos/seed/teacher02/200/200',
    class: 'N/A',
    school: 'Modern School',
    syllabus: 'ICSE',
    area: 'Delhi',
    state: 'Delhi',
    languages: ['English', 'Hindi'],
    sports: [],
    willing_to_tutor: true,
    coins: 0,
    subscription_status: 'free',
    transactions: [],
    parental_controls: { max_screen_time: 0, history_enabled: true },
    achievements: [],
    following: ['child03'],
    followers: [],
    createdAt: Timestamp.fromDate(new Date(now.setDate(now.getDate() - 300))),
    updatedAt: Timestamp.fromDate(new Date()),
    isParent: false,
    parentEmail: null,
    isParentalVerified: true,
    grade: 0,
    location: 'Delhi, India',
    gender: 'Male',
    age: 42,
    subjects: ['History', 'Civics'],
    bio: 'History enthusiast dedicated to bringing the past to life for students.',
    isVerified: false,
  },
  {
    id: 'admin01',
    userId: 'admin01',
    name: 'Admin User',
    sudoName: 'Admin',
    email: 'admin@eduverse.com',
    role: 'admin',
    avatar: 'https://picsum.photos/seed/admin01/200/200',
    avatarUrl: 'https://picsum.photos/seed/admin01/200/200',
    class: '',
    school: 'EduVerse Inc.',
    syllabus: '',
    area: 'Corporate',
    state: 'Corporate',
    languages: ['English'],
    sports: [],
    willing_to_tutor: false,
    coins: 0,
    subscription_status: 'premium',
    transactions: [],
    parental_controls: { max_screen_time: 0, history_enabled: true },
    achievements: [],
    following: [],
    followers: [],
    createdAt: Timestamp.fromDate(new Date()),
    updatedAt: Timestamp.fromDate(new Date()),
    isParent: false,
    parentEmail: null,
    isParentalVerified: true,
    bio: 'EduVerse platform administrator.',
    subjects: [],
  },
];

export let posts: Post[] = [
    {
        id: 'post001',
        postId: 'post001',
        authorId: 'child03',
        authorInfo: { id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200'},
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        type: 'qa',
        content: 'Just finished a practice test for the upcoming Physics exam. Some of the questions on electromagnetism were tough! Anyone want to discuss?',
        likes: ['child01'],
        commentsCount: 1,
        shares: 0,
        subject: 'Physics',
        class: '11',
        createdAt: Timestamp.fromDate(new Date(Date.now() - 1 * 60 * 60 * 1000)),
        updatedAt: Timestamp.fromDate(new Date(Date.now() - 1 * 60 * 60 * 1000)),
        isFlagged: false,
        reports: 0,
    },
    {
        id: 'post002',
        postId: 'post002',
        authorId: 'child01',
        authorInfo: { id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200'},
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        type: 'qa',
        content: 'I found this amazing documentary about the history of the Indus Valley Civilization. It had some incredible animations. Highly recommend it if you\'re studying ancient history!',
        likes: ['child03'],
        commentsCount: 0,
        shares: 1,
        subject: 'History',
        class: '9',
        createdAt: Timestamp.fromDate(new Date(Date.now() - 5 * 60 * 60 * 1000)),
        updatedAt: Timestamp.fromDate(new Date(Date.now() - 5 * 60 * 60 * 1000)),
        isFlagged: false,
        reports: 0,
    }
];

export function addPost(post: Post) {
    posts.unshift(post);
}

export const comments: Comment[] = [
    {
        id: 'comment001',
        commentId: 'comment001',
        postId: 'post001',
        authorId: 'child01',
        authorInfo: { id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200' },
        text: 'Yeah, I struggled with the application of Lenz\'s Law. Maybe we can review it in the study room later?',
        timestamp: new Date(Date.now() - 0.5 * 60 * 60 * 1000).toISOString(),
    }
];

export const studyRooms: StudyRoom[] = [
    {
        id: 'room001',
        roomId: 'room001',
        name: 'Physics - Electromagnetism Q&A',
        topic: 'Physics',
        hostId: 'child03',
        hostInfo: { id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200', role: 'student'},
        startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // Started 30 mins ago
        description: 'Let\'s help each other tackle tough problems for the exam. Currently live!',
        participants: [],
        participantIds: ['child03', 'child01'],
        createdAt: new Date(),
        isSponsored: true,
    },
    {
        id: 'room002',
        roomId: 'room002',
        name: 'History - Ancient Civilizations',
        topic: 'History',
        hostId: 'child01',
        hostInfo: { id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200', role: 'student'},
        startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Starts tomorrow
        description: 'Discussion group for the Indus Valley and Mesopotamian civilizations.',
        participants: [],
        participantIds: ['child01'],
        createdAt: new Date(),
    },
     {
        id: 'room003',
        roomId: 'room003',
        name: 'Math - Trigonometry Workshop',
        topic: 'Mathematics',
        hostId: 'teacher01',
        hostInfo: { id: 'teacher01', name: 'Meera Kapoor', sudoName: 'MeeraK', avatar: 'https://picsum.photos/seed/teacher01/200/200', role: 'teacher'},
        startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // Starts in 2 hours
        description: 'A deep dive into trigonometric identities and problem-solving.',
        participants: [],
        participantIds: ['teacher01'],
        createdAt: new Date(),
    },
];

export const leaderboard: LeaderboardEntry[] = [
    { userId: 'child03', rank: 1, points: 5000, lastUpdated: new Date().toISOString() },
    { userId: 'child01', rank: 2, points: 1250, lastUpdated: new Date().toISOString() },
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
        comments: [
            {
                id: 't-comment001',
                commentId: 't-comment001',
                postId: 'talent01',
                authorId: 'child01',
                authorInfo: { id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200' },
                text: 'This is so cool! Really helps understand the difference between bubble sort and quick sort.',
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            }
        ],
    },
];

const logicPuzzleData: LogicPuzzle = {
    categories: [
        { title: 'Students', items: ['Rohan', 'Priya', 'Arjun'] },
        { title: 'Favorite Subjects', items: ['History', 'Art', 'Physics'] },
        { title: 'Pets', items: ['Dog', 'Cat', 'Fish'] }
    ],
    clues: [
        'Rohan does not like History.',
        'The student who likes Physics owns a Dog.',
        'Priya owns a Cat.',
        'Arjun does not own a Fish.'
    ],
    solution: {
        'Rohan': ['Art', 'Fish'],
        'Priya': ['History', 'Cat'],
        'Arjun': ['Physics', 'Dog'],
    }
};

const sequenceLevels: SequenceLevel[] = [
    { type: 'number', sequence: [2, 4, 6, 8], choices: [9, 10, 12, 14], correctAnswer: 10 },
    { type: 'color', sequence: ['#ef4444', '#f97316', '#eab308', '#22c55e'], choices: ['#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'], correctAnswer: '#3b82f6' },
    { type: 'shape', sequence: ['circle', 'square', 'circle', 'square'], choices: ['triangle', 'square', 'circle', 'star'], correctAnswer: 'circle' },
    { type: 'number', sequence: [1, 1, 2, 3, 5], choices: [6, 7, 8, 9], correctAnswer: 8 },
];

const wordNinjaLevels: WordNinjaLevel[] = [
    { category: 'Animals', words: ['LION', 'TIGER', 'ELEPHANT', 'MONKEY', 'ZEBRA'] },
    { category: 'Science', words: ['ATOM', 'FORCE', 'ENERGY', 'MATTER', 'GENE'] },
    { category: 'Fruit', words: ['APPLE', 'BANANA', 'CHERRY', 'GRAPE', 'MANGO'] },
];

const focusTapsLevels: FocusTapsLevel[] = [
    { duration: 30, spawnRate: 1.5, target: 'Star', distractors: ['Circle', 'Square'] },
    { duration: 30, spawnRate: 2, target: 'Heart', distractors: ['Star', 'Square', 'Triangle'] },
    { duration: 25, spawnRate: 2.5, target: 'Triangle', distractors: ['Star', 'Circle', 'Square', 'Heart'] },
];

const chessPuzzleData: ChessPuzzle = {
    id: 'puzzle-1',
    // FEN: rnbq1bnr/pp1p1kpp/2p5/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQ - 1 4
    boardState: [
        ['r', 'n', 'b', 'q', '', 'b', 'n', 'r'],
        ['p', 'p', '', 'p', '', 'k', 'p', 'p'],
        ['', '', 'p', '', '', '', '', ''],
        ['', '', '', '', 'p', '', '', ''],
        ['', '', '', '', 'P', '', '', ''],
        ['', '', '', '', '', '', '', ''],
        ['P', 'P', 'P', 'P', '', 'P', 'P', 'P'],
        ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
    ],
    question: "White to move. Find the checkmate in one move.",
    options: ["Qe7#", "Nf6#", "Rxa8#", "Bh6#"],
    correctAnswer: "Qe7#",
    difficulty: 'medium',
};


export let games: Game[] = [
    { 
        id: 'game01', 
        gameId: 'game01',
        title: 'Science Trivia', 
        type: 'quiz', 
        difficulty: 'easy', 
        slug: 'science-trivia', 
        description: 'Test your knowledge of general science.',
        startTime: new Date(Date.now() - 10 * 60 * 1000),
        endTime: new Date(Date.now() + 20 * 60 * 1000),
        creator: {id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200'},
        questions: [
            { question: 'What is the chemical symbol for water?', options: ['H2O', 'CO2', 'O2', 'NaCl'], correctAnswer: 'H2O' },
            { question: 'What planet is known as the Red Planet?', options: ['Mars', 'Venus', 'Jupiter', 'Saturn'], correctAnswer: 'Mars' },
        ],
        isSponsored: true,
    },
    { 
        id: 'game02',
        gameId: 'game02',
        title: 'History Riddles', 
        type: 'riddle', 
        difficulty: 'medium', 
        slug: 'history-riddles', 
        description: 'Solve riddles about historical events.',
        startTime: new Date(Date.now() + 60 * 60 * 1000),
        endTime: new Date(Date.now() + 90 * 60 * 1000),
        creator: {id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200'},
        riddles: [
            { riddle: "I have a great wall, but it's not for a house. I was ruled by dynasties. What am I?", answer: "China" },
            { riddle: "I speak of independence with a famous declaration. My bell is cracked. What city am I?", answer: "Philadelphia" },
        ]
    },
    { 
        id: 'game03',
        gameId: 'game03', 
        title: 'Memory Match Adventure', 
        type: 'memory', 
        difficulty: 'hard', 
        slug: 'memory-match-adventure', 
        description: 'Match pairs of scientific symbols.',
        startTime: new Date(Date.now() - 30 * 60 * 1000),
        endTime: new Date(Date.now() + 60 * 60 * 1000),
        creator: {id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200'},
        memoryMatch: ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O']
    },
    { 
        id: 'game04',
        gameId: 'game04', 
        title: 'Tongue Twister Fun', 
        type: 'tongue-twister', 
        difficulty: 'easy', 
        slug: 'tongue-twister-fun', 
        description: 'Record yourself saying tricky tongue twisters!',
        startTime: new Date(Date.now() - 5 * 60 * 1000),
        endTime: new Date(Date.now() + 25 * 60 * 1000),
        creator: {id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200'},
        tongueTwisters: [
            "Peter Piper picked a peck of pickled peppers",
            "She sells seashells by the seashore",
            "How much wood would a woodchuck chuck if a woodchuck could chuck wood?"
        ]
    },
    {
        id: 'game05',
        gameId: 'game05',
        title: 'Spell Bee Challenge',
        type: 'spelling',
        difficulty: 'medium',
        slug: 'spell-bee-challenge',
        description: 'Listen to the word and spell it correctly.',
        startTime: new Date(Date.now() - 15 * 60 * 1000),
        endTime: new Date(Date.now() + 45 * 60 * 1000),
        creator: {id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200'},
        spellBee: [
            { audio: '/audio/placeholder.mp3', word: 'ACCOMMODATE' },
            { audio: '/audio/placeholder.mp3', word: 'CONSCIOUS' },
            { audio: '/audio/placeholder.mp3', word: 'PSEUDONYM' },
        ],
    },
    { 
        id: 'game06', 
        gameId: 'game06',
        title: 'Mythology Quiz', 
        type: 'quiz', 
        difficulty: 'medium', 
        slug: 'mythology-quiz', 
        description: 'How well do you know your gods and monsters?',
        startTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
        endTime: new Date(Date.now() + 3 * 60 * 60 * 1000),
        creator: {id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200'},
        questions: [
            { question: 'Who is the Greek god of the sea?', options: ['Zeus', 'Hades', 'Poseidon', 'Apollo'], correctAnswer: 'Poseidon' },
            { question: 'In Norse mythology, what is the name of Thor\'s hammer?', options: ['Gungnir', 'Mjolnir', 'Excalibur', 'Stormbreaker'], correctAnswer: 'Mjolnir' },
        ]
    },
     { 
        id: 'game07',
        gameId: 'game07', 
        title: 'Animal Kingdom Memory', 
        type: 'memory', 
        difficulty: 'easy', 
        slug: 'animal-kingdom-memory', 
        description: 'Match pairs of animals.',
        startTime: new Date(Date.now() - 1 * 60 * 1000),
        endTime: new Date(Date.now() + 15 * 60 * 1000),
        creator: {id: 'child02', name: 'Priya Sharma', sudoName: 'Priya_Learns', avatar: 'https://picsum.photos/seed/child02/200/200'},
        memoryMatch: ['Lion', 'Tiger', 'Bear', 'Elephant', 'Monkey', 'Zebra']
    },
    { 
        id: 'game08',
        gameId: 'game08',
        title: 'Geography Genius', 
        type: 'quiz', 
        difficulty: 'hard', 
        slug: 'geography-genius', 
        description: 'Challenge yourself with tough geography questions.',
        startTime: new Date(Date.now() + 5 * 60 * 60 * 1000),
        endTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
        creator: {id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200'},
        questions: [
            { question: 'What is the capital of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], correctAnswer: 'Canberra' },
            { question: 'Which is the longest river in the world?', options: ['Amazon', 'Nile', 'Yangtze', 'Mississippi'], correctAnswer: 'Nile' },
        ]
    },
    {
        id: 'game09',
        gameId: 'game09',
        title: 'Math Sprint Challenge',
        type: 'math-quiz',
        difficulty: 'medium',
        slug: 'math-sprint-challenge',
        description: 'Answer rapid-fire arithmetic questions under a countdown timer.',
        startTime: new Date(Date.now() - 5 * 60 * 1000),
        endTime: new Date(Date.now() + 10 * 60 * 1000),
        creator: {id: 'teacher01', name: 'Meera Kapoor', sudoName: 'MeeraK', avatar: 'https://picsum.photos/seed/teacher01/200/200'},
        questions: [
            { question: '12 * 11 = ?', options: ['121', '132', '144', '112'], correctAnswer: '132' },
            { question: 'sqrt(169) = ?', options: ['12', '13', '14', '15'], correctAnswer: '13' },
            { question: '5 + 7 * 2 = ?', options: ['24', '19', '28', '17'], correctAnswer: '19' },
        ]
    },
    {
        id: 'game10',
        gameId: 'game10',
        title: 'Code the Bot',
        type: 'puzzle',
        difficulty: 'hard',
        slug: 'code-the-bot',
        description: 'Guide a robot through a maze using logic blocks.',
        startTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        endTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        creator: {id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200'},
    },
    {
        id: 'game11',
        gameId: 'game11',
        title: 'Shape Shifter',
        type: 'shape-puzzle',
        difficulty: 'medium',
        slug: 'shape-shifter',
        description: 'Rotate and drag geometric shapes to fit into a silhouette.',
        startTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        endTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        creator: {id: 'teacher02', name: 'Vikram Singh', sudoName: 'VikramS', avatar: 'https://picsum.photos/seed/teacher02/200/200'},
    },
    {
        id: 'game12',
        gameId: 'game12',
        title: 'Logic Grid Detective',
        type: 'logic-puzzle',
        difficulty: 'medium',
        slug: 'logic-grid-detective',
        description: 'Solve the mystery of the missing pets using clues.',
        startTime: new Date(Date.now() - 1 * 60 * 1000),
        endTime: new Date(Date.now() + 60 * 60 * 1000),
        creator: {id: 'teacher01', name: 'Meera Kapoor', sudoName: 'MeeraK', avatar: 'https://picsum.photos/seed/teacher01/200/200'},
        logicPuzzle: logicPuzzleData
    },
    {
        id: 'game13',
        gameId: 'game13',
        title: 'Sequence Builder',
        type: 'sequence',
        difficulty: 'medium',
        slug: 'sequence-builder',
        description: 'Complete the pattern of numbers, shapes, or colors.',
        startTime: new Date(Date.now() - 1 * 60 * 1000),
        endTime: new Date(Date.now() + 60 * 60 * 1000),
        creator: {id: 'teacher01', name: 'Meera Kapoor', sudoName: 'MeeraK', avatar: 'https://picsum.photos/seed/teacher01/200/200'},
        sequenceLevels: sequenceLevels
    },
    {
        id: 'game14',
        gameId: 'game14',
        title: 'Word Master Ninja',
        type: 'word-ninja',
        difficulty: 'medium',
        slug: 'word-master-ninja',
        description: 'A fast-paced word game where students slice falling letters to form words.',
        startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        endTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        creator: {id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200'},
        wordNinja: wordNinjaLevels,
    },
    {
        id: 'game15',
        gameId: 'game15',
        title: 'Focus Taps',
        type: 'focus-taps',
        difficulty: 'easy',
        slug: 'focus-taps',
        description: 'Tap the target shape as fast as you can, but avoid the distractors!',
        startTime: new Date(Date.now() - 1 * 60 * 1000),
        endTime: new Date(Date.now() + 60 * 60 * 1000),
        creator: {id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200'},
        focusTaps: focusTapsLevels,
    },
    {
        id: 'game16',
        gameId: 'game16',
        title: 'Chess: Mate in One',
        type: 'chess-puzzle',
        difficulty: 'medium',
        slug: 'chess-mate-in-one',
        description: 'Find the winning move in this classic chess puzzle.',
        startTime: new Date(Date.now() - 1 * 60 * 1000),
        endTime: new Date(Date.now() + 60 * 60 * 1000),
        creator: {id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200'},
        chessPuzzle: chessPuzzleData,
    },
];

export const rewards: Reward[] = [
    { rewardId: 'reward01', title: '20% Off Coupon for Bookstore', pointsRequired: 500, inventory: 100, type: 'coupon' },
    { rewardId: 'reward02', title: 'Certificate of Achievement in Science', pointsRequired: 2500, inventory: 50, type: 'certification' },
    { rewardId: 'reward03', title: 'Advanced Python Programming E-book', pointsRequired: 1500, inventory: 200, type: 'ebook' },
];

export const gameScores: GameScore[] = [
    {
        id: 'gs001',
        gameId: 'game01',
        user: { id: 'child01', name: 'Rohan Sharma', avatar: 'https://picsum.photos/seed/child01/200/200', sudoName: 'Rohan_Rocks', class: '9', school: 'Mumbai Public School' },
        score: 85,
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'gs002',
        gameId: 'game01',
        user: { id: 'child03', name: 'Arjun Verma', avatar: 'https://picsum.photos/seed/child03/200/200', sudoName: 'Arjun_Codes', class: '11', school: 'Delhi International School' },
        score: 95,
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'gs003',
        gameId: 'game02',
        user: { id: 'child01', name: 'Rohan Sharma', avatar: 'https://picsum.photos/seed/child01/200/200', sudoName: 'Rohan_Rocks', class: '9', school: 'Mumbai Public School' },
        score: 70,
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'gs004',
        gameId: 'game03',
        user: { id: 'child02', name: 'Priya Sharma', avatar: 'https://picsum.photos/seed/child02/200/200', sudoName: 'Priya_Learns', class: '6', school: 'Mumbai Public School' },
        score: 120,
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
     {
        id: 'gs005',
        gameId: 'game01',
        user: { id: 'child03', name: 'Arjun Verma', avatar: 'https://picsum.photos/seed/child03/200/200', sudoName: 'Arjun_Codes', class: '11', school: 'Delhi International School' },
        score: 110,
        date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
];

export const teacherClasses: TeacherClass[] = [
    {
        id: 'class01',
        teacherId: 'teacher01',
        teacher: { id: 'teacher01', name: 'Meera Kapoor', avatar: 'https://picsum.photos/seed/teacher01/200/200', sudoName: 'MeeraK' },
        className: 'Advanced Mathematics (Grade 10)',
        subject: 'Mathematics',
        enrolled: 15,
        status: 'Ongoing',
        price: 500,
    },
    {
        id: 'class02',
        teacherId: 'teacher01',
        teacher: { id: 'teacher01', name: 'Meera Kapoor', avatar: 'https://picsum.photos/seed/teacher01/200/200', sudoName: 'MeeraK' },
        className: 'Introduction to Physics',
        subject: 'Physics',
        enrolled: 25,
        status: 'Upcoming',
        price: 400,
    },
    {
        id: 'class03',
        teacherId: 'teacher02',
        teacher: { id: 'teacher02', name: 'Vikram Singh', avatar: 'https://picsum.photos/seed/teacher02/200/200', sudoName: 'VikramS' },
        className: 'Chemistry Lab Fundamentals',
        subject: 'Chemistry',
        enrolled: 18,
        status: 'Completed',
        price: 600,
    }
];

export const products: Product[] = [
    {
        id: 'prod-001',
        name: 'Complete Set of Class 10th Science Notes',
        category: 'Notes',
        description: 'Comprehensive, handwritten notes covering all chapters of CBSE Class 10 Science. Includes diagrams and important questions.',
        price: 250,
        stock: 10,
        image_url: 'https://picsum.photos/seed/prod001/400/400',
        seller: {
            id: 'child03',
            name: 'Arjun Verma',
            sudoName: 'Arjun_Codes',
            avatar: 'https://picsum.photos/seed/child03/200/200'
        },
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
        id: 'prod-002',
        name: 'Geometry Box with Compass and Protractors',
        category: 'Stationery',
        description: 'A complete geometry box set, perfect for mathematics students. Lightly used, in excellent condition.',
        price: 80,
        stock: 1,
        image_url: 'https://picsum.photos/seed/prod002/400/400',
        seller: {
            id: 'child01',
            name: 'Rohan Sharma',
            sudoName: 'Rohan_Rocks',
            avatar: 'https://picsum.photos/seed/child01/200/200'
        },
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
        {
        id: 'prod-003',
        name: 'R.D. Sharma - Mathematics for Class 9',
        category: 'Books',
        description: 'The definitive guide for Class 9 Mathematics. Used copy, but pages are clean and unmarked.',
        price: 150,
        stock: 1,
        image_url: 'https://picsum.photos/seed/prod003/400/400',
        seller: {
            id: 'child03',
            name: 'Arjun Verma',
            sudoName: 'Arjun_Codes',
            avatar: 'https://picsum.photos/seed/child03/200/200'
        },
        created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        updated_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
];

export const partners: Partner[] = [
  {
    name: 'Khan Academy',
    slug: 'khan-academy',
    logo: 'https://placehold.co/120x60/000000/FFFFFF/png?text=Khan+Academy',
    description: 'A non-profit educational organization created in 2008 by Sal Khan, with the goal of creating a set of online tools that help educate students.',
    coursesOffered: 1000,
    studentsEnrolled: 100000,
    featuredCourses: [
      { id: 'ka-01', title: 'Algebra Basics', description: 'A comprehensive introduction to algebra.', imageUrl: 'https://picsum.photos/seed/ka01/400/225', price: 0, duration: 'Self-paced', mode: 'Online' },
      { id: 'ka-02', title: 'AP Chemistry', description: 'Prepare for the AP Chemistry exam.', imageUrl: 'https://picsum.photos/seed/ka02/400/225', price: 0, duration: 'Self-paced', mode: 'Online' },
    ],
  },
  {
    name: 'Coursera',
    slug: 'coursera',
    logo: 'https://placehold.co/120x60/2A73CC/FFFFFF/png?text=Coursera',
    description: 'A world-wide online learning platform founded in 2012 that offers massive open online courses (MOOCs), specializations, and degrees.',
    coursesOffered: 5000,
    studentsEnrolled: 500000,
    featuredCourses: [
      { id: 'co-01', title: 'Python for Everybody', description: 'Learn the basics of programming with Python.', imageUrl: 'https://picsum.photos/seed/co01/400/225', price: 4900, duration: '3 months', mode: 'Online' },
      { id: 'co-02', title: 'Google Data Analytics', description: 'Kickstart your career in data analytics.', imageUrl: 'https://picsum.photos/seed/co02/400/225', price: 3900, duration: '6 months', mode: 'Online' },
    ],
  },
];

export const pointsConfig: PointsConfig = {
  createStudyRoom: 50,
  studentJoinsRoom: 5,
  askQuestion: 10,
  answerQuestion: 20,
  createVideoPost: 30,
  createQuiz: 40,
  createBrainGame: 40,
  playBrainGame: 15,
};

export const coinUsageConfig: CoinUsageConfig = {
  aiRecommendations: 5,
  languageTranslation: 10,
};

export const coinPackages: CoinPackage[] = [
  { id: 'cp1', coins: 500, price: 49 },
  { id: 'cp2', coins: 1200, price: 99 },
  { id: 'cp3', coins: 2500, price: 199 },
  { id: 'cp4', coins: 7500, price: 499 },
];

export const achievements: Achievement[] = [
  { id: 'ach1', title: 'First Steps', description: 'Joined the platform.', icon: 'Star', tier: 'bronze' },
  { id: 'ach2', title: 'Question Asker', description: 'Asked your first question.', icon: 'HelpCircle', tier: 'bronze' },
];

export const stories: Story[] = [
    { 
        id: 'story1', 
        storyId: 'story1',
        url: 'https://picsum.photos/seed/story1/1080/1920', 
        type: 'image', 
        duration: 5, 
        userId: 'child01', 
        username: 'Rohan_Rocks', 
        userAvatar: 'https://picsum.photos/seed/child01/200/200', 
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
    },
    { 
        id: 'story2', 
        storyId: 'story2',
        url: 'https://picsum.photos/seed/story2/1080/1920', 
        type: 'image', 
        duration: 5, 
        userId: 'child03', 
        username: 'Arjun_Codes', 
        userAvatar: 'https://picsum.photos/seed/child03/200/200', 
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000) // 5 hours ago
    },
     { 
        id: 'story3', 
        storyId: 'story3',
        url: 'https://picsum.photos/seed/story3/1080/1920', 
        type: 'image', 
        duration: 5, 
        userId: 'child03', 
        username: 'Arjun_Codes', 
        userAvatar: 'https://picsum.photos/seed/child03/200/200', 
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
    },
];

export const contests: Contest[] = [
    {
        id: 'contest-annual-science-fair',
        title: 'Annual Science Fair',
        description: 'Showcase your most innovative science project to win amazing prizes.',
        icon: 'FlaskConical',
        status: 'Ongoing',
        startDate: new Date(now.getFullYear(), now.getMonth() - 1, 1),
        endDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
        eligibility: 'All students from Class 6 to 12.',
        prizes: '1st Prize: 10,000 Coins, 2nd Prize: 5,000 Coins, 3rd Prize: 2,500 Coins.',
        terms: 'Projects must be original and submitted with a video demonstration.'
    },
    {
        id: 'contest-chess-championship',
        title: 'Online Chess Championship',
        description: 'Compete with the brightest minds in the ultimate game of strategy.',
        icon: 'Brain',
        status: 'Ongoing',
        startDate: new Date(),
        endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        eligibility: 'All students.',
        prizes: 'Winner gets 2,000 Coins and the "Chess Master" badge.',
        terms: 'All games will be timed (10 minutes per player). Fair play is required.'
    },
    {
        id: 'contest-local-cricket-meet',
        title: 'Local Cricket Meetup - Mumbai',
        description: 'An friendly offline cricket tournament for students in the Mumbai area.',
        icon: 'Trophy',
        status: 'Upcoming',
        startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14),
        endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14),
        eligibility: 'Students in Mumbai area, Class 8-12.',
        prizes: 'Winning team gets team jerseys and 500 coins each.',
        terms: 'Teams of 8. Register your team by [Date]. Parental consent form required.',
        isOfflineEvent: true,
        venue: 'Shivaji Park',
        location: 'Mumbai'
    }
];
    

    













    

    