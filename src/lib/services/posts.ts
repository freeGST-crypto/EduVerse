
// Placeholder for posts service
import { posts as mockPosts, users, comments as mockComments } from '@/lib/data';
import type { Post, User, Comment } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';

type FeedType = 'for-you' | 'trending' | 'following' | 'subject';

interface GetPostsOptions {
    feedType?: FeedType;
    userId?: string;
    following?: string[];
    interests?: string[];
    subject?: string;
}

const getFullPostDetails = (post: Post): Post => {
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
        };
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
        commentsCount: comments.length,
        shares: post.shares || 0,
        isFlagged: post.isFlagged || false,
        reports: post.reports || 0,
    };
};

export async function getPosts(options: GetPostsOptions = {}): Promise<Post[]> {
    const { feedType = 'trending', userId, following = [], interests = [], subject } = options;

    let filteredPosts: Post[] = [];

    switch (feedType) {
        case 'following':
            filteredPosts = mockPosts.filter(p => following.includes(p.authorId));
            break;
        case 'for-you':
            // Simple "For You" logic: posts from followed users OR matching user's interests (subjects)
            filteredPosts = mockPosts.filter(p => 
                following.includes(p.authorId) || 
                (interests && p.subject && interests.some(interest => p.subject.toLowerCase().includes(interest.toLowerCase())))
            );
            break;
        case 'subject':
            if (subject) {
                 filteredPosts = mockPosts.filter(p => p.subject && p.subject.toLowerCase() === subject.toLowerCase());
            }
            break;
        case 'trending':
        default:
             // Simple "trending" logic: sort by likes + comments
            filteredPosts = [...mockPosts].sort((a, b) => {
                const scoreA = (Array.isArray(a.likes) ? a.likes.length : 0) + (a.commentsCount || 0);
                const scoreB = (Array.isArray(b.likes) ? b.likes.length : 0) + (b.commentsCount || 0);
                return scoreB - scoreA;
            });
            break;
    }
    
    const enrichedPosts = filteredPosts.map(getFullPostDetails);
    
    // Always sort by date as the final step
    return Promise.resolve(enrichedPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
}

const extractHashtags = (content: string): string[] => {
    const regex = /#(\w+)/g;
    const matches = content.match(regex);
    if (matches) {
        return matches.map(match => match.substring(1));
    }
    return [];
}

export async function createPost(postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>, user: User): Promise<Post> {
  const now = new Date();
  const tags = extractHashtags(postData.content);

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
    tags: tags,
    reports: 0,
    isFlagged: false,
  };
  // In a real app, this would save to Firestore
  mockPosts.unshift(newPost as any);
  return Promise.resolve(getFullPostDetails(newPost));
}

export async function likePost(postId: string, userId: string): Promise<boolean> {
    const post = mockPosts.find(p => p.id === postId);
    if (post) {
        if (!Array.isArray(post.likes)) {
            post.likes = [];
        }
        const userIndex = post.likes.indexOf(userId);
        if (userIndex > -1) {
            post.likes.splice(userIndex, 1);
        } else {
            post.likes.push(userId);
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
        post.commentsCount = (post.commentsCount || 0) + 1;
    }
    return newComment;
}

export async function reportPost(postId: string, userId: string): Promise<boolean> {
    const postIndex = mockPosts.findIndex(p => p.id === postId);
    if (postIndex !== -1) {
        const post = mockPosts[postIndex];
        const reports = Array.isArray(post.reports) ? post.reports : [];

        if (!reports.includes(userId)) {
            const updatedReports = [...reports, userId];
            mockPosts[postIndex] = {
                ...post,
                reports: updatedReports.length,
            };

            if (updatedReports.length >= 100) {
                 mockPosts[postIndex].isFlagged = true;
                console.log(`Post ${postId} has been flagged and moved to moderation queue.`);
            }
        }
        return true;
    }
    return false;
}
