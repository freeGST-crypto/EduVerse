
'use client';
import { CreatePost } from '@/components/create-post';
import { PostCard } from '@/components/post-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSearch } from '@/hooks/use-search';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import type { Post, Tutor, User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, Users as UsersIcon, UserCheck, Bot, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { createPost, getPosts, likePost, addComment, reportPost } from '@/lib/services/posts';
import { getTutors } from '@/lib/services/users';
import { StoryReel } from '@/components/story-reel';
import PostsFeed from '@/components/posts-feed';

export default function DashboardPage() {
  const { toast } = useToast();
  const { user, authLoading } = useAuth();
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const router = useRouter();
  const [followersCount, setFollowersCount] = useState<number | null>(null);
  
  useEffect(() => {
    if (user) {
        const count = user.followers?.length > 0
            ? user.followers.reduce((acc, id) => acc + Math.floor(Math.random() * 5), 25)
            : 125;
        setFollowersCount(count);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user?.role === 'parent') {
      router.replace('/dashboard/parent');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (authLoading || user?.role === 'parent') return;

    const fetchTutors = async () => {
        try {
            const fetchedTutors = await getTutors();
            setTutors(fetchedTutors as Tutor[]);
        } catch (error) {
            console.error("Failed to fetch tutors", error);
            toast({
                variant: 'destructive',
                title: 'Error loading data',
                description: 'Could not load tutors from the database.'
            });
        }
    }
    fetchTutors();
  }, [authLoading, toast, user]);

  const handleCreatePost = async (postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>) => {
    if (!user) return;
    
    try {
      await createPost(postData, user as User);
      toast({
          title: 'Post Created & Coins Earned!',
          description: `You've earned coins for your new post.`
      });
    } catch (error) {
       console.error("Failed to create post:", error);
       toast({
        variant: 'destructive',
        title: 'Failed to Create Post',
        description: `Your post could not be saved.`,
       });
    }
  }

  const featuredTutors = tutors.slice(0, 3);
  
  if (authLoading || !user || user.role === 'parent') {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        {user?.role === 'parent' && <p className="ml-2">Redirecting to parent view...</p>}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
      <div className="space-y-6 lg:col-span-3">
        <StoryReel />
        <div className='max-w-2xl mx-auto w-full'>
          {user && <CreatePost onCreatePost={handleCreatePost} />}
          <div className="mt-6">
            <Tabs defaultValue="for-you" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="for-you">For You</TabsTrigger>
                <TabsTrigger value="trending">Trending Q&A</TabsTrigger>
                <TabsTrigger value="following">Following</TabsTrigger>
              </TabsList>
              <TabsContent value="for-you" className="mt-6">
                <PostsFeed feedType="for-you" />
              </TabsContent>
              <TabsContent value="trending" className="mt-6">
                <PostsFeed feedType="trending" />
              </TabsContent>
              <TabsContent value="following" className="mt-6">
                <PostsFeed feedType="following" />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
      <aside className="hidden space-y-6 lg:block">
          {authLoading ? (
             <Skeleton className="h-48 w-full" />
          ) : user ? (
            <Card>
              <CardContent className='p-4'>
                  <Link href="/dashboard/profile" className='block hover:bg-muted p-2 rounded-lg'>
                      <div className='flex items-center gap-3'>
                          <Avatar className='h-12 w-12'>
                              <AvatarImage src={user.avatar} />
                              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                              <p className='font-semibold'>{user.sudoName}</p>
                              <p className='text-sm text-muted-foreground'>@{user.name}</p>
                          </div>
                      </div>
                      <div className='flex justify-around mt-4'>
                          <div className='text-center'>
                              <p className='font-bold text-lg'>{followersCount !== null ? followersCount : '...'}</p>
                              <p className='text-xs text-muted-foreground flex items-center gap-1'><UsersIcon className='h-3 w-3'/>Followers</p>
                          </div>
                           <div className='text-center'>
                              <p className='font-bold text-lg'>{user.following.length}</p>
                              <p className='text-xs text-muted-foreground flex items-center gap-1'><UserCheck className='h-3 w-3'/>Following</p>
                          </div>
                      </div>
                  </Link>
              </CardContent>
            </Card>
          ) : null}
          <Card>
              <CardContent className="p-2">
                <h3 className="p-2 text-lg font-semibold flex items-center gap-2">
                    <GraduationCap className="h-5 w-5"/>
                    Featured Tutors
                </h3>
                  <div className="space-y-2">
                      {featuredTutors.map(tutor => (
                           <Link key={tutor.userId} href={`/dashboard/tutors`} className="block rounded-md p-2 hover:bg-muted">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={tutor.avatar} />
                                    <AvatarFallback>{tutor.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{tutor.sudoName}</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                    {tutor.subjects.slice(0, 2).map(subject => (
                                        <Badge key={subject} variant="secondary">{subject}</Badge>
                                    ))}
                                    </div>
                                </div>
                            </div>
                           </Link>
                      ))}
                  </div>
              </CardContent>
          </Card>
      </aside>
    </div>
  );
}

    