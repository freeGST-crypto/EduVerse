
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { tournamentRounds } from '@/lib/chess-puzzles';
import { CheckCircle, Lock, Trophy, BrainCircuit } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const TOURNAMENT_PROGRESS_KEY = 'eduverse-chess-championship-progress';

type TournamentProgress = {
  currentRoundIndex: number;
  currentPuzzleIndex: number;
};

export default function ChessChampionshipPage() {
  const router = useRouter();
  const [progress, setProgress] = useState<TournamentProgress>({
    currentRoundIndex: 0,
    currentPuzzleIndex: 0,
  });
  
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const savedProgress = localStorage.getItem(TOURNAMENT_PROGRESS_KEY);
      if (savedProgress) {
        setProgress(JSON.parse(savedProgress));
      }
    } catch (error) {
      console.error('Failed to load tournament progress from localStorage', error);
    }
  }, []);
  
  const handleResetProgress = () => {
      localStorage.removeItem(TOURNAMENT_PROGRESS_KEY);
      setProgress({ currentRoundIndex: 0, currentPuzzleIndex: 0 });
  };

  const currentRound = tournamentRounds[progress.currentRoundIndex];
  const allRoundsCompleted = progress.currentRoundIndex >= tournamentRounds.length;

  if (!isClient) {
    return <div>Loading Tournament...</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-4xl font-bold flex items-center justify-center gap-3">
          <Trophy className="w-10 h-10 text-yellow-400" />
          Chess Champion of the Year
        </h1>
        <p className="text-muted-foreground mt-2">
          Advance through the rounds by solving puzzles. Can you become the champion?
        </p>
      </div>

      {allRoundsCompleted ? (
        <Card className="text-center p-8 bg-green-50 dark:bg-green-900/20">
          <Trophy className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <CardTitle className="text-3xl">Congratulations, Champion!</CardTitle>
          <CardDescription>
            You have conquered all the challenges and proved yourself to be the Chess Champion of the Year!
          </CardDescription>
        </Card>
      ) : (
        <div className="space-y-6">
          {tournamentRounds.map((round, roundIndex) => {
            const isRoundUnlocked = roundIndex <= progress.currentRoundIndex;
            const isRoundCompleted = roundIndex < progress.currentRoundIndex;
            
            return (
              <Card key={round.name} className={cn(!isRoundUnlocked && 'bg-muted/50')}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-3">
                      <BrainCircuit className={cn('w-6 h-6', isRoundUnlocked ? 'text-primary' : 'text-muted-foreground')} />
                      {round.name}
                    </span>
                    {isRoundCompleted ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : !isRoundUnlocked && (
                      <Lock className="w-6 h-6 text-muted-foreground" />
                    )}
                  </CardTitle>
                  <CardDescription>{round.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {isRoundUnlocked && (
                    <div className="flex flex-wrap gap-4">
                      {round.puzzles.map((puzzleId, puzzleIndex) => {
                        const isPuzzleCompleted = isRoundCompleted || (roundIndex === progress.currentRoundIndex && puzzleIndex < progress.currentPuzzleIndex);
                        const isCurrentPuzzle = roundIndex === progress.currentRoundIndex && puzzleIndex === progress.currentPuzzleIndex;

                        return (
                          <Link key={puzzleId} href={`/dashboard/games/chess-puzzle/${puzzleId}`}>
                            <Button
                              variant={isCurrentPuzzle ? 'default' : 'outline'}
                              className="flex items-center gap-2"
                              disabled={!isCurrentPuzzle && !isPuzzleCompleted}
                            >
                              {isPuzzleCompleted ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Trophy className="w-4 h-4" />}
                              Puzzle {puzzleIndex + 1}
                            </Button>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
       <div className='pt-4 text-center'>
            <Button onClick={handleResetProgress} variant="secondary">Reset Tournament Progress</Button>
        </div>
    </div>
  );
}
