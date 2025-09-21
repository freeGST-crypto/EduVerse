// This service uses real Firestore queries for real-time chess games.
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  Timestamp,
  orderBy,
  limit,
  onSnapshot,
  getDoc,
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { RealtimeChessGame, User } from '@/lib/types';
import { getUserProfile } from './users';

const db = getFirestore(app);
const gamesCollection = collection(db, 'chessGames');

// Stream available games in real-time
export function streamAvailableChessGames(
  callback: (games: RealtimeChessGame[]) => void
) {
  const q = query(
    gamesCollection,
    where('status', '==', 'waiting'),
    orderBy('createdAt', 'desc'),
    limit(20)
  );

  return onSnapshot(q, (querySnapshot) => {
    const games = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as RealtimeChessGame[];
    callback(games);
  });
}

// Create a new chess game
export async function createChessGame(user: User): Promise<RealtimeChessGame> {
  const now = Timestamp.now();
  const newGameData = {
    players: {
      white: user.id,
      black: null,
    },
    playerInfo: {
      [user.id]: {
        id: user.id,
        name: user.name,
        sudoName: user.sudoName,
        avatar: user.avatar,
      },
    },
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', // Initial board state
    pgn: '',
    status: 'waiting' as const,
    turn: 'w' as const,
    createdAt: now,
    updatedAt: now,
  };
  const docRef = await addDoc(gamesCollection, newGameData);
  return { id: docRef.id, ...newGameData } as RealtimeChessGame;
}

// Join a chess game
export async function joinChessGame(
  gameId: string,
  user: User
): Promise<RealtimeChessGame | null> {
  const gameRef = doc(db, 'chessGames', gameId);
  const gameSnap = await getDoc(gameRef);

  if (!gameSnap.exists() || gameSnap.data().players.black) {
    return null; // Game not found or already full
  }

  await updateDoc(gameRef, {
    'players.black': user.id,
    [`playerInfo.${user.id}`]: {
      id: user.id,
      name: user.name,
      sudoName: user.sudoName,
      avatar: user.avatar,
    },
    status: 'in_progress',
    updatedAt: Timestamp.now(),
  });
  
  const updatedGameSnap = await getDoc(gameRef);
  return { id: updatedGameSnap.id, ...updatedGameSnap.data() } as RealtimeChessGame;
}

// Listen to a game's state in real-time
export function streamChessGame(
  gameId: string,
  callback: (game: RealtimeChessGame) => void
) {
  const gameRef = doc(db, 'chessGames', gameId);
  return onSnapshot(gameRef, (doc) => {
    if (doc.exists()) {
      callback({ id: doc.id, ...doc.data() } as RealtimeChessGame);
    }
  });
}

// Make a move
export async function makeChessMove(
  gameId: string,
  fen: string,
  pgn: string,
  turn: 'w' | 'b',
  status: 'in_progress' | 'completed',
  winner?: 'white' | 'black' | 'draw'
): Promise<void> {
  const gameRef = doc(db, 'chessGames', gameId);
  const updateData: any = {
    fen,
    pgn,
    turn,
    status,
    updatedAt: Timestamp.now(),
  };
  if (winner) {
    updateData.winner = winner;
  }
  await updateDoc(gameRef, updateData);
}
