"use client";

import { useCurrentUser } from "@/hooks/use-current-user";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ShieldAlert, BookText, Gamepad2, Users, Heart, Award } from "lucide-react";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";

export default function ProfilePage() {
  const { currentUser } = useCurrentUser();

  if (!currentUser) return null;

  const interests = ["Coding", "Art", "Science", "Music"]; // Mock data

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardHeader className="flex flex-col items-center text-center gap-4 p-6 sm:flex-row sm:text-left">
            <Avatar className="h-24 w-24 border-4 border-primary">
              <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} data-ai-hint="person portrait" />
              <AvatarFallback className="text-3xl">
                {currentUser.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle className="text-3xl">{currentUser.name}</CardTitle>
              <CardDescription className="text-lg">{currentUser.email}</CardDescription>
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
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>School:</strong> {currentUser.school}</div>
                  <div><strong>Grade:</strong> {currentUser.grade}</div>
                  <div><strong>Location:</strong> {currentUser.location}</div>
                  <div><strong>Age:</strong> {currentUser.age}</div>
                  <div><strong>Gender:</strong> {currentUser.gender}</div>
                </div>
                 <div>
                    <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Parental Control</h4>
                    {currentUser.isParentalVerified ? (
                        <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                        <CheckCircle className="mr-2 h-4 w-4" /> Verified by Parent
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
                        {interests.map(interest => <Badge key={interest} variant="secondary">{interest}</Badge>)}
                    </div>
                 </div>
              </CardContent>
            </Card>
           </motion.div>
        </div>
        <div className="lg:col-span-1 space-y-8">
             <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Knowledge Points</CardTitle>
                        <Award className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold text-primary">{currentUser.knowledgePoints.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">Total points available</p>
                        <div className="mt-4">
                            <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                <span>Earned: {currentUser.wallet.earned.toLocaleString()}</span>
                                <span>Redeemed: {currentUser.wallet.redeemed.toLocaleString()}</span>
                            </div>
                            <Progress value={(currentUser.knowledgePoints / (currentUser.wallet.earned || 1)) * 100} />
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                 <Card>
                    <CardHeader>
                        <CardTitle>Activity Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                        <Badge variant="outline"><BookText className="mr-1 h-3 w-3" /> Quizzes</Badge>
                        <Badge variant="outline"><Gamepad2 className="mr-1 h-3 w-3" /> Games</Badge>
                        <Badge variant="outline"><Users className="mr-1 h-3 w-3" /> Study Rooms</Badge>
                        <Badge variant="outline"><Heart className="mr-1 h-3 w-3" /> Engagement</Badge>
                    </CardContent>
                 </Card>
            </motion.div>
        </div>
      </div>
    </div>
  );
}
