
'use client';

import { useEffect, useRef, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { games } from '@/lib/data';
import type { Game } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Video, Mic, Upload, CheckCircle, RotateCcw, Volume2, HelpCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

type CardState = {
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
};

export default function GamePage() {
  const params = useParams();
  const { toast } = useToast();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  
  // States for different games
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState<string | null>(null);
  const [currentTwister, setCurrentTwister] = useState<string>('');

  // Memory Game State
  const [cards, setCards] = useState<CardState[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  
  // Riddle Game State
  const [currentRiddleIndex, setCurrentRiddleIndex] = useState(0);
  const [showRiddleAnswer, setShowRiddleAnswer] = useState(false);
  
  // Spelling Bee State
  const [currentSpellingIndex, setCurrentSpellingIndex] = useState(0);
  const [spellingInput, setSpellingInput] = useState('');
  const [lastSpellingResult, setLastSpellingResult] = useState<'correct' | 'incorrect' | null>(null);

  // Quiz Game State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);


  // Common setup effect
  useEffect(() => {
    const foundGame = games.find((g) => g.slug === slug);
    if (!foundGame) {
      setLoading(false);
      return;
    }

    setGame(foundGame);

    switch(foundGame.type) {
        case 'tongue-twister':
            if (foundGame.tongueTwisters) {
                setCurrentTwister(foundGame.tongueTwisters[0]);
            }
            break;
        case 'memory':
            if (foundGame.memoryMatch) {
                const memoryCards = [...foundGame.memoryMatch, ...foundGame.memoryMatch]
                    .sort(() => Math.random() - 0.5)
                    .map(value => ({ value, isFlipped: false, isMatched: false }));
                setCards(memoryCards);
            }
            break;
        case 'riddle':
            setCurrentRiddleIndex(0);
            setShowRiddleAnswer(false);
            break;
        case 'spelling':
             setCurrentSpellingIndex(0);
             setSpellingInput('');
             setLastSpellingResult(null);
            break;
        case 'quiz':
        case 'math-quiz':
            setCurrentQuestionIndex(0);
            setSelectedAnswer(null);
            setIsAnswerCorrect(null);
            setScore(0);
            break;
    }
    setLoading(false);
  }, [slug]);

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
    if (flippedCards.length === 2) {
      const [firstIndex, secondIndex] = flippedCards;
      if (cards[firstIndex].value === cards[secondIndex].value) {
        // Match
        setCards(prev => prev.map((card, index) => 
            (index === firstIndex || index === secondIndex) ? { ...card, isMatched: true, isFlipped: true } : card
        ));
         setTimeout(() => setFlippedCards([]), 500);
      } else {
        // No match, flip back
        setTimeout(() => {
            setCards(prev => prev.map((card, index) =>
                (index === firstIndex || index === secondIndex) ? { ...card, isFlipped: false } : card
            ));
            setFlippedCards([]);
        }, 1000);
      }
    }
  }, [flippedCards, cards]);


  const handleStartRecording = () => {
    setIsRecording(true);
    toast({ title: "Recording started!", description: "The camera is now recording." });
  };
  
  const handleStopRecording = () => {
    setIsRecording(false);
    setRecordedVideo("https://picsum.photos/seed/recording/600/400");
    toast({ title: "Recording stopped!", description: "Your video has been saved." });
  };

  const handleNextTwister = () => {
    if (game?.tongueTwisters) {
        const currentIndex = game.tongueTwisters.indexOf(currentTwister);
        const nextIndex = (currentIndex + 1) % game.tongueTwisters.length;
        setCurrentTwister(game.tongueTwisters[nextIndex]);
        setRecordedVideo(null); // Reset video for next challenge
    }
  };
  
  // Generic Submit / Earn Points
  const handleSubmit = (points: number, message: string) => {
    toast({
        title: "Submission Successful!",
        description: `You've earned ${points} points for ${message}!`,
        action: <CheckCircle className="h-5 w-5 text-green-500" />
    });
  }

  // Memory Game Card Flip Handler
  const handleCardFlip = (index: number) => {
    if (flippedCards.length < 2 && !cards[index].isFlipped) {
      const newFlippedCards = [...flippedCards, index];
      setCards(prev => prev.map((card, i) => i === index ? { ...card, isFlipped: true } : card));
      setFlippedCards(newFlippedCards);
      if (newFlippedCards.length === 1 && moves === 0) setMoves(1);
      else if(newFlippedCards.length === 2) setMoves(m => m + 1);
    }
  };
  
  const isGameWon = cards.length > 0 && cards.every(c => c.isMatched);
  
  const resetMemoryGame = () => {
     if (game?.memoryMatch) {
        const memoryCards = [...game.memoryMatch, ...game.memoryMatch]
            .sort(() => Math.random() - 0.5)
            .map(value => ({ value, isFlipped: false, isMatched: false }));
        setCards(memoryCards);
        setFlippedCards([]);
        setMoves(0);
    }
  }

  // Riddle Game Handlers
  const handleNextRiddle = () => {
    if (game?.riddles && currentRiddleIndex < game.riddles.length - 1) {
        setCurrentRiddleIndex(prev => prev + 1);
        setShowRiddleAnswer(false);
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
      const correctWord = game.spellBee[currentSpellingIndex].word;
      if (spellingInput.trim().toUpperCase() === correctWord.toUpperCase()) {
          setLastSpellingResult('correct');
          toast({ title: "Correct!", description: "Great job spelling that word."});
          handleSubmit(15, "spelling a word correctly");
      } else {
          setLastSpellingResult('incorrect');
           toast({ variant: 'destructive', title: "Incorrect!", description: `The correct spelling was ${correctWord}.`});
      }
  }

  const handleNextSpellingWord = () => {
      if (game?.spellBee && currentSpellingIndex < game.spellBee.length - 1) {
          setCurrentSpellingIndex(prev => prev + 1);
          setSpellingInput('');
          setLastSpellingResult(null);
      } else {
          toast({ title: "Spell Bee Complete!", description: "You finished all the words."});
      }
  }

  // Quiz Game Handlers
  const handleSelectAnswer = (option: string) => {
      if(isAnswerCorrect !== null) return;
      setSelectedAnswer(option);
      const isCorrect = option === game?.questions?.[currentQuestionIndex].correctAnswer;
      setIsAnswerCorrect(isCorrect);
      if (isCorrect) {
          setScore(s => s + 1);
          handleSubmit(10, "answering a question correctly");
      }
  }

  const handleNextQuestion = () => {
      if(game?.questions && currentQuestionIndex < game.questions.length - 1) {
          setCurrentQuestionIndex(prev => prev + 1);
          setSelectedAnswer(null);
          setIsAnswerCorrect(null);
      } else {
          // End of quiz
          toast({ title: `Quiz Finished!`, description: `You scored ${score}/${game?.questions?.length || 0}.` });
      }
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
        return (
          <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Tongue Twister Challenge</CardTitle>
                    <CardDescription>Record yourself saying the phrase below clearly!</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-2xl font-bold text-center p-8 bg-muted rounded-lg">
                        "{currentTwister}"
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
                        {isRecording && (
                            <div className="absolute top-4 left-4 flex items-center gap-2 text-white bg-black/50 p-2 rounded-lg">
                                <Mic className="h-5 w-5 text-red-500 animate-pulse" />
                                <span>Recording...</span>
                            </div>
                        )}
                        {recordedVideo && (
                            <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                                <video src={recordedVideo} className="w-full h-full" controls autoPlay />
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {!recordedVideo ? (
                    isRecording ? (
                        <Button onClick={handleStopRecording} size="lg" className="bg-red-600 hover:bg-red-700">
                            <Mic className="mr-2 h-5 w-5" /> Stop Recording
                        </Button>
                    ) : (
                        <Button onClick={handleStartRecording} size="lg" disabled={!hasCameraPermission}>
                           <Video className="mr-2 h-5 w-5" /> Start Recording
                        </Button>
                    )
                ) : (
                    <>
                        <Button onClick={() => handleSubmit(25, "completing the tongue-twister challenge")} size="lg" className="bg-green-600 hover:bg-green-700">
                           <Upload className="mr-2 h-5 w-5" /> Submit & Earn Points
                        </Button>
                         <Button onClick={handleNextTwister} size="lg" variant="outline">
                           <RotateCcw className="mr-2 h-5 w-5" /> Try Next Twister
                        </Button>
                    </>
                )}
            </div>
          </div>
        );
      
      case 'memory':
            return (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <Badge variant="outline" className="text-lg py-2 px-4">Moves: {moves}</Badge>
                        <Button onClick={resetMemoryGame} variant="outline"><RotateCcw className="mr-2 h-4 w-4" /> Reset</Button>
                    </div>
                    {isGameWon ? (
                        <Card className="text-center p-8">
                            <CardTitle className="text-3xl text-green-500 mb-4">You Won!</CardTitle>
                            <CardDescription className="mb-6">You matched all the cards in {moves} moves.</CardDescription>
                            <Button size="lg" onClick={() => handleSubmit(50, "completing the Memory Game")}>Claim 50 Points</Button>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-4 gap-4">
                            {cards.map((card, index) => (
                                <div key={index} 
                                    className={cn("aspect-square rounded-lg flex items-center justify-center cursor-pointer transition-transform transform-style-3d", 
                                        card.isFlipped ? '[transform:rotateY(180deg)]' : ''
                                    )}
                                    onClick={() => handleCardFlip(index)}
                                >
                                    <div className="absolute w-full h-full backface-hidden flex items-center justify-center bg-secondary rounded-lg">
                                        <HelpCircle className="text-muted-foreground" />
                                    </div>
                                    <div className={cn("absolute w-full h-full backface-hidden [transform:rotateY(180deg)] flex items-center justify-center rounded-lg",
                                        card.isMatched ? 'bg-green-500/20 ring-2 ring-green-500' : 'bg-primary/20'
                                    )}>
                                        <div className="text-2xl font-bold">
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
        const riddle = game.riddles?.[currentRiddleIndex];
        if (!riddle) return <p>Riddle not found.</p>;
        return (
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Riddle #{currentRiddleIndex + 1}</CardTitle>
                        <CardDescription>Read the riddle and guess the answer!</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-center p-8 bg-muted rounded-lg">"{riddle?.riddle}"</p>
                    </CardContent>
                </Card>
                {showRiddleAnswer && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-center text-green-500">Answer: {riddle?.answer}</CardTitle>
                        </CardHeader>
                    </Card>
                )}
                <div className="flex gap-4 justify-center">
                    <Button onClick={() => setShowRiddleAnswer(s => !s)} variant="outline" size="lg">
                        {showRiddleAnswer ? <EyeOff className="mr-2 h-5 w-5" /> : <Eye className="mr-2 h-5 w-5" />}
                        {showRiddleAnswer ? "Hide Answer" : "Show Answer"}
                    </Button>
                    <Button onClick={handleNextRiddle} size="lg">
                        <RotateCcw className="mr-2 h-5 w-5" /> Next Riddle
                    </Button>
                </div>
            </div>
        )
      
      case 'spelling':
        const spellWord = game.spellBee?.[currentSpellingIndex];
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
                        value={spellingInput}
                        onChange={(e) => setSpellingInput(e.target.value)}
                        placeholder="Type your spelling here..."
                        className="text-lg h-12"
                        disabled={lastSpellingResult !== null}
                    />
                    <Button type="submit" size="lg" disabled={lastSpellingResult !== null}>Check</Button>
                 </form>
                {lastSpellingResult && (
                    <Alert variant={lastSpellingResult === 'correct' ? 'default' : 'destructive'} className="text-center">
                        <AlertTitle>{lastSpellingResult === 'correct' ? 'Correct!' : 'Incorrect!'}</AlertTitle>
                        {lastSpellingResult === 'incorrect' && <AlertDescription>The correct spelling was: <strong>{spellWord?.word}</strong></AlertDescription>}
                        <Button onClick={handleNextSpellingWord} className="mt-4">Next Word</Button>
                    </Alert>
                )}
            </div>
        )

      case 'quiz':
      case 'math-quiz':
        const question = game.questions?.[currentQuestionIndex];
        const progress = ((currentQuestionIndex) / (game.questions?.length || 1)) * 100;
        if (!question) return <p>Quiz question not found.</p>;
        const isQuizOver = currentQuestionIndex >= (game.questions?.length || 0) -1 && selectedAnswer !== null;
        
        return (
             <div className="space-y-6 max-w-2xl mx-auto">
                <Progress value={progress} />
                <Card>
                    <CardHeader>
                        <CardTitle>Question {currentQuestionIndex + 1} / {game.questions?.length}</CardTitle>
                        <CardDescription className="text-lg pt-2">{question.question}</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {question.options.map(option => (
                            <Button 
                                key={option}
                                variant="outline"
                                size="lg"
                                className={cn("h-auto py-4 whitespace-normal justify-start text-left",
                                    selectedAnswer === option && isAnswerCorrect === true && "bg-green-100 border-green-500 text-green-800 hover:bg-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-700",
                                    selectedAnswer === option && isAnswerCorrect === false && "bg-red-100 border-red-500 text-red-800 hover:bg-red-200 dark:bg-red-900/50 dark:text-red-200 dark:border-red-700",
                                )}
                                onClick={() => handleSelectAnswer(option)}
                                disabled={selectedAnswer !== null}
                            >
                                {option}
                            </Button>
                        ))}
                    </CardContent>
                </Card>
                {selectedAnswer !== null && (
                    <div className="text-center">
                        <Alert variant={isAnswerCorrect ? 'default' : 'destructive'}>
                            <AlertTitle>{isAnswerCorrect ? 'Correct!' : 'Incorrect!'}</AlertTitle>
                            {!isAnswerCorrect && <AlertDescription>The correct answer was: <strong>{question.correctAnswer}</strong></AlertDescription>}
                        </Alert>
                        <Button onClick={handleNextQuestion} size="lg" className="mt-4">
                           {isQuizOver ? "Finish Quiz" : "Next Question"}
                        </Button>
                    </div>
                )}
             </div>
        )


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
      <h1 className="text-3xl font-bold mb-2">{game.title}</h1>
      <p className="text-muted-foreground mb-6">{game.description}</p>
      {renderGameContent()}
    </div>
  );
}


    
