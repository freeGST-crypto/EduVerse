"use client";

import type { User } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <StoryReel />
      </motion.div>
      
      <div className="w-full">
        <PostsFeed />
      </div>
    </div>
  );
}
