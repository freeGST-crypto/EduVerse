
import { getPosts } from "@/lib/services/posts";
import PostsFeed from "./posts-feed";

export default async function TrendingPosts({ subjectFilter }: { subjectFilter: string }) {
  const trendingPosts = await getPosts({
    feedType: 'trending',
    subject: subjectFilter === 'All' ? undefined : subjectFilter,
  });

  return <PostsFeed initialPosts={trendingPosts} feedType='trending' subject={subjectFilter} />;
}
