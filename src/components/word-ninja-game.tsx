
'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Swords, Heart, Bomb, RotateCcw } from 'lucide-react';
import { WordNinjaLevel } from '@/lib/types';
import { cn } from '@/lib/utils';

type Letter = {
  id: number;
  char: string;
  x: number;
  y: number;
  speed: number;
  isBomb: boolean;
};

interface WordNinjaGameProps {
  levels: WordNinjaLevel[];
  gameState: any;
  onScore: (newScore: number) => void;
  onMistake: () => void;
  onGameOver: () => void;
  onReset: () => void;
}

export function WordNinjaGame({ levels, gameState, onScore, onMistake, onGameOver, onReset }: WordNinjaGameProps) {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [typedWord, setTypedWord] = useState('');
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const animationFrameId = useRef<number>();

  const currentLevelData = levels[currentLevelIndex];
  const targetWord = currentLevelData.words[wordIndex];

  const generateLetters = useCallback(() => {
    if (!targetWord || !gameAreaRef.current || gameState.gameOver) return;

    const gameWidth = gameAreaRef.current.offsetWidth;
    const wordChars = targetWord.split('');
    const extraCharsCount = Math.max(5, 10 - targetWord.length);
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const extraChars = Array.from({ length: extraCharsCount }, () => alphabet[Math.floor(Math.random() * alphabet.length)]);
    const withBombs = [...wordChars, ...extraChars];
    // Add bombs
    for(let i=0; i<3; i++){
        withBombs.push('BOMB');
    }


    const newLetters = withBombs.sort(() => Math.random() - 0.5).map((char, index) => ({
      id: Date.now() + index,
      char,
      x: Math.random() * (gameWidth - 40),
      y: -50 - Math.random() * 200,
      speed: 0.5 + Math.random() + (currentLevelIndex * 0.2),
      isBomb: char === 'BOMB',
    }));

    setLetters(newLetters);
  }, [targetWord, currentLevelIndex, gameState.gameOver]);

  useEffect(() => {
    if (!gameState.gameOver) {
      generateLetters();
    }
  }, [wordIndex, currentLevelIndex, gameState.gameOver, generateLetters]);

  const gameLoop = useCallback(() => {
    if (gameState.gameOver) {
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        return;
    };
    setLetters(prevLetters => {
      const newLetters = prevLetters.map(letter => ({
        ...letter,
        y: letter.y + letter.speed,
      })).filter(letter => letter.y < 500);

      // Add new letters if too few are on screen
      if (newLetters.length < 5 && gameAreaRef.current) {
          const gameWidth = gameAreaRef.current.offsetWidth;
          const newLetter = {
              id: Date.now(),
              char: 'X', // dummy letter
              x: Math.random() * (gameWidth - 40),
              y: -50,
              speed: 1 + Math.random(),
              isBomb: Math.random() > 0.9,
          }
          // return [...newLetters, newLetter];
      }

      return newLetters;
    });

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState.gameOver]);

  useEffect(() => {
    if (!gameState.gameOver) {
      animationFrameId.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [gameState.gameOver, gameLoop]);

  useEffect(() => {
      if (gameState.lives <= 0 && !gameState.gameOver) {
          onGameOver();
      }
  }, [gameState.lives, gameState.gameOver, onGameOver]);

  const handleLetterClick = (letter: Letter) => {
    if (gameState.gameOver) return;

    if (letter.isBomb) {
      onMistake();
      setLetters(l => l.filter(lt => lt.id !== letter.id));
      return;
    }

    const nextCharNeeded = targetWord[typedWord.length];

    if (letter.char === nextCharNeeded) {
      setTypedWord(prev => prev + letter.char);
      onScore(gameState.score + 10);

      if (typedWord + letter.char === targetWord) {
        // Word complete
        onScore(gameState.score + 100); // Bonus for completing word
        setTypedWord('');
        if (wordIndex < currentLevelData.words.length - 1) {
          setWordIndex(prev => prev + 1);
        } else {
          // Level complete
           if (currentLevelIndex < levels.length - 1) {
             setCurrentLevelIndex(prev => prev + 1);
             setWordIndex(0);
           } else {
             // All levels complete
             onGameOver();
           }
        }
      }
    } else {
      onMistake();
    }
     setLetters(l => l.filter(lt => lt.id !== letter.id));
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2"><Swords /> Word Master Ninja</CardTitle>
            <CardDescription>{currentLevelData.category} Category</CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-lg font-bold">
              {Array.from({ length: 3 }).map((_, i) => (
                <Heart key={i} className={cn("h-6 w-6", i < gameState.lives ? 'text-red-500 fill-red-500' : 'text-muted-foreground')} />
              ))}
            </div>
            <div className="text-2xl font-bold">Score: {gameState.score}</div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative w-full h-[500px] bg-muted rounded-lg overflow-hidden" ref={gameAreaRef}>
            {gameState.gameOver ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 z-10">
                <Alert className="max-w-sm text-center">
                  <AlertTitle className="text-3xl">Game Over!</AlertTitle>
                  <AlertDescription className="text-lg">Your final score is {gameState.score}.</AlertDescription>
                  <Button onClick={onReset} className="mt-4">
                    <RotateCcw className="mr-2 h-4 w-4" /> Play Again
                  </Button>
                </Alert>
              </div>
            ) : (
              letters.map(letter => (
                <div
                  key={letter.id}
                  className="absolute flex items-center justify-center w-12 h-12 rounded-full cursor-pointer select-none"
                  style={{
                    left: letter.x,
                    top: letter.y,
                    backgroundColor: letter.isBomb ? '#333' : '#f0f0f0',
                    color: letter.isBomb ? 'white' : 'black',
                    border: letter.isBomb ? '2px solid #ff4d4d' : '2px solid #ccc',
                  }}
                  onClick={() => handleLetterClick(letter)}
                >
                    {letter.isBomb ? <Bomb className="h-6 w-6"/> : <span className="text-xl font-bold">{letter.char}</span>}
                </div>
              ))
            )}
          </div>
          <div className="mt-4 p-4 border rounded-lg bg-background">
            <p className="text-sm text-muted-foreground">Target Word:</p>
            <div className="text-3xl font-bold tracking-widest text-center">
                 {targetWord && targetWord.split('').map((char, index) => (
                    <span key={index} className={cn("mx-1", index < typedWord.length ? 'text-primary' : 'text-muted-foreground')}>
                        {index < typedWord.length ? char : '_'}
                    </span>
                ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
