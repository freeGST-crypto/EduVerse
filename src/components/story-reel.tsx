// Placeholder for StoryReel component.
import { Card, CardContent } from "@/components/ui/card";
import { users } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const StoryReel = () => {
    const storyUsers = users.filter(u => !u.isParent).slice(0, 8);
    return (
        <Card>
            <CardContent className="p-4">
                 <div className="flex space-x-4 overflow-x-auto pb-2">
                    {storyUsers.map(user => (
                        <div key={user.userId} className="flex flex-col items-center space-y-1 flex-shrink-0">
                            <div className="relative">
                                <Avatar className="h-16 w-16 border-2 border-primary">
                                    <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person story" />
                                    <AvatarFallback>{user.name.split(" ").map(n=>n[0]).join('')}</AvatarFallback>
                                </Avatar>
                            </div>
                            <span className="text-xs text-muted-foreground w-16 truncate text-center">{user.name}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
