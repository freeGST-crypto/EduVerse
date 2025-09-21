
// This service now uses real Firestore queries for Contests.
import {
  getFirestore,
  collection,
  query,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { Contest } from '@/lib/types';

const db = getFirestore(app);
const contestsCollection = collection(db, 'contests');

export async function getContests(): Promise<Contest[]> {
    const q = query(contestsCollection, orderBy('startDate', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            startDate: (data.startDate as Timestamp).toDate(),
            endDate: (data.endDate as Timestamp).toDate(),
        } as Contest;
    });
}

export async function createContest(contestData: Omit<Contest, 'id'>): Promise<Contest> {
    const dataToSave = {
        ...contestData,
        startDate: Timestamp.fromDate(new Date(contestData.startDate)),
        endDate: Timestamp.fromDate(new Date(contestData.endDate)),
    };
    const docRef = await addDoc(contestsCollection, dataToSave);
    return {
        id: docRef.id,
        ...contestData,
    } as Contest;
}

export async function updateContest(contestId: string, contestData: Partial<Omit<Contest, 'id'>>): Promise<Contest> {
    const contestRef = doc(db, 'contests', contestId);
    
    const dataToUpdate: any = { ...contestData };
    if (contestData.startDate) {
        dataToUpdate.startDate = Timestamp.fromDate(new Date(contestData.startDate));
    }
    if (contestData.endDate) {
        dataToUpdate.endDate = Timestamp.fromDate(new Date(contestData.endDate));
    }

    await updateDoc(contestRef, dataToUpdate);
    
    // We need to return the full contest object, so we'll merge the existing and new data
    const updatedContest = {
        ...dataToUpdate,
        id: contestId
    }
    return updatedContest as Contest;
}

export async function deleteContest(contestId: string): Promise<void> {
    const contestRef = doc(db, 'contests', contestId);
    await deleteDoc(contestRef);
}
