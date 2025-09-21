
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, CheckCircle, Trophy, Play, Loader2 } from 'lucide-react';
import type { Game } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { getGames } from '@/lib/services/games';

const DAILY_GAMES_STORAGE_KEY = 'eduverse-daily-games';
const DAILY_SESSION_SIZE = 5;

type DailyGameSession = {
  date: string;
  games: { slug: string; title: string; completed: boolean; }[];
  currentIdx: number;
};

// Function to get a new set of random games
const getNewDailySession = (allGames: Game[]): DailyGameSession => {
    const today = new Date().toISOString().split('T')[0];
    const shuffledGames = [...allGames]
        .filter(g => g.type === 'quiz' || g.type === 'math-quiz' || g.type === 'memory' || g.type === 'riddle') // Filter for replayable games
        .sort(() => 0.5 - Math.random());
    
    const selectedGames = shuffledGames.slice(0, DAILY_SESSION_SIZE).map(game => ({
        slug: game.slug,
        title: game.title,
        completed: false
    }));

    return {
        date: today,
        games: selectedGames,
        currentIdx: 0,
    };
};

export default function BrainLabPage() {
  const [session, setSession] = useState<DailyGameSession | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const initializeSession = async () => {
        setLoading(true);
        const allGames = await getGames();
        const today = new Date().toISOString().split('T')[0];
        const storedSessionRaw = localStorage.getItem(DAILY_GAMES_STORAGE_KEY);
        let currentSession: DailyGameSession;

        if (storedSessionRaw) {
            const storedSession = JSON.parse(storedSessionRaw);
            if (storedSession.date === today) {
                currentSession = storedSession;
            } else {
                // New day, new session
                currentSession = getNewDailySession(allGames);
            }
        } else {
            // First time playing or cleared storage
            currentSession = getNewDailySession(allGames);
        }
        
        // Check if we're returning from a completed game
        const gameCompleted = searchParams.get('completed');
        if (gameCompleted === 'true' && currentSession.games[currentSession.currentIdx] && !currentSession.games[currentSession.currentIdx].completed) {
            currentSession.games[currentSession.currentIdx].completed = true;
            if (currentSession.currentIdx < DAILY_SESSION_SIZE) {
            currentSession.currentIdx++;
            }
            // Clean the URL
            router.replace('/dashboard/brain-lab');
        }

        localStorage.setItem(DAILY_GAMES_STORAGE_KEY, JSON.stringify(currentSession));
        setSession(currentSession);
        setLoading(false);
    }
    
    initializeSession();
  }, [searchParams, router]);
  
  const handleStartNextGame = () => {
    if (session && session.currentIdx < DAILY_SESSION_SIZE) {
        const nextGameSlug = session.games[session.currentIdx].slug;
        router.push(`/dashboard/games/${nextGameSlug}?source=brain-lab`);
    }
  }
  
  if (loading || !session) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin"/></div>;
  }
  
  const allGamesCompleted = session?.games.every(g => g.completed);
  const progress = session ? (session.games.filter(g => g.completed).length / DAILY_SESSION_SIZE) * 100 : 0;
  const currentChallenge = session && session.currentIdx < DAILY_SESSION_SIZE ? session.games[session.currentIdx] : null;

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
        <div>
            <h1 className="text-3xl font-bold flex items-center gap-3"><Brain className="w-8 h-8 text-primary"/>Brain Lab: Daily Session</h1>
            <p className="text-muted-foreground">
                Complete your daily session of {DAILY_SESSION_SIZE} games to sharpen your mind and earn bonus points!
            </p>
        </div>
        
        {allGamesCompleted ? (
             <Card className="text-center p-8 bg-green-50 dark:bg-green-900/20">
                <Trophy className="w-16 h-16 text-green-500 mx-auto mb-4"/>
                <CardTitle className="text-2xl">Daily Session Complete!</CardTitle>
                <CardDescription>
                    Great job! You've completed all your brain games for today. Come back tomorrow for a new set of challenges.
                </CardDescription>
            </Card>
        ) : (
             <Card>
                <CardHeader>
                    <CardTitle>Challenge {session.currentIdx + 1} of {DAILY_SESSION_SIZE}</CardTitle>
                    <CardDescription>Your next challenge is: <span className="font-semibold text-primary">{currentChallenge?.title}</span></CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <p className="text-sm font-medium">Session Progress</p>
                        <Progress value={progress} />
                        <div className="flex justify-between text-xs text-muted-foreground">
                           <span>{session.games.filter(g => g.completed).length}/{DAILY_SESSION_SIZE} Completed</span>
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleStartNextGame} className="w-full">
                        <Play className="mr-2 h-4 w-4" /> Start Challenge
                    </Button>
                </CardFooter>
            </Card>
        )}

        <Card>
            <CardHeader>
                <CardTitle>Session History</CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="space-y-3">
                    {session.games.map((game, index) => (
                        <li key={index} className="flex items-center justify-between">
                           <div className="flex items-center gap-3">
                             {game.completed ? <CheckCircle className="h-5 w-5 text-green-500" /> : <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" />}
                             <span className={game.completed ? "text-muted-foreground line-through" : "font-semibold"}>{game.title}</span>
                           </div>
                           <Badge variant={index === session.currentIdx && !allGamesCompleted ? 'default' : 'secondary'}>
                             {index === session.currentIdx && !allGamesCompleted ? 'Next Up' : game.completed ? 'Completed' : 'Pending'}
                           </Badge>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    </div>
  );
}
