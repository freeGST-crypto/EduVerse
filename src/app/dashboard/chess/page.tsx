
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import {
  getAvailableChessGames,
  createChessGame,
  joinChessGame,
} from '@/lib/services/chess';
import type { RealtimeChessGame, User } from '@/lib/types';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, PlusCircle, Swords } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

export default function ChessLobbyPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [games, setGames] = useState<RealtimeChessGame[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGames = async () => {
      setLoading(true);
      try {
        const availableGames = await getAvailableChessGames();
        setGames(availableGames);
      } catch (error) {
        console.error('Failed to fetch chess games:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load available games.',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchGames();
  }, [toast]);

  const handleCreateGame = async () => {
    if (!user) return;
    try {
      const newGame = await createChessGame(user);
      toast({
        title: 'Game Created!',
        description: 'Waiting for an opponent to join.',
      });
      router.push(`/dashboard/chess/${newGame.id}`);
    } catch (error) {
      console.error('Failed to create game:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not create a new game.',
      });
    }
  };

  const handleJoinGame = async (gameId: string) => {
    if (!user) return;
    try {
      const joinedGame = await joinChessGame(gameId, user);
      if (joinedGame) {
        toast({ title: 'Game Joined!', description: "Let's play!" });
        router.push(`/dashboard/chess/${joinedGame.id}`);
      } else {
        toast({
          variant: 'destructive',
          title: 'Failed to Join',
          description: 'The game might be full or no longer available.',
        });
      }
    } catch (error) {
      console.error('Failed to join game:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not join the game.',
      });
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Swords /> Chess Lobby
            </CardTitle>
            <CardDescription>
              Challenge another player to a game of chess.
            </CardDescription>
          </div>
          <Button onClick={handleCreateGame}>
            <PlusCircle className="mr-2 h-4 w-4" /> Create New Game
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Opponent</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                  </TableCell>
                </TableRow>
              ) : games.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center">
                    No available games. Why not create one?
                  </TableCell>
                </TableRow>
              ) : (
                games.map((game) => {
                  const host = game.playerInfo[game.players.white];
                  return (
                    <TableRow key={game.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={host?.avatar} />
                            <AvatarFallback>
                              {host?.name?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{host?.sudoName}</p>
                            <p className="text-sm text-muted-foreground">
                              Waiting for opponent...
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatDistanceToNow(game.createdAt.toDate(), {
                          addSuffix: true,
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          onClick={() => handleJoinGame(game.id)}
                          disabled={user?.id === game.players.white}
                        >
                          Join Game
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
