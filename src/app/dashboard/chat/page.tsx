'use client';

import { ChatList } from '@/components/chat-list';
import { useAuth } from '@/hooks/use-auth';
import { Loader2, MessageSquare } from 'lucide-react';

export default function ChatPage() {
    const { user, authLoading } = useAuth();

    if (authLoading) {
        return (
            <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    if (!user) return null;

    return (
        <div className="grid h-[calc(100vh-10rem)] grid-cols-1 md:grid-cols-3 lg:grid-cols-4">
            <div className="border-r">
                <ChatList currentUser={user} />
            </div>
            <div className="hidden h-full flex-col items-center justify-center md:col-span-2 lg:col-span-3 md:flex">
                 <div className="flex flex-col items-center text-center text-muted-foreground">
                    <MessageSquare className="h-12 w-12" />
                    <h2 className="mt-4 text-xl font-semibold">Select a chat to start messaging</h2>
                    <p>Your conversations will appear here.</p>
                </div>
            </div>
        </div>
    );
}
