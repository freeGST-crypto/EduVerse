import { games } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Gamepad2, Puzzle, BrainCircuit } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const iconMap = {
    quiz: <Gamepad2 className="h-6 w-6" />,
    riddle: <Puzzle className="h-6 w-6" />,
    memory: <BrainCircuit className="h-6 w-6" />,
};

const difficultyPoints = {
    easy: 10,
    medium: 20,
    hard: 30,
}

const difficultyColors = {
    easy: "bg-green-500 hover:bg-green-600",
    medium: "bg-yellow-500 hover:bg-yellow-600",
    hard: "bg-red-500 hover:bg-red-600",
}

export default function GamesPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Games & Quizzes</h1>
        <p className="text-muted-foreground">
          Challenge yourself and earn points!
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {games.map((game) => (
          <Card key={game.gameId} className="flex flex-col">
            <CardHeader className="flex flex-row items-center gap-4">
                {iconMap[game.type]}
                <div>
                    <CardTitle>{game.title}</CardTitle>
                    <CardDescription className="capitalize">{game.type}</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="flex-grow">
                <Badge className={difficultyColors[game.difficulty]}>
                    {game.difficulty.toUpperCase()}
                </Badge>
            </CardContent>
            <CardFooter>
              <Button className="w-full">Play & Earn {difficultyPoints[game.difficulty]} Points</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
