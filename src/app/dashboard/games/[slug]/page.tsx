
'use client';

import { useEffect, useRef, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { games } from '@/lib/data';
import type { Game } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Video, Mic, Upload, CheckCircle, RotateCcw } from 'lucide-react';

export default function GamePage() {
  const params = useParams();
  const { toast } = useToast();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const [game, setGame] = useState<Game | undefined>(undefined);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState<string | null>(null);
  const [currentTwister, setCurrentTwister] = useState<string>('');

  useEffect(() => {
    const foundGame = games.find((g) => g.slug === slug);
    setGame(foundGame);
    if(foundGame?.type === 'tongue-twister' && foundGame.tongueTwisters) {
        setCurrentTwister(foundGame.tongueTwisters[0]);
    }
  }, [slug]);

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

  const handleStartRecording = () => {
    // In a real app, you would use MediaRecorder API to record video
    setIsRecording(true);
    toast({ title: "Recording started!", description: "The camera is now recording." });
  };
  
  const handleStopRecording = () => {
    setIsRecording(false);
    // This is a placeholder for the recorded video
    setRecordedVideo("https://placehold.co/600x400.mp4?text=Your+Recording");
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

  const handleSubmit = () => {
    toast({
        title: "Submission Successful!",
        description: "You've earned 25 points for completing the challenge!",
        action: <CheckCircle className="h-5 w-5 text-green-500" />
    });
    handleNextTwister();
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
                    {!hasCameraPermission && (
                        <Alert variant="destructive">
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                                Please allow camera access in your browser to play this game.
                            </AlertDescription>
                        </Alert>
                    )}
                    <div className="relative aspect-video bg-secondary rounded-lg overflow-hidden">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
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
                        <Button onClick={handleSubmit} size="lg" className="bg-green-600 hover:bg-green-700">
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
      // Add cases for other game types here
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
    <div>
      <h1 className="text-3xl font-bold mb-2">{game.title}</h1>
      <p className="text-muted-foreground mb-6">{game.description}</p>
      {renderGameContent()}
    </div>
  );
}

    