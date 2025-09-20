'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { PlusCircle, User, Users } from 'lucide-react';
import { getChatRecipients, createChat } from '@/lib/services/chat';
import type { User as AppUser } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

interface NewChatDialogProps {
    currentUser: AppUser;
}

export function NewChatDialog({ currentUser }: NewChatDialogProps) {
    const [open, setOpen] = useState(false);
    const [recipients, setRecipients] = useState<Pick<AppUser, 'id' | 'name' | 'sudoName' | 'avatar'>[]>([]);
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        if (open) {
            const fetchRecipients = async () => {
                const users = await getChatRecipients();
                // Filter out the current user
                setRecipients(users.filter(u => u.id !== currentUser.id));
            };
            fetchRecipients();
        }
    }, [open, currentUser.id]);

    const handleStartChat = async (recipientId: string) => {
        try {
            const newChat = await createChat([currentUser.id, recipientId], currentUser);
            setOpen(false);
            router.push(`/dashboard/chat/${newChat.id}`);
        } catch (error) {
            console.error("Failed to create chat", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not start a new chat.' });
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <PlusCircle />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Start a new chat</DialogTitle>
                </DialogHeader>
                <ScrollArea className="h-72">
                    <div className="space-y-1 p-4">
                        {recipients.map(user => (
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
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}