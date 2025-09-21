
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Brain,
  Puzzle,
  PlusCircle,
  Award,
  Clock,
  Trophy,
  HelpCircle,
  LucideIcon,
  SpellCheck,
  Tv,
  Database,
  Forward,
  Book,
  Video,
  Star,
  Clapperboard,
  Mic,
  FlaskConical,
  Bot,
  Shapes,
  Calculator,
  Swords,
  Focus,
  BrainCircuit,
  Map,
  BadgeDollarSign,
} from 'lucide-react';
import Link from 'next/link';
import { CreateGameDialog } from '@/components/create-game-dialog';
import { useToast } from '@/hooks/use-toast';
import type { Game, User, GameScore } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { differenceInSeconds } from 'date-fns';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/hooks/use-auth';
import { createGame, getGames, getGameScores } from '@/lib/services/games';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

type UserScore = {
  user: Pick<User, 'id' | 'name' | 'avatar' | 'sudoName'>;
  totalScore: number;
};

const activityCards = [
    { title: 'Brain Lab', icon: BrainCircuit, href: '/dashboard/brain-lab', description: 'Sharpen your mind with daily challenges.' },
    { title: 'Brain Quest', icon: Map, href: '/dashboard/brain-quest', description: 'Embark on an adventure of knowledge.' },
]

function Countdown({ startTime, endTime }: { startTime: Date; endTime: Date }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (now < startTime) {
    const seconds = differenceInSeconds(startTime, now);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    if (hours > 0) return <span>Starts in {hours}h</span>;
    if (minutes > 0) return <span>Starts in {minutes}m</span>;
    return <span>Starts in {seconds}s</span>;
  } else if (now < endTime) {
    const seconds = differenceInSeconds(endTime, now);
    const minutes = Math.floor(seconds / 60);
    if (minutes > 0) return <span>Ends in {minutes}m</span>;
    return <span>Ends in {seconds}s</span>;
  } else {
    return <span>Ended</span>;
  }
}

function LeaderboardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Leaderboard</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rank</TableHead>
              <TableHead>Player</TableHead>
              <TableHead className="text-right">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[1, 2, 3, 4, 5].map((i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton className="h-4 w-4" />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="h-4 w-8 ml-auto" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function GameCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-48" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-24" />
      </CardContent>
      <CardFooter>
        <Skeleton className="h-10 w-24" />
      </CardFooter>
    </Card>
  );
}

function getGameIcon(type: Game['type']): LucideIcon {
  switch (type) {
    case 'puzzle':
      return Puzzle;
    case 'quiz':
      return HelpCircle;
    case 'math-quiz':
        return Calculator;
    case 'brain':
      return Brain;
    case 'spelling':
      return SpellCheck;
    case 'study':
      return Book;
    case 'forward':
      return Forward;
    case 'database':
      return Database;
    case 'trophy':
      return Trophy;
    case 'clock':
      return Clock;
    case 'tv':
      return Tv;
    case 'award':
      return Award;
    case 'tongue-twister':
        return Video;
    case 'memory':
        return Brain;
    case 'riddle':
        return HelpCircle;
    case 'logic-puzzle':
        return Bot;
    case 'shape-puzzle':
        return Shapes;
    case 'sequence':
        return Forward;
    case 'word-ninja':
        return Swords;
    case 'focus-taps':
        return Focus;
    case 'chess-puzzle':
        return BrainCircuit;
    default:
      return Brain;
  }
}

export default function BrainGamesPage() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const [games, setGames] = useState<Game[]>([]);
  const [gameScores, setGameScores] = useState<GameScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateGameDialogOpen, setCreateGameDialogOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [fetchedGames, fetchedScores] = await Promise.all([
          getGames(),
          getGameScores(),
        ]);
        setGames(fetchedGames);
        setGameScores(fetchedScores);
      } catch (error) {
        console.error('Failed to fetch games data:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load games data.',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [toast]);

  const handleCreateGame = async (gameData: Omit<Game, 'id'>) => {
    if(!currentUser) return;
    try {
      const newGame = await createGame(gameData, currentUser);
      setGames((prevGames) => [...prevGames, newGame]);
      toast({
        title: 'Game created',
        description: `New game ${newGame.title} has been created.`,
      });
      setCreateGameDialogOpen(false);
    } catch (error) {
      console.error('Failed to create game:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not create game.',
      });
    }
  };

  const userScores: UserScore[] = Object.values(
    gameScores.reduce<Record<string, UserScore>>((acc, score) => {
      if (!acc[score.user.id]) {
        acc[score.user.id] = { user: score.user, totalScore: 0 };
      }
      acc[score.user.id].totalScore += score.score;
      return acc;
    }, {})
  );

  const eSportsGameTypes: Game['type'][] = ['word-ninja', 'focus-taps', 'chess-puzzle'];
  const eSportsGames = games.filter(g => eSportsGameTypes.includes(g.type));
  const communityGames = games.filter(g => !eSportsGameTypes.includes(g.type));

  if (loading || !currentUser) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => <GameCardSkeleton key={i} />)}
            </div>
            <LeaderboardSkeleton />
        </div>
    );
  }

  return (
    <Dialog open={isCreateGameDialogOpen} onOpenChange={setCreateGameDialogOpen}>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-bold">Brain Hub</h1>
                <p className="text-muted-foreground">Challenge yourself, compete, and earn points!</p>
            </div>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="w-4 h-4 mr-2" /> Create Game
              </Button>
            </DialogTrigger>
        </div>
        
        <section>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activityCards.map(card => (
              <Link href={card.href} key={card.title}>
                  <Card className="h-full flex items-center p-4 hover:bg-primary/10 hover:shadow-lg transition-all">
                    <card.icon className="h-10 w-10 text-primary mr-4" />
                    <div>
                        <CardTitle className="text-lg">{card.title}</CardTitle>
                        <CardDescription className="text-xs">{card.description}</CardDescription>
                    </div>
                  </Card>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">E-Sports Arena</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {eSportsGames.map((game) => {
                  const Icon = getGameIcon(game.type);
                  return (
                    <Card key={game.id}>
                      <CardHeader>
                        <div className='flex justify-between items-start'>
                          <CardTitle className="flex items-center gap-2">
                            <Icon className="w-5 h-5" /> {game.title}
                          </CardTitle>
                          {game.isSponsored && (
                            <Badge variant="outline" className="text-amber-500 border-amber-500">
                              <BadgeDollarSign className="w-3 h-3 mr-1" /> Sponsored
                            </Badge>
                          )}
                        </div>
                        <CardDescription>{game.description}</CardDescription>
                      </CardHeader>
                       <CardContent>
                        <Countdown
                          startTime={new Date(game.startTime as Date)}
                          endTime={new Date(game.endTime as Date)}
                        />
                      </CardContent>
                      <CardFooter>
                        <Button asChild>
                          <Link href={`/dashboard/games/${game.slug}`}>Play</Link>
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
          </div>
        </section>


        <section>
          <h2 className="text-2xl font-bold mb-4">Community Games & Quizzes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {communityGames.map((game) => {
                  const Icon = getGameIcon(game.type);
                  return (
                    <Card key={game.id}>
                      <CardHeader>
                         <div className='flex justify-between items-start'>
                          <CardTitle className="flex items-center gap-2">
                            <Icon className="w-5 h-5" /> {game.title}
                          </CardTitle>
                           {game.isSponsored && (
                            <Badge variant="outline" className="text-amber-500 border-amber-500">
                              <BadgeDollarSign className="w-3 h-3 mr-1" /> Sponsored
                            </Badge>
                          )}
                        </div>
                        <CardDescription>{game.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Countdown
                          startTime={new Date(game.startTime as Date)}
                          endTime={new Date(game.endTime as Date)}
                        />
                      </CardContent>
                      <CardFooter>
                        <Button asChild>
                          <Link href={`/dashboard/games/${game.slug}`}>Play</Link>
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
          </div>
        </section>

        <Card id="leaderboard">
          <CardHeader>
            <CardTitle>Top Players</CardTitle>
            <CardDescription>Top players across all games and quizzes. See the full <Link href="/dashboard/leaderboard" className="text-primary underline">Leaderboard</Link>.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...userScores]
                  .sort((a, b) => b.totalScore - a.totalScore)
                  .slice(0, 5) // Show top 5
                  .map((userScore, index) => (
                    <TableRow key={userScore.user.id}>
                      <TableCell className="font-bold">{index + 1}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            {userScore.user.avatar ? (
                              <AvatarImage
                                src={userScore.user.avatar}
                                alt={userScore.user.name}
                              />
                            ) : (
                              <AvatarFallback>
                                {userScore.user.name[0]}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <span>{userScore.user.sudoName ?? userScore.user.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-bold text-primary">
                        {userScore.totalScore.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        <CreateGameDialog onCreateGame={handleCreateGame} />
      </div>
    </Dialog>
  );
}

    