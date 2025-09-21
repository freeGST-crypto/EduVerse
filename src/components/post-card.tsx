
'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Heart, MessageCircle, Share, MoreHorizontal, Flag, Send, Edit, Trash2, Info } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Post, Comment as CommentType, User } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from './ui/dropdown-menu';
import { Textarea } from './ui/textarea';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';
import { CreatePostDialog } from './create-post-dialog';
import { Dialog } from './ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type PostCardProps = {
    post: Post;
    onLike?: (postId: string) => void;
    onComment?: (postId: string, text: string) => void;
    onReport?: (postId: string) => void;
    onDelete?: (postId: string) => void;
    onUpdate?: (post: Post) => void;
    onShare?: (post: Post) => void;
}

export function PostCard({ post, onLike, onComment, onReport, onDelete, onUpdate, onShare }: PostCardProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const [isLiked, setIsLiked] = useState(user && post.likes && Array.isArray(post.likes) ? post.likes.includes(user.id) : false);
    const [likeCount, setLikeCount] = useState(Array.isArray(post.likes) ? post.likes.length : 0);
    const isAuthor = user?.id === post.authorId;

    const handleLike = () => {
        if (!user) {
            toast({ variant: 'destructive', title: 'You must be logged in to like a post.'});
            return;
        };
        if(onLike) onLike(post.id);
        setIsLiked(!isLiked);
        setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    };

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            toast({ variant: 'destructive', title: 'You must be logged in to comment.'});
            return;
        }
        if (commentText.trim() && onComment) {
            onComment(post.id, commentText);
            setCommentText('');
            if (!showComments) setShowComments(true);
        }
    };

    const handleShare = async () => {
        const shareData = {
            title: `Check out this post on EduVerse!`,
            text: `"${post.content.substring(0, 100)}..." by ${post.authorInfo.sudoName}`,
            url: window.location.origin + `/dashboard/posts/${post.id}` // Assuming a post detail page exists
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
                toast({ title: 'Shared successfully!' });
            } catch (err) {
                console.error('Share failed:', err);
            }
        } else {
            // Fallback for browsers that don't support Web Share API
            if (onShare) {
                onShare(post);
            }
        }
    };

    const handleReport = () => {
        if(onReport) onReport(post.id);
        toast({ title: 'Post reported', description: 'Thank you for your feedback. Our team will review this post.' });
    };

    const handleDelete = () => {
        if (onDelete) onDelete(post.id);
        toast({ variant: "destructive", title: "Post deleted" });
    }

    const handleUpdate = (updatedData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>) => {
        if (onUpdate) {
            onUpdate({ ...post, ...updatedData });
        }
        setIsEditing(false);
        toast({ title: "Post updated successfully!"});
    }
    
    return (
        <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <Card>
                <CardHeader className="flex flex-row items-center gap-4">
                    <Avatar>
                        <AvatarImage src={post.authorInfo.avatar} alt={post.authorInfo.name} />
                        <AvatarFallback>{post.authorInfo.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <p className="font-semibold">{post.authorInfo.name}</p>
                        <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
                        </p>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            {isAuthor && (
                                <>
                                 <DropdownMenuItem onSelect={() => setIsEditing(true)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Post
                                </DropdownMenuItem>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                            <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                                            <span className="text-destructive">Delete Post</span>
                                        </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete your post.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                                <DropdownMenuSeparator />
                                </>
                            )}
                            <DropdownMenuItem onSelect={handleReport}>
                                <Flag className="mr-2 h-4 w-4" />
                                Report
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="whitespace-pre-wrap">{post.content}</p>
                     {post.type === 'video' && post.videoUrl ? (
                         <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black flex items-center justify-center text-center">
                            <Image src={"https://placehold.co/600x400/000000/FFFFFF/png?text=Video+Upload"} alt="Video placeholder" fill className="object-cover opacity-50" />
                            <div className="z-10 p-4 bg-black/50 rounded-lg">
                                <h3 className="font-bold text-white">Video Upload Placeholder</h3>
                                <p className="text-sm text-white/80">This is a placeholder. Full video upload requires Firebase Storage.</p>
                            </div>
                        </div>
                    ) : post.type === 'qa' && post.imageUrl ? (
                        <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                            <Image src={post.imageUrl} alt="Post image" fill className="object-cover" />
                        </div>
                    ) : null}
                    {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {post.tags.map(tag => (
                                <span key={tag} className="text-sm font-semibold text-primary">#{tag}</span>
                            ))}
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex flex-col items-start gap-4">
                    <div className="flex w-full items-center justify-between text-sm text-muted-foreground">
                        <div className="flex gap-4">
                            <Button variant="ghost" size="sm" onClick={handleLike}>
                                <Heart className={cn("mr-2 h-4 w-4", isLiked && "fill-red-500 text-red-500")} />
                                {likeCount}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setShowComments(!showComments)}>
                                <MessageCircle className="mr-2 h-4 w-4" />
                                {post.commentsCount}
                            </Button>
                        </div>
                        <Button variant="ghost" size="sm" onClick={handleShare}>
                            <Share className="mr-2 h-4 w-4" />
                            Share
                        </Button>
                    </div>

                    {showComments && (
                        <div className="w-full space-y-4 border-t pt-4">
                            {post.comments?.map(comment => {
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
                            {user && (
                                <form onSubmit={handleCommentSubmit} className="flex w-full items-center gap-2">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={user.avatar} />
                                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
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
            <CreatePostDialog
                postType={post.type}
                onCreatePost={handleUpdate}
                initialContent={post.content}
                initialSubject={post.subject}
                onClose={() => setIsEditing(false)}
            />
        </Dialog>
    )
}


PostCard.Skeleton = function PostCardSkeleton() {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-1/4" />
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="aspect-video w-full" />
            </CardContent>
            <CardFooter>
                <div className="flex w-full justify-between">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                </div>
            </CardFooter>
        </Card>
    );
};
