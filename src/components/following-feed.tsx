
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getPosts, likePost, addComment } from '@/lib/services/posts';
import type { Post } from '@/lib/types';
import { PostCard } from './post-card';
import { Skeleton } from './ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Button } from './ui/button';
import Link from 'next/link';

export function FollowingFeed() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            if (!user) return;
            try {
                setLoading(true);
                const allPosts = await getPosts();
                // Filter posts from users the current user is following
                const followingPosts = allPosts
                    .filter(post => user.following.includes(post.authorId))
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
                setPosts(followingPosts);
            } catch (error) {
                console.error("Failed to fetch following feed", error);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Could not load your following feed.'
                });
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, [user, toast]);

    const handleLikePost = async (postId: string) => {
        if (!user) return;
        await likePost(postId, user.id);
    };

     const handleAddComment = async (postId: string, text: string) => {
        if (!user) return;
        const newComment = await addComment(postId, user.id, text);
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
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <PostCard.Skeleton />
            </div>
        );
    }
    
    if (posts.length === 0) {
        return (
            <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">You are not following anyone yet.</p>
                <Button variant="link" asChild>
                    <Link href="/dashboard/explore">Find people to follow</Link>
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {posts.map(post => (
                <PostCard key={post.id} post={post} onLike={handleLikePost} onComment={handleAddComment} />
            ))}
        </div>
    )
}
