
import PostsFeed from "@/components/posts-feed";
import { getPosts } from "@/lib/services/posts";
import { PostCardSkeleton } from "@/components/post-card";
import { Suspense } from "react";

async function TrendingFeed() {
    const posts = await getPosts({ feedType: 'trending' });
    return <PostsFeed initialPosts={posts} feedType="trending" />;
}

export default function PostsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Community Feed</h1>
        <p className="text-muted-foreground">
          Connect with others, share your thoughts, and earn points!
        </p>
      </div>
      <div>
        <Suspense fallback={
            <div className="space-y-4">
                <PostCardSkeleton />
                <PostCardSkeleton />
            </div>
        }>
            <TrendingFeed />
        </Suspense>
      </div>
    </div>
  );
}
