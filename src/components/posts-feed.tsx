
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { Post } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { PostCard } from "./post-card";
import { likePost, addComment, reportPost, deletePost, updatePost, createPost } from "@/lib/services/posts";
import { motion, AnimatePresence } from "framer-motion";
import { awardPoints } from "@/lib/points";
import { pointsConfig } from "@/lib/data";
import { Dialog } from "./ui/dialog";
import { CreatePostDialog } from "./create-post-dialog";

interface PostsFeedProps {
  initialPosts: Post[];
  feedType: 'for-you' | 'trending' | 'following' | 'subject' | 'user';
  subject?: string;
}

export default function PostsFeed({ initialPosts, feedType, subject }: PostsFeedProps) {
    const { user, setUser } = useAuth();
    const { toast } = useToast();
    const [posts, setPosts] = useState<Post[]>(initialPosts);
    const [isSharePostDialogOpen, setSharePostDialogOpen] = useState(false);
    const [shareText, setShareText] = useState('');
    const [initialShareSubject, setInitialShareSubject] = useState<string | undefined>(undefined);

    useEffect(() => {
        setPosts(initialPosts);
    }, [initialPosts]);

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
            const updatedUser = await awardPoints(user.id, basePoints, `commenting on post ${postId}`);
            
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
            setPosts(prevPosts => prevPosts.filter(p => p.id !== postId));
            toast({
                title: 'Post Reported',
                description: 'The post has been removed from your feed and submitted for review.',
            });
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

    const handleSharePost = (post: Post) => {
        const text = `Check out this post from @${post.authorInfo.sudoName}: "${post.content.substring(0, 50)}..."\n\n#EduVerseShare`;
        setShareText(text);
        setInitialShareSubject(post.subject);
        setSharePostDialogOpen(true);
    };

    const handleCreateSharePost = async (postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>) => {
        if (!user) return;
        try {
            const newPost = await createPost(postData, user);
            setPosts(prev => [newPost, ...prev]);
            toast({
                title: 'Shared to Feed!',
                description: 'Your post has been shared.',
            });
        } catch (e) {
            toast({
                variant: 'destructive',
                title: 'Failed to share',
                description: 'Could not share the post to the feed.',
            });
        }
        setSharePostDialogOpen(false);
    };


    if (posts.length === 0) {
        return (
            <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">No posts to show here yet.</p>
                {feedType === 'following' && <p className="text-sm text-muted-foreground">Follow people to see their posts!</p>}
            </div>
        )
    }

    return (
         <Dialog open={isSharePostDialogOpen} onOpenChange={setSharePostDialogOpen}>
            <div className="space-y-6">
                <AnimatePresence>
                    {posts.map(post => (
                        <motion.div key={post.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                           <PostCard 
                                post={post}
                                onLike={handleLikePost}
                                onComment={handleAddComment}
                                onReport={handleReportPost}
                                onDelete={handleDeletePost}
                                onUpdate={handleUpdatePost}
                                onShare={handleSharePost}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            <CreatePostDialog
                postType="qa"
                onCreatePost={handleCreateSharePost}
                initialContent={shareText}
                initialSubject={initialShareSubject}
                onClose={() => setSharePostDialogOpen(false)}
            />
        </Dialog>
    );
}
