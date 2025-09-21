
import { Suspense } from "react";
import { PostCard } from "./post-card";
import PostsFeed from "./posts-feed";

export function FollowingFeed() {
    return (
         <Suspense fallback={
            <div className="space-y-4">
                <PostCard.Skeleton />
                <PostCard.Skeleton />
            </div>
        }>
            <PostsFeed feedType="following" />
        </Suspense>
    );
}
