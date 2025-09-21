
import { Suspense } from "react";
import { PostCard } from "./post-card";
import PostsFeed from "./posts-feed";
import { getPosts } from "@/lib/services/posts";
import { auth } from "@/lib/firebase/client-app";
import { getUserProfile } from "@/lib/services/users";

async function FollowingPosts() {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return <PostsFeed initialPosts={[]} feedType="following" />;

    const user = await getUserProfile(firebaseUser.uid);
    if (!user) return <PostsFeed initialPosts={[]} feedType="following" />;
    
    const posts = await getPosts({
        feedType: 'following',
        userId: user.id,
        following: user.following,
    });

    return <PostsFeed initialPosts={posts} feedType="following" />;
}

export function FollowingFeed() {
    return (
         <Suspense fallback={
            <div className="space-y-4">
                <PostCard.Skeleton />
                <PostCard.Skeleton />
            </div>
        }>
            <FollowingPosts />
        </Suspense>
    );
}
