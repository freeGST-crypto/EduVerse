
// This service now uses real Firestore queries for Partners (Schools).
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
  orderBy,
  getDoc,
  where
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { Partner, PartnerCourse } from '@/lib/types';

const db = getFirestore(app);
const partnersCollection = collection(db, 'partners');

export async function getPartners(): Promise<Partner[]> {
    const q = query(partnersCollection, orderBy('name', 'asc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Partner));
}

export async function getPartnerBySlug(slug: string): Promise<Partner | null> {
    const q = query(partnersCollection, where('slug', '==', slug));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
        return null;
    }
    const doc = querySnapshot.docs[0];
    return {
        id: doc.id,
        ...doc.data()
    } as Partner;
}

export async function createPartner(partnerData: Omit<Partner, 'id' | 'slug' | 'featuredCourses' | 'coursesOffered' | 'studentsEnrolled'>): Promise<Partner> {
    const slug = partnerData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
    const newPartnerData = {
        ...partnerData,
        slug,
        featuredCourses: [],
        coursesOffered: 0,
        studentsEnrolled: 0,
    };
    const docRef = await addDoc(partnersCollection, newPartnerData);
    return {
        id: docRef.id,
        ...newPartnerData
    };
}

export async function updatePartner(partnerId: string, partnerData: Partial<Omit<Partner, 'id' | 'slug'>>): Promise<Partner> {
    const partnerRef = doc(db, 'partners', partnerId);
    
    const dataToUpdate = { ...partnerData };
    if(partnerData.name){
        dataToUpdate.slug = partnerData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
    }

    await updateDoc(partnerRef, dataToUpdate);
    const updatedDoc = await getDoc(partnerRef);
    return { id: updatedDoc.id, ...updatedDoc.data() } as Partner;
}

export async function deletePartner(partnerId: string): Promise<void> {
    await deleteDoc(doc(db, 'partners', partnerId));
}

export async function savePartnerCourse(partnerId: string, courseData: PartnerCourse): Promise<Partner> {
    const partnerRef = doc(db, 'partners', partnerId);
    const partnerSnap = await getDoc(partnerRef);
    if (!partnerSnap.exists()) {
        throw new Error("Partner not found");
    }
    
    const partner = partnerSnap.data() as Partner;
    const featuredCourses = partner.featuredCourses || [];
    const existingCourseIndex = featuredCourses.findIndex(c => c.id === courseData.id);
    
    let updatedCourses: PartnerCourse[];
    if (existingCourseIndex > -1) {
        // Update existing course
        updatedCourses = featuredCourses.map((c, index) => index === existingCourseIndex ? courseData : c);
    } else {
        // Add new course
        updatedCourses = [...featuredCourses, { ...courseData, id: courseData.id || `course-${Date.now()}` }];
    }
    
    await updateDoc(partnerRef, { featuredCourses: updatedCourses });
    const updatedPartner = await getDoc(partnerRef);
    return { id: updatedPartner.id, ...updatedPartner.data() } as Partner;
}

export async function deletePartnerCourse(partnerId: string, courseId: string): Promise<Partner> {
     const partnerRef = doc(db, 'partners', partnerId);
    const partnerSnap = await getDoc(partnerRef);
    if (!partnerSnap.exists()) {
        throw new Error("Partner not found");
    }
    const partner = partnerSnap.data() as Partner;
    const updatedCourses = (partner.featuredCourses || []).filter(c => c.id !== courseId);
    
    await updateDoc(partnerRef, { featuredCourses: updatedCourses });
    const updatedPartner = await getDoc(partnerRef);
    return { id: updatedPartner.id, ...updatedPartner.data() } as Partner;
}
