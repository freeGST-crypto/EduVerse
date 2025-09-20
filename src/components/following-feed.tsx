
"use client";

import PostsFeed from "./posts-feed";
import type { Post } from '@/lib/types';

interface FollowingFeedProps {
    posts: Post[];
}

export function FollowingFeed({ posts }: FollowingFeedProps) {
    return <PostsFeed feedType="following" />;
}
