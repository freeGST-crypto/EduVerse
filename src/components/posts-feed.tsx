"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { users, posts as initialPosts, comments as initialComments } from "@/lib/data";
import type { Post, Comment as CommentType } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Heart, MessageCircle, MoreHorizontal, Share, Flag } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { awardPoints } from "@/lib/points";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCurrentUser } from "@/hooks/use-current-user";

const PostCard = ({ post, comments, onLike, onComment, onShare, onReport }: { post: Post, comments: CommentType[], onLike: (postId: string) => void, onComment: (postId: string, text: string) => void, onShare: (postId: string) => void, onReport: (postId: string) => void }) => {
    const { user: currentUser } = useAuth();
    const [commentText, setCommentText] = useState('');
    const [showComments, setShowComments] = useState(false);
    
    // The like state must be managed locally for optimistic updates
    const [localLikes, setLocalLikes] = useState(post.likes);
    const hasLiked = currentUser && post.authorInfo.id !== currentUser.id; // Simplified logic for demo

    const handleCommentSubmit = () => {
        if (commentText.trim()) {
            onComment(post.id, commentText);
            setCommentText('');
            setShowComments(true);
        }
    };
    
    const handleLikeClick = () => {
        onLike(post.id);
        // Optimistically update UI
        setLocalLikes(hasLiked ? localLikes - 1 : localLikes + 1);
    }

    return (
        <Card className="bg-secondary/50 border-border">
            <CardHeader className="flex flex-row items-center gap-4">
                <Avatar>
                    <AvatarImage src={post.authorInfo.avatar} alt={post.authorInfo.name} data-ai-hint="person portrait" />
                    <AvatarFallback>{post.authorInfo.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <p className="font-semibold">{post.authorInfo.name}</p>
                    <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
                    </p>
                </div>
                {currentUser && currentUser.id !== post.authorId && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onSelect={() => onReport(post.id)}>
                                <Flag className="mr-2 h-4 w-4" />
                                Report Post
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </CardHeader>
            <CardContent>
                <p className="whitespace-pre-wrap">{post.content}</p>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4">
                <div className="flex items-center gap-4 w-full">
                    <Button variant="ghost" size="sm" onClick={handleLikeClick}>
                        <Heart className={`mr-2 h-4 w-4 ${hasLiked ? "fill-red-500 text-red-500" : ""}`} />
                        {localLikes}
                    </Button>
                     <Button variant="ghost" size="sm" onClick={() => setShowComments(!showComments)}>
                        <MessageCircle className="mr-2 h-4 w-4" />
                        {comments.length}
                    </Button>
                     <Button variant="ghost" size="sm" onClick={() => onShare(post.id)}>
                        <Share className="mr-2 h-4 w-4" />
                        Share
                    </Button>
                </div>
                <AnimatePresence>
                {showComments && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="w-full space-y-2 pt-4 border-t">
                        {comments.map(comment => {
                             const commentAuthor = users.find(u => u.id === comment.authorId);
                             return (
                                <div key={comment.id} className="flex items-start gap-2 text-sm rounded-lg bg-background/50 p-2">
                                     <Avatar className="h-6 w-6">
                                        <AvatarImage src={commentAuthor?.avatar} alt={commentAuthor?.name} data-ai-hint="person portrait" />
                                        <AvatarFallback>{commentAuthor?.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                                    </Avatar>
                                    <div className="bg-muted px-3 py-2 rounded-lg">
                                        <span className="font-semibold text-xs">{commentAuthor?.name}</span>
                                        <p className="text-sm">{comment.text}</p>
                                    </div>
                                </div>
                             )
                        })}
                    </motion.div>
                )}
                </AnimatePresence>
                {currentUser && (
                     <div className="w-full flex items-center gap-2 pt-4 border-t">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={currentUser.avatar} />
                            <AvatarFallback>{currentUser.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <Textarea 
                            placeholder="Write a comment..." 
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            rows={1}
                            className="min-h-0 bg-background/50 flex-1"
                        />
                        <Button onClick={handleCommentSubmit} disabled={!commentText.trim()}>Post</Button>
                    </div>
                )}
            </CardFooter>
        </Card>
    )
}

export default function PostsFeed() {
    const { user: currentUser } = useAuth();
    const { login } = useCurrentUser();
    const [posts, setPosts] = useState<Post[]>(initialPosts);
    const [comments, setComments] = useState<CommentType[]>(initialComments);
    const [newPostContent, setNewPostContent] = useState('');
    const { toast } = useToast();

    const handleCreatePost = () => {
        if (!currentUser || newPostContent.trim() === "") return;

        const newPost: Post = {
            id: `post${Date.now()}`,
            postId: `post${Date.now()}`,
            authorId: currentUser.id,
            authorInfo: { id: currentUser.id, name: currentUser.name, sudoName: currentUser.sudoName, avatar: currentUser.avatar },
            content: newPostContent,
            timestamp: new Date().toISOString(),
            likes: 0,
            shares: 0,
            commentsCount: 0,
            type: 'qa',
            subject: 'General',
            class: currentUser.class,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        setPosts([newPost, ...posts]);
        setNewPostContent('');
        
        const updatedUser = awardPoints(currentUser.id, 10, 'post');
        if (login) login(updatedUser.id);
        
        toast({
            title: "Post Created!",
            description: "You've earned 10 points.",
        });
    };

    const handleLike = (postId: string) => {
        if (!currentUser) return;

        setPosts(posts.map(post => {
            if (post.id === postId) {
                // Simplified like toggle for demo
                const isLiked = post.likes > 0;
                 if (!isLiked) {
                    const postAuthor = users.find(u => u.id === post.authorId);
                    if (postAuthor && postAuthor.id !== currentUser.id) {
                       awardPoints(postAuthor.id, 1, 'like');
                    }
                    return { ...post, likes: post.likes + 1 };
                } else {
                     return { ...post, likes: post.likes - 1 };
                }
            }
            return post;
        }));
    };
    
    const handleComment = (postId: string, text: string) => {
        if (!currentUser) return;
        const newComment: CommentType = {
            id: `comment${Date.now()}`,
            commentId: `comment${Date.now()}`,
            postId: postId,
            authorId: currentUser.id,
            authorInfo: { id: currentUser.id, name: currentUser.name, sudoName: currentUser.sudoName, avatar: currentUser.avatar },
            text: text,
            timestamp: new Date().toISOString(),
        }
        setComments([newComment, ...comments]);

        const postAuthorId = posts.find(p => p.id === postId)?.authorId;
        if (postAuthorId && postAuthorId !== currentUser.id) {
            awardPoints(postAuthorId, 2, 'comment'); // Award 2 points for receiving a comment
        }
    }
    
    const handleShare = (postId: string) => {
        toast({
            title: "Post Shared",
            description: "The post has been shared (simulation).",
        });
    }

    const handleReport = (postId: string) => {
        // In a real app, this would send a report to the backend.
        toast({
            variant: "destructive",
            title: "Post Reported",
            description: "Thank you for your feedback. Our moderation team will review this post.",
        });
    }


    const sortedPosts = [...posts].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {currentUser && currentUser.role !== 'parent' && (
                <Card className="bg-secondary/50 border-border">
                    <CardHeader>
                        <div className="flex items-center gap-4">
                             <Avatar>
                                <AvatarImage src={currentUser.avatar} />
                                <AvatarFallback>{currentUser.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <Textarea
                                placeholder={`What's on your mind, ${currentUser.name.split(' ')[0]}?`}
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                className="bg-background/50 flex-1"
                            />
                        </div>
                    </CardHeader>
                    <CardFooter>
                        <Button onClick={handleCreatePost} disabled={!newPostContent.trim()} className="ml-auto">
                            Post & Earn 10 Points
                        </Button>
                    </CardFooter>
                </Card>
            )}

            <AnimatePresence>
                {sortedPosts.map(post => (
                    <motion.div key={post.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                       <PostCard 
                            post={post}
                            comments={comments.filter(c => c.postId === post.id).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())}
                            onLike={handleLike}
                            onComment={handleComment}
                            onShare={handleShare}
                            onReport={handleReport}
                        />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
