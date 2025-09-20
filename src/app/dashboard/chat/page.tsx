import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { users } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function ChatPage() {
  const otherUser = users.find(u => u.userId === 'child01');

  return (
    <div className="flex h-[calc(100vh-12rem)] flex-col">
      <Card className="flex-grow flex flex-col">
        <CardHeader className="flex flex-row items-center gap-4">
          {otherUser && <Avatar>
            <AvatarImage src={otherUser.avatarUrl} alt={otherUser.name} data-ai-hint="person portrait" />
            <AvatarFallback>{otherUser.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>}
          <div>
            <CardTitle>{otherUser?.name || 'Chat'}</CardTitle>
            <CardDescription>Online</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex-grow space-y-4 overflow-y-auto">
          {/* Chat messages will go here */}
          <div className="flex items-end gap-2">
            {otherUser && <Avatar className="h-8 w-8">
              <AvatarImage src={otherUser.avatarUrl} alt={otherUser.name} data-ai-hint="person portrait" />
              <AvatarFallback>{otherUser.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>}
            <div className="rounded-lg bg-muted p-3">
              <p className="text-sm">Hey, how's it going?</p>
            </div>
          </div>
        </CardContent>
        <div className="border-t p-4">
          <div className="relative">
            <Input
              placeholder="Type your message..."
              className="pr-12"
            />
            <Button
              type="submit"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
            >
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
