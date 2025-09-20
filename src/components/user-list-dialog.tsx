
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { Search } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';

interface UserListDialogProps {
  users: User[];
  title: string;
  children: React.ReactNode;
}

export function UserListDialog({ users, title, children }: UserListDialogProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.sudoName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFollow = (userName: string) => {
    toast({
      title: `Followed ${userName}!`,
      description: `You are now following ${userName}.`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <ScrollArea className="h-72">
          <div className="space-y-2 p-1">
            {filteredUsers.length > 0 ? (
              filteredUsers.map(user => (
              <div key={user.id} className="flex items-center justify-between gap-3 rounded-md p-2 hover:bg-muted">
                <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">{user.sudoName}</p>
                        <p className="text-sm text-muted-foreground">@{user.name}</p>
                    </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => handleFollow(user.sudoName)}>Follow</Button>
              </div>
            ))
            ) : (
                <p className="text-center text-sm text-muted-foreground p-4">No users found.</p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
