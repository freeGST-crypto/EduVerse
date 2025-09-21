
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import { games } from '@/lib/data';
import type { Game, LogicPuzzle, SequenceLevel, WordNinjaLevel, ChessPuzzle } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Video, Mic, Upload, CheckCircle, RotateCcw, Volume2, HelpCircle, Eye, EyeOff, Loader2, Check, X, BrainCircuit, Lightbulb, Puzzle, Palette, Hash, Shapes, Circle as CircleIcon, Square, Triangle as TriangleIcon, Swords, Heart, Bomb, Focus, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { WordNinjaGame } from '@/components/word-ninja-game';
import { FocusTapsGame } from '@/components/focus-taps-game';
import Image from 'next/image';


const DAILY_GAMES_STORAGE_KEY = 'eduverse-daily-games';
const BRAIN_QUEST_STORAGE_KEY = 'eduverse-brain-quest-progress';

type CardState = {
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
};

type GridState = Record<string, 'yes' | 'no' | 'unset'>;

// Helper function to shuffle an array
const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

const initializeGrid = (puzzle: LogicPuzzle): GridState => {
    const grid: GridState = {};
    const mainCategory = puzzle.categories[0].items;
    const otherCategories = puzzle.categories.slice(1).flatMap(c => c.items);
    mainCategory.forEach(rowItem => {
        otherCategories.forEach(colItem => {
            grid[`${rowItem}-${colItem}`] = 'unset';
        });
    });
    return grid;
};

// Chess piece components
const chessPieces: { [key: string]: string } = {
  'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟',
  'R': '♖', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'P': '♙'
};


