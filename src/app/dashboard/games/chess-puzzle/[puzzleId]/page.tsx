
'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { allPuzzles } from '@/lib/chess-puzzles';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, CheckCircle, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { tournamentRounds } from '@/lib/chess-puzzles';

const TOURNAMENT_PROGRESS_KEY = 'eduverse-chess-championship-progress';

// Chess piece components
const chessPieces: { [key: string]: string } = {
  'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟',
  'R': '♖', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'P': '♙'
};

type TournamentProgress = {
  currentRoundIndex: number;
  currentPuzzleIndex: number;
};

type SelectedPiece = {
  piece: string;
  from: string; // e.g., "e2"
  rowIndex: number;
  colIndex: number;
};

// Helper to convert indices to algebraic notation
const toAlgebraic = (rowIndex: number, colIndex: number) => {
    const file = String.fromCharCode('a'.charCodeAt(0) + colIndex);
    const rank = 8 - rowIndex;
    return `${file}${rank}`;
}

export default function ChessPuzzlePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const puzzleId = typeof params.puzzleId === 'string' ? params.puzzleId : '';
  const puzzle = useMemo(() => allPuzzles.find((p) => p.id === puzzleId), [puzzleId]);

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [selectedPiece, setSelectedPiece] = useState<SelectedPiece | null>(null);
  
  const handleSelectAnswer = (option: string) => {
    if (isCorrect !== null) return;

    const isAnswerCorrect = option === puzzle?.correctAnswer;
    setSelectedAnswer(option);
    setIsCorrect(isAnswerCorrect);

    if (isAnswerCorrect) {
      toast({
        title: 'Correct!',
        description: 'You found the winning move!',
        className: 'bg-green-100 dark:bg-green-900 border-green-500'
      });
    } else {
        toast({
            variant: 'destructive',
            title: 'Incorrect!',
            description: `That\'s not the right move. The correct answer was ${puzzle?.correctAnswer}.`
        });
    }
  };

  const handleSquareClick = (rowIndex: number, colIndex: number) => {
    if (isPuzzleOver) return;

    const piece = puzzle?.boardState[rowIndex][colIndex];
    
    if (selectedPiece) {
      // A piece is already selected, this is a move attempt
      const from = selectedPiece.from;
      const to = toAlgebraic(rowIndex, colIndex);
      let moveNotation = '';

      // This is a simplified notation builder for mate-in-one puzzles
      // It doesn't handle captures 'x' or checks '+' correctly, but is fine for checkmates '#'
      if (selectedPiece.piece === 'P' || selectedPiece.piece === 'p') {
          moveNotation = `${to}#`; // Pawn moves are just the destination for mate
      } else {
          moveNotation = `${selectedPiece.piece.toUpperCase()}${to}#`;
      }
      
      // We check against all possible correct notations
      const isCorrectMove = puzzle?.options.some(opt => {
          // Simplify comparison e.g., `Nf3#` should match if user moves Knight to f3
          return opt.includes(to);
      });
      
      if(isCorrectMove){
          handleSelectAnswer(puzzle?.correctAnswer ?? "");
      } else {
           toast({ variant: "destructive", title: "Incorrect Move", description: "That's not the right move. Try again." });
      }
      setSelectedPiece(null);

    } else if (piece && piece.toUpperCase() === piece) { // It's a white piece
      // No piece selected, this is a selection attempt
      setSelectedPiece({
        piece: piece,
        from: toAlgebraic(rowIndex, colIndex),
        rowIndex,
        colIndex,
      });
    }
  };

  const handleNextChallenge = () => {
    try {
      const progressJSON = localStorage.getItem(TOURNAMENT_PROGRESS_KEY);
      const progress: TournamentProgress = progressJSON ? JSON.parse(progressJSON) : { currentRoundIndex: 0, currentPuzzleIndex: 0 };
      
      const currentRound = tournamentRounds[progress.currentRoundIndex];
      if (!currentRound) {
          router.push('/dashboard/contests/chess-championship');
          return;
      }

      const nextPuzzleIndex = progress.currentPuzzleIndex + 1;

      if (nextPuzzleIndex >= currentRound.puzzles.length) {
        // Round complete, move to next round
        const nextRoundIndex = progress.currentRoundIndex + 1;
        if (nextRoundIndex >= tournamentRounds.length) {
            // Tournament complete
            localStorage.setItem(TOURNAMENT_PROGRESS_KEY, JSON.stringify({ currentRoundIndex: nextRoundIndex, currentPuzzleIndex: 0 }));
            router.push('/dashboard/contests/chess-championship');
        } else {
            // Go to next round, first puzzle
            localStorage.setItem(TOURNAMENT_PROGRESS_KEY, JSON.stringify({ currentRoundIndex: nextRoundIndex, currentPuzzleIndex: 0 }));
            const nextPuzzleId = tournamentRounds[nextRoundIndex].puzzles[0];
            router.push(`/dashboard/games/chess-puzzle/${nextPuzzleId}`);
        }
      } else {
        // Go to next puzzle in the same round
        localStorage.setItem(TOURNAMENT_PROGRESS_KEY, JSON.stringify({ ...progress, currentPuzzleIndex: nextPuzzleIndex }));
        const nextPuzzleId = currentRound.puzzles[nextPuzzleIndex];
        router.push(`/dashboard/games/chess-puzzle/${nextPuzzleId}`);
      }
    } catch (error) {
        console.error("Failed to update progress", error);
        router.push('/dashboard/contests/chess-championship');
    }
  };

  if (!puzzle) {
    return notFound();
  }
  
  const isPuzzleOver = isCorrect !== null;

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <Button variant="ghost" onClick={() => router.push('/dashboard/contests/chess-championship')} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Championship
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Indian Chess Puzzle</CardTitle>
          <CardDescription className="text-lg pt-2">{puzzle.question}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="aspect-square w-full max-w-sm mx-auto border-2 border-amber-800">
            <div className="grid grid-cols-8 grid-rows-8 h-full">
              {puzzle.boardState.flat().map((piece, index) => {
                const rowIndex = Math.floor(index / 8);
                const colIndex = index % 8;
                const isLightSquare = (rowIndex + colIndex) % 2 !== 0;
                const isSelected = selectedPiece?.rowIndex === rowIndex && selectedPiece?.colIndex === colIndex;

                return (
                  <div 
                    key={index} 
                    className={cn(
                        "flex items-center justify-center cursor-pointer",
                        isLightSquare ? 'bg-amber-200' : 'bg-amber-800',
                        isSelected && 'ring-2 ring-blue-500 z-10'
                    )}
                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                  >
                    <span className={cn("text-4xl", piece.toLowerCase() === piece ? 'text-zinc-900' : 'text-zinc-100')}>
                      {chessPieces[piece] || ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="text-center text-muted-foreground text-sm">Click a piece to move, or use the buttons below.</p>
          <div className="grid grid-cols-2 gap-4">
            {puzzle.options.map(option => (
              <Button
                key={option}
                variant="outline"
                size="lg"
                className={cn("h-auto py-4 whitespace-normal",
                  selectedAnswer === option && isCorrect === true && "bg-green-100 border-green-500 text-green-800 hover:bg-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-700",
                  selectedAnswer === option && isCorrect === false && "bg-red-100 border-red-500 text-red-800 hover:bg-red-200 dark:bg-red-900/50 dark:text-red-200 dark:border-red-700",
                )}
                onClick={() => handleSelectAnswer(option)}
                disabled={isPuzzleOver}
              >
                {option}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
      {isPuzzleOver && (
        <div className="text-center">
            <Alert variant={isCorrect ? 'default' : 'destructive'}>
                <CheckCircle className="h-4 w-4" />
                <AlertTitle>{isCorrect ? 'Correct!' : 'Incorrect'}</AlertTitle>
                <AlertDescription>
                    {isCorrect ? 'You found the best move!' : `The correct move was ${puzzle.correctAnswer}.`}
                </AlertDescription>
            </Alert>
            <Button onClick={handleNextChallenge} size="lg" className="mt-4">
                Next Challenge
            </Button>
        </div>
      )}
    </div>
  );
}
