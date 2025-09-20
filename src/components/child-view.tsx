"use client";

import { useState } from 'react';
import type { User, Transaction, Post, Comment as CommentType } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Award } from "lucide-react";
import { motion } from 'framer-motion';
import PostsFeed from './posts-feed';
import { users } from '@/lib/data';

interface ChildViewProps {
  child: User;
}

const StoryReel = () => {
    // Show users who are not parents
    const storyUsers = users.filter(u => !u.isParent);
    return (
        <Card>
            <CardContent className="p-4">
                 <div className="flex space-x-4 overflow-x-auto pb-2">
                    {storyUsers.map(user => (
                        <div key={user.userId} className="flex flex-col items-center space-y-1 flex-shrink-0">
                            <div className="relative">
                                <Avatar className="h-16 w-16 border-2 border-primary">
                                    <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person story" />
                                    <AvatarFallback>{user.name.split(" ").map(n=>n[0]).join('')}</AvatarFallback>
                                </Avatar>
                            </div>
                            <span className="text-xs text-muted-foreground w-16 truncate text-center">{user.name}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

export default function ChildView({ child }: ChildViewProps) {
  const [userState, setUserState] = useState(child);

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <StoryReel />
      </motion.div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <PostsFeed />
        </div>
        <div className="lg:col-span-1 space-y-6">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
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
             <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Profile Info</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                        <p><strong>School:</strong> {userState.school}</p>
                        <p><strong>Grade:</strong> {userState.grade}</p>
                        <p><strong>Location:</strong> {userState.location}</p>
                        {userState.isParentalVerified ? (
                            <Badge variant="default" className="bg-green-500 hover:bg-green-600 mt-2">Verified by Parent</Badge>
                        ) : (
                            <Badge variant="destructive" className="mt-2">Not Verified</Badge>
                        )}
                    </CardContent>
                </Card>
            </motion.div>
        </div>
      </div>
    </div>
  );
}
