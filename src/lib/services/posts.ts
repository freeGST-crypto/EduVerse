// This service now uses real Firestore queries.
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  increment,
  Timestamp,
  orderBy,
  limit,
  getDoc,
  writeBatch,
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import { users as mockUsers } from '@/lib/data'; // Keep for author info fallback for now
import type { Post, User, Comment } from '@/lib/types';
import { moderateContent } from '@/ai/flows/content-moderation-flow';
import { recommendPosts } from '@/ai/flows/recommend-posts-flow';
import { evaluateContent } from '@/ai/flows/evaluate-content-flow';
import { awardPoints } from '@/lib/points';
import { pointsConfig } from '@/lib/data';
import { getChatRecipients, getUserProfile } from './users';

const db = getFirestore(app);
const postsCollection = collection(db, 'posts');
const commentsCollection = collection(db, 'comments');
const usersCollection = collection(db, 'users');

type FeedType = 'for-you' | 'trending' | 'following' | 'subject';

interface GetPostsOptions {
  feedType?: FeedType;
  userId?: string;
  following?: string[];
  interests?: string[];
  subject?: string;
}

const getFullPostDetails = async (postDoc: any): Promise<Post> => {
    const postData = postDoc.data();
    const postId = postDoc.id;

    // Fetch author info
    let authorInfo: any = { id: postData.authorId, name: 'Unknown', sudoName: 'unknown', avatar: '' };
    if (postData.authorId) {
        const authorSnap = await getDoc(doc(db, "users", postData.authorId));
        if (authorSnap.exists()) {
            const authorData = authorSnap.data();
            authorInfo = {
                id: authorSnap.id,
                name: authorData.name,
                sudoName: authorData.sudoName,
                avatar: authorData.avatar
            };
        }
    }
    
    // Fetch comments
    const commentsQuery = query(commentsCollection, where('postId', '==', postId), orderBy('timestamp', 'desc'));
    const commentsSnap = await getDocs(commentsQuery);
    const comments: Comment[] = [];
    for (const commentDoc of commentsSnap.docs) {
        const commentData = commentDoc.data();
        const commentAuthorSnap = await getDoc(doc(db, "users", commentData.authorId));
        const commentAuthorData = commentAuthorSnap.data();
        comments.push({
            id: commentDoc.id,
            ...commentData,
            authorInfo: {
                id: commentAuthorSnap.id,
                name: commentAuthorData?.name || 'Unknown',
                sudoName: commentAuthorData?.sudoName || 'unknown',
                avatar: commentAuthorData?.avatar || '',
            }
        } as Comment);
    }
    
    return {
        id: postId,
        ...postData,
        authorInfo,
        comments,
        likes: postData.likes || [],
        commentsCount: postData.commentsCount || 0,
        shares: postData.shares || 0,
        isFlagged: postData.isFlagged || false,
        reports: postData.reports || 0,
        timestamp: (postData.timestamp as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
        createdAt: postData.createdAt,
        updatedAt: postData.updatedAt
    } as Post;
};


export async function getPosts(options: GetPostsOptions = {}): Promise<Post[]> {
    const { feedType = 'trending', userId, following = [], interests = [], subject } = options;

    let q;
    switch (feedType) {
        case 'following':
            if (following.length === 0) return [];
            q = query(postsCollection, where('authorId', 'in', following), orderBy('timestamp', 'desc'), limit(50));
            break;
        case 'for-you':
             if (!userId) return [];
             const user = await getUserProfile(userId);
             if (!user) return [];
             
             // Fetch a broad set of recent posts to recommend from
             const recentPostsQuery = query(postsCollection, orderBy('timestamp', 'desc'), limit(100));
             const postsSnapshot = await getDocs(recentPostsQuery);
             const allPostsForReco = postsSnapshot.docs.map(d => ({id: d.id, ...d.data()})) as Post[];

             const recommendedPostIds = await recommendPosts({
                 user: { id: user.id, interests: user.subjects || [], grade: user.grade || 0 },
                 posts: allPostsForReco.map(p => ({ id: p.id, content: p.content, subject: p.subject, authorId: p.authorId })),
             });

             const recommendedPosts = await Promise.all(
                recommendedPostIds.slice(0, 20).map(id => getDoc(doc(db, 'posts', id)))
             );
             
             return Promise.all(recommendedPosts.map(getFullPostDetails));

        case 'subject':
            q = subject
                ? query(postsCollection, where('subject', '==', subject), orderBy('timestamp', 'desc'), limit(50))
                : query(postsCollection, orderBy('timestamp', 'desc'), limit(50));
            break;
        case 'trending':
        default:
            // Simple "trending": sort by a score of likes + comments. Firestore can't do this directly.
            // So we fetch recent posts and sort client-side. A better approach would be a scheduled function
            // to calculate a trend score.
            q = query(postsCollection, orderBy('timestamp', 'desc'), limit(100));
            break;
    }
    
    const querySnapshot = await getDocs(q);
    const posts = await Promise.all(querySnapshot.docs.map(getFullPostDetails));

    if (feedType === 'trending') {
        return posts.sort((a, b) => (b.likes.length + b.commentsCount) - (a.likes.length + a.commentsCount));
    }
    
    return posts;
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
  const now = Timestamp.now();
  const tags = extractHashtags(postData.content);

  const moderationResult = await moderateContent({ text: postData.content });

  if (moderationResult.isFlagged) {
      return Promise.reject(new Error(moderationResult.reason));
  }

  // Award points - this is a simulation. A real app would use a Firebase Function.
  const qualityResult = await evaluateContent({ text: postData.content });
  const basePoints = postData.type === 'video' ? pointsConfig.createVideoPost : pointsConfig.askQuestion;
  const bonusPoints = Math.round(basePoints * qualityResult.qualityScore);
  if(bonusPoints > 0) {
      awardPoints(user.id, bonusPoints, `high-quality ${postData.type} bonus`);
  }

  const newPostData = {
    ...postData,
    authorId: user.id,
    timestamp: now,
    createdAt: now,
    updatedAt: now,
    likes: [],
    comments: [],
    shares: 0,
    commentsCount: 0,
    tags: tags,
    reports: 0,
    isFlagged: moderationResult.isFlagged,
    flagReason: moderationResult.reason
  };

  const docRef = await addDoc(postsCollection, newPostData);
  const newPostSnap = await getDoc(docRef);

  return getFullPostDetails(newPostSnap);
}

export async function updatePost(postData: Post): Promise<Post> {
    const postRef = doc(db, 'posts', postData.id);
    const updateData = {
        content: postData.content,
        subject: postData.subject,
        updatedAt: Timestamp.now(),
    };
    await updateDoc(postRef, updateData);
    const updatedSnap = await getDoc(postRef);
    return getFullPostDetails(updatedSnap);
}

export async function deletePost(postId: string): Promise<boolean> {
    const postRef = doc(db, 'posts', postId);
    await deleteDoc(postRef);
    return true;
}

export async function likePost(postId: string, userId: string): Promise<boolean> {
    const postRef = doc(db, 'posts', postId);
    const postSnap = await getDoc(postRef);
    if (postSnap.exists()) {
        const postData = postSnap.data();
        const likes = postData.likes || [];
        if (likes.includes(userId)) {
            await updateDoc(postRef, { likes: arrayRemove(userId) });
        } else {
            await updateDoc(postRef, { likes: arrayUnion(userId) });
        }
        return true;
    }
    return false;
}

export async function addComment(postId: string, userId: string, text: string): Promise<Comment> {
    const userSnap = await getDoc(doc(db, 'users', userId));
    if (!userSnap.exists()) throw new Error("User not found");
    const user = userSnap.data();

    const moderationResult = await moderateContent({ text });
    if (moderationResult.isFlagged) {
         return Promise.resolve({
            id: `comment-flagged-${Date.now()}`,
            commentId: `comment-flagged-${Date.now()}`,
            postId,
            authorId: userId,
            text,
            timestamp: new Date().toISOString(),
            authorInfo: { id: userSnap.id, name: user.name, sudoName: user.sudoName, avatar: user.avatar },
            isFlagged: true,
            flagReason: moderationResult.reason,
        });
    }

    const qualityResult = await evaluateContent({ text });
    const bonusPoints = Math.round(pointsConfig.answerQuestion * qualityResult.qualityScore);
    if (bonusPoints > 0) {
        awardPoints(userId, bonusPoints, 'high-quality comment bonus');
    }

    const newCommentData = {
        postId,
        authorId: userId,
        text,
        timestamp: Timestamp.now(),
        isFlagged: false,
    };
    
    const commentRef = await addDoc(commentsCollection, newCommentData);
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, { commentsCount: increment(1) });
    
    const newCommentSnap = await getDoc(commentRef);

    return {
        id: newCommentSnap.id,
        ...newCommentSnap.data(),
        authorInfo: { id: userSnap.id, name: user.name, sudoName: user.sudoName, avatar: user.avatar }
    } as Comment;
}

export async function reportPost(postId: string, userId: string): Promise<boolean> {
    const postRef = doc(db, 'posts', postId);
    const postSnap = await getDoc(postRef);

    if (postSnap.exists()) {
        const postData = postSnap.data();
        const batch = writeBatch(db);

        // Add user to list of reporters
        const reportsRef = doc(collection(postRef, 'reports'), userId);
        batch.set(reportsRef, { reportedAt: Timestamp.now() });

        // Increment report count and flag if necessary
        const newReportCount = (postData.reports || 0) + 1;
        const updateData: any = { reports: increment(1) };
        if (newReportCount >= 1) { // Flag on first report
            updateData.isFlagged = true;
            updateData.flagReason = 'User Report';
        }
        batch.update(postRef, updateData);
        
        await batch.commit();
        return true;
    }
    return false;
}
