"use client";

import { useState } from "react";
import type { User } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ShieldAlert, BookOpen, Gamepad2, Users, Heart, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";

interface ParentViewProps {
  parent: User;
  childrenData: User[];
}

export default function ParentView({ parent, childrenData }: ParentViewProps) {
  const [children, setChildren] = useState(childrenData);
  const { toast } = useToast();

  const handleVerification = (childId: string) => {
    setChildren(
      children.map((child) =>
        child.id === childId ? { ...child, parental_controls: { ...child.parental_controls, history_enabled: true } } : child
      )
    );
    const child = children.find(c => c.id === childId);
    toast({
      title: "Verification Successful",
      description: `${child?.name || 'Child'}'s account has been verified.`,
    });
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Welcome, {parent.name}!</CardTitle>
            <CardDescription>
              Here's an overview of your children's activity and spending on EduVerse.
            </CardDescription>
          </CardHeader>
        </Card>
      </motion.div>
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        <AnimatePresence>
          {children.map((child, index) => {
            const totalPoints = child.coins;
            const earned = child.transactions?.filter(t => t.type === 'earn').reduce((acc, t) => acc + t.amount, 0) || totalPoints;
            const redeemed = earned - totalPoints;

            return (
                <motion.div
                key={child.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                <Card className="flex flex-col h-full">
                    <CardHeader className="flex flex-row items-center gap-4">
                    <Avatar className="h-16 w-16 border">
                        <AvatarImage src={child.avatar} alt={child.name} data-ai-hint="child portrait" />
                        <AvatarFallback>{child.name.split(" ").map(n=>n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <CardTitle>{child.name}</CardTitle>
                        <CardDescription>{child.school}, Class {child.class}</CardDescription>
                    </div>
                    {child.parental_controls.history_enabled ? (
                        <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                        <CheckCircle className="mr-2 h-4 w-4" /> Verified
                        </Badge>
                    ) : (
                        <Badge variant="destructive">
                        <ShieldAlert className="mr-2 h-4 w-4" /> Unverified
                        </Badge>
                    )}
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                           <CardTitle className="text-sm font-medium">Knowledge Points Wallet</CardTitle>
                           <Wallet className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-primary">{totalPoints.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground">Available to spend</p>
                             <div className="mt-4">
                                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                    <span>Earned: {earned.toLocaleString()}</span>
                                    <span>Redeemed: {redeemed.toLocaleString()}</span>
                                </div>
                                <Progress value={(totalPoints / (earned || 1)) * 100} />
                            </div>
                        </CardContent>
                    </Card>
                    <div>
                        <h4 className="font-semibold mb-2 text-muted-foreground">Recent Activity</h4>
                        <div className="flex flex-wrap gap-2">
                        <Badge variant="outline"><BookOpen className="mr-1 h-3 w-3" /> Quizzes</Badge>
                        <Badge variant="outline"><Gamepad2 className="mr-1 h-3 w-3" /> Games</Badge>
                        <Badge variant="outline"><Users className="mr-1 h-3 w-3" /> Study Rooms</Badge>
                        <Badge variant="outline"><Heart className="mr-1 h-3 w-3" /> Engagement</Badge>
                        </div>
                    </div>
                    </CardContent>
                    <CardFooter>
                    {!child.parental_controls.history_enabled && (
                        <Button
                        onClick={() => handleVerification(child.id)}
                        className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                        >
                        <CheckCircle className="mr-2 h-4 w-4" /> Verify Now
                        </Button>
                    )}
                    </CardFooter>
                </Card>
                </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
