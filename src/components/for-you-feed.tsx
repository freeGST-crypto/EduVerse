
import { Suspense } from "react";
import { PostCard } from "./post-card";
import PostsFeed from "./posts-feed";
import { getPosts } from "@/lib/services/posts";
import { auth } from "@/lib/firebase/client-app";
import { getUserProfile } from "@/lib/services/users";


async function ForYouPosts() {
    // This is a simplified way to get the current user on the server.
    // In a real app, you might use a more robust session management solution.
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return <PostsFeed initialPosts={[]} feedType="for-you" />;

    const user = await getUserProfile(firebaseUser.uid);
    if (!user) return <PostsFeed initialPosts={[]} feedType="for-you" />;

    const posts = await getPosts({
        feedType: 'for-you',
        userId: user.id,
        following: user.following,
        interests: [...(user.subjects || []), ...user.sports],
    });
    return <PostsFeed initialPosts={posts} feedType="for-you" />;
}


export function ForYouFeed() {
    return (
        <Suspense fallback={
            <div className="space-y-4">
                <PostCard.Skeleton />
                <PostCard.Skeleton />
            </div>
        }>
            <ForYouPosts />
        </Suspense>
    );
}
