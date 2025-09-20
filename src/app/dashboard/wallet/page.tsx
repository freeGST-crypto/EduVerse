"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { User, Transaction } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowDownCircle, ArrowUpCircle, BookOpen, Gamepad2, MessageSquare } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const earningActions = [
    { source: 'quiz', points: 50, icon: BookOpen, label: 'Complete a Quiz' },
    { source: 'game', points: 30, icon: Gamepad2, label: 'Play a Game' },
    { source: 'post', points: 20, icon: MessageSquare, label: 'Create a Post' },
];

export default function WalletPage() {
  const { user } = useAuth();
  const [userState, setUserState] = useState<User | null>(user);
  const { toast } = useToast();

  const handleEarnPoints = (source: string, points: number) => {
    if (!userState) return;

    const newTransaction: Transaction = {
        id: `tx_${Date.now()}`,
        type: 'earn',
        description: source,
        amount: points,
        date: new Date().toISOString()
    };
    
    const updatedUser = {
        ...userState,
        coins: userState.coins + points,
        transactions: [newTransaction, ...userState.transactions]
    };
    setUserState(updatedUser);

    toast({
        title: "Points Earned!",
        description: `You've earned ${points} points.`,
    });
  };

  if (!userState) return null;

  const earned = userState.transactions.filter(t => t.type === 'earn').reduce((acc, t) => acc + t.amount, 0);
  const spent = userState.transactions.filter(t => t.type === 'spend').reduce((acc, t) => acc + t.amount, 0);

  const sortedTransactions = [...userState.transactions].sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold">My Wallet</h1>
        <p className="text-muted-foreground">Track your points and transaction history.</p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Earned</CardTitle>
            <CardDescription>All points you've ever earned.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-500">{earned.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Spent</CardTitle>
            <CardDescription>All points you've spent.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-red-500">{spent.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle>Current Balance</CardTitle>
            <CardDescription className="text-primary-foreground/80">Your available knowledge points.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{userState.coins.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {userState.role !== 'parent' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card>
                <CardHeader>
                    <CardTitle>Simulate Earning Points</CardTitle>
                    <CardDescription>Click an action to add points to your wallet.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                    {earningActions.map(action => (
                        <Button key={action.source} variant="outline" onClick={() => handleEarnPoints(action.source, action.points)}>
                            <action.icon className="mr-2 h-4 w-4" />
                            {action.label} (+{action.points})
                        </Button>
                    ))}
                </CardContent>
            </Card>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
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
                  <TableHead>Source</TableHead>
                  <TableHead>Points</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTransactions.length > 0 ? (
                  sortedTransactions.map((tx, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Badge variant={tx.type === "earn" ? "default" : "destructive"} className={tx.type === 'earn' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                          {tx.type === "earn" ? (
                            <ArrowUpCircle className="mr-2 h-4 w-4" />
                          ) : (
                            <ArrowDownCircle className="mr-2 h-4 w-4" />
                          )}
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">{tx.description.replace('_', ' ')}</TableCell>
                      <TableCell className={`font-semibold ${tx.type === "earn" ? "text-green-600" : "text-red-600"}`}>
                        {tx.type === "earn" ? "+" : "-"}
                        {tx.amount.toLocaleString()}
                      </TableCell>
                      <TableCell>{format(parseISO(tx.date), "PPp")}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      No transactions yet.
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
