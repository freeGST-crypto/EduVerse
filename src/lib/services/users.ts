// Placeholder for users service
import { users as mockUsers } from '@/lib/data';
import type { Tutor, User } from '@/lib/types';

export async function getUserProfile(uid: string): Promise<User | null> {
    console.log(`Fetching profile for UID: ${uid}`);
    const user = mockUsers.find(u => u.id === uid);
    if (user) {
        return Promise.resolve(user);
    }
    // As a fallback for this simulation, let's find the first student
    // if the UID doesn't match, to ensure the app doesn't break
    const fallbackUser = mockUsers.find(u => u.role === 'student');
    return Promise.resolve(fallbackUser || null);
}

export async function getTutors(): Promise<Tutor[]> {
  // In a real app, this would fetch from Firestore and filter for tutors
  const tutors = mockUsers.filter(u => u.willing_to_tutor).map(u => ({
      id: u.id,
      userId: u.id,
      bio: `Experienced ${u.role} in ${u.subjects?.join(', ') || 'various subjects'}.`,
      subjects: u.subjects || ['Mathematics', 'Physics', 'Chemistry'],
      rating: 4.5,
      reviews: 10,
      price_per_hour: u.role === 'teacher' ? 500 : 150,
      name: u.name,
      sudoName: u.sudoName,
      avatar: u.avatar,
      role: u.role,
      class: u.class,
  }));
  return Promise.resolve(tutors as unknown as Tutor[]);
}

export async function createTutor(data: Omit<Tutor, 'id' |'userId' | 'name' | 'sudoName' | 'avatar' | 'role' | 'class' | 'rating' | 'reviews'>, user: User): Promise<Tutor> {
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
    
    const userIndex = mockUsers.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
        mockUsers[userIndex].willing_to_tutor = true;
        mockUsers[userIndex].subjects = data.subjects;
    }
    
    // In a real app we'd likely store tutors in a separate collection
    // For this mock, we just return the newly created tutor object.
    return Promise.resolve(newTutor);
}
