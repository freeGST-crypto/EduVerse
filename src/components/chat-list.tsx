'use client';

import { useEffect, useState } from 'react';
import type { Chat, User } from '@/lib/types';
import { getChats } from '@/lib/services/chat';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNowStrict } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { NewChatDialog } from './new-chat-dialog';
import { Button } from './ui/button';
import { PlusCircle, Loader2 } from 'lucide-radix';

interface ChatListProps {
    currentUser: User;
}

export function ChatList({ currentUser }: ChatListProps) {
    const [chats, setChats] = useState<Chat[]>([]);
    const [loading, setLoading] = useState(true);
    const params = useParams();

    useEffect(() => {
        const fetchChats = async () => {
            setLoading(true);
            try {
                const userChats = await getChats(currentUser.id);
                setChats(userChats);
            } catch (error) {
                console.error("Failed to fetch chats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchChats();
    }, [currentUser.id]);

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b flex justify-between items-center">
                 <h2 className="text-xl font-bold">Chats</h2>
                 <NewChatDialog currentUser={currentUser} />
            </div>
            {loading ? (
                 <div className="flex items-center justify-center flex-grow">
                    <Loader2 className="h-6 w-6 animate-spin" />
                </div>
            ) : (
                <ScrollArea className="flex-grow">
                    {chats.map(chat => {
                        const otherParticipantId = chat.participants.find(p => p !== currentUser.id);
                        if (!otherParticipantId) return null;

                        const otherParticipant = chat.participantInfo[otherParticipantId];
                        const unreadCount = chat.unreadCounts[currentUser.id] || 0;

                        return (
                            <Link key={chat.id} href={`/dashboard/chat/${chat.id}`} className="block">
                                <div className={cn(
                                    "flex items-center gap-3 p-4 border-b hover:bg-muted/50",
                                    params.chatId === chat.id && "bg-muted"
                                )}>
                                    <Avatar>
                                        <AvatarImage src={otherParticipant?.avatar} />
                                        <AvatarFallback>{otherParticipant?.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 truncate">
                                        <div className="flex justify-between">
                                            <p className="font-semibold truncate">{otherParticipant.sudoName}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {chat.lastTimestamp ? formatDistanceToNowStrict(chat.lastTimestamp.toDate(), { addSuffix: true }) : ''}
                                            </p>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                                            {unreadCount > 0 && (
                                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                                                    {unreadCount}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </ScrollArea>
            )}
        </div>
    );
}
