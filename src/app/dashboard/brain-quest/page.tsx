
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, Calculator, CheckCircle, Lightbulb, Map, Mountain, Waves } from 'lucide-react';
import { games } from '@/lib/data';
import { Game } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const BRAIN_QUEST_STORAGE_KEY = 'eduverse-brain-quest-progress';

// Define the regions and the games they link to
const questRegions = [
    { id: 'logic-lake', name: 'Logic Lake', gameSlug: 'logic-grid-detective', icon: Waves, description: 'Solve intricate logic puzzles.' },
    { id: 'math-mountains', name: 'Math Mountains', gameSlug: 'math-sprint-challenge', icon: Mountain, description: 'Test your arithmetic speed.' },
    { id: 'memory-maze', name: 'Memory Maze', gameSlug: 'animal-kingdom-memory', icon: Brain, description: 'Challenge your recall abilities.' },
];

type QuestProgress = {
  [key: string]: boolean;
};

export default function BrainQuestPage() {
  const [progress, setProgress] = useState<QuestProgress>({});

  useEffect(() => {
    const storedProgressRaw = localStorage.getItem(BRAIN_QUEST_STORAGE_KEY);
    if (storedProgressRaw) {
      setProgress(JSON.parse(storedProgressRaw));
    }
  }, []);

  // This is a placeholder to simulate completing a game. In a real app,
  // this would be triggered after successfully finishing a game.
  const handleCompleteRegion = (regionId: string) => {
    const newProgress = { ...progress, [regionId]: true };
    setProgress(newProgress);
    localStorage.setItem(BRAIN_QUEST_STORAGE_KEY, JSON.stringify(newProgress));
  };

  return (
    <div className="space-y-8">
        <div>
            <h1 className="text-3xl font-bold flex items-center gap-3"><Map className="w-8 h-8 text-primary"/> Brain Quest Adventure</h1>
            <p className="text-muted-foreground">
                Conquer the regions of knowledge by completing challenges. Your progress is saved as you go!
            </p>
        </div>

        <Card className="bg-muted/30">
            <CardContent className="p-6">
                <TooltipProvider>
                    <div className="relative aspect-[2/1] w-full bg-cover bg-center rounded-lg" style={{ backgroundImage: "url('/placeholder-map.svg')" }}>
                        {questRegions.map((region, index) => {
                            const isCompleted = progress[region.id];
                            const game = games.find(g => g.slug === region.gameSlug);
                            if (!game) return null;

                            return (
                                <Tooltip key={region.id}>
                                    <TooltipTrigger asChild>
                                        <Link href={`/dashboard/games/${game.slug}`}>
                                            <div
                                                className={cn(
                                                    "absolute w-24 h-24 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg shadow-lg border-2 transition-all hover:scale-105 hover:shadow-xl",
                                                    isCompleted ? 'border-green-500' : 'border-primary',
                                                    index === 0 && "top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2",
                                                    index === 1 && "top-1/3 right-1/4",
                                                    index === 2 && "bottom-1/4 left-1/2 -translate-x-1/2",
                                                )}
                                            >
                                                <region.icon className={cn("w-8 h-8", isCompleted ? "text-green-500" : "text-primary")} />
                                                <p className="text-sm font-semibold mt-1 text-center">{region.name}</p>
                                                {isCompleted && <CheckCircle className="absolute -top-2 -right-2 w-5 h-5 text-green-500 bg-background rounded-full" />}
                                            </div>
                                        </Link>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className='font-semibold'>{game.title}</p>
                                        <p className="text-muted-foreground">{region.description}</p>
                                    </TooltipContent>
                                </Tooltip>
                            );
                        })}
                    </div>
                </TooltipProvider>
            </CardContent>
        </Card>

         <Card>
            <CardHeader>
                <CardTitle>How to Play</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground">
                <p>1. The map above shows the different regions in the Brain Quest.</p>
                <p>2. Click on a region to travel to it and start the associated challenge.</p>
                <p>3. Once you complete a game, the region will be marked as "conquered" with a green checkmark.</p>
                <p>4. Conquer all the regions to become a true Brain Quest Master!</p>
                 <Button onClick={() => {
                     const newProgress = { 'logic-lake': true };
                     setProgress(newProgress);
                     localStorage.setItem(BRAIN_QUEST_STORAGE_KEY, JSON.stringify(newProgress));
                 }} className="mt-4" variant="secondary">Simulate Completing Logic Lake</Button>
            </CardContent>
        </Card>
    </div>
  );
}
