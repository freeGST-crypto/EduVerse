
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, Mountain, Waves, Map, CheckCircle, Lock, Trophy, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { getGames } from '@/lib/services/games';
import { Game } from '@/lib/types';

const BRAIN_QUEST_STORAGE_KEY = 'eduverse-brain-quest-progress';

// Define the regions and the games they link to
const questRegions = [
    { id: 'logic-lake', name: 'Logic Lake', gameSlug: 'logic-grid-detective', icon: Waves, description: 'Solve intricate logic puzzles to cross the lake.' },
    { id: 'math-mountains', name: 'Math Mountains', gameSlug: 'math-sprint-challenge', icon: Mountain, description: 'Climb the peaks by testing your arithmetic speed.' },
    { id: 'memory-maze', name: 'Memory Maze', icon: Brain, gameSlug: 'animal-kingdom-memory', description: 'Navigate the maze by challenging your recall.' },
];

type QuestProgress = {
  [key: string]: boolean;
};

export default function BrainQuestPage() {
  const [progress, setProgress] = useState<QuestProgress>({});
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchData = async () => {
        setLoading(true);
        const storedProgressRaw = localStorage.getItem(BRAIN_QUEST_STORAGE_KEY);
        if (storedProgressRaw) {
            setProgress(JSON.parse(storedProgressRaw));
        }
        const allGames = await getGames();
        setGames(allGames);
        setLoading(false);
    }
    fetchData();
  }, []);

  const handleResetProgress = () => {
    localStorage.removeItem(BRAIN_QUEST_STORAGE_KEY);
    setProgress({});
  }
  
  if (loading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin"/></div>
  }

  const allQuestsCompleted = questRegions.every(region => progress[region.id]);

  return (
    <div className="space-y-8">
        <div>
            <h1 className="text-3xl font-bold flex items-center gap-3"><Map className="w-8 h-8 text-primary"/> Brain Quest Adventure</h1>
            <p className="text-muted-foreground">
                Conquer the regions of knowledge by completing challenges. Your progress is saved as you go!
            </p>
        </div>

        <Card className="bg-muted/30">
            <CardContent className="p-6 flex flex-col items-center">
                <TooltipProvider>
                    <div className="relative w-full max-w-2xl aspect-[2/1] bg-blue-100 dark:bg-blue-900/20 rounded-lg overflow-hidden">
                        {/* SVG Path connecting the nodes */}
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200">
                            <path d="M 80 80 C 150 40, 250 160, 320 120" stroke="hsl(var(--muted-foreground))" strokeWidth="2" fill="none" strokeDasharray="5,5" />
                        </svg>

                        {questRegions.map((region, index) => {
                            const isCompleted = progress[region.id];
                            const isLocked = index > 0 && !progress[questRegions[index - 1].id];
                            const isCurrent = !isLocked && !isCompleted;
                            const game = games.find(g => g.slug === region.gameSlug);
                            if (!game) return null;

                            const positionStyles: React.CSSProperties = {};
                            if (index === 0) {
                                positionStyles.top = '40%';
                                positionStyles.left = '20%';
                            } else if (index === 1) {
                                positionStyles.top = '60%';
                                positionStyles.left = '50%';
                            } else {
                                positionStyles.top = '30%';
                                positionStyles.left = '80%';
                            }
                            
                            const NodeContent = (
                                <div
                                    className={cn(
                                        "absolute w-28 h-28 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm rounded-full shadow-lg border-4 transition-all -translate-x-1/2 -translate-y-1/2",
                                        isLocked ? "border-muted-foreground/50 bg-muted/50 cursor-not-allowed" : "hover:scale-105 hover:shadow-xl",
                                        isCompleted && "border-green-500",
                                        isCurrent && "border-primary shadow-primary/20 animate-pulse"
                                    )}
                                    style={positionStyles}
                                >
                                    {isLocked ? (
                                        <Lock className="w-8 h-8 text-muted-foreground" />
                                    ) : (
                                        <region.icon className={cn("w-8 h-8", isCompleted ? "text-green-500" : "text-primary")} />
                                    )}
                                    <p className={cn("text-sm font-semibold mt-1 text-center", isLocked && "text-muted-foreground")}>{region.name}</p>
                                    {isCompleted && <CheckCircle className="absolute -top-1 -right-1 w-6 h-6 text-green-500 bg-background rounded-full p-0.5" />}
                                </div>
                            );

                            return (
                                <Tooltip key={region.id}>
                                    <TooltipTrigger asChild>
                                        {isLocked ? (
                                            <div>{NodeContent}</div>
                                        ) : (
                                            <Link href={`/dashboard/games/${game.slug}?source=brain-quest`}>
                                               {NodeContent}
                                            </Link>
                                        )}
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className='font-semibold'>{game.title}</p>
                                        <p className="text-muted-foreground">{region.description}</p>
                                        {isLocked && <p className="text-destructive font-bold mt-1">Complete the previous region to unlock!</p>}
                                    </TooltipContent>
                                </Tooltip>
                            );
                        })}
                    </div>
                </TooltipProvider>

                 {allQuestsCompleted && (
                    <div className="mt-8 text-center p-6 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                        <Trophy className="mx-auto w-12 h-12 text-amber-500" />
                        <h3 className="text-2xl font-bold mt-2">Quest Complete!</h3>
                        <p className="text-muted-foreground">Congratulations, you've conquered all regions and become a Brain Quest Master!</p>
                    </div>
                )}
            </CardContent>
        </Card>

         <Card>
            <CardHeader>
                <CardTitle>How to Play</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground">
                <p>1. The map above shows the different regions in your Brain Quest.</p>
                <p>2. Start with the glowing region and click it to begin the challenge.</p>
                <p>3. Once you complete a game, the region will be marked with a green checkmark, and the next region will unlock.</p>
                <p>4. Conquer all regions to complete your quest!</p>
                <div className='pt-4'>
                    <Button onClick={handleResetProgress} variant="secondary">Reset Quest Progress</Button>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
