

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
import type { Post, User, Comment } from '@/lib/types';
import { moderateContent } from '@/ai/flows/content-moderation-flow';
import { recommendPosts } from '@/ai/flows/recommend-posts-flow';
import { evaluateContent } from '@/ai/flows/evaluate-content-flow';
import { awardPoints } from '@/lib/points';
import { pointsConfig } from '@/lib/data';
import { getUserProfile } from './users';

const db = getFirestore(app);
const postsCollection = collection(db, 'posts');
const commentsCollection = collection(db, 'comments');
const usersCollection = collection(db, 'users');

type FeedType = 'for-you' | 'trending' | 'following' | 'subject' | 'user';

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
    const commentsQuery = query(collection(db, `posts/${postId}/comments`), orderBy('timestamp', 'desc'));
    const commentsSnap = await getDocs(commentsQuery);
    const comments: Comment[] = [];
    for (const commentDoc of commentsSnap.docs) {
        const commentData = commentDoc.data();
        let commentAuthorInfo = { id: commentData.authorId, name: 'Unknown', sudoName: 'unknown', avatar: '' };
        const commentAuthorSnap = await getDoc(doc(db, "users", commentData.authorId));
        if (commentAuthorSnap.exists()) {
            const commentAuthorData = commentAuthorSnap.data();
            commentAuthorInfo = {
                id: commentAuthorSnap.id,
                name: commentAuthorData.name,
                sudoName: commentAuthorData.sudoName,
                avatar: commentAuthorData.avatar,
            };
        }
        comments.push({
            id: commentDoc.id,
            ...commentData,
            authorInfo: commentAuthorInfo,
            timestamp: (commentData.timestamp as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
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
        createdAt: (postData.createdAt as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
        updatedAt: (postData.updatedAt as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
    } as Post;
};


export async function getPosts(options: GetPostsOptions = {}): Promise<Post[]> {
    const { feedType = 'trending', userId, following = [], interests = [], subject } = options;

    let postDocs: any[] = [];

    switch (feedType) {
        case 'user':
            if (!userId) return [];
            const userPostsQuery = query(postsCollection, where('authorId', '==', userId), orderBy('timestamp', 'desc'), limit(50));
            postDocs = (await getDocs(userPostsQuery)).docs;
            break;

        case 'following':
            if (following.length === 0) return [];
            const followingQuery = query(postsCollection, where('authorId', 'in', following), orderBy('timestamp', 'desc'), limit(50));
            postDocs = (await getDocs(followingQuery)).docs;
            break;
        case 'for-you':
             if (!userId) return [];
             const user = await getUserProfile(userId);
             if (!user) return [];
             
             const recentPostsQuery = query(postsCollection, orderBy('timestamp', 'desc'), limit(100));
             const postsSnapshot = await getDocs(recentPostsQuery);
             const allPostsForReco = postsSnapshot.docs.map(d => ({id: d.id, ...d.data()})) as Post[];

             const recommendedPostIds = await recommendPosts({
                 user: { id: user.id, interests: user.subjects || [], grade: user.grade || 0 },
                 posts: allPostsForReco.map(p => ({ id: p.id, content: p.content, subject: p.subject, authorId: p.authorId })),
             });
             
             if (recommendedPostIds.length === 0) return [];
             
             const recommendedPostsPromises = recommendedPostIds.slice(0, 20).map(id => getDoc(doc(db, 'posts', id)));
             postDocs = (await Promise.all(recommendedPostsPromises)).filter(p => p.exists());
             break;

        case 'subject':
            const subjectQuery = subject
                ? query(postsCollection, where('subject', '==', subject), orderBy('timestamp', 'desc'), limit(50))
                : query(postsCollection, orderBy('timestamp', 'desc'), limit(50));
            postDocs = (await getDocs(subjectQuery)).docs;
            break;

        case 'trending':
        default:
            const trendingQuery = query(postsCollection, orderBy('timestamp', 'desc'), limit(100));
            postDocs = (await getDocs(trendingQuery)).docs;
            break;
    }
    
    const posts = await Promise.all(postDocs.map(getFullPostDetails));

    if (feedType === 'trending') {
        return posts.sort((a, b) => ((b.likes?.length || 0) + (b.commentsCount || 0)) - ((a.likes?.length || 0) + (a.commentsCount || 0)));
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
      // Don't create the post, return a rejected promise
      return Promise.reject({
          isFlagged: true,
          reason: moderationResult.reason || "Content flagged by moderation.",
      });
  }

  const qualityResult = await evaluateContent({ text: postData.content });
  const basePoints = postData.type === 'video' ? pointsConfig.createVideoPost : pointsConfig.askQuestion;
  const bonusPoints = Math.round(basePoints * qualityResult.qualityScore);
  if(bonusPoints > 0) {
      await awardPoints(user.id, bonusPoints, `high-quality ${postData.type} bonus`);
  }

  const newPostData: any = {
    ...postData,
    authorId: user.id,
    timestamp: now,
    createdAt: now,
    updatedAt: now,
    likes: [],
    shares: 0,
    commentsCount: 0,
    tags: tags,
    reports: 0,
    isFlagged: false,
  };
  
  if (newPostData.videoUrl && newPostData.videoUrl.startsWith('data:')) {
    // This is a data URI and likely too large.
    // Replace it with a placeholder. The real solution is Firebase Storage.
    newPostData.videoUrl = "https://placehold.co/600x400/000000/FFFFFF/png?text=Video+Upload";
  } else if (!newPostData.videoUrl) {
    delete newPostData.videoUrl;
  }
  
  if (newPostData.imageUrl && newPostData.imageUrl.startsWith('data:')) {
    newPostData.imageUrl = "https://placehold.co/600x400/CCCCCC/FFFFFF/png?text=Image+Upload";
  } else if (!newPostData.imageUrl) {
    delete newPostData.imageUrl;
  }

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
        authorId: userId,
        text,
        timestamp: Timestamp.now(),
        isFlagged: false,
    };
    
    const commentsColRef = collection(db, `posts/${postId}/comments`);
    const commentRef = await addDoc(commentsColRef, newCommentData);
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, { commentsCount: increment(1) });
    
    const newCommentSnap = await getDoc(commentRef);

    return {
        id: newCommentSnap.id,
        ...newCommentSnap.data(),
        postId: postId,
        commentId: newCommentSnap.id,
        authorInfo: { id: userSnap.id, name: user.name, sudoName: user.sudoName, avatar: user.avatar },
        timestamp: (newCommentSnap.data()?.timestamp as Timestamp)?.toDate().toISOString() || new Date().toISOString()
    } as Comment;
}

export async function reportPost(postId: string, userId: string): Promise<boolean> {
    const postRef = doc(db, 'posts', postId);
    const postSnap = await getDoc(postRef);

    if (postSnap.exists()) {
        const postData = postSnap.data();
        const batch = writeBatch(db);

        const reportsRef = doc(collection(postRef, 'reports'), userId);
        batch.set(reportsRef, { reportedAt: Timestamp.now() });

        const newReportCount = (postData.reports || 0) + 1;
        const updateData: any = { reports: increment(1) };
        if (newReportCount >= 1) { 
            updateData.isFlagged = true;
            updateData.flagReason = 'User Report';
        }
        batch.update(postRef, updateData);
        
        await batch.commit();
        return true;
    }
    return false;
}
