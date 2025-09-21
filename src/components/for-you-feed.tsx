
'use client';

import { useState, useEffect } from "react";
import { PostCard, PostCardSkeleton } from "./post-card";
import PostsFeed from "./posts-feed";
import { getPosts } from "@/lib/services/posts";
import { useAuth } from "@/hooks/use-auth";
import type { Post } from "@/lib/types";

export function ForYouFeed() {
    const { user } = useAuth();
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchForYouPosts = async () => {
            setLoading(true);
            try {
                const forYouPosts = await getPosts({
                    feedType: 'for-you',
                    userId: user.id,
                    following: user.following,
                    interests: [...(user.subjects || []), ...user.sports],
                });
                setPosts(forYouPosts);
            } catch (error) {
                console.error("Failed to fetch 'For You' posts:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchForYouPosts();
    }, [user]);

    if (loading) {
        return (
            <div className="space-y-4">
                <PostCardSkeleton />
                <PostCardSkeleton />
            </div>
        );
    }

    return <PostsFeed initialPosts={posts} feedType="for-you" />;
}
