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
  Timestamp,
  orderBy,
  limit,
  getDoc,
  writeBatch,
  arrayUnion,
  increment,
  arrayRemove
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { Chat, User, ChatMessage, ChatParticipantInfo } from '@/lib/types';
import { getUserProfile } from './users';

const db = getFirestore(app);
const chatsCollection = collection(db, 'chats');

const getParticipantInfo = async (userId: string): Promise<ChatParticipantInfo | null> => {
    const user = await getUserProfile(userId);
    if (!user) return null;
    return {
        id: user.id,
        name: user.name,
        sudoName: user.sudoName,
        avatar: user.avatar
    };
}

export async function getChats(userId: string): Promise<Chat[]> {
    const q = query(chatsCollection, where('participants', 'array-contains', userId), orderBy('lastTimestamp', 'desc'));
    const querySnapshot = await getDocs(q);
    const chats = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const data = doc.data();
        const chat: Partial<Chat> = {
            id: doc.id,
            ...data,
            lastTimestamp: data.lastTimestamp,
            participantInfo: {}
        };
        
        for (const pId of data.participants) {
            if (!chat.participantInfo![pId]) {
                 const info = await getParticipantInfo(pId);
                 if (info) chat.participantInfo![pId] = info;
            }
        }
        return chat as Chat;
    }));
    return chats;
}

export async function getChat(chatId: string): Promise<Chat | null> {
    const chatDocRef = doc(db, 'chats', chatId);
    const chatDocSnap = await getDoc(chatDocRef);

    if (!chatDocSnap.exists()) {
        return null;
    }

    const data = chatDocSnap.data();
    const chat: Partial<Chat> = {
        id: chatDocSnap.id,
        ...data,
        participantInfo: {}
    };

    for (const pId of data.participants) {
        if (!chat.participantInfo![pId]) {
            const info = await getParticipantInfo(pId);
            if (info) chat.participantInfo![pId] = info;
        }
    }
    return chat as Chat;
}

export async function getMessages(chatId: string): Promise<ChatMessage[]> {
    const messagesCollection = collection(db, `chats/${chatId}/messages`);
    const q = query(messagesCollection, orderBy('timestamp', 'asc'));
    const querySnapshot = await getDocs(q);
    const messages = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as ChatMessage));
    return messages;
}

export async function sendMessage(chatId: string, senderId: string, text: string): Promise<ChatMessage> {
    const messagesCollection = collection(db, `chats/${chatId}/messages`);
    const chatDocRef = doc(db, 'chats', chatId);

    const newMsgData = {
        senderId,
        text,
        timestamp: Timestamp.now(),
        status: 'sent' as const,
        readBy: [senderId],
    };
    
    const docRef = await addDoc(messagesCollection, newMsgData);

    const chatSnap = await getDoc(chatDocRef);
    const chatData = chatSnap.data();
    const unreadCountsUpdate: {[key: string]: any} = {};
    if (chatData) {
        chatData.participants.forEach((pId: string) => {
            if (pId !== senderId) {
                unreadCountsUpdate[`unreadCounts.${pId}`] = increment(1);
            }
        });
    }

    await updateDoc(chatDocRef, {
        lastMessage: text,
        lastSenderId: senderId,
        lastTimestamp: newMsgData.timestamp,
        ...unreadCountsUpdate,
    });
    
    // Simulate delivery
    setTimeout(() => { 
        updateDoc(doc(messagesCollection, docRef.id), { status: 'delivered' });
     }, 1000);

    return { id: docRef.id, ...newMsgData } as ChatMessage;
}

export async function markAsRead(chatId: string, userId: string): Promise<void> {
    const chatDocRef = doc(db, 'chats', chatId);
    const chatSnap = await getDoc(chatDocRef);
    if (chatSnap.exists() && (chatSnap.data()?.unreadCounts?.[userId] || 0) > 0) {
        await updateDoc(chatDocRef, {
            [`unreadCounts.${userId}`]: 0
        });
    }

    const messagesCollection = collection(db, `chats/${chatId}/messages`);
    const unreadQuery = query(messagesCollection, where('readBy', 'not-in', [userId]));
    const unreadSnapshot = await getDocs(unreadQuery);

    const batch = writeBatch(db);
    unreadSnapshot.docs.forEach(doc => {
        if(doc.data().senderId !== userId) {
            const docRef = doc.ref;
            batch.update(docRef, { readBy: arrayUnion(userId), status: 'read' });
        }
    });

    await batch.commit();
}

export async function getChatRecipients(): Promise<Pick<User, 'id' | 'name' | 'sudoName' | 'avatar'>[]> {
    const usersCollection = collection(db, 'users');
    const querySnapshot = await getDocs(query(usersCollection, limit(50)));
    return querySnapshot.docs.map(doc => {
        const u = doc.data();
        return { id: doc.id, name: u.name, sudoName: u.sudoName, avatar: u.avatar };
    });
}

export async function createChat(participants: string[], currentUser: User): Promise<Chat> {
    const existingChatQuery = query(
        chatsCollection, 
        where('participants', 'array-contains', currentUser.id)
    );
    const querySnapshot = await getDocs(existingChatQuery);
    const existingChat = querySnapshot.docs.find(doc => {
        const data = doc.data();
        const chatParticipants = data.participants as string[];
        return chatParticipants.length === participants.length && chatParticipants.every(p => participants.includes(p));
    });

    if (existingChat) {
        return getChat(existingChat.id) as Promise<Chat>;
    }

    const unreadCounts: { [key: string]: number } = {};
    const participantInfo: { [key: string]: ChatParticipantInfo } = {};
    
    for (const pId of participants) {
        unreadCounts[pId] = 0;
        const info = await getParticipantInfo(pId);
        if(info) participantInfo[pId] = info;
    }

    const newChatData = {
        participants,
        participantInfo,
        lastMessage: 'Chat created',
        lastSenderId: currentUser.id,
        lastTimestamp: Timestamp.now(),
        unreadCounts,
    };

    const docRef = await addDoc(chatsCollection, newChatData);

    return {
        id: docRef.id,
        ...newChatData
    } as Chat;
}
