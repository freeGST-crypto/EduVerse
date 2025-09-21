
'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/hooks/use-auth';
import type { Chat, ChatMessage, User } from '@/lib/types';
import { getChat, getMessages, sendMessage, markAsRead } from '@/lib/services/chat';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Send, Check, CheckCheck, Loader2, Paperclip, Smile, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatList } from '@/components/chat-list';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

function MessageStatus({ status }: { status: ChatMessage['status'] }) {
    if (status === 'read') {
        return <CheckCheck className="h-4 w-4 text-blue-500" />;
    }
    if (status === 'delivered') {
        return <CheckCheck className="h-4 w-4 text-muted-foreground" />;
    }
    return <Check className="h-4 w-4 text-muted-foreground" />;
}

export default function ChatRoomPage() {
    const params = useParams();
    const router = useRouter();
    const chatId = params.chatId as string;
    const { user, authLoading } = useAuth();
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const scrollViewportRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (user && chatId) {
            const fetchChatData = async () => {
                setLoading(true);
                try {
                    const [chatData, messagesData] = await Promise.all([
                        getChat(chatId),
                        getMessages(chatId),
                    ]);
                    setChat(chatData);
                    setMessages(messagesData);
                    
                    if (chatData?.unreadCounts[user.id] > 0) {
                        await markAsRead(chatId, user.id);
                    }

                } catch (error) {
                    console.error("Failed to fetch chat data", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchChatData();
        }
    }, [user, chatId]);

     useEffect(() => {
        if (scrollViewportRef.current) {
            scrollViewportRef.current.scrollTop = scrollViewportRef.current.scrollHeight;
        }
    }, [messages, loading]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim() && user && chat) {
            const text = newMessage;
            setNewMessage('');
            
            const sentMessage = await sendMessage(chat.id, user.id, text);
            setMessages(prev => [...prev, sentMessage]);
        }
    };
    
    if (authLoading || loading) {
        return (
             <div className="grid h-[calc(100vh-10rem)] grid-cols-1 md:grid-cols-3 lg:grid-cols-4">
                {user && <div className="border-r"><ChatList currentUser={user} /></div>}
                <div className="flex h-full items-center justify-center md:col-span-2 lg:col-span-3">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            </div>
        );
    }
    
    if (!chat || !user) {
        return <div>Chat not found or user not loaded.</div>;
    }

    const otherParticipantId = chat.participants.find(p => p !== user.id);
    const otherParticipant = otherParticipantId ? chat.participantInfo[otherParticipantId] : null;

    return (
        <div className="grid h-[calc(100vh-10rem)] grid-cols-1 md:grid-cols-3 lg:grid-cols-4">
            <div className="hidden border-r md:block">
                <ChatList currentUser={user} />
            </div>
            <div className="flex flex-col h-full md:col-span-2 lg:col-span-3">
                 <Card className="flex-grow flex flex-col border-0 md:border rounded-lg">
                    <CardHeader className="flex flex-row items-center gap-4 border-b p-4">
                        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => router.push('/dashboard/chat')}>
                            <ArrowLeft />
                        </Button>
                        {otherParticipant && (
                            <Link href={`/dashboard/profile/${otherParticipant.id}`}>
                                <Avatar>
                                    <AvatarImage src={otherParticipant.avatar} alt={otherParticipant.name} />
                                    <AvatarFallback>{otherParticipant.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                                </Avatar>
                            </Link>
                        )}
                        <div>
                            <h2 className="text-lg font-semibold">{otherParticipant?.sudoName || 'Chat'}</h2>
                            <p className="text-sm text-muted-foreground flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                                Active now
                            </p>
                        </div>
                    </CardHeader>
                     <CardContent className="flex-grow p-0">
                        <ScrollArea className="h-[calc(100vh-22rem)]" ref={scrollAreaRef} viewportRef={scrollViewportRef}>
                            <div className="p-4 space-y-4">
                                {messages.map((msg) => {
                                     const isCurrentUser = msg.senderId === user.id;
                                     const senderInfo = chat.participantInfo[msg.senderId];
                                     return (
                                        <div key={msg.id} className={cn("flex items-end gap-2", isCurrentUser && "justify-end")}>
                                             {!isCurrentUser && (
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={senderInfo?.avatar} alt={senderInfo?.name} />
                                                    <AvatarFallback>{senderInfo?.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                            )}
                                            <div className={cn("max-w-[70%] rounded-lg px-3 py-2", isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted")}>
                                                <p className="text-sm">{msg.text}</p>
                                                <div className="flex items-center justify-end gap-1.5 mt-1">
                                                    <p className="text-xs opacity-70">
                                                        {format(msg.timestamp.toDate(), 'p')}
                                                    </p>
                                                    {isCurrentUser && <MessageStatus status={msg.status} />}
                                                </div>
                                            </div>
                                             {isCurrentUser && (
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={senderInfo?.avatar} alt={senderInfo?.name} />
                                                    <AvatarFallback>{senderInfo?.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                            )}
                                        </div>
                                     )
                                })}
                            </div>
                        </ScrollArea>
                    </CardContent>
                    <CardFooter className="p-4 border-t bg-background">
                        <form onSubmit={handleSendMessage} className="flex w-full items-center gap-2">
                             <Button type="button" variant="ghost" size="icon">
                                <Smile className="h-5 w-5" />
                                <span className="sr-only">Add emoji</span>
                            </Button>
                             <Button type="button" variant="ghost" size="icon">
                                <Paperclip className="h-5 w-5" />
                                <span className="sr-only">Attach file</span>
                            </Button>
                            <Input
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                className="flex-1"
                                autoComplete="off"
                            />
                            <Button type="submit" size="icon" disabled={!newMessage.trim()}>
                                <Send className="h-5 w-5" />
                                <span className="sr-only">Send message</span>
                            </Button>
                        </form>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
