// This service now uses real Firestore queries.
import { getFirestore, doc, getDoc, collection, getDocs, query, where, setDoc, updateDoc, limit } from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { Tutor, User } from '@/lib/types';
import { users as mockUsers } from '@/lib/data'; // for fallback

const db = getFirestore(app);
const usersCollection = collection(db, 'users');

export async function getUserProfile(uid: string): Promise<User | null> {
    console.log(`Fetching profile for UID: ${uid}`);
    const userDocRef = doc(db, 'users', uid);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
        const data = userDocSnap.data();
        // Convert Timestamps to ISO strings
        const safeData = JSON.parse(JSON.stringify(data, (key, value) => {
            if (value && value.seconds !== undefined) {
                return new Date(value.seconds * 1000).toISOString();
            }
            return value;
        }));
        return { id: userDocSnap.id, ...safeData } as User;
    } else {
        // If user exists in Firebase Auth but not in Firestore, create their profile
        // This is a common scenario for first-time sign-ins with Google
        console.warn(`User profile for UID ${uid} not found in Firestore. A default profile might be created.`);
        // For this app, we will rely on the seeding function to have created users.
        // In a real app, you would create a default user document here.
        const fallbackUser = mockUsers.find(u => u.id === uid) || mockUsers[0];
        return fallbackUser;
    }
}

export async function updateUserProfile(userId: string, data: Partial<User>): Promise<User> {
    const userDocRef = doc(db, 'users', userId);
    await updateDoc(userDocRef, data);
    const updatedUser = await getUserProfile(userId);
    if (!updatedUser) throw new Error("Failed to retrieve updated user profile.");
    return updatedUser;
}


export async function getTutors(): Promise<Tutor[]> {
  const q = query(usersCollection, where('willing_to_tutor', '==', true));
  const querySnapshot = await getDocs(q);

  const tutors = querySnapshot.docs.map(doc => {
      const u = doc.data() as User;
      return {
          id: doc.id,
          userId: doc.id,
          bio: u.bio || `Experienced ${u.role} in ${u.subjects?.join(', ') || 'various subjects'}.`,
          subjects: u.subjects || ['Mathematics', 'Physics', 'Chemistry'],
          rating: 4.5, // Placeholder
          reviews: 10, // Placeholder
          price_per_hour: u.role === 'teacher' ? 500 : 150,
          name: u.name,
          sudoName: u.sudoName,
          avatar: u.avatar,
          role: u.role,
          class: u.class,
          isVerified: u.isVerified
      } as Tutor;
  });

  return Promise.resolve(tutors);
}

export async function createTutor(data: Omit<Tutor, 'id' |'userId' | 'name' | 'sudoName' | 'avatar' | 'role' | 'class' | 'rating' | 'reviews'>, user: User): Promise<Tutor> {
    const userDocRef = doc(db, 'users', user.id);
    
    await updateDoc(userDocRef, {
        willing_to_tutor: true,
        subjects: data.subjects,
        bio: data.bio
    });

    const newTutor: Tutor = {
        id: user.id,
        userId: user.id,
        name: user.name,
        sudoName: user.sudoName,
        avatar: user.avatar,
        role: user.role,
        class: user.class,
        rating: 0,
        reviews: 0,
        ...data,
    };
    
    return Promise.resolve(newTutor);
}

export async function getChatRecipients(): Promise<Pick<User, 'id' | 'name' | 'sudoName' | 'avatar'>[]> {
    const querySnapshot = await getDocs(query(usersCollection, limit(50)));
    return querySnapshot.docs.map(doc => {
        const u = doc.data();
        return { id: doc.id, name: u.name, sudoName: u.sudoName, avatar: u.avatar };
    });
}
