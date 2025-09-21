
// Placeholder for posts service
import { posts as mockPosts, users, comments as mockComments } from '@/lib/data';
import type { Post, User, Comment } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';
import { moderateContent } from '@/ai/flows/content-moderation-flow';
import { recommendPosts } from '@/ai/flows/recommend-posts-flow';
import { evaluateContent } from '@/ai/flows/evaluate-content-flow';
import { awardPoints } from '@/lib/points';
import { pointsConfig } from '@/lib/data';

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
             if (userId) {
                const user = users.find(u => u.id === userId);
                if(user) {
                     const allPostsWithDetails = mockPosts.map(getFullPostDetails);
                    const recommendedPostIds = await recommendPosts({
                        user: { id: user.id, interests: user.subjects || [], grade: user.grade || 0 },
                        posts: allPostsWithDetails.map(p => ({ id: p.id, content: p.content, subject: p.subject, authorId: p.authorId })),
                    });
                    const postMap = new Map(allPostsWithDetails.map(p => [p.id, p]));
                    filteredPosts = recommendedPostIds.map(id => postMap.get(id)).filter(Boolean) as Post[];
                } else {
                    filteredPosts = [];
                }
            } else {
                filteredPosts = [];
            }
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
    
    const enrichedPosts = feedType === 'for-you' ? filteredPosts : filteredPosts.map(getFullPostDetails);
    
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

  const moderationResult = await moderateContent({ text: postData.content });

  if (moderationResult.isFlagged) {
      return Promise.reject(new Error(moderationResult.reason));
  }

  // Evaluate content quality for bonus points
  const qualityResult = await evaluateContent({ text: postData.content });
  const basePoints = postData.type === 'video' ? pointsConfig.createVideoPost : pointsConfig.askQuestion;
  const bonusPoints = Math.round(basePoints * qualityResult.qualityScore);
  if(bonusPoints > 0) {
      awardPoints(user.id, bonusPoints, `high-quality ${postData.type} bonus`);
  }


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
    isFlagged: moderationResult.isFlagged,
    flagReason: moderationResult.reason
  };
  // In a real app, this would save to Firestore
  mockPosts.unshift(newPost as any);
  return Promise.resolve(getFullPostDetails(newPost));
}

export async function updatePost(postData: Post): Promise<Post> {
    const postIndex = mockPosts.findIndex(p => p.id === postData.id);
    if (postIndex === -1) {
        throw new Error("Post not found");
    }
    const updatedPost = {
        ...mockPosts[postIndex],
        ...postData,
        updatedAt: Timestamp.now()
    }
    mockPosts[postIndex] = updatedPost;
    return Promise.resolve(getFullPostDetails(updatedPost));
}

export async function deletePost(postId: string): Promise<boolean> {
    const postIndex = mockPosts.findIndex(p => p.id === postId);
    if (postIndex > -1) {
        mockPosts.splice(postIndex, 1);
        return true;
    }
    return false;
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

    const moderationResult = await moderateContent({ text });

    if (moderationResult.isFlagged) {
        return Promise.resolve({
            id: `comment-flagged-${Date.now()}`,
            commentId: `comment-flagged-${Date.now()}`,
            postId,
            authorId: userId,
            text,
            timestamp: new Date().toISOString(),
            authorInfo: { id: user.id, name: user.name, sudoName: user.sudoName, avatar: user.avatar },
            isFlagged: true,
            flagReason: moderationResult.reason,
        });
    }

    // Evaluate content quality for bonus points
    const qualityResult = await evaluateContent({ text });
    const bonusPoints = Math.round(pointsConfig.answerQuestion * qualityResult.qualityScore);
    if (bonusPoints > 0) {
        awardPoints(userId, bonusPoints, 'high-quality comment bonus');
    }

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
        },
        isFlagged: moderationResult.isFlagged,
        flagReason: moderationResult.reason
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

            if (updatedReports.length >= 1) { // Flag for admin review on first report
                 mockPosts[postIndex].isFlagged = true;
                 mockPosts[postIndex].flagReason = 'User Report';
                console.log(`Post ${postId} has been flagged for moderation.`);
            }
        }
        return true;
    }
    return false;
}

    