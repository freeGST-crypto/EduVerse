
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getPosts, likePost, addComment } from '@/lib/services/posts';
import type { Post } from '@/lib/types';
import { PostCard } from '@/components/post-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function SubjectFeedPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const params = useParams();
    const subject = typeof params.subject === 'string' ? params.subject.replace('-', ' & ').replace('%20', ' ') : '';

    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            if (!subject) return;
            try {
                setLoading(true);
                const allPosts = await getPosts();
                const subjectPosts = allPosts.filter(post => 
                    post.subject.toLowerCase() === subject.toLowerCase()
                );
                setPosts(subjectPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
            } catch (error) {
                console.error("Failed to fetch subject feed", error);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: `Could not load feed for ${subject}.`
                });
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, [subject, toast]);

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
                <h1 className="text-3xl font-bold capitalize">{subject}</h1>
                <PostCard.Skeleton />
                <PostCard.Skeleton />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold capitalize">{subject}</h1>
                <p className="text-muted-foreground">Posts and Q&A related to {subject}.</p>
            </div>
            <div className="space-y-4">
                {posts.length > 0 ? (
                    posts.map(post => (
                        <PostCard key={post.id} post={post} onLike={handleLikePost} onComment={handleAddComment} />
                    ))
                ) : (
                    <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
                        <p className="text-muted-foreground">No posts found for {subject} yet.</p>
                        <p className="text-sm text-muted-foreground">Be the first to ask a question!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
