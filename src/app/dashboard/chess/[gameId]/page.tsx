
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import {
  streamChessGame,
  makeChessMove,
} from '@/lib/services/chess';
import type { RealtimeChessGame } from '@/lib/types';
import { Chess, Square } from 'chess.js';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

// Chess piece components
const chessPieces: { [key: string]: string } = {
  br: '♜', bn: '♞', bb: '♝', bq: '♛', bk: '♚', bp: '♟',
  wr: '♖', wn: '♘', wb: '♗', wq: '♕', wk: '♔', wp: '♙',
};

type SelectedPiece = {
  square: Square;
  piece: { type: string; color: string };
};

export default function ChessGamePage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const gameId = params.gameId as string;

  const [game, setGame] = useState<RealtimeChessGame | null>(null);
  const [chess, setChess] = useState(new Chess());
  const [selectedPiece, setSelectedPiece] = useState<SelectedPiece | null>(null);
  const [validMoves, setValidMoves] = useState<string[]>([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameOverMessage, setGameOverMessage] = useState('');

  useEffect(() => {
    if (!gameId) return;

    const unsubscribe = streamChessGame(gameId, (gameData) => {
      setGame(gameData);
      const newChess = new Chess();
      try {
        newChess.load(gameData.fen);
        setChess(newChess);
        
        if (newChess.isGameOver()) {
          setIsGameOver(true);
          let message = 'Game Over.';
          if (newChess.isCheckmate()) {
            message = `Checkmate! ${newChess.turn() === 'w' ? 'Black' : 'White'} wins.`;
          } else if (newChess.isDraw()) {
            message = 'The game is a draw.';
          }
          setGameOverMessage(message);
        }
      } catch (e) {
          console.error("Failed to load FEN:", gameData.fen, e);
          toast({ variant: 'destructive', title: 'Error loading game state' });
      }
    });

    return () => unsubscribe();
  }, [gameId, toast]);

  const handleSquareClick = (square: Square) => {
    if (!user || isGameOver || !game) return;

    const playerColor =
      game.players.white === user.id ? 'w' : game.players.black === user.id ? 'b' : null;
    
    if (chess.turn() !== playerColor) {
        toast({ title: "Not your turn!" });
        return;
    };

    const piece = chess.get(square);

    if (selectedPiece) {
      // It's a move attempt
      const from = selectedPiece.square;
      const to = square;

      try {
        const move = chess.move({ from, to, promotion: 'q' }); // Auto-promote to queen
        if (move) {
          const newStatus = chess.isGameOver() ? 'completed' : 'in_progress';
          let winner;
          if (newStatus === 'completed') {
            if (chess.isCheckmate()) {
              winner = move.color === 'w' ? 'white' : 'black';
            } else {
              winner = 'draw';
            }
          }
          makeChessMove(gameId, chess.fen(), chess.pgn(), chess.turn(), newStatus, winner);
        } else {
            // This case handles clicking on another of your own pieces to select it instead
            if (piece && piece.color === playerColor) {
                setSelectedPiece({ square, piece });
                const moves = chess.moves({ square, verbose: true }).map((m) => m.to);
                setValidMoves(moves);
                return;
            }
            toast({ variant: 'destructive', title: 'Invalid Move' });
        }
      } catch (e) {
        // Invalid move
        toast({ variant: 'destructive', title: 'Invalid Move' });
      } finally {
        setSelectedPiece(null);
        setValidMoves([]);
      }
    } else if (piece && piece.color === playerColor) {
      // It's a piece selection
      setSelectedPiece({ square, piece });
      const moves = chess.moves({ square, verbose: true }).map((m) => m.to);
      setValidMoves(moves);
    }
  };

  const board = useMemo(() => chess.board(), [chess]);

  if (!game) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const playerIsWhite = user?.id === game.players.white;
  const opponentId = playerIsWhite ? game.players.black : game.players.white;
  const opponent = opponentId ? game.playerInfo[opponentId] : null;

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={() => router.push('/dashboard/chess')}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Lobby
      </Button>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={opponent?.avatar} />
                <AvatarFallback>{opponent?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>{opponent?.sudoName || 'Waiting...'}</CardTitle>
                <CardDescription>
                  {game.status === 'waiting'
                    ? 'Waiting for an opponent to join'
                    : 'Playing now'}
                </CardDescription>
              </div>
            </div>
            <div className="text-right">
                <CardTitle>
                    {chess.turn() === 'w' ? "White's Turn" : "Black's Turn"}
                </CardTitle>
                {chess.isCheck() && <CardDescription className="text-destructive font-bold">Check!</CardDescription>}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mx-auto w-full max-w-md">
            <div className={cn("grid aspect-square grid-cols-8", playerIsWhite ? "" : "rotate-180")}>
              {board.flat().map((p, index) => {
                const col = index % 8;
                const row = playerIsWhite ? Math.floor(index / 8) : 7 - Math.floor(index / 8);
                const file = String.fromCharCode('a'.charCodeAt(0) + (playerIsWhite ? col : 7 - col));
                const rank = playerIsWhite ? 8 - row : row + 1;
                const square = `${file}${rank}` as Square;
                
                const pieceOnSquare = chess.get(square);

                const isLight = (Math.floor(index / 8) + col) % 2 !== 0;
                const isSelected = selectedPiece?.square === square;
                const isPossibleMove = validMoves.includes(square);

                return (
                  <div
                    key={square}
                    className={cn(
                      'flex items-center justify-center',
                      isLight ? 'bg-amber-200' : 'bg-amber-800',
                      playerIsWhite ? "" : "rotate-180"
                    )}
                    onClick={() => handleSquareClick(square)}
                  >
                    <div className={cn("relative flex h-full w-full items-center justify-center", 
                        isSelected && "bg-yellow-400/50"
                    )}>
                      {isPossibleMove && <div className="absolute h-4 w-4 rounded-full bg-black/20" />}
                      <span className="text-4xl">
                        {pieceOnSquare ? chessPieces[`${pieceOnSquare.color}${pieceOnSquare.type}` as keyof typeof chessPieces] : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
      
       <AlertDialog open={isGameOver}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Game Over</AlertDialogTitle>
                    <AlertDialogDescription>{gameOverMessage}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogAction onClick={() => router.push('/dashboard/chess')}>
                        Back to Lobby
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
       </AlertDialog>
    </div>
  );
}
