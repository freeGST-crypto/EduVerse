
'use client';

import { Card, CardContent } from "@/components/ui/card";
import { users, stories as allStories } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { useMemo, useState, useEffect } from "react";
import { StoryReel as StoryReelType, Post, Story } from "@/lib/types";
import { PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogTrigger } from "./ui/dialog";
import { CreatePostDialog } from "./create-post-dialog";
import { useToast } from "@/hooks/use-toast";
import { createStory, getRecentStories } from "@/lib/services/stories";


export const StoryReel = () => {
    const { user: currentUser } = useAuth();
    const { toast } = useToast();
    const [isCreatePostDialogOpen, setCreatePostDialogOpen] = useState(false);
    const [stories, setStories] = useState<Story[]>([]);
    
    useEffect(() => {
        const fetchStories = async () => {
            const recentStories = await getRecentStories();
            setStories(recentStories);
        };
        fetchStories();
    }, []);
    
    const storyReels = useMemo(() => {
        const reels: { [key: string]: StoryReelType } = {};

        stories.forEach(story => {
            if (!reels[story.userId]) {
                reels[story.userId] = {
                    id: story.userId,
                    userId: story.userId,
                    username: story.username,
                    avatar: story.userAvatar,
                    stories: [],
                    updatedAt: story.createdAt as any,
                };
            }
            reels[story.userId].stories.push(story);
            if (new Date(story.createdAt as Date) > new Date(reels[story.userId].updatedAt as any)) {
                reels[story.userId].updatedAt = story.createdAt as any;
            }
        });
        
        return Object.values(reels).sort((a,b) => new Date(b.updatedAt as any).getTime() - new Date(a.updatedAt as any).getTime());

    }, [stories]);

    const handleCreatePost = async (postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>) => {
        if (!currentUser) return;
        try {
            const newStory = await createStory(postData, currentUser);
            setStories(prev => [newStory, ...prev]);
            toast({
                title: 'Story Posted!',
                description: `You've earned coins for your new story.`
            });
        } catch (error) {
             toast({
              title: 'Post Creation Failed',
              description: 'There was an error creating your post.',
              variant: 'destructive'
          });
        }
        setCreatePostDialogOpen(false);
    }

    if (!currentUser) return null;

    return (
        <Dialog open={isCreatePostDialogOpen} onOpenChange={setCreatePostDialogOpen}>
            <Card>
                <CardContent className="p-4">
                    <div className="flex space-x-4 overflow-x-auto pb-2">
                        {/* Add your own story */}
                        <DialogTrigger asChild>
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
                        </DialogTrigger>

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
            <CreatePostDialog
                postType='video'
                onCreatePost={handleCreatePost}
                initialSubject="Entertainment"
                onClose={() => setCreatePostDialogOpen(false)}
            />
        </Dialog>
    )
}
