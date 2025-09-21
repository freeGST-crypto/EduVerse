
'use client';

import { useEffect, useState } from 'react';
import type { Chat, User } from '@/lib/types';
import { getChats, getChatRecipients, createChat } from '@/lib/services/chat';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNowStrict } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, Search } from 'lucide-react';
import { Input } from './ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { useToast } from '@/hooks/use-toast';


interface ChatListProps {
    currentUser: User;
}

export function ChatList({ currentUser }: ChatListProps) {
    const [chats, setChats] = useState<Chat[]>([]);
    const [loading, setLoading] = useState(true);
    const [recipients, setRecipients] = useState<Pick<User, 'id' | 'name' | 'sudoName' | 'avatar'>[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const [hasFetchedRecipients, setHasFetchedRecipients] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const userChats = await getChats(currentUser.id);
                setChats(userChats);
            } catch (error) {
                console.error("Failed to fetch chat data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [currentUser.id]);

    const handleAccordionChange = async (value: string) => {
        if (value === 'new-chat' && !hasFetchedRecipients) {
            try {
                const potentialRecipients = await getChatRecipients();
                setRecipients(potentialRecipients.filter(u => u.id !== currentUser.id));
                setHasFetchedRecipients(true);
            } catch (error) {
                 console.error("Failed to fetch recipients:", error);
            }
        }
    };

    const handleStartChat = async (recipientId: string) => {
        try {
            const newChat = await createChat([currentUser.id, recipientId], currentUser);
            router.push(`/dashboard/chat/${newChat.id}`);
        } catch (error) {
            console.error("Failed to create chat", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not start a new chat.' });
        }
    };

    const filteredRecipients = recipients.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.sudoName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b">
                 <h2 className="text-xl font-bold">Chats</h2>
            </div>
            {loading ? (
                 <div className="flex items-center justify-center flex-grow">
                    <Loader2 className="h-6 w-6 animate-spin" />
                </div>
            ) : (
                <ScrollArea className="flex-grow">
                    {/* Existing Chats */}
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
                                            <p className={cn("text-sm truncate", unreadCount > 0 ? "text-foreground font-bold" : "text-muted-foreground")}>{chat.lastMessage}</p>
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

                    {/* New Chat Section */}
                    <Accordion type="single" collapsible onValueChange={handleAccordionChange} className="w-full px-4 pt-2">
                        <AccordionItem value="new-chat">
                            <AccordionTrigger className="text-muted-foreground hover:no-underline">Start new chat</AccordionTrigger>
                            <AccordionContent>
                                <div className="relative mb-2">
                                     <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search users..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-8"
                                    />
                                </div>
                                <div className="space-y-1">
                                    {filteredRecipients.map(user => (
                                        <div
                                            key={user.id}
                                            className="flex items-center gap-3 p-2 rounded-md hover:bg-muted cursor-pointer"
                                            onClick={() => handleStartChat(user.id)}
                                        >
                                            <Avatar>
                                                <AvatarImage src={user.avatar} />
                                                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <p className="font-semibold">{user.sudoName}</p>
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </ScrollArea>
            )}
        </div>
    );
}
