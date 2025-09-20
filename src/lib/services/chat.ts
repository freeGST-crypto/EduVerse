
// This service is a placeholder and currently uses mock data.
// In a real Firebase app, this would be replaced with Firestore queries.

import { users, posts } from '@/lib/data';
import type { Chat, User, ChatMessage } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';

let mockChats: Chat[] = [
    {
        id: 'chat01',
        participants: ['child01', 'child03'],
        participantInfo: {
            'child01': { id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200' },
            'child03': { id: 'child03', name: 'Arjun Verma', sudoName: 'Arjun_Codes', avatar: 'https://picsum.photos/seed/child03/200/200' }
        },
        lastMessage: 'Sure, I can help with that!',
        lastSenderId: 'child03',
        lastTimestamp: Timestamp.fromMillis(Date.now() - 60000 * 5), // 5 minutes ago
        unreadCounts: { 'child01': 1, 'child03': 0 }
    },
    {
        id: 'chat02',
        participants: ['child01', 'teacher01'],
        participantInfo: {
            'child01': { id: 'child01', name: 'Rohan Sharma', sudoName: 'Rohan_Rocks', avatar: 'https://picsum.photos/seed/child01/200/200' },
            'teacher01': { id: 'teacher01', name: 'Meera Kapoor', sudoName: 'MeeraK', avatar: 'https://picsum.photos/seed/teacher01/200/200' }
        },
        lastMessage: 'Thank you for the clarification, Ms. Kapoor.',
        lastSenderId: 'child01',
        lastTimestamp: Timestamp.fromMillis(Date.now() - 60000 * 60 * 2), // 2 hours ago
        unreadCounts: { 'child01': 0, 'teacher01': 0 }
    }
];

let mockMessages: { [key: string]: ChatMessage[] } = {
    'chat01': [
        { id: 'msg1', senderId: 'child01', text: 'Hey, I had a question about the physics homework.', timestamp: Timestamp.fromMillis(Date.now() - 60000 * 6), status: 'read', readBy: ['child03'] },
        { id: 'msg2', senderId: 'child03', text: 'Sure, I can help with that!', timestamp: Timestamp.fromMillis(Date.now() - 60000 * 5), status: 'delivered', readBy: [] },
    ],
    'chat02': [
         { id: 'msg3', senderId: 'child01', text: 'Thank you for the clarification, Ms. Kapoor.', timestamp: Timestamp.fromMillis(Date.now() - 60000 * 60 * 2), status: 'sent', readBy: [] },
    ]
}

// In a real app, you would use onSnapshot for real-time updates.
export async function getChats(userId: string): Promise<Chat[]> {
    const userChats = mockChats.filter(chat => chat.participants.includes(userId));
    // Sort by last message timestamp
    userChats.sort((a, b) => (b.lastTimestamp?.toMillis() || 0) - (a.lastTimestamp?.toMillis() || 0));
    return Promise.resolve(userChats);
}


export async function getChat(chatId: string): Promise<Chat | null> {
    const chat = mockChats.find(c => c.id === chatId);
    return Promise.resolve(chat || null);
}

export async function getMessages(chatId: string): Promise<ChatMessage[]> {
    const messages = mockMessages[chatId] || [];
    messages.sort((a,b) => a.timestamp.toMillis() - b.timestamp.toMillis());
    return Promise.resolve(messages);
}

export async function sendMessage(chatId: string, senderId: string, text: string): Promise<ChatMessage> {
    const newMsg: ChatMessage = {
        id: `msg${Date.now()}`,
        senderId,
        text,
        timestamp: Timestamp.now(),
        status: 'sent',
        readBy: [],
    };
    if (mockMessages[chatId]) {
        mockMessages[chatId].push(newMsg);
    } else {
        mockMessages[chatId] = [newMsg];
    }
    
    // Update last message on chat
    const chat = mockChats.find(c => c.id === chatId);
    if(chat) {
        chat.lastMessage = text;
        chat.lastSenderId = senderId;
        chat.lastTimestamp = newMsg.timestamp;
        // Reset unread count for sender, increment for others
        Object.keys(chat.unreadCounts).forEach(userId => {
            if (userId === senderId) {
                chat.unreadCounts[userId] = 0;
            } else {
                chat.unreadCounts[userId] = (chat.unreadCounts[userId] || 0) + 1;
            }
        });
    }

    // Simulate delivery
    setTimeout(() => { newMsg.status = 'delivered' }, 1000);


    return Promise.resolve(newMsg);
}

export async function markAsRead(chatId: string, userId: string): Promise<void> {
    const chat = mockChats.find(c => c.id === chatId);
    if (chat && chat.unreadCounts[userId] > 0) {
        chat.unreadCounts[userId] = 0;
    }

    const messages = mockMessages[chatId];
    if (messages) {
        messages.forEach(msg => {
            if (msg.senderId !== userId && !msg.readBy.includes(userId)) {
                msg.readBy.push(userId);
                msg.status = 'read';
            }
        });
    }
    return Promise.resolve();
}

export async function getChatRecipients(): Promise<Pick<User, 'id' | 'name' | 'sudoName' | 'avatar'>[]> {
    // In a real app, you might fetch recent contacts or allow searching all users
    return Promise.resolve(users.map(u => ({ id: u.id, name: u.name, sudoName: u.sudoName, avatar: u.avatar })));
}

export async function createChat(participants: string[], user: User): Promise<Chat> {
    const newChat: Chat = {
        id: `chat_${Date.now()}`,
        participants,
        participantInfo: {},
        lastMessage: 'Chat created',
        lastSenderId: user.id,
        lastTimestamp: Timestamp.now(),
        unreadCounts: {},
    };

    participants.forEach(pId => {
        const pUser = users.find(u => u.id === pId);
        if(pUser) {
            newChat.participantInfo[pId] = { id: pUser.id, name: pUser.name, sudoName: pUser.sudoName, avatar: pUser.avatar };
            newChat.unreadCounts[pId] = 0;
        }
    })

    mockChats.unshift(newChat);
    return Promise.resolve(newChat);
}

    