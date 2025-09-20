"use client";

import { useState } from 'react';
import type { User, Transaction } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Award, BookOpen, Gamepad2, MessageSquare, PlusCircle } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

interface ChildViewProps {
  child: User;
}

const actions = [
    { source: 'quiz', points: 50, icon: BookOpen, label: 'Complete a Quiz' },
    { source: 'game', points: 30, icon: Gamepad2, label: 'Play a Game' },
    { source: 'post', points: 20, icon: MessageSquare, label: 'Create a Post' },
]

export default function ChildView({ child }: ChildViewProps) {
  const [userState, setUserState] = useState(child);
  const { toast } = useToast();

  const handleEarnPoints = (source: string, points: number) => {
    const newTransaction: Transaction = {
        type: 'earn',
        source,
        points,
        timestamp: new Date().toISOString()
    };

    setUserState(prevState => ({
        ...prevState,
        knowledgePoints: prevState.knowledgePoints + points,
        wallet: {
            ...prevState.wallet,
            earned: prevState.wallet.earned + points,
            transactionHistory: [newTransaction, ...prevState.wallet.transactionHistory]
        }
    }));

    toast({
        title: "Points Earned!",
        description: `You've earned ${points} points for completing a ${source}.`,
    });
  }

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
            <CardHeader className="flex flex-row items-center gap-4">
                <Avatar className="h-20 w-20 border-2 border-primary">
                    <AvatarImage src={userState.avatarUrl} alt={userState.name} data-ai-hint="child portrait" />
                    <AvatarFallback>{userState.name.split(" ").map(n=>n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                    <CardTitle className="text-2xl">Welcome, {userState.name}!</CardTitle>
                    <CardDescription>Keep up the great work. Here's your progress.</CardDescription>
                </div>
            </CardHeader>
        </Card>
      </motion.div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Knowledge Points</CardTitle>
                    <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-primary">{userState.knowledgePoints.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">Total points accumulated</p>
                </CardContent>
            </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Profile Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                    <p><strong>School:</strong> {userState.school}</p>
                    <p><strong>Grade:</strong> {userState.grade}</p>
                    <p><strong>Location:</strong> {userState.location}</p>
                </CardContent>
            </Card>
        </motion.div>
         <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">Parental Verification</CardTitle>
                </CardHeader>
                <CardContent>
                    {userState.isParentalVerified ? (
                        <Badge variant="default" className="bg-green-500 hover:bg-green-600">Verified</Badge>
                    ) : (
                        <Badge variant="destructive">Not Verified</Badge>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">Your parent can see your activity.</p>
                </CardContent>
            </Card>
        </motion.div>
      </div>
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card>
            <CardHeader>
                <CardTitle>Earn More Points</CardTitle>
                <CardDescription>Simulate earning points by completing activities.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {actions.map((action, index) => (
                    <Button key={index} variant="outline" className="justify-start gap-4 h-12" onClick={() => handleEarnPoints(action.source, action.points)}>
                        <action.icon className="h-5 w-5 text-primary" />
                        <div className="text-left">
                            <p className="font-semibold">{action.label}</p>
                            <p className="text-xs text-muted-foreground">+{action.points} points</p>
                        </div>
                    </Button>
                ))}
            </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
