
// Placeholder for games service
import { games as mockGames, gameScores as mockGameScores } from '@/lib/data';
import type { Game, GameScore, User } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';


export async function getGames(): Promise<Game[]> {
    return Promise.resolve(mockGames);
}

export async function getGameScores(): Promise<GameScore[]> {
    // In a real app, this would fetch from a 'gameScores' collection in Firestore
    return Promise.resolve(mockGameScores.map(gs => ({
        ...gs,
        user: {
            ...gs.user,
            school: gs.user.school || 'Unknown School' // Fallback
        }
    })));
}

export async function createGame(gameData: Omit<Game, 'id'>, user: User): Promise<Game> {
    const newGame: Game = {
        id: `game_${Date.now()}`,
        gameId: `game_${Date.now()}`,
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
    mockGames.push(newGame);
    return Promise.resolve(newGame);
}

    