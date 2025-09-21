
'use client';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Upload, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { TalentEntry, Comment as CommentType, User } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { CreatePostDialog } from "@/components/create-post-dialog";
import { Post } from "@/lib/types";
import { getTalents, createTalent, likeTalent, commentOnTalent } from "@/lib/services/talents";
import { Skeleton } from "@/components/ui/skeleton";

export default function TalentHubPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [talents, setTalents] = useState<TalentEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitDialogOpen, setSubmitDialogOpen] = useState(false);

  useEffect(() => {
    const fetchTalents = async () => {
        setLoading(true);
        try {
            const fetchedTalents = await getTalents();
            setTalents(fetchedTalents);
        } catch (error) {
            console.error("Failed to fetch talents", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not load Talent Hub.' });
        } finally {
            setLoading(false);
        }
    }
    fetchTalents();
  }, [toast]);

  const handleSubmitTalent = async (postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>) => {
    if (!user) return;
    
    try {
        const newTalent = await createTalent(postData, user);
        setTalents(prev => [newTalent, ...prev]);
        toast({
            title: "Talent Submitted!",
            description: "Your talent has been successfully showcased on the hub."
        });
    } catch(e) {
         toast({ variant: 'destructive', title: 'Submission Failed' });
    }
    setSubmitDialogOpen(false);
  }

  const handleLike = async (entryId: string) => {
    if (!user) {
        toast({ variant: 'destructive', title: 'You must be logged in to like a post.'});
        return;
    };

    await likeTalent(entryId, user.id);

    setTalents(prev => prev.map(t => {
        if (t.id === entryId) {
            const isLiked = t.likes.includes(user.id);
            const newLikes = isLiked ? t.likes.filter(id => id !== user.id) : [...t.likes, user.id];
            return { ...t, likes: newLikes };
        }
        return t;
    }));
  };

  const handleAddComment = async (entryId: string, text: string) => {
    if (!user) return;

    const newComment = await commentOnTalent(entryId, text, user);
    
    setTalents(prev => prev.map(t => {
        if (t.id === entryId) {
            return { ...t, comments: [...(t.comments || []), newComment] };
        }
        return t;
    }));
  };
  
  if (loading) {
      return (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => <TalentCard.Skeleton key={i} />)}
          </div>
      )
  }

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
              key={talent.id} 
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
    const author = talent.authorInfo;
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    
    const isLiked = currentUser ? talent.likes.includes(currentUser.id) : false;

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (commentText.trim()) {
            onComment(talent.id, commentText);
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
                    <Button variant="ghost" size="sm" onClick={() => onLike(talent.id)}>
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
                             const commentAuthor = comment.authorInfo;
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

TalentCard.Skeleton = function TalentCardSkeleton() {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="aspect-video w-full" />
                <div className="space-y-2">
                     <Skeleton className="h-5 w-20" />
                     <Skeleton className="h-6 w-4/5" />
                     <Skeleton className="h-4 w-full" />
                     <Skeleton className="h-4 w-2/3" />
                </div>
            </CardContent>
             <CardFooter>
                <div className="flex w-full justify-between">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-24" />
                </div>
            </CardFooter>
        </Card>
    )
}
