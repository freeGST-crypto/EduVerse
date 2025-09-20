
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, Calculator, CheckCircle, Lightbulb } from 'lucide-react';
import { games } from '@/lib/data';
import { Game } from '@/lib/types';

const DAILY_CHALLENGE_STORAGE_KEY = 'eduverse-daily-challenge';

// Statically define the daily challenges
const dailyLogicGame = games.find(g => g.slug === 'logic-grid-detective');
const dailyMathGame = games.find(g => g.slug === 'math-sprint-challenge');
const dailyMemoryGame = games.find(g => g.slug === 'animal-kingdom-memory');

type DailyChallengeStatus = {
  date: string;
  completed: {
    logic: boolean;
    math: boolean;
    memory: boolean;
  };
};

export default function BrainLabPage() {
  const [status, setStatus] = useState<DailyChallengeStatus | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const storedStatusRaw = localStorage.getItem(DAILY_CHALLENGE_STORAGE_KEY);
    let currentStatus: DailyChallengeStatus;

    if (storedStatusRaw) {
      const storedStatus = JSON.parse(storedStatusRaw);
      if (storedStatus.date === today) {
        currentStatus = storedStatus;
      } else {
        // It's a new day, reset the challenges
        currentStatus = { date: today, completed: { logic: false, math: false, memory: false } };
        localStorage.setItem(DAILY_CHALLENGE_STORAGE_KEY, JSON.stringify(currentStatus));
      }
    } else {
      // No stored status, create a new one
      currentStatus = { date: today, completed: { logic: false, math: false, memory: false } };
      localStorage.setItem(DAILY_CHALLENGE_STORAGE_KEY, JSON.stringify(currentStatus));
    }
    
    setStatus(currentStatus);
  }, []);

  const challenges = [
    { id: 'logic', game: dailyLogicGame, icon: Lightbulb, title: "Logic Challenge" },
    { id: 'math', game: dailyMathGame, icon: Calculator, title: "Math Sprint" },
    { id: 'memory', game: dailyMemoryGame, icon: Brain, title: "Memory Test" },
  ];

  if (!status) {
    return <div>Loading Daily Challenges...</div>;
  }

  return (
    <div className="space-y-8">
        <div>
            <h1 className="text-3xl font-bold">Brain Lab: Daily Challenges</h1>
            <p className="text-muted-foreground">
                Complete these three tasks every day to sharpen your mind and earn bonus points!
            </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {challenges.map(challenge => {
                if (!challenge.game) return null;
                const isCompleted = status.completed[challenge.id as keyof typeof status.completed];
                
                return (
                    <Card key={challenge.id} className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <challenge.icon className="h-6 w-6 text-primary" />
                                <span>{challenge.title}</span>
                            </CardTitle>
                            <CardDescription>{challenge.game.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                           {isCompleted ? (
                                <div className="flex items-center justify-center gap-2 text-green-600 font-semibold p-4 bg-green-50 rounded-lg">
                                    <CheckCircle className="h-5 w-5" />
                                    <span>Completed for today!</span>
                                </div>
                           ) : (
                             <p className="text-sm text-muted-foreground">Complete this challenge to test your skills.</p>
                           )}
                        </CardContent>
                        <CardFooter>
                            <Button asChild className="w-full" disabled={isCompleted}>
                                <Link href={`/dashboard/games/${challenge.game.slug}`}>
                                    {isCompleted ? 'Completed' : 'Start Challenge'}
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                )
            })}
        </div>
         <Card>
            <CardHeader>
                <CardTitle>How it Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground">
                <p>1. Every day, you will find three new challenges here: one for logic, one for math, and one for memory.</p>
                <p>2. Complete each challenge to earn points and test your cognitive skills.</p>
                <p>3. Your completion status is saved for the day. Come back tomorrow for a new set of challenges!</p>
                <p className='text-xs pt-4'>Note: In a full implementation, stats would be saved to a database to track performance over time.</p>
            </CardContent>
        </Card>
    </div>
  );
}
