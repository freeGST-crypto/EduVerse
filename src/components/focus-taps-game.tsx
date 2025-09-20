
'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as Lucide from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import type { FocusTapsLevel } from '@/lib/types';
import { RotateCcw } from 'lucide-react';

type GameObject = {
  id: number;
  icon: keyof typeof Lucide;
  isTarget: boolean;
  x: number;
  y: number;
  size: number;
};

interface FocusTapsGameProps {
  levels: FocusTapsLevel[];
  onGameOver: (finalScore: number) => void;
}

export function FocusTapsGame({ levels, onGameOver }: FocusTapsGameProps) {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(levels[0].duration);
  const [objects, setObjects] = useState<GameObject[]>([]);
  const [isPaused, setIsPaused] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout>();
  const spawnIntervalRef = useRef<NodeJS.Timeout>();

  const currentLevel = levels[currentLevelIndex];

  const resetGameState = useCallback((levelIndex: number) => {
    setCurrentLevelIndex(levelIndex);
    setScore(0);
    setLives(3);
    setTimeLeft(levels[levelIndex].duration);
    setObjects([]);
    setIsPaused(true);
    setIsFinished(false);
  }, [levels]);

  const handleStart = () => {
    setIsPaused(false);
  };
  
  const handleRestart = () => {
    resetGameState(0);
  }

  const spawnObject = useCallback(() => {
    if (!gameAreaRef.current) return;

    const gameWidth = gameAreaRef.current.offsetWidth;
    const gameHeight = gameAreaRef.current.offsetHeight;
    const size = 32 + Math.random() * 32; // 32px to 64px
    const isTarget = Math.random() > 0.4; // 60% chance of being a target
    const iconName = isTarget
      ? currentLevel.target
      : currentLevel.distractors[Math.floor(Math.random() * currentLevel.distractors.length)];
      
    if (!(iconName in Lucide)) return;

    const newObject: GameObject = {
      id: Date.now(),
      icon: iconName as keyof typeof Lucide,
      isTarget,
      size,
      x: Math.random() * (gameWidth - size),
      y: Math.random() * (gameHeight - size),
    };

    setObjects(prev => {
        const newObjects = [...prev, newObject];
        if(newObjects.length > 15) return newObjects.slice(1);
        return newObjects;
    });

    // Object disappears after a short time
    setTimeout(() => {
       setObjects(prev => prev.filter(obj => obj.id !== newObject.id));
       if (isTarget && !isPaused && !isFinished) {
           setLives(l => l - 1); // Lose a life if target is missed
       }
    }, 2000 / currentLevel.spawnRate);

  }, [currentLevel, isPaused, isFinished]);


  useEffect(() => {
    if (isPaused || isFinished) {
      clearInterval(timerIntervalRef.current);
      clearInterval(spawnIntervalRef.current);
    } else {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);

      spawnIntervalRef.current = setInterval(spawnObject, 1000 / currentLevel.spawnRate);
    }

    return () => {
      clearInterval(timerIntervalRef.current);
      clearInterval(spawnIntervalRef.current);
    };
  }, [isPaused, isFinished, spawnObject, currentLevel.spawnRate]);

  useEffect(() => {
    if ((timeLeft <= 0 || lives <= 0) && !isFinished) {
      setIsFinished(true);
      onGameOver(score);
    }
  }, [timeLeft, lives, onGameOver, score, isFinished]);

  const handleObjectClick = (object: GameObject) => {
    if (isPaused || isFinished) return;

    if (object.isTarget) {
      setScore(prev => prev + 10);
    } else {
      setLives(prev => prev - 1);
    }
    setObjects(prev => prev.filter(obj => obj.id !== object.id));
  };
  
  const IconComponent = ({ name, ...props }: { name: keyof typeof Lucide, [key:string]: any}) => {
      const Icon = Lucide[name] as React.ElementType;
      if (!Icon) return <Lucide.HelpCircle {...props} />;
      return <Icon {...props} />;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                <CardTitle>Level {currentLevelIndex + 1}: Focus Taps</CardTitle>
                <CardDescription>Tap the <IconComponent name={currentLevel.target as keyof typeof Lucide} className="inline-block h-4 w-4" /> icon!</CardDescription>
            </div>
            <div className="flex items-center gap-6 text-lg font-bold">
                <span>Score: {score}</span>
                <span className='flex items-center gap-2'>
                    Lives: 
                    {Array.from({length: lives}).map((_, i) => <Lucide.Heart key={i} className="h-5 w-5 text-red-500 fill-red-500"/>)}
                    {Array.from({length: 3 - lives}).map((_, i) => <Lucide.Heart key={i} className="h-5 w-5 text-muted-foreground"/>)}
                </span>
                <span>Time: {timeLeft}s</span>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <div 
          ref={gameAreaRef} 
          className="relative w-full h-[400px] bg-muted rounded-lg overflow-hidden cursor-pointer"
          onClick={() => isPaused && !isFinished && handleStart()}
        >
          {isPaused && !isFinished && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-20">
              <Button size="lg" onClick={handleStart}>Start Level</Button>
            </div>
          )}
          {isFinished && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 z-10">
                <Alert className="max-w-sm text-center">
                  <AlertTitle className="text-3xl">
                    {lives > 0 ? `Level Complete!` : `Game Over!`}
                    </AlertTitle>
                  <AlertDescription className="text-lg">Your final score is {score}.</AlertDescription>
                   {currentLevelIndex < levels.length - 1 && lives > 0 ? (
                       <Button onClick={() => resetGameState(currentLevelIndex + 1)} className="mt-4">Next Level</Button>
                   ) : (
                       <Button onClick={handleRestart} className="mt-4">
                           <RotateCcw className="mr-2 h-4 w-4" /> Play Again
                       </Button>
                   )}
                </Alert>
              </div>
          )}
          {!isPaused && !isFinished && objects.map(obj => {
              const color = obj.isTarget ? 'text-green-500' : 'text-red-500';
              return (
                <div 
                    key={obj.id} 
                    className="absolute animate-in fade-in zoom-in"
                    style={{ left: obj.x, top: obj.y }}
                    onClick={(e) => { e.stopPropagation(); handleObjectClick(obj); }}
                >
                    <IconComponent name={obj.icon} className={cn("drop-shadow-lg", color)} style={{ width: obj.size, height: obj.size }} />
                </div>
              )
          })}
        </div>
      </CardContent>
    </Card>
  );
}

    