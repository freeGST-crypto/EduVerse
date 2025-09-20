
import PostsFeed from "@/components/posts-feed";

export default function PostsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Community Feed</h1>
        <p className="text-muted-foreground">
          Connect with others, share your thoughts, and earn points!
        </p>
      </div>
      <div className="max-w-2xl mx-auto">
        <PostsFeed feedType="trending" />
      </div>
    </div>
  );
}
