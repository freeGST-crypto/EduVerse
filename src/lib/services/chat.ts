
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
  onSnapshot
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

export function streamMessages(chatId: string, callback: (messages: ChatMessage[]) => void) {
    const messagesCollection = collection(db, `chats/${chatId}/messages`);
    const q = query(messagesCollection, orderBy('timestamp', 'asc'));
    
    return onSnapshot(q, (querySnapshot) => {
        const messages = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as ChatMessage));
        callback(messages);
    });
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

export async function sendMessage(chatId: string, senderId: string, text: string): Promise<void> {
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
    setTimeout(async () => { 
        const msgDocRef = doc(messagesCollection, docRef.id);
        const msgSnap = await getDoc(msgDocRef);
        // Only update to delivered if it's still sent (i.e., not read yet)
        if (msgSnap.exists() && msgSnap.data().status === 'sent') {
            await updateDoc(msgDocRef, { status: 'delivered' });
        }
     }, 1000);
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
    // Find messages not sent by the current user that are not yet read by them.
    // This is the corrected query. It finds messages where the sender is not the current user.
    // The client-side logic or another process would then filter which of these haven't been read.
    // For this implementation, we will update all messages not sent by the user to 'read'.
    const unreadQuery = query(
        messagesCollection,
        where('senderId', '!=', userId)
    );
    const unreadSnapshot = await getDocs(unreadQuery);

    if (unreadSnapshot.empty) return;

    const batch = writeBatch(db);
    unreadSnapshot.docs.forEach(docSnap => {
        const docRef = docSnap.ref;
        const data = docSnap.data();
        // Check if the user is not already in readBy before updating
        if (!data.readBy?.includes(userId)) {
            batch.update(docRef, { 
                readBy: arrayUnion(userId),
                status: 'read' 
            });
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
    // Check if a chat between these exact participants already exists
    const q = query(chatsCollection, where('participants', '==', participants.sort()));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return getChat(doc.id) as Promise<Chat>;
    }


    const unreadCounts: { [key: string]: number } = {};
    const participantInfo: { [key: string]: ChatParticipantInfo } = {};
    
    for (const pId of participants) {
        unreadCounts[pId] = 0;
        const info = await getParticipantInfo(pId);
        if(info) participantInfo[pId] = info;
    }

    const newChatData = {
        participants: participants.sort(),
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
