
'use client';

import { useEffect, useState } from 'react';
import { getPosts } from '@/lib/services/posts';
import type { Post } from '@/lib/types';
import PostsFeed from './posts-feed';
import { PostCardSkeleton } from './post-card';

interface UserPostsProps {
  userId: string;
}

export function UserPosts({ userId }: UserPostsProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const fetchUserPosts = async () => {
      setLoading(true);
      try {
        const userPosts = await getPosts({
          feedType: 'user',
          userId: userId,
        });
        setPosts(userPosts);
      } catch (error) {
        console.error("Failed to fetch user's posts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserPosts();
  }, [userId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <PostCardSkeleton />
      </div>
    );
  }

  if (posts.length === 0) {
    return <p className="text-muted-foreground text-center py-4">This user hasn't posted anything yet.</p>;
  }

  return <PostsFeed initialPosts={posts} feedType="user" />;
}