export default function GamePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams.get('source');
  const { toast } = useToast();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const game = useMemo(() => games.find((g) => g.slug === slug), [slug]);

  const [loading, setLoading] = useState(true);
  
  // Common state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  
  // Game-specific states
  const [gameState, setGameState] = useState<any>({});


  // Common setup effect
  useEffect(() => {
    if (!game) {
      setLoading(false);
      return;
    }

    let initialState = {};
    switch(game.type) {
        case 'tongue-twister':
            if (game.tongueTwisters) {
                initialState = {
                    isRecording: false,
                    recordedVideo: null,
                    currentTwister: game.tongueTwisters[0],
                };
            }
            break;
        case 'memory':
            if (game.memoryMatch) {
                const memoryCards = shuffleArray([...game.memoryMatch, ...game.memoryMatch])
                    .map((value, index) => ({ id: index, value, isFlipped: false, isMatched: false }));
                initialState = { cards: memoryCards, flippedCards: [], moves: 0 };
            }
            break;
        case 'riddle':
            initialState = { currentRiddleIndex: 0, showRiddleAnswer: false };
            break;
        case 'spelling':
             initialState = { currentSpellingIndex: 0, spellingInput: '', lastSpellingResult: null };
            break;
        case 'quiz':
        case 'math-quiz':
        case 'chess-puzzle':
             if (game.questions || game.chessPuzzle) {
                 initialState = {
                    currentQuestionIndex: 0,
                    selectedAnswer: null,
                    isAnswerCorrect: null,
                    score: 0,
                    shuffledQuestions: game.questions ? shuffleArray(game.questions) : null,
                    puzzle: game.chessPuzzle ? game.chessPuzzle : null
                };
             }
            break;
        case 'logic-puzzle':
            if (game.logicPuzzle) {
                initialState = { grid: initializeGrid(game.logicPuzzle), isSolutionCorrect: null };
            }
            break;
        case 'sequence':
            initialState = { currentLevelIndex: 0, selectedAnswer: null, isAnswerCorrect: null };
            break;
        case 'word-ninja':
             if (game.wordNinja) {
                initialState = { score: 0, lives: 3, level: 0, gameOver: false };
            }
            break;
        case 'focus-taps':
             if (game.focusTaps) {
                initialState = { score: 0, lives: 3, level: 0, gameOver: false };
            }
            break;
    }
    setGameState(initialState);
    setLoading(false);
  }, [game]);

  // Camera Permission for Tongue Twister
  useEffect(() => {
    if (game?.type === 'tongue-twister') {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
        }
      };
      getCameraPermission();
    }
  }, [game]);

  // Memory Game Logic
  useEffect(() => {
    if (game?.type === 'memory' && gameState.flippedCards?.length === 2) {
      const [firstIndex, secondIndex] = gameState.flippedCards;
      if (gameState.cards[firstIndex].value === gameState.cards[secondIndex].value) {
        setGameState((prev: any) => ({
            ...prev,
            cards: prev.cards.map((card: CardState & {id: number}) => 
                (card.id === firstIndex || card.id === secondIndex) ? { ...card, isMatched: true } : card
            ),
            flippedCards: [],
        }));
      } else {
        setTimeout(() => {
           setGameState((prev: any) => ({
                ...prev,
                cards: prev.cards.map((card: CardState & {id: number}, index: number) =>
                    (index === firstIndex || index === secondIndex) ? { ...card, isFlipped: false } : card
                ),
                flippedCards: [],
            }));
        }, 1000);
      }
    }
  }, [gameState.flippedCards, game?.type, gameState.cards]);

    const handleGameCompletion = () => {
        // Mark daily challenge as complete
        const dailyStatusRaw = localStorage.getItem(DAILY_GAMES_STORAGE_KEY);
        if (dailyStatusRaw) {
            const dailyStatus = JSON.parse(dailyStatusRaw);
            const challengeId = game?.slug === 'logic-grid-detective' ? 'logic' : game?.slug === 'math-sprint-challenge' ? 'math' : game?.slug === 'animal-kingdom-memory' ? 'memory' : null;
            if (challengeId) {
                dailyStatus.completed[challengeId] = true;
                localStorage.setItem(DAILY_GAMES_STORAGE_KEY, JSON.stringify(dailyStatus));
            }
        }
        
        // Mark brain quest region as complete
        const questProgressRaw = localStorage.getItem(BRAIN_QUEST_STORAGE_KEY);
        if(questProgressRaw){
            const questProgress = JSON.parse(questProgressRaw);
            const questRegionId = game?.slug === 'logic-grid-detective' ? 'logic-lake' : game?.slug === 'math-sprint-challenge' ? 'math-mountains' : game?.slug === 'animal-kingdom-memory' ? 'memory-maze' : null;
            if(questRegionId) {
                questProgress[questRegionId] = true;
                 localStorage.setItem(BRAIN_QUEST_STORAGE_KEY, JSON.stringify(questProgress));
            }
        }
        
        // Handle Brain Lab session progression
        if (source === 'brain-lab') {
            // Instead of modifying localStorage here, we just navigate back with a flag.
            // The Brain Lab page will handle the state update.
            router.push('/dashboard/brain-lab?completed=true');
        }
    }

  const handleSubmit = (points: number, message: string) => {
    toast({
        title: "Submission Successful!",
        description: `You've earned ${points} points for ${message}!`,
        action: <CheckCircle className="h-5 w-5 text-green-500" />
    });
    handleGameCompletion();
  }

  // Memory Game Card Flip Handler
  const handleCardFlip = (cardId: number) => {
    if (!gameState.cards) return;
    const card = gameState.cards.find((c: any) => c.id === cardId);
    if (!card.isFlipped && !card.isMatched && gameState.flippedCards.length < 2) {
      setGameState((prev: any) => {
          const newCards = prev.cards.map((c: any) => c.id === cardId ? { ...c, isFlipped: true } : c);
          const newFlippedCards = [...prev.flippedCards, cardId];
          return {
              ...prev,
              cards: newCards,
              flippedCards: newFlippedCards,
              moves: prev.moves + (newFlippedCards.length === 2 ? 1 : 0),
          }
      });
    }
  };
  
  const isGameWon = useMemo(() => game?.type === 'memory' && gameState.cards?.length > 0 && gameState.cards.every((c: CardState) => c.isMatched), [game, gameState.cards]);
  
  const resetMemoryGame = () => {
     if (game?.memoryMatch) {
        const memoryCards = shuffleArray([...game.memoryMatch, ...game.memoryMatch])
            .map((value, index) => ({ id: index, value, isFlipped: false, isMatched: false }));
        setGameState({ cards: memoryCards, flippedCards: [], moves: 0 });
    }
  }

  // Riddle Game Handlers
  const handleNextRiddle = () => {
    if (game?.riddles && gameState.currentRiddleIndex < game.riddles.length - 1) {
        setGameState((p:any) => ({...p, currentRiddleIndex: p.currentRiddleIndex + 1, showRiddleAnswer: false}));
    } else {
        handleSubmit(50, "completing all riddles");
        toast({ title: "Congratulations!", description: "You've completed all the riddles!"});
    }
  }

  // Spelling Bee Handlers
  const handlePlayAudio = () => {
      // In a real app, this would play audio from game.spellBee[currentSpellingIndex].audio
      toast({ title: "Audio played (simulation)"});
  }
  const handleCheckSpelling = (e: React.FormEvent) => {
      e.preventDefault();
      if (!game?.spellBee) return;
      const correctWord = game.spellBee[gameState.currentSpellingIndex].word;
      if (gameState.spellingInput.trim().toUpperCase() === correctWord.toUpperCase()) {
          setGameState((p:any) => ({...p, lastSpellingResult: 'correct'}));
          handleSubmit(15, "spelling a word correctly");
      } else {
          setGameState((p:any) => ({...p, lastSpellingResult: 'incorrect'}));
           toast({ variant: 'destructive', title: "Incorrect!", description: `The correct spelling was ${correctWord}.`});
      }
  }

  const handleNextSpellingWord = () => {
      if (game?.spellBee && gameState.currentSpellingIndex < game.spellBee.length - 1) {
          setGameState((p:any) => ({...p, currentSpellingIndex: p.currentSpellingIndex + 1, spellingInput: '', lastSpellingResult: null}));
      } else {
          toast({ title: "Spell Bee Complete!", description: "You finished all the words."});
          handleGameCompletion();
      }
  }

  // Quiz Game Handlers
  const handleSelectAnswer = (option: string) => {
      if(gameState.isAnswerCorrect !== null) return;
      
      let isCorrect = false;
      let correctAnswer = '';

      if (game?.type === 'chess-puzzle' && gameState.puzzle) {
          isCorrect = option === gameState.puzzle.correctAnswer;
          correctAnswer = gameState.puzzle.correctAnswer;
      } else if (gameState.shuffledQuestions) {
          isCorrect = option === gameState.shuffledQuestions?.[gameState.currentQuestionIndex].correctAnswer;
          correctAnswer = gameState.shuffledQuestions?.[gameState.currentQuestionIndex].correctAnswer;
      }

      setGameState((p:any) => ({...p, selectedAnswer: option, isAnswerCorrect: isCorrect, score: p.score + (isCorrect ? 1 : 0)}));
      if (isCorrect) {
          handleSubmit(10, "answering a question correctly");
      }
  }

  const handleNextQuestion = () => {
    if (game?.type === 'chess-puzzle') {
         toast({ title: `Puzzle Finished!`, description: `You scored ${gameState.score}/1.` });
         handleGameCompletion();
         return;
    }

      if(gameState.shuffledQuestions && gameState.currentQuestionIndex < gameState.shuffledQuestions.length - 1) {
          setGameState((p:any) => ({...p, currentQuestionIndex: p.currentQuestionIndex + 1, selectedAnswer: null, isAnswerCorrect: null}));
      } else {
          // End of quiz
          toast({ title: `Quiz Finished!`, description: `You scored ${gameState.score}/${gameState.shuffledQuestions?.length || 0}.` });
          handleGameCompletion();
      }
  }

    // Logic Puzzle Handlers
    const handleGridClick = (rowItem: string, colItem: string, value: 'yes' | 'no') => {
        const key = `${rowItem}-${colItem}`;
        setGameState((p: any) => {
            const newGrid = { ...p.grid };
            newGrid[key] = newGrid[key] === value ? 'unset' : value;
            return { ...p, grid: newGrid };
        });
    };

    const handleCheckLogicSolution = () => {
        if (!game?.logicPuzzle) return;
        const { solution, categories } = game.logicPuzzle;
        let isCorrect = true;

        const mainCategoryItems = categories[0].items;
        const otherCategoryItems = categories.slice(1).flatMap(c => c.items);
        
        // This is a simplified check. A full solution requires more complex logic
        // to handle transitive properties (if A=1 and A=X, then 1=X).
        // For this grid, we check direct relationships.
        for (const mainItem of mainCategoryItems) {
            const relatedSolutionItems = solution[mainItem];
            if (!relatedSolutionItems) continue;

            for (const otherItem of otherCategoryItems) {
                const gridValue = gameState.grid[`${mainItem}-${otherItem}`];
                const isSolutionRelation = Array.isArray(relatedSolutionItems) 
                    ? relatedSolutionItems.includes(otherItem)
                    : relatedSolutionItems === otherItem;

                if (isSolutionRelation && gridValue !== 'yes') {
                    isCorrect = false;
                    break;
                }
                // We can't reliably check for `gridValue === 'yes'` when it's NOT a solution,
                // because the user might have correctly deduced a negative relationship ('no')
                // which is not explicitly in our simple `solution` object.
            }
            if (!isCorrect) break;
        }

        setGameState((p: any) => ({...p, isSolutionCorrect: isCorrect}));

        if (isCorrect) {
            toast({ title: 'Congratulations!', description: 'You solved the puzzle correctly!', className: 'bg-green-100 dark:bg-green-900' });
            handleSubmit(100, "solving the logic puzzle");
        } else {
            toast({ variant: 'destructive', title: 'Not Quite!', description: 'Your solution is incorrect. Double-check the clues and your grid.' });
        }
    };
    
    const resetLogicGrid = () => {
        if (game?.logicPuzzle) {
             setGameState((p:any) => ({...p, grid: initializeGrid(game.logicPuzzle), isSolutionCorrect: null}));
        }
    }
  
    // Sequence Game Handlers
    const handleSelectSequenceAnswer = (option: string | number) => {
        if(gameState.isAnswerCorrect !== null) return;
        const level = game?.sequenceLevels?.[gameState.currentLevelIndex];
        if (!level) return;

        const isCorrect = option === level.correctAnswer;
        setGameState((p:any) => ({...p, selectedAnswer: option, isAnswerCorrect: isCorrect}));
        if (isCorrect) {
            handleSubmit(20, "completing a sequence level");
        }
    }

    const handleNextSequenceLevel = () => {
        if(game?.sequenceLevels && gameState.currentLevelIndex < game.sequenceLevels.length - 1) {
            setGameState((p:any) => ({...p, currentLevelIndex: p.currentLevelIndex + 1, selectedAnswer: null, isAnswerCorrect: null}));
        } else {
            toast({ title: `Sequence Builder Finished!`, description: `Great job completing all the sequences!` });
            handleGameCompletion();
        }
    }
    
    // Word Ninja Handlers
    const handleWordNinjaScore = (newScore: number) => {
        setGameState((p:any) => ({...p, score: newScore}));
    };
    const handleWordNinjaMistake = () => {
        setGameState((p:any) => ({...p, lives: p.lives - 1}));
    };
    const handleWordNinjaGameOver = () => {
        setGameState((p:any) => ({...p, gameOver: true}));
        handleSubmit(gameState.score, 'playing Word Ninja');
    };
    const resetWordNinja = () => {
        setGameState({ score: 0, lives: 3, level: 0, gameOver: false });
    };

    const handleFocusTapsGameOver = (finalScore: number) => {
        setGameState((p:any) => ({...p, gameOver: true, score: finalScore }));
        handleSubmit(finalScore, 'playing Focus Taps');
    }

  if (loading) {
      return (
        <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      );
  }

  if (!game) {
    return notFound();
  }

  const renderGameContent = () => {
    switch (game.type) {
      case 'tongue-twister':
        if (!gameState.currentTwister) return null;
        return (
          <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Tongue Twister Challenge</CardTitle>
                    <CardDescription>Record yourself saying the phrase below clearly!</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-2xl font-bold text-center p-8 bg-muted rounded-lg">
                        "{gameState.currentTwister}"
                    </p>
                </CardContent>
            </Card>
            <Card>
                <CardContent className="p-4">
                    <div className="relative aspect-video bg-secondary rounded-lg overflow-hidden flex items-center justify-center">
                        <video ref={videoRef} className={cn("w-full h-full object-cover", !hasCameraPermission && "hidden")} autoPlay muted playsInline />
                         {!hasCameraPermission && (
                            <Alert variant="destructive" className="max-w-md">
                                <AlertTitle>Camera Access Required</AlertTitle>
                                <AlertDescription>
                                    Please allow camera access in your browser to play this game.
                                </AlertDescription>
                            </Alert>
                        )}
                        {gameState.isRecording && (
                            <div className="absolute top-4 left-4 flex items-center gap-2 text-white bg-black/50 p-2 rounded-lg">
                                <Mic className="h-5 w-5 text-red-500 animate-pulse" />
                                <span>Recording...</span>
                            </div>
                        )}
                        {gameState.recordedVideo && (
                            <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                                <video src={gameState.recordedVideo} className="w-full h-full" controls autoPlay />
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {!gameState.recordedVideo ? (
                    gameState.isRecording ? (
                        <Button onClick={() => setGameState(p => ({...p, isRecording: false, recordedVideo: "https://picsum.photos/seed/recording/600/400" }))} size="lg" className="bg-red-600 hover:bg-red-700">
                            <Mic className="mr-2 h-5 w-5" /> Stop Recording
                        </Button>
                    ) : (
                        <Button onClick={() => setGameState(p => ({...p, isRecording: true }))} size="lg" disabled={!hasCameraPermission}>
                           <Video className="mr-2 h-5 w-5" /> Start Recording
                        </Button>
                    )
                ) : (
                    <>
                        <Button onClick={() => handleSubmit(25, "completing the tongue-twister challenge")} size="lg" className="bg-green-600 hover:bg-green-700">
                           <Upload className="mr-2 h-5 w-5" /> Submit & Earn Points
                        </Button>
                         <Button onClick={handleNextRiddle} size="lg" variant="outline">
                           <RotateCcw className="mr-2 h-5 w-5" /> Try Next Twister
                        </Button>
                    </>
                )}
            </div>
          </div>
        );
      
      case 'memory':
            if (!gameState.cards) return null;
            return (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <Badge variant="outline" className="text-lg py-2 px-4">Moves: {gameState.moves || 0}</Badge>
                        <Button onClick={resetMemoryGame} variant="outline"><RotateCcw className="mr-2 h-4 w-4" /> Reset</Button>
                    </div>
                    {isGameWon ? (
                        <Card className="text-center p-8">
                            <CardTitle className="text-3xl text-green-500 mb-4">You Won!</CardTitle>
                            <CardDescription className="mb-6">You matched all the cards in {gameState.moves} moves.</CardDescription>
                            <Button size="lg" onClick={() => handleSubmit(50, "completing the Memory Game")}>Claim 50 Points</Button>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-4 gap-4" style={{ perspective: '1000px' }}>
                            {gameState.cards.map((card: CardState & {id: number}) => (
                                <div key={card.id} 
                                    className="aspect-square rounded-lg flex items-center justify-center cursor-pointer transition-transform duration-500"
                                    style={{ transformStyle: 'preserve-3d', transform: card.isFlipped || card.isMatched ? 'rotateY(180deg)' : 'rotateY(0deg)'}}
                                    onClick={() => handleCardFlip(card.id)}
                                >
                                    <div className="absolute w-full h-full flex items-center justify-center bg-secondary rounded-lg" style={{ backfaceVisibility: 'hidden' }}>
                                        <HelpCircle className="h-1/2 w-1/2 text-muted-foreground" />
                                    </div>
                                    <div className={cn("absolute w-full h-full flex items-center justify-center rounded-lg",
                                        card.isMatched ? 'bg-green-500/20 ring-2 ring-green-500' : 'bg-primary/20'
                                    )} style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)'}}>
                                        <div className="text-2xl lg:text-4xl font-bold">
                                            {card.value}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            );
            
      case 'riddle':
        if (gameState.currentRiddleIndex === undefined) return null;
        const riddle = game.riddles?.[gameState.currentRiddleIndex];
        if (!riddle) return <p>Riddle not found.</p>;
        return (
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Riddle #{gameState.currentRiddleIndex + 1}</CardTitle>
                        <CardDescription>Read the riddle and guess the answer!</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-center p-8 bg-muted rounded-lg">"{riddle?.riddle}"</p>
                    </CardContent>
                </Card>
                {gameState.showRiddleAnswer && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-center text-green-500">Answer: {riddle?.answer}</CardTitle>
                        </CardHeader>
                    </Card>
                )}
                <div className="flex gap-4 justify-center">
                    <Button onClick={() => setGameState((p:any) => ({...p, showRiddleAnswer: !p.showRiddleAnswer}))} variant="outline" size="lg">
                        {gameState.showRiddleAnswer ? <EyeOff className="mr-2 h-5 w-5" /> : <Eye className="mr-2 h-5 w-5" />}
                        {gameState.showRiddleAnswer ? "Hide Answer" : "Show Answer"}
                    </Button>
                    <Button onClick={handleNextRiddle} size="lg">
                        <RotateCcw className="mr-2 h-5 w-5" /> Next Riddle
                    </Button>
                </div>
            </div>
        )
      
      case 'spelling':
        if (gameState.currentSpellingIndex === undefined) return null;
        const spellWord = game.spellBee?.[gameState.currentSpellingIndex];
        if (!spellWord) return <p>Spelling word not found.</p>;
        return (
            <div className="space-y-6 max-w-md mx-auto">
                <Card>
                    <CardHeader>
                        <CardTitle>Spell Bee Challenge</CardTitle>
                        <CardDescription>Listen to the word and type the correct spelling below.</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                        <Button size="lg" onClick={handlePlayAudio}><Volume2 className="mr-2 h-6 w-6"/> Play Word (Audio)</Button>
                    </CardContent>
                </Card>
                 <form onSubmit={handleCheckSpelling} className="flex gap-2">
                    <Input 
                        value={gameState.spellingInput}
                        onChange={(e) => setGameState((p:any) => ({...p, spellingInput: e.target.value}))}
                        placeholder="Type your spelling here..."
                        className="text-lg h-12"
                        disabled={gameState.lastSpellingResult !== null}
                    />
                    <Button type="submit" size="lg" disabled={gameState.lastSpellingResult !== null}>Check</Button>
                 </form>
                {gameState.lastSpellingResult && (
                    <Alert variant={gameState.lastSpellingResult === 'correct' ? 'default' : 'destructive'} className="text-center">
                        <AlertTitle>{gameState.lastSpellingResult === 'correct' ? 'Correct!' : 'Incorrect!'}</AlertTitle>
                        {gameState.lastSpellingResult === 'incorrect' && <AlertDescription>The correct spelling was: <strong>{spellWord?.word}</strong></AlertDescription>}
                        <Button onClick={handleNextSpellingWord} className="mt-4">Next Word</Button>
                    </Alert>
                )}
            </div>
        )

      case 'quiz':
      case 'math-quiz':
        if (gameState.currentQuestionIndex === undefined || !gameState.shuffledQuestions) return null;
        const question = gameState.shuffledQuestions[gameState.currentQuestionIndex];
        const progress = ((gameState.currentQuestionIndex) / (gameState.shuffledQuestions.length || 1)) * 100;
        if (!question) return <p>Quiz question not found.</p>;
        const isQuizOver = gameState.currentQuestionIndex >= (gameState.shuffledQuestions.length || 0) -1 && gameState.selectedAnswer !== null;
        
        return (
             <div className="space-y-6 max-w-2xl mx-auto">
                <Progress value={progress} />
                <Card>
                    <CardHeader>
                        <CardTitle>Question {gameState.currentQuestionIndex + 1} / {gameState.shuffledQuestions.length}</CardTitle>
                        <CardDescription className="text-lg pt-2">{question.question}</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {question.options.map(option => (
                            <Button 
                                key={option}
                                variant="outline"
                                size="lg"
                                className={cn("h-auto py-4 whitespace-normal justify-start text-left",
                                    gameState.selectedAnswer === option && gameState.isAnswerCorrect === true && "bg-green-100 border-green-500 text-green-800 hover:bg-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-700",
                                    gameState.selectedAnswer === option && gameState.isAnswerCorrect === false && "bg-red-100 border-red-500 text-red-800 hover:bg-red-200 dark:bg-red-900/50 dark:text-red-200 dark:border-red-700",
                                )}
                                onClick={() => handleSelectAnswer(option)}
                                disabled={gameState.selectedAnswer !== null}
                            >
                                {option}
                            </Button>
                        ))}
                    </CardContent>
                </Card>
                {gameState.selectedAnswer !== null && (
                    <div className="text-center">
                        <Alert variant={gameState.isAnswerCorrect ? 'default' : 'destructive'}>
                            <AlertTitle>{gameState.isAnswerCorrect ? 'Correct!' : 'Incorrect!'}</AlertTitle>
                            {!gameState.isAnswerCorrect && <AlertDescription>The correct answer was: <strong>{question.correctAnswer}</strong></AlertDescription>}
                        </Alert>
                        <Button onClick={handleNextQuestion} size="lg" className="mt-4">
                           {isQuizOver ? "Finish Quiz" : "Next Question"}
                        </Button>
                    </div>
                )}
             </div>
        );
        case 'chess-puzzle':
            const puzzleData = gameState.puzzle;
            if (!puzzleData) return <p>Chess puzzle not found.</p>;
            const isPuzzleOver = gameState.selectedAnswer !== null;

            return (
                 <div className="space-y-6 max-w-2xl mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle>Indian Chess Puzzle</CardTitle>
                            <CardDescription className="text-lg pt-2">{puzzleData.question}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="aspect-square w-full max-w-sm mx-auto border-2 border-amber-800">
                                <div className="grid grid-cols-8 grid-rows-8 h-full">
                                    {puzzleData.boardState.flat().map((piece, index) => {
                                        const row = Math.floor(index / 8);
                                        const col = index % 8;
                                        const isLightSquare = (row + col) % 2 !== 0;
                                        return (
                                            <div key={index} className={cn(
                                                "flex items-center justify-center",
                                                isLightSquare ? 'bg-amber-200' : 'bg-amber-800'
                                            )}>
                                                <span className={cn("text-4xl", piece.toLowerCase() === piece ? 'text-zinc-900' : 'text-zinc-100')}>
                                                    {chessPieces[piece] || ''}
                                                </span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                {puzzleData.options.map(option => (
                                    <Button 
                                        key={option}
                                        variant="outline"
                                        size="lg"
                                        className={cn("h-auto py-4 whitespace-normal",
                                            gameState.selectedAnswer === option && gameState.isAnswerCorrect === true && "bg-green-100 border-green-500",
                                            gameState.selectedAnswer === option && gameState.isAnswerCorrect === false && "bg-red-100 border-red-500",
                                        )}
                                        onClick={() => handleSelectAnswer(option)}
                                        disabled={gameState.selectedAnswer !== null}
                                    >
                                        {option}
                                    </Button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                    {gameState.selectedAnswer !== null && (
                        <div className="text-center">
                            <Alert variant={gameState.isAnswerCorrect ? 'default' : 'destructive'}>
                                <AlertTitle>{gameState.isAnswerCorrect ? 'Correct!' : 'Incorrect!'}</AlertTitle>
                                {!gameState.isAnswerCorrect && <AlertDescription>The correct answer was: <strong>{puzzleData.correctAnswer}</strong></AlertDescription>}
                            </Alert>
                            <Button onClick={handleNextQuestion} size="lg" className="mt-4">
                               {isPuzzleOver ? "Finish Puzzle" : "Next Puzzle"}
                            </Button>
                        </div>
                    )}
                 </div>
            )
    
    case 'logic-puzzle':
        const puzzle = game.logicPuzzle;
        if (!puzzle || !gameState.grid) return <p>Logic puzzle not found or initialized.</p>;

        const mainCategory = puzzle.categories[0];
        const otherCategories = puzzle.categories.slice(1);

        return (
            <div className="flex flex-col lg:flex-row gap-6">
                <div className="lg:w-2/3 space-y-4">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><BrainCircuit/> The Logic Grid</CardTitle></CardHeader>
                        <CardContent className="overflow-x-auto">
                            <table className="border-collapse">
                                <thead>
                                    <tr>
                                        <th className="border p-1"></th>
                                        {otherCategories.map(cat => (
                                            <th key={cat.title} colSpan={cat.items.length} className="border p-2 text-center font-bold text-sm">{cat.title}</th>
                                        ))}
                                    </tr>
                                    <tr>
                                        <th className="border p-1 sticky left-0 bg-background z-10"></th>
                                        {otherCategories.flatMap(cat => cat.items).map(item => (
                                            <th key={item} className="border p-1 text-xs -rotate-45 h-20 w-8 text-muted-foreground font-normal">
                                                <div className='w-full text-center'>{item}</div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {mainCategory.items.map(rowItem => (
                                        <tr key={rowItem}>
                                            <th className="border p-2 text-left text-sm sticky left-0 bg-background z-10">{rowItem}</th>
                                            {otherCategories.flatMap(c => c.items).map(colItem => (
                                                <td key={colItem} className="border text-center">
                                                    <div className="w-8 h-8 flex items-center justify-center cursor-pointer hover:bg-muted" 
                                                         onClick={() => handleGridClick(rowItem, colItem, 'yes')}
                                                         onContextMenu={(e) => { e.preventDefault(); handleGridClick(rowItem, colItem, 'no')}}>
                                                        {gameState.grid[`${rowItem}-${colItem}`] === 'yes' && <Check className="text-green-500"/>}
                                                        {gameState.grid[`${rowItem}-${colItem}`] === 'no' && <X className="text-red-500"/>}
                                                    </div>
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:w-1/3 space-y-4">
                     <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><Lightbulb/> Clues</CardTitle></CardHeader>
                        <CardContent>
                            <ul className="list-disc list-inside space-y-2 text-sm">
                                {puzzle.clues.map((clue, i) => <li key={i}>{clue}</li>)}
                            </ul>
                            <p className='text-xs text-muted-foreground mt-4'>Left-click for ✓. Right-click for X.</p>
                        </CardContent>
                    </Card>
                     <div className="flex flex-col gap-2">
                        <Button onClick={handleCheckLogicSolution}>Check Solution</Button>
                        <Button onClick={resetLogicGrid} variant="outline">Reset Grid</Button>
                    </div>
                </div>
            </div>
        )
    
    case 'sequence':
        if (gameState.currentLevelIndex === undefined) return null;
        const level: SequenceLevel = game.sequenceLevels?.[gameState.currentLevelIndex];
        const sequenceProgress = ((gameState.currentLevelIndex) / (game.sequenceLevels?.length || 1)) * 100;
        if (!level) return <p>Sequence level not found.</p>;
        const isSequenceOver = gameState.currentLevelIndex >= (game.sequenceLevels?.length || 0) -1 && gameState.selectedAnswer !== null;

        const renderSequenceItem = (item: string | number, index: number) => {
            switch(level.type) {
                case 'color':
                    return <div key={index} className="h-12 w-12 rounded-md" style={{ backgroundColor: item as string }}></div>;
                case 'shape':
                    const Icon = { 'circle': CircleIcon, 'square': Square, 'triangle': TriangleIcon }[item as string] || Puzzle;
                    return <div key={index} className="h-12 w-12 rounded-md border flex items-center justify-center"><Icon className="h-8 w-8" /></div>
                case 'number':
                default:
                    return <div key={index} className="h-12 w-12 rounded-md border flex items-center justify-center text-xl font-bold">{item}</div>
            }
        };

        return (
             <div className="space-y-6 max-w-2xl mx-auto">
                <Progress value={sequenceProgress} />
                <Card>
                    <CardHeader>
                        <CardTitle>Level {gameState.currentLevelIndex + 1}: Complete the Sequence</CardTitle>
                        <CardDescription>What comes next in this pattern?</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center items-center gap-4 py-8 bg-muted rounded-lg">
                        {level.sequence.map(renderSequenceItem)}
                        <div className="h-12 w-12 rounded-md border border-dashed flex items-center justify-center text-2xl font-bold text-muted-foreground">?</div>
                    </CardContent>
                </Card>
                 <div className="space-y-2">
                    <p className="text-sm font-medium text-center">Choose the correct next item:</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {level.choices.map((option, i) => (
                            <Button 
                                key={i}
                                variant="outline"
                                className={cn("h-auto p-4 flex-col gap-2",
                                    gameState.selectedAnswer === option && gameState.isAnswerCorrect === true && "bg-green-100 border-green-500",
                                    gameState.selectedAnswer === option && gameState.isAnswerCorrect === false && "bg-red-100 border-red-500",
                                )}
                                onClick={() => handleSelectSequenceAnswer(option)}
                                disabled={gameState.selectedAnswer !== null}
                            >
                                {renderSequenceItem(option, i)}
                            </Button>
                        ))}
                    </div>
                </div>
                {gameState.selectedAnswer !== null && (
                    <div className="text-center">
                        <Alert variant={gameState.isAnswerCorrect ? 'default' : 'destructive'}>
                            <AlertTitle>{gameState.isAnswerCorrect ? 'Correct!' : 'Incorrect!'}</AlertTitle>
                            {!gameState.isAnswerCorrect && <AlertDescription>The correct answer was different.</AlertDescription>}
                        </Alert>
                        <Button onClick={handleNextSequenceLevel} size="lg" className="mt-4">
                           {isSequenceOver ? "Finish Game" : "Next Level"}
                        </Button>
                    </div>
                )}
             </div>
        )
    
    case 'word-ninja':
        if (!game.wordNinja) return <p>Word Ninja game data not found.</p>;
        return (
            <WordNinjaGame 
                levels={game.wordNinja} 
                gameState={gameState} 
                onScore={handleWordNinjaScore}
                onMistake={handleWordNinjaMistake}
                onGameOver={handleWordNinjaGameOver}
                onReset={resetWordNinja}
            />
        );
    
    case 'focus-taps':
        if (!game.focusTaps) return <p>Focus Taps game data not found.</p>;
        return (
            <FocusTapsGame 
                levels={game.focusTaps}
                onGameOver={handleFocusTapsGameOver}
            />
        );

      case 'puzzle':
      case 'shape-puzzle':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Puzzle /> {game.title}</CardTitle>
              <CardDescription>{game.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center h-64 text-center">
              <p className="text-lg font-semibold">Coming Soon!</p>
              <p className="text-muted-foreground">This game type is under construction.</p>
            </CardContent>
          </Card>
        );

      default:
        return (
          <Card>
            <CardHeader>
              <CardTitle>{game.title}</CardTitle>
              <CardDescription>{game.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p>This game type is not yet implemented.</p>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>
      <h1 className="text-3xl font-bold mb-2">{game.title}</h1>
      <p className="text-muted-foreground mb-6">{game.description}</p>
      {renderGameContent()}
    </div>
  );
}

    