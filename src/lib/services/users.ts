

// This service now uses real Firestore queries.
import { getFirestore, doc, getDoc, collection, getDocs, query, where, setDoc, updateDoc, limit } from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { Tutor, User } from '@/lib/types';
import { auth } from '@/lib/firebase/client-app';
import { Timestamp } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';


const db = getFirestore(app);
const usersCollection = collection(db, 'users');

async function createUserProfileFromAuth(firebaseUser: import('firebase/auth').User): Promise<User> {
    const userDocRef = doc(db, "users", firebaseUser.uid);

    const name = firebaseUser.displayName || 'New User';
    const sudoName = name.replace(/\s+/g, '_').toLowerCase();
    
    // In case the display name wasn't set during signup, set it now.
    if (!firebaseUser.displayName) {
        await updateProfile(firebaseUser, { displayName: name });
    }
    
    const now = Timestamp.now();
    const newUserProfile: User = {
        id: firebaseUser.uid,
        userId: firebaseUser.uid,
        name: name,
        sudoName: sudoName,
        email: firebaseUser.email || '',
        role: 'student', // Default role for all new signups
        avatar: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/200/200`,
        avatarUrl: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/200/200`,
        class: '1',
        school: 'Not Set',
        syllabus: 'CBSE',
        area: 'Not Set',
        state: 'Not Set',
        languages: ['English'],
        sports: [],
        willing_to_tutor: false,
        coins: 100, // Welcome bonus
        subscription_status: 'free',
        transactions: [{
          id: `tx-welcome-${Date.now()}`,
          type: 'earn',
          description: 'Welcome Bonus',
          amount: 100,
          date: now.toDate().toISOString(),
        }],
        parental_controls: { max_screen_time: 120, history_enabled: true },
        achievements: [],
        following: [],
        followers: [],
        createdAt: now.toDate().toISOString(),
        updatedAt: now.toDate().toISOString(),
    };
    await setDoc(userDocRef, newUserProfile);
    console.log(`Created new user profile in Firestore for UID: ${firebaseUser.uid}`);
    return newUserProfile;
}

export async function getUserProfile(uid: string): Promise<User | null> {
    console.log(`Fetching profile for UID: ${uid}`);
    const userDocRef = doc(db, 'users', uid);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
        const data = userDocSnap.data();
        const user = { id: userDocSnap.id, ...data } as User;
        
        // Safely convert Timestamps to strings, checking if they are not already strings
        if (user.createdAt && typeof (user.createdAt as any).toDate === 'function') {
            user.createdAt = (user.createdAt as Timestamp).toDate().toISOString();
        }
        if (user.updatedAt && typeof (user.updatedAt as any).toDate === 'function') {
            user.updatedAt = (user.updatedAt as Timestamp).toDate().toISOString();
        }

        return user;
    } else {
        const firebaseUser = auth.currentUser;
        if (firebaseUser && firebaseUser.uid === uid) {
            console.warn(`User profile for UID ${uid} not found in Firestore. Creating a default profile.`);
            return await createUserProfileFromAuth(firebaseUser);
        }
        console.error(`User profile for UID ${uid} not found and no authenticated user to create one.`);
        return null;
    }
}

export async function getAllUsers(): Promise<User[]> {
    const q = query(usersCollection);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        // Safely handle date conversion
        const createdAt = data.createdAt && typeof (data.createdAt as any).toDate === 'function'
            ? (data.createdAt as Timestamp).toDate().toISOString()
            : data.createdAt;
        const updatedAt = data.updatedAt && typeof (data.updatedAt as any).toDate === 'function'
            ? (data.updatedAt as Timestamp).toDate().toISOString()
            : data.updatedAt;

        return {
            id: doc.id,
            ...data,
            createdAt: createdAt,
            updatedAt: updatedAt,
        }
    }) as User[];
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
