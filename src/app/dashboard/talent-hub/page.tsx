
'use client';
import { talents as initialTalents, users } from "@/lib/data";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Upload, Send, MoreHorizontal, Flag } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { TalentEntry, Comment as CommentType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { CreatePostDialog } from "@/components/create-post-dialog";
import { Post } from "@/lib/types";

export default function TalentHubPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [talents, setTalents] = useState(initialTalents);
  const [isSubmitDialogOpen, setSubmitDialogOpen] = useState(false);

  const handleSubmitTalent = (postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>) => {
    if (!user) return;
    
    const newTalent: TalentEntry = {
      entryId: `talent-${Date.now()}`,
      userId: user.id,
      mediaUrl: postData.videoUrl || postData.imageUrl || `https://picsum.photos/seed/newtalent${Date.now()}/600/400`,
      category: postData.subCategory || postData.subject,
      title: postData.content.substring(0, 50), // Simple title extraction
      description: postData.content,
      timestamp: new Date().toISOString(),
      likes: [],
      comments: [],
    };

    setTalents(prev => [newTalent, ...prev]);

    toast({
        title: "Talent Submitted!",
        description: "Your talent has been successfully showcased on the hub."
    });
    setSubmitDialogOpen(false);
  }

  const handleLike = (entryId: string) => {
    if (!user) {
        toast({ variant: 'destructive', title: 'You must be logged in to like a post.'});
        return;
    };
    setTalents(prev => prev.map(t => {
        if (t.entryId === entryId) {
            const isLiked = t.likes.includes(user.id);
            const newLikes = isLiked ? t.likes.filter(id => id !== user.id) : [...t.likes, user.id];
            return { ...t, likes: newLikes };
        }
        return t;
    }));
  };

  const handleAddComment = (entryId: string, text: string) => {
    if (!user) return;

    const newComment: CommentType = {
        id: `comment-${Date.now()}`,
        commentId: `comment-${Date.now()}`,
        postId: entryId, // Using entryId as postId for consistency
        authorId: user.id,
        text: text,
        timestamp: new Date().toISOString(),
        authorInfo: { id: user.id, name: user.name, sudoName: user.sudoName, avatar: user.avatar }
    };

    setTalents(prev => prev.map(t => {
        if (t.entryId === entryId) {
            return { ...t, comments: [...(t.comments || []), newComment] };
        }
        return t;
    }));
  };

  return (
    <Dialog open={isSubmitDialogOpen} onOpenChange={setSubmitDialogOpen}>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
              <h1 className="text-3xl font-bold">Talent Hub</h1>
              <p className="text-muted-foreground">
              Showcase your skills and discover what others are creating.
              </p>
          </div>
          <DialogTrigger asChild>
            <Button>
                <Upload className="mr-2 h-4 w-4" />
                Submit Your Talent
            </Button>
          </DialogTrigger>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {talents.map((talent) => (
            <TalentCard 
              key={talent.entryId} 
              talent={talent} 
              onLike={handleLike}
              onComment={handleAddComment}
              currentUser={user}
            />
          ))}
        </div>
      </div>
      <CreatePostDialog 
        postType="video"
        onCreatePost={handleSubmitTalent}
        initialSubject="Entertainment"
        onClose={() => setSubmitDialogOpen(false)}
      />
    </Dialog>
  );
}


type TalentCardProps = {
  talent: TalentEntry;
  onLike: (entryId: string) => void;
  onComment: (entryId: string, text: string) => void;
  currentUser: User | null;
}

const TalentCard = ({ talent, onLike, onComment, currentUser }: TalentCardProps) => {
    const author = users.find(u => u.id === talent.userId);
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    
    const isLiked = currentUser ? talent.likes.includes(currentUser.id) : false;

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (commentText.trim()) {
            onComment(talent.entryId, commentText);
            setCommentText('');
        }
    };

    return (
        <Card>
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
            <CardFooter className="flex flex-col items-start gap-4">
                 <div className="flex w-full items-center justify-between text-sm text-muted-foreground">
                    <Button variant="ghost" size="sm" onClick={() => onLike(talent.entryId)}>
                        <Heart className={cn("mr-2 h-4 w-4", isLiked && "fill-red-500 text-red-500")} />
                        {talent.likes.length} Likes
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setShowComments(!showComments)}>
                        <MessageCircle className="mr-2 h-4 w-4" />
                        {talent.comments?.length || 0} Comments
                    </Button>
                </div>

                 {showComments && (
                    <div className="w-full space-y-4 border-t pt-4">
                        {talent.comments?.map(comment => {
                             const commentAuthor = users.find(u => u.id === comment.authorId);
                             return (
                                <div key={comment.id} className="flex items-start gap-3 text-sm">
                                     <Avatar className="h-8 w-8">
                                        <AvatarImage src={commentAuthor?.avatar} alt={commentAuthor?.name} />
                                        <AvatarFallback>{commentAuthor?.name?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 rounded-lg bg-muted/50 px-3 py-2">
                                        <p className="font-semibold">{commentAuthor?.name}</p>
                                        <p>{comment.text}</p>
                                    </div>
                                </div>
                             )
                        })}
                        {currentUser && (
                            <form onSubmit={handleCommentSubmit} className="flex w-full items-center gap-2">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={currentUser.avatar} />
                                    <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <Textarea
                                    placeholder="Write a comment..."
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                    rows={1}
                                    className="min-h-0 flex-1 resize-none"
                                />
                                <Button type="submit" size="icon" disabled={!commentText.trim()}>
                                    <Send className="h-4 w-4" />
                                    <span className="sr-only">Send comment</span>
                                </Button>
                            </form>
                        )}
                    </div>
                )}
            </CardFooter>
        </Card>
    )
}
