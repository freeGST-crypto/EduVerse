'use client';
import { talents, users } from "@/lib/data";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Upload } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function TalentHubPage() {
  const { toast } = useToast();

  const handleSubmitTalent = () => {
    toast({
        title: "Feature Coming Soon!",
        description: "The ability to submit your talent is currently under development."
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold">Talent Hub</h1>
            <p className="text-muted-foreground">
            Showcase your skills and discover what others are creating.
            </p>
        </div>
        <Button onClick={handleSubmitTalent}>
            <Upload className="mr-2 h-4 w-4" />
            Submit Your Talent
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {talents.map((talent) => {
            const author = users.find(u => u.id === talent.userId);
            return (
                <Card key={talent.entryId}>
                    <CardHeader className="flex flex-row items-center gap-4">
                        <Avatar>
                            <AvatarImage src={author?.avatar} alt={author?.name} data-ai-hint="person portrait" />
                            <AvatarFallback>{author?.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{author?.name}</p>
                            <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(talent.timestamp), { addSuffix: true })}
                            </p>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="aspect-video relative w-full overflow-hidden rounded-lg">
                           <Image src={talent.mediaUrl} alt={talent.title} fill className="object-cover" data-ai-hint="talent showcase" />
                        </div>
                        <div>
                            <Badge variant="secondary" className="mb-2 capitalize">{talent.category}</Badge>
                            <CardTitle className="text-lg">{talent.title}</CardTitle>
                            <CardDescription>{talent.description}</CardDescription>
                        </div>
                    </CardContent>
                    <CardFooter className="flex items-center gap-4">
                         <Button variant="ghost" size="sm">
                            <Heart className={`mr-2 h-4 w-4`} />
                            {talent.likes.length} Likes
                        </Button>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MessageCircle className="h-4 w-4" />
                            0 Comments
                        </div>
                    </CardFooter>
                </Card>
            )
        })}
      </div>
    </div>
  );
}
