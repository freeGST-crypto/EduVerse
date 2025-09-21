
// This service now uses real Firestore queries for Teacher Classes.
import {
  getFirestore,
  collection,
  query,
  getDocs,
  getDoc,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { TeacherClass, User } from '@/lib/types';

const db = getFirestore(app);
const classesCollection = collection(db, 'teacherClasses');

export async function getTeacherClasses(): Promise<TeacherClass[]> {
    const q = query(classesCollection, orderBy('status', 'desc'));
    const querySnapshot = await getDocs(q);
    const classes = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const data = doc.data();
        const teacherSnap = await getDoc(data.teacherRef);
        const teacherData = teacherSnap.exists() ? teacherSnap.data() as User : null;

        return {
            id: doc.id,
            ...data,
            teacher: {
                id: teacherSnap.id,
                name: teacherData?.name || 'Unknown Teacher',
                sudoName: teacherData?.sudoName || 'unknown',
                avatar: teacherData?.avatar || ''
            }
        } as TeacherClass;
    }));
    return classes;
}

    