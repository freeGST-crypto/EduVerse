// Placeholder for users service
import { users as mockUsers } from '@/lib/data';
import type { Tutor } from '@/lib/types';

export async function getTutors(): Promise<Tutor[]> {
  // In a real app, this would fetch from Firestore and filter for tutors
  const tutors = mockUsers.filter(u => !u.isParent).map(u => ({
      ...u,
      avatar: u.avatarUrl,
      sudoName: u.name.split(' ')[0] + '... ✨',
      subjects: ['Mathematics', 'Physics', 'Chemistry'].sort(() => 0.5 - Math.random()).slice(0,2),
  }));
  return Promise.resolve(tutors as unknown as Tutor[]);
}
