
import type { User, Post, Comment, StudyRoom, LeaderboardEntry, TalentEntry, Game, Reward, GameScore, TeacherClass, Product, Partner, PointsConfig, CoinUsageConfig, CoinPackage, Achievement, Story, LogicPuzzle, SequenceLevel, WordNinjaLevel, FocusTapsLevel, Contest, ChessPuzzle } from './types';
import { Timestamp } from 'firebase/firestore';

const now = new Date();

export const users: User[] = [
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
        id: 'talent01',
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
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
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

// The following are now fetched from Firestore, so we can clear the mock data.
export const posts: Post[] = [];
export const games: Game[] = [];
export const partners: Partner[] = [];
export const contests: Contest[] = [];
    

    













    

    




