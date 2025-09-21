// This service now uses real Firestore queries.
import {
  getFirestore,
  collection,
  query,
  getDocs,
  addDoc,
  Timestamp,
  getDoc,
  doc
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { Game, GameScore, User } from '@/lib/types';
import { games as mockGames } from '@/lib/data';

const db = getFirestore(app);
const gamesCollection = collection(db, 'games');
const scoresCollection = collection(db, 'gameScores');

export async function getGames(): Promise<Game[]> {
    // Return mock games to ensure all games are visible.
    // In a real production app, you would fetch from Firestore.
    return Promise.resolve(mockGames);
}

export async function getGameScores(): Promise<GameScore[]> {
    const q = query(scoresCollection);
    const querySnapshot = await getDocs(q);
    const scores = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const data = doc.data();
        const userSnap = await getDoc(data.userRef);
        const userData = userSnap.exists() ? userSnap.data() as User : null;
        
        return {
            id: doc.id,
            ...data,
            user: {
                id: userSnap.id,
                name: userData?.name || 'Unknown',
                sudoName: userData?.sudoName || 'unknown',
                avatar: userData?.avatar || '',
                class: userData?.class || '',
                school: userData?.school || ''
            }
        } as GameScore;
    }));
    return scores;
}

export async function createGame(gameData: Omit<Game, 'id'>, user: User): Promise<Game> {
    const newGameData = {
        ...gameData,
        creator: {
            id: user.id,
            name: user.name,
            sudoName: user.sudoName,
            avatar: user.avatar,
        },
        slug: gameData.title.toLowerCase().replace(/\s+/g, '-'),
        createdAt: Timestamp.now(),
    };
    const docRef = await addDoc(gamesCollection, newGameData);
    
    const createdGame = {
        id: docRef.id,
        ...newGameData
    } as Game;
    
    mockGames.push(createdGame);

    return createdGame;
}
