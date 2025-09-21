
'use client';

import { getPosts } from "@/lib/services/posts";
import PostsFeed from "./posts-feed";
import { useEffect, useState } from "react";
import { Post } from "@/lib/types";
import { PostCard } from "./post-card";

export default function TrendingPosts({ subjectFilter }: { subjectFilter: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrendingPosts = async () => {
      setLoading(true);
      try {
        const trendingPosts = await getPosts({
          feedType: 'trending',
          subject: subjectFilter === 'All' ? undefined : subjectFilter,
        });
        setPosts(trendingPosts);
      } catch (error) {
        console.error("Failed to fetch trending posts:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrendingPosts();
  }, [subjectFilter]);
  
  if (loading) {
    return (
        <div className="space-y-4">
            <PostCard.Skeleton />
            <PostCard.Skeleton />
        </div>
    );
  }

  return <PostsFeed initialPosts={posts} feedType='trending' subject={subjectFilter} />;
}
