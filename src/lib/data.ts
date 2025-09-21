
import type { User, Post, Comment, StudyRoom, LeaderboardEntry, TalentEntry, Game, Reward, GameScore, TeacherClass, Product, Partner, PointsConfig, CoinUsageConfig, CoinPackage, Achievement, Story, LogicPuzzle, SequenceLevel, WordNinjaLevel, FocusTapsLevel, Contest, ChessPuzzle } from './types';
import { Timestamp } from 'firebase/firestore';

const now = new Date();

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

export const rewards: Reward[] = [
    { rewardId: 'reward01', title: '20% Off Coupon for Bookstore', pointsRequired: 500, inventory: 100, type: 'coupon' },
    { rewardId: 'reward02', title: 'Certificate of Achievement in Science', pointsRequired: 2500, inventory: 50, type: 'certification' },
    { rewardId: 'reward03', title: 'Advanced Python Programming E-book', pointsRequired: 1500, inventory: 200, type: 'ebook' },
];
// The following are now fetched from Firestore, so we can clear the mock data.
export const posts: Post[] = [];
export const games: Game[] = [];
export const partners: Partner[] = [];
export const contests: Contest[] = [];
export const users: User[] = [];
export const studyRooms: StudyRoom[] = [];
export const stories: Story[] = [];
export const comments: Comment[] = [];
export const products: Product[] = [];
export const teacherClasses: TeacherClass[] = [];
    

    













    

    






    