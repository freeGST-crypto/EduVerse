
// This service uses real Firestore queries for Stories.
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { Story, Post, User } from '@/lib/types';
import { getUserProfile } from './users';

const db = getFirestore(app);
const storiesCollection = collection(db, 'stories');

export async function getRecentStories(): Promise<Story[]> {
    const twentyFourHoursAgo = Timestamp.fromMillis(Date.now() - 24 * 60 * 60 * 1000);
    
    const q = query(
        storiesCollection, 
        where('createdAt', '>=', twentyFourHoursAgo), 
        orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const stories = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const data = doc.data();
        const user = await getUserProfile(data.userId);
        return {
            id: doc.id,
            ...data,
            username: user?.sudoName || 'Unknown',
            userAvatar: user?.avatar || '',
            createdAt: (data.createdAt as Timestamp).toDate(),
        } as Story;
    }));
    return stories;
}

export async function createStory(postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>, user: User): Promise<Story> {
    const now = Timestamp.now();
    
    const newStoryData = {
        url: postData.videoUrl || postData.imageUrl || `https://picsum.photos/seed/newstory${Date.now()}/1080/1920`,
        type: postData.videoUrl ? 'video' : 'image',
        duration: 10, // default duration
        userId: user.id,
        createdAt: now,
    };
    
    const docRef = await addDoc(storiesCollection, newStoryData);

    return {
        id: docRef.id,
        storyId: docRef.id,
        username: user.sudoName,
        userAvatar: user.avatar,
        ...newStoryData,
        createdAt: now.toDate(),
    } as Story;
}
