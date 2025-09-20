
// Placeholder for posts service
import { posts as mockPosts, users, comments as mockComments } from '@/lib/data';
import type { Post, User, Comment } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';

export async function getPosts(): Promise<Post[]> {
  // In a real app, this would fetch from Firestore and join author info
  const enrichedPosts = mockPosts.map(post => {
      const author = users.find(u => u.id === post.authorId);
      const comments = mockComments.filter(c => c.postId === post.id).map(comment => {
          const commentAuthor = users.find(u => u.id === comment.authorId);
          return {
              ...comment,
              authorInfo: {
                  id: commentAuthor?.id || '',
                  name: commentAuthor?.name || 'Unknown',
                  sudoName: commentAuthor?.sudoName || 'unknown',
                  avatar: commentAuthor?.avatar || '',
              }
          }
      });
      return {
          ...post,
          authorInfo: {
              id: author?.id || '',
              name: author?.name || 'Unknown',
              sudoName: author?.sudoName || 'unknown',
              avatar: author?.avatar || '',
          },
          comments: comments,
          likes: post.likes || [],
      }
  })
  return Promise.resolve(enrichedPosts as Post[]);
}

export async function createPost(postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>, user: User): Promise<Post> {
  const now = new Date();
  const newPost: Post = {
    ...postData,
    id: `post${now.getTime()}`,
    postId: `post${now.getTime()}`,
    authorId: user.id,
    authorInfo: {
        id: user.id,
        name: user.name,
        sudoName: user.sudoName,
        avatar: user.avatar,
    },
    timestamp: now.toISOString(),
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
    likes: [],
    comments: [],
    shares: 0,
    commentsCount: 0,
  };
  // In a real app, this would save to Firestore
  console.log("New post created (simulation):", newPost);
  mockPosts.unshift(newPost as any);
  return Promise.resolve(newPost);
}

export async function likePost(postId: string, userId: string): Promise<boolean> {
    const post = mockPosts.find(p => p.id === postId);
    if (post) {
        if (Array.isArray(post.likes)) {
            const userIndex = post.likes.indexOf(userId);
            if (userIndex > -1) {
                post.likes.splice(userIndex, 1);
            } else {
                post.likes.push(userId);
            }
        } else { // It's a number, convert to array
            post.likes = [userId];
        }
        return true;
    }
    return false;
}

export async function addComment(postId: string, userId: string, text: string): Promise<Comment> {
    const user = users.find(u => u.id === userId);
    if (!user) throw new Error("User not found");

    const newComment: Comment = {
        id: `comment${Date.now()}`,
        commentId: `comment${Date.now()}`,
        postId,
        authorId: userId,
        text,
        timestamp: new Date().toISOString(),
        authorInfo: {
            id: user.id,
            name: user.name,
            sudoName: user.sudoName,
            avatar: user.avatar,
        }
    };
    mockComments.push(newComment);
    const post = mockPosts.find(p => p.id === postId);
    if (post) {
        post.commentsCount++;
    }
    return newComment;
}

    