
'use client';

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { User, Transaction, StudyRoom, Game } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowDownCircle, ArrowUpCircle, BookOpen, Gamepad2, MessageSquare, PlusCircle, Users, Award, Wand2 } from "lucide-react";
import { format, parseISO, formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { studyRooms as allStudyRooms, pointsConfig } from "@/lib/data";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { awardPoints } from "@/lib/points";
import { functions } from "@/lib/firebase/client-app";
import { httpsCallable } from "firebase/functions";
import { getGames } from "@/lib/services/games";


const earningActions = [
    { source: 'quiz', points: 50, icon: BookOpen, label: 'Complete a Quiz' },
    { source: 'game', points: 30, icon: Gamepad2, label: 'Play a Game' },
    { source: 'post', points: 20, icon: MessageSquare, label: 'Create a Post' },
];

export default function WalletPage() {
  const { user, setUser: setAuthUser } = useAuth();
  const { toast } = useToast();
  const [functionLoading, setFunctionLoading] = useState(false);
  const [allGames, setAllGames] = useState<Game[]>([]);

  useEffect(() => {
    async function fetchGames() {
      const games = await getGames();
      setAllGames(games);
    }
    fetchGames();
  }, []);

  const handleEarnPoints = (source: string, points: number) => {
    if (!user || !setAuthUser) return;
    
    const updatedUser = awardPoints(user.id, points, `Simulated: ${source}`);
    setAuthUser(updatedUser);

    toast({
        title: "Points Earned!",
        description: `You've earned ${points} points.`,
    });
  };

  const handleCallFunction = async () => {
    setFunctionLoading(true);
    try {
        const helloWorld = httpsCallable(functions, 'helloWorld');
        const result = await helloWorld();
        const data = result.data as string;
        toast({
            title: "Function Called Successfully!",
            description: `Response from backend: "${data}"`,
        });
    } catch (error: any) {
        console.error("Firebase function error:", error);
        toast({
            variant: "destructive",
            title: "Function Call Failed",
            description: error.message,
        });
    } finally {
        setFunctionLoading(false);
    }
  }

  if (!user) return null;

  const earned = user.transactions.filter(t => t.type === 'earn').reduce((acc, t) => acc + t.amount, 0);
  const spent = user.transactions.filter(t => t.type === 'spend').reduce((acc, t) => acc + t.amount, 0);

  const sortedTransactions = [...user.transactions].sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  
  const upcomingGames = allGames.filter(game => new Date(game.startTime) > new Date()).slice(0, 2);
  const upcomingStudyRooms = allStudyRooms.filter(room => new Date(room.startTime || '') > new Date()).slice(0, 2);


  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold">My Wallet</h1>
        <p className="text-muted-foreground">Track your points and transaction history.</p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <CardTitle>Total Earned</CardTitle>
            <CardDescription>All points you've ever earned.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-500">{earned.toLocaleString()}</div>
          </CardContent>
        </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardHeader>
            <CardTitle>Total Spent</CardTitle>
            <CardDescription>All points you've spent.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-red-500">{spent.toLocaleString()}</div>
          </CardContent>
        </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
        <Card className="bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle>Current Balance</CardTitle>
            <CardDescription className="text-primary-foreground/80">Your available knowledge points.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{user.coins.toLocaleString()}</div>
          </CardContent>
        </Card>
        </motion.div>
      </div>

       <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card>
                <CardHeader>
                    <CardTitle>Opportunities to Earn</CardTitle>
                    <CardDescription>Participate in these upcoming activities to earn more Knowledge Coins.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {upcomingGames.length === 0 && upcomingStudyRooms.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No upcoming opportunities right now. Check back soon!</p>
                    ) : (
                        <div className="divide-y divide-border">
                            {upcomingGames.map(game => (
                                <div key={game.id} className="flex items-center justify-between p-3">
                                    <div className="space-y-1">
                                        <p className="font-semibold">{game.title}</p>
                                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                                            <Gamepad2 className="h-4 w-4" />
                                            Starts in {formatDistanceToNow(new Date(game.startTime), { addSuffix: true })}
                                        </p>
                                    </div>
                                    <Button asChild variant="secondary" size="sm">
                                        <Link href={`/dashboard/games/${game.slug}`}>
                                            Play (+{pointsConfig.playBrainGame} <Award className="ml-1.5 h-3 w-3"/>)
                                        </Link>
                                    </Button>
                                </div>
                            ))}
                            {upcomingStudyRooms.map(room => (
                                 <div key={room.id} className="flex items-center justify-between p-3">
                                    <div className="space-y-1">
                                        <p className="font-semibold">{room.name}</p>
                                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                                            <Users className="h-4 w-4" />
                                             Starts in {formatDistanceToNow(new Date(room.startTime!), { addSuffix: true })}
                                        </p>
                                    </div>
                                     <Button asChild variant="secondary" size="sm">
                                        <Link href={`/dashboard/study-rooms/${room.id}`}>
                                            Join (+{pointsConfig.studentJoinsRoom} <Award className="ml-1.5 h-3 w-3"/>)
                                        </Link>
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </motion.div>

      {user.role !== 'parent' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <Card>
                <CardHeader>
                    <CardTitle>Simulate Earning Points</CardTitle>
                    <CardDescription>Click an action to add points to your wallet for demonstration.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                    {earningActions.map(action => (
                        <Button key={action.source} variant="outline" onClick={() => handleEarnPoints(action.label, action.points)}>
                            <action.icon className="mr-2 h-4 w-4" />
                            {action.label} (+{action.points})
                        </Button>
                    ))}
                    <Button onClick={handleCallFunction} disabled={functionLoading}>
                        <Wand2 className="mr-2 h-4 w-4" />
                        Test Cloud Function
                    </Button>
                </CardContent>
            </Card>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>A log of all your point activities.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Points</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTransactions.length > 0 ? (
                  sortedTransactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>
                        <Badge variant={tx.type === "earn" ? "default" : "destructive"} className={tx.type === 'earn' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'}>
                          {tx.type === "earn" ? (
                            <ArrowUpCircle className="mr-2 h-4 w-4" />
                          ) : (
                            <ArrowDownCircle className="mr-2 h-4 w-4" />
                          )}
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">{tx.description.replace('_', ' ')}</TableCell>
                      <TableCell className={`text-right font-semibold ${tx.type === "earn" ? "text-green-600" : "text-red-600"}`}>
                        {tx.type === "earn" ? "+" : "-"}
                        {tx.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">{format(parseISO(tx.date), "PPp")}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center h-24">
                      No transactions yet. Start participating to earn points!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
