'use client';

import { Card, CardContent } from "@/components/ui/card";
import { users, stories as allStories } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { useMemo }from "react";
import { StoryReel as StoryReelType } from "@/lib/types";
import { PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export const StoryReel = () => {
    const { user: currentUser } = useAuth();
    
    const storyReels = useMemo(() => {
        const reels: { [key: string]: StoryReelType } = {};
        const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;

        allStories.forEach(story => {
            if (new Date(story.createdAt as Date).getTime() < twentyFourHoursAgo) return;

            if (!reels[story.userId]) {
                const user = users.find(u => u.id === story.userId);
                if (user) {
                    reels[story.userId] = {
                        id: user.id,
                        userId: user.id,
                        username: user.sudoName,
                        avatar: user.avatar,
                        stories: [],
                        updatedAt: story.createdAt as any,
                    };
                }
            }
            if (reels[story.userId]) {
                reels[story.userId].stories.push(story);
                if (new Date(story.createdAt as Date) > new Date(reels[story.userId].updatedAt as any)) {
                    reels[story.userId].updatedAt = story.createdAt as any;
                }
            }
        });
        
        return Object.values(reels).sort((a,b) => new Date(b.updatedAt as any).getTime() - new Date(a.updatedAt as any).getTime());

    }, []);

    if (!currentUser) return null;

    return (
        <Card>
            <CardContent className="p-4">
                 <div className="flex space-x-4 overflow-x-auto pb-2">
                    {/* Add your own story */}
                     <div className="flex flex-col items-center space-y-1 flex-shrink-0 cursor-pointer">
                        <div className="relative">
                            <Avatar className="h-16 w-16">
                                <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                                <AvatarFallback>{currentUser.name.split(" ").map(n=>n[0]).join('')}</AvatarFallback>
                            </Avatar>
                             <div className="absolute -bottom-1 -right-1 bg-background rounded-full">
                                <PlusCircle className="h-6 w-6 text-primary" />
                             </div>
                        </div>
                        <span className="text-xs text-muted-foreground w-16 truncate text-center">Your Story</span>
                    </div>

                    {/* Friends' stories */}
                    {storyReels.map(reel => {
                        const hasUnread = true; // Placeholder for unread logic
                        return (
                             <div key={reel.id} className="flex flex-col items-center space-y-1 flex-shrink-0 cursor-pointer">
                                <div className={cn("rounded-full p-1", hasUnread && "bg-gradient-to-tr from-yellow-400 to-fuchsia-600")}>
                                    <Avatar className="h-16 w-16 border-2 border-background">
                                        <AvatarImage src={reel.avatar} alt={reel.username} />
                                        <AvatarFallback>{reel.username.split(" ").map(n=>n[0]).join('')}</AvatarFallback>
                                    </Avatar>
                                </div>
                                <span className="text-xs text-muted-foreground w-16 truncate text-center">{reel.username}</span>
                            </div>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    )
}
