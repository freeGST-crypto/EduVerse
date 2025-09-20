// Placeholder for posts service
import { posts as mockPosts } from '@/lib/data';
import type { Post, User } from '@/lib/types';

export async function getPosts(): Promise<Post[]> {
  // In a real app, this would fetch from Firestore
  return Promise.resolve(mockPosts.map(p => ({
    ...p,
    id: p.postId,
    authorInfo: {
        name: 'Author Name',
        avatar: 'https://picsum.photos/seed/placeholder/200'
    },
    subject: 'General Knowledge',
    shares: 0,
    commentsCount: 0,
  })) as unknown as Post[]);
}

export async function createPost(postData: Omit<Post, 'id' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>, user: User): Promise<Post> {
  const newPost: Post = {
    ...postData,
    id: `post${Date.now()}`,
    postId: `post${Date.now()}`,
    authorId: user.userId,
    timestamp: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    likes: [],
    comments: [],
    shares: 0,
    commentsCount: 0,
    authorInfo: {
        name: user.name,
        avatar: user.avatarUrl,
    }
  };
  // In a real app, this would save to Firestore
  console.log("New post created (simulation):", newPost);
  return Promise.resolve(newPost);
}
