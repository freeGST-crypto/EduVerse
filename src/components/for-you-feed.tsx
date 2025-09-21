
"use client";
import { Suspense } from "react";
import { PostCard } from "./post-card";
import PostsFeed from "./posts-feed";

export function ForYouFeed() {
    return (
        <Suspense fallback={
            <div className="space-y-4">
                <PostCard.Skeleton />
                <PostCard.Skeleton />
            </div>
        }>
            <PostsFeed feedType="for-you" />
        </Suspense>
    );
}
