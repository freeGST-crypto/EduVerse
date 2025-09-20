// Placeholder for games service
import { gameScores as mockGameScores } from '@/lib/data';
import type { GameScore } from '@/lib/types';

export async function getGameScores(): Promise<GameScore[]> {
    // In a real app, this would fetch from a 'gameScores' collection in Firestore
    return Promise.resolve(mockGameScores);
}
