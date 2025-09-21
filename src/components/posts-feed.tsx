
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { Post } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { PostCard } from "./post-card";
import { getPosts, likePost, addComment, reportPost, deletePost, updatePost } from "@/lib/services/posts";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "./ui/skeleton";
import { awardPoints } from "@/lib/points";
import { pointsConfig } from "@/lib/data";

type FeedType = 'for-you' | 'trending' | 'following' | 'subject';

interface PostsFeedProps {
  feedType?: FeedType;
  subject?: string;
}

export default function PostsFeed({ feedType = 'trending', subject }: PostsFeedProps) {
    const { user, authLoading, setUser } = useAuth();
    const { toast } = useToast();
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            if (!user) return;
            try {
                setLoading(true);
                const fetchedPosts = await getPosts({
                    feedType: feedType,
                    userId: user.id,
                    following: user.following,
                    interests: [...(user.subjects || []), ...user.sports],
                    subject: subject,
                });
                setPosts(fetchedPosts);
            } catch (error) {
                console.error("Failed to fetch posts", error);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Could not load the feed.'
                });
            } finally {
                setLoading(false);
            }
        };

        if (!authLoading) {
            fetchPosts();
        }
    }, [user, authLoading, feedType, subject, toast]);

    const handleLikePost = async (postId: string) => {
        if (!user) return;
        await likePost(postId, user.id);
        
        setPosts(prevPosts => prevPosts.map(p => {
            if (p.id === postId) {
                const isLiked = Array.isArray(p.likes) && p.likes.includes(user.id);
                return { 
                    ...p, 
                    likes: isLiked 
                        ? (p.likes as string[]).filter((id: string) => id !== user.id) 
                        : [...(Array.isArray(p.likes) ? p.likes : []), user.id]
                };
            }
            return p;
        }));
    };

     const handleAddComment = async (postId: string, text: string) => {
        if (!user || !setUser) return;
        
        try {
            const newComment = await addComment(postId, user.id, text);
            if (newComment.isFlagged) {
                toast({
                    variant: 'destructive',
                    title: 'Comment Under Review',
                    description: 'Your comment has been flagged for potentially harmful content and is now under review.',
                });
                return;
            }

            const basePoints = pointsConfig.answerQuestion;
            // The awardPoints function is a simulation and needs to be replaced by a real backend call.
            // For now, it updates a local version of users.
            const updatedUser = awardPoints(user.id, basePoints, `commenting on post ${postId}`);
            
            // To see the change reflected in the UI, we must update the auth context's user state.
            setUser(updatedUser);

            setPosts(prevPosts => prevPosts.map(p => {
                if (p.id === postId) {
                    return {
                        ...p,
                        comments: [...(p.comments || []), newComment],
                        commentsCount: (p.commentsCount || 0) + 1,
                    }
                }
                return p;
            }));
            toast({ title: 'Comment posted!', description: `You earned ${basePoints} points!` });

        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error Posting Comment',
                description: 'Could not post your comment at this time.',
            });
        }
    };

    const handleReportPost = async (postId: string) => {
        if (!user) return;
        const success = await reportPost(postId, user.id);
        if (success) {
            // Optimistically update UI
             const reportedPost = posts.find(p => p.id === postId);
            if (reportedPost) {
                reportedPost.isFlagged = true;
                setPosts([...posts]); // Trigger re-render
            }
        }
    };

    const handleDeletePost = async (postId: string) => {
        await deletePost(postId);
        setPosts(prevPosts => prevPosts.filter(p => p.id !== postId));
    };

    const handleUpdatePost = async (updatedPost: Post) => {
        const result = await updatePost(updatedPost);
        setPosts(prevPosts => prevPosts.map(p => p.id === result.id ? result : p));
    };


    if (loading || authLoading) {
      return (
        <div className="space-y-4">
          <PostCard.Skeleton />
          <PostCard.Skeleton />
        </div>
      );
    }
    
    if (posts.filter(p => !p.isFlagged).length === 0) {
        return (
            <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">No posts to show here yet.</p>
                {feedType === 'following' && <p className="text-sm text-muted-foreground">Follow people to see their posts!</p>}
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <AnimatePresence>
                {posts.filter(p => !p.isFlagged).map(post => (
                    <motion.div key={post.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                       <PostCard 
                            post={post}
                            onLike={handleLikePost}
                            onComment={handleAddComment}
                            onReport={handleReportPost}
                            onDelete={handleDeletePost}
                            onUpdate={handleUpdatePost}
                        />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
