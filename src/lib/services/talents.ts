
// This service uses real Firestore queries for the Talent Hub.
import {
  getFirestore,
  collection,
  query,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  Timestamp,
  orderBy,
  limit,
  getDoc,
  increment
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { TalentEntry, User, Post, Comment } from '@/lib/types';
import { getUserProfile } from './users';

const db = getFirestore(app);
const talentsCollection = collection(db, 'talents');

const getFullTalentDetails = async (talentDoc: any): Promise<TalentEntry> => {
    const talentData = talentDoc.data();
    const talentId = talentDoc.id;

    // Fetch author info
    const authorInfo = await getUserProfile(talentData.userId);

    // Fetch comments
    const commentsCollection = collection(db, `talents/${talentId}/comments`);
    const commentsQuery = query(commentsCollection, orderBy('timestamp', 'desc'));
    const commentsSnap = await getDocs(commentsQuery);
    const comments: Comment[] = [];

    for (const commentDoc of commentsSnap.docs) {
        const commentData = commentDoc.data();
        const commentAuthor = await getUserProfile(commentData.authorId);
        if (commentAuthor) {
            comments.push({
                id: commentDoc.id,
                ...commentData,
                 authorInfo: {
                    id: commentAuthor.id,
                    name: commentAuthor.name,
                    sudoName: commentAuthor.sudoName,
                    avatar: commentAuthor.avatar,
                },
                timestamp: (commentData.timestamp as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
            } as Comment);
        }
    }
    
    return {
        id: talentId,
        entryId: talentId,
        ...talentData,
        authorInfo: {
            id: authorInfo!.id,
            name: authorInfo!.name,
            sudoName: authorInfo!.sudoName,
            avatar: authorInfo!.avatar,
        },
        comments,
        likes: talentData.likes || [],
        timestamp: (talentData.timestamp as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
        createdAt: talentData.createdAt,
        updatedAt: talentData.updatedAt
    } as TalentEntry;
};

export async function getTalents(): Promise<TalentEntry[]> {
    const q = query(talentsCollection, orderBy('timestamp', 'desc'), limit(50));
    const querySnapshot = await getDocs(q);
    const talents = await Promise.all(querySnapshot.docs.map(getFullTalentDetails));
    return talents;
}

export async function createTalent(postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>, user: User): Promise<TalentEntry> {
    const now = Timestamp.now();
    
    const newTalentData = {
        userId: user.id,
        mediaUrl: postData.videoUrl || postData.imageUrl || `https://picsum.photos/seed/newtalent${Date.now()}/600/400`,
        category: postData.subCategory || postData.subject,
        title: postData.content.substring(0, 50),
        description: postData.content,
        timestamp: now,
        createdAt: now,
        updatedAt: now,
        likes: [],
    };
    
    const docRef = await addDoc(talentsCollection, newTalentData);
    const newTalentSnap = await getDoc(docRef);
    return getFullTalentDetails(newTalentSnap);
}

export async function likeTalent(entryId: string, userId: string): Promise<void> {
    const talentRef = doc(db, 'talents', entryId);
    const talentSnap = await getDoc(talentRef);
    if (talentSnap.exists()) {
        const talentData = talentSnap.data();
        const likes = talentData.likes || [];
        if (likes.includes(userId)) {
            await updateDoc(talentRef, { likes: arrayRemove(userId) });
        } else {
            await updateDoc(talentRef, { likes: arrayUnion(userId) });
        }
    }
}

export async function commentOnTalent(entryId: string, text: string, user: User): Promise<Comment> {
    const commentsCollectionRef = collection(db, `talents/${entryId}/comments`);
    const newCommentData = {
        authorId: user.id,
        text,
        timestamp: Timestamp.now(),
    };
    const docRef = await addDoc(commentsCollectionRef, newCommentData);
    
    return {
        id: docRef.id,
        commentId: docRef.id,
        postId: entryId,
        authorId: user.id,
        authorInfo: { id: user.id, name: user.name, sudoName: user.sudoName, avatar: user.avatar },
        text: text,
        timestamp: new Date().toISOString()
    };
}
