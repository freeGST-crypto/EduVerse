
"use client";

import { useAuth } from "@/hooks/use-auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ShieldAlert, BookText, Gamepad2, Users, Heart, Award, GraduationCap, School } from "lucide-react";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";

export default function ProfilePage() {
  const { user: currentUser } = useAuth();

  if (!currentUser) {
    return null;
  }

  const totalPoints = currentUser.coins;
  const earned = currentUser.transactions?.filter(t => t.type === 'earn').reduce((acc, t) => acc + t.amount, 0) || totalPoints;
  const redeemed = earned - totalPoints;

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardHeader className="flex flex-col items-center text-center gap-4 p-6 sm:flex-row sm:text-left">
            <Avatar className="h-24 w-24 border-4 border-primary">
              <AvatarImage src={currentUser.avatar} alt={currentUser.name} data-ai-hint="person portrait" />
              <AvatarFallback className="text-3xl">
                {currentUser.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle className="text-3xl font-bold text-primary">{currentUser.sudoName}</CardTitle>
              <CardDescription className="text-lg">{currentUser.name} ({currentUser.email})</CardDescription>
              <div className="flex items-center justify-center sm:justify-start gap-4 mt-2 text-muted-foreground text-sm">
                <div className="flex items-center gap-1">
                    <School className="h-4 w-4" />
                    <span>{currentUser.school}</span>
                </div>
                 <div className="flex items-center gap-1">
                    <GraduationCap className="h-4 w-4" />
                    <span>Class {currentUser.class}</span>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
           <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader>
                <CardTitle>Profile Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentUser.bio && (
                    <div>
                        <h4 className="font-semibold mb-2 text-sm text-muted-foreground">About Me</h4>
                        <p className="text-sm italic text-foreground/80">{currentUser.bio}</p>
                    </div>
                )}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>Syllabus/Stream:</strong> {currentUser.syllabus}</div>
                  <div><strong>Area:</strong> {currentUser.area}</div>
                  <div><strong>Role:</strong> <span className="capitalize">{currentUser.role}</span></div>
                  <div><strong>Willing to Tutor:</strong> {currentUser.willing_to_tutor ? 'Yes' : 'No'}</div>
                   <div>
                    <h4 className="font-semibold mb-2">Medium:</h4>
                    <div className="flex flex-wrap gap-2">
                        {currentUser.languages.map(lang => <Badge key={lang} variant="secondary">{lang}</Badge>)}
                    </div>
                 </div>
                </div>
                 <div>
                    <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Parental Control</h4>
                    {currentUser.isParentalVerified ? (
                        <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                        <CheckCircle className="mr-2 h-4 w-4" /> Verified
                        </Badge>
                    ) : (
                        <Badge variant="destructive">
                        <ShieldAlert className="mr-2 h-4 w-4" /> Not Verified
                        </Badge>
                    )}
                 </div>
                 <div>
                    <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Interests</h4>
                    <div className="flex flex-wrap gap-2">
                        {currentUser.sports.map(interest => <Badge key={interest} variant="secondary">{interest}</Badge>)}
                    </div>
                 </div>
              </CardContent>
            </Card>
           </motion.div>
        </div>
        <div className="lg:col-span-1 space-y-8">
             <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Link href="/dashboard/wallet">
                    <Card className="hover:bg-muted/50 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Knowledge Coins</CardTitle>
                            <Award className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-bold text-primary">{totalPoints.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground">Total points available</p>
                            <div className="mt-4">
                                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                    <span>Earned: {earned.toLocaleString()}</span>
                                    <span>Redeemed: {redeemed.toLocaleString()}</span>
                                </div>
                                <Progress value={(totalPoints / (earned || 1)) * 100} />
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                 <Card>
                    <CardHeader>
                        <CardTitle>Activity Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                        <Link href="/dashboard/games"><Badge variant="outline" className="cursor-pointer hover:bg-accent"><BookText className="mr-1 h-3 w-3" /> Quizzes</Badge></Link>
                        <Link href="/dashboard/games"><Badge variant="outline" className="cursor-pointer hover:bg-accent"><Gamepad2 className="mr-1 h-3 w-3" /> Games</Badge></Link>
                        <Link href="/dashboard/study-rooms"><Badge variant="outline" className="cursor-pointer hover:bg-accent"><Users className="mr-1 h-3 w-3" /> Study Rooms</Badge></Link>
                        <Link href="/dashboard/posts"><Badge variant="outline" className="cursor-pointer hover:bg-accent"><Heart className="mr-1 h-3 w-3" /> Engagement</Badge></Link>
                    </CardContent>
                 </Card>
            </motion.div>
        </div>
      </div>
    </div>
  );
}

    