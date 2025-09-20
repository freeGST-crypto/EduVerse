"use client";

import { useState } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { users, posts as initialPosts, comments as initialComments } from "@/lib/data";
import type { Post, Comment as CommentType } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Heart, MessageCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { awardPoints } from "@/lib/points";

const PostCard = ({ post, comments, onLike, onComment }: { post: Post, comments: CommentType[], onLike: (postId: string) => void, onComment: (postId: string, text: string) => void }) => {
    const { currentUser } = useCurrentUser();
    const [commentText, setCommentText] = useState('');
    const author = users.find(u => u.userId === post.authorId);
    const hasLiked = currentUser && post.likes.includes(currentUser.userId);

    const handleCommentSubmit = () => {
        if (commentText.trim()) {
            onComment(post.postId, commentText);
            setCommentText('');
        }
    };

    return (
        <Card className="bg-secondary/50 border-border">
            <CardHeader className="flex flex-row items-center gap-4">
                <Avatar>
                    <AvatarImage src={author?.avatarUrl} alt={author?.name} data-ai-hint="person portrait" />
                    <AvatarFallback>{author?.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-semibold">{author?.name}</p>
                    <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
                    </p>
                </div>
            </CardHeader>
            <CardContent>
                <p className="whitespace-pre-wrap">{post.content}</p>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" onClick={() => onLike(post.postId)}>
                        <Heart className={`mr-2 h-4 w-4 ${hasLiked ? "fill-red-500 text-red-500" : ""}`} />
                        {post.likes.length} Likes
                    </Button>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MessageCircle className="h-4 w-4" />
                        {comments.length} Comments
                    </div>
                </div>
                <AnimatePresence>
                {comments.length > 0 && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="w-full space-y-2">
                        {comments.map(comment => {
                             const commentAuthor = users.find(u => u.userId === comment.authorId);
                             return (
                                <div key={comment.commentId} className="flex items-start gap-2 text-sm rounded-lg bg-background/50 p-2">
                                     <Avatar className="h-6 w-6">
                                        <AvatarImage src={commentAuthor?.avatarUrl} alt={commentAuthor?.name} data-ai-hint="person portrait" />
                                        <AvatarFallback>{commentAuthor?.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <span className="font-semibold">{commentAuthor?.name}</span>
                                        <p className="text-muted-foreground">{comment.text}</p>
                                    </div>
                                </div>
                             )
                        })}
                    </motion.div>
                )}
                </AnimatePresence>
                {currentUser && (
                     <div className="w-full flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={currentUser.avatarUrl} />
                            <AvatarFallback>{currentUser.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <Textarea 
                            placeholder="Write a comment..." 
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            rows={1}
                            className="min-h-0 bg-background/50"
                        />
                        <Button onClick={handleCommentSubmit} disabled={!commentText.trim()}>Post</Button>
                    </div>
                )}
            </CardFooter>
        </Card>
    )
}

export default function PostsFeed() {
    const { currentUser, login } = useCurrentUser();
    const [posts, setPosts] = useState<Post[]>(initialPosts);
    const [comments, setComments] = useState<CommentType[]>(initialComments);
    const [newPostContent, setNewPostContent] = useState('');
    const { toast } = useToast();

    const handleCreatePost = () => {
        if (!currentUser || newPostContent.trim() === "") return;

        const newPost: Post = {
            postId: `post${Date.now()}`,
            authorId: currentUser.userId,
            content: newPostContent,
            timestamp: new Date().toISOString(),
            likes: [],
        };
        
        setPosts([newPost, ...posts]);
        setNewPostContent('');
        
        const updatedUser = awardPoints(currentUser.userId, 10, 'post');
        login(updatedUser.userId); // This re-sets the current user state globally
        
        toast({
            title: "Post Created!",
            description: "You've earned 10 points.",
        });
    };

    const handleLike = (postId: string) => {
        if (!currentUser) return;

        setPosts(posts.map(post => {
            if (post.postId === postId) {
                if (post.likes.includes(currentUser.userId)) {
                     // Unlike
                    return { ...post, likes: post.likes.filter(id => id !== currentUser.userId) };
                } else {
                    // Like
                    const postAuthor = users.find(u => u.userId === post.authorId);
                    if (postAuthor && postAuthor.userId !== currentUser.userId) {
                       const updatedAuthor = awardPoints(postAuthor.userId, 1, 'like');
                       // In a real app, this state would update automatically via subscription.
                       // Here, we don't update the author's state in the UI to avoid complexity.
                    }
                    return { ...post, likes: [...post.likes, currentUser.userId] };
                }
            }
            return post;
        }));
    };
    
    const handleComment = (postId: string, text: string) => {
        if (!currentUser) return;
        const newComment: CommentType = {
            commentId: `comment${Date.now()}`,
            postId: postId,
            authorId: currentUser.userId,
            text: text,
            timestamp: new Date().toISOString(),
        }
        setComments([newComment, ...comments]);
    }

    const sortedPosts = [...posts].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {currentUser && !currentUser.isParent && (
                <Card className="bg-secondary/50 border-border">
                    <CardHeader>
                        <h2 className="text-lg font-semibold">Create a new post</h2>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-start gap-4">
                             <Avatar>
                                <AvatarImage src={currentUser.avatarUrl} />
                                <AvatarFallback>{currentUser.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <Textarea
                                placeholder={`What's on your mind, ${currentUser.name.split(' ')[0]}?`}
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                className="bg-background/50"
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button onClick={handleCreatePost} disabled={!newPostContent.trim()} className="ml-auto">
                            Post & Earn 10 Points
                        </Button>
                    </CardFooter>
                </Card>
            )}

            <AnimatePresence>
                {sortedPosts.map(post => (
                    <motion.div key={post.postId} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                       <PostCard 
                            post={post}
                            comments={comments.filter(c => c.postId === post.postId).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())}
                            onLike={handleLike}
                            onComment={handleComment}
                        />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
