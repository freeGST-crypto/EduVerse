
// This service now uses real Firestore queries.
import {
  getFirestore,
  collection,
  query,
  getDocs,
  addDoc,
  Timestamp,
  getDoc,
  doc,
  orderBy
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { Game, GameScore, User } from '@/lib/types';

const db = getFirestore(app);
const gamesCollection = collection(db, 'games');
const scoresCollection = collection(db, 'gameScores');

export async function getGames(): Promise<Game[]> {
    const q = query(gamesCollection, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const games = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            startTime: (data.startTime as Timestamp).toDate(),
            endTime: (data.endTime as Timestamp).toDate(),
        } as Game;
    }));
    return games;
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
        slug: gameData.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, ''),
        startTime: Timestamp.fromDate(new Date(gameData.startTime)),
        endTime: Timestamp.fromDate(new Date(gameData.endTime)),
        createdAt: Timestamp.now(),
    };
    const docRef = await addDoc(gamesCollection, newGameData);
    
    const createdGame: Game = {
        id: docRef.id,
        ...gameData,
        slug: newGameData.slug,
        creator: newGameData.creator,
        startTime: (newGameData.startTime as Timestamp).toDate(),
        endTime: (newGameData.endTime as Timestamp).toDate(),
        createdAt: newGameData.createdAt
    };

    return createdGame;
}
