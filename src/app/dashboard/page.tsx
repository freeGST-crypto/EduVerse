
'use client';
import { CreatePost } from '@/components/create-post';
import { ForYouFeed } from '@/components/for-you-feed';
import { PostCard } from '@/components/post-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState, useEffect, Suspense } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSearch } from '@/hooks/use-search';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import type { Post, Tutor, User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, Users as UsersIcon, UserCheck } from 'lucide-react';
import { FollowingFeed } from '@/components/following-feed';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { createPost, getPosts } from '@/lib/services/posts';
import { getTutors } from '@/lib/services/users';
import { StoryReel } from '@/components/story-reel';
import { users as allUsers } from '@/lib/data';
import { UserListDialog } from '@/components/user-list-dialog';
import PostsFeed from '@/components/posts-feed';

const subjects = [
  'All', 'Mathematics', 'Science', 'English', 'History', 'Geography', 'Biology', 'Chemistry', 'Physics', 'Computer Science', 'Art', 'Music', 'Mythology', 'Entertainment', 'General Knowledge', 'Current Affairs', 'Environmental Science', 'Civics', 'Economics', 'Cooking'
];

function TrendingPosts({ subjectFilter }: { subjectFilter: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      const trendingPosts = await getPosts({
        feedType: 'trending',
        subject: subjectFilter === 'All' ? undefined : subjectFilter,
      });
      setPosts(trendingPosts);
      setLoading(false);
    };
    fetchPosts();
  }, [subjectFilter]);

  if (loading) {
    return (
      <div className="space-y-4">
        <PostCard.Skeleton />
        <PostCard.Skeleton />
      </div>
    );
  }

  return <PostsFeed initialPosts={posts} feedType='trending' subject={subjectFilter} />;
}


export default function HomePage() {
  const { toast } = useToast();
  const { user, authLoading } = useAuth();
  const { searchQuery } = useSearch();
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [posts, setPosts] = useState<Post[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [followers, setFollowers] = useState<User[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  
  useEffect(() => {
    if (user) {
        setFollowers(allUsers.filter(u => user.followers.includes(u.id)));
        setFollowing(allUsers.filter(u => user.following.includes(u.id)));
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;

    const fetchInitialData = async () => {
        try {
            setPostsLoading(true);
            const [fetchedTutors, initialPosts] = await Promise.all([
                getTutors(),
                getPosts({feedType: 'trending'})
            ]);
            setTutors(fetchedTutors as Tutor[]);
            setPosts(initialPosts);
        } catch (error) {
            console.error("Failed to fetch initial data", error);
            toast({
                variant: 'destructive',
                title: 'Error loading data',
                description: 'Could not load data from the database.'
            });
        } finally {
            setPostsLoading(false);
        }
    }
    fetchInitialData();
  }, [authLoading, toast]);

  const handleCreatePost = async (postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>) => {
    if (!user) return;
    
    try {
      const newPost = await createPost(postData, user);
      setPosts(prevPosts => [newPost, ...prevPosts]);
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
  
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
      <div className="space-y-6 lg:col-span-3">
        <StoryReel />
        {user && <CreatePost onCreatePost={handleCreatePost} />}
        <div className="block lg:hidden">
          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Select a subject" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map((subject) => (
                <SelectItem key={subject} value={subject}>
                  {subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Tabs defaultValue="foryou" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="foryou">For You</TabsTrigger>
            <TabsTrigger value="trending">Trending Q&A</TabsTrigger>
            <TabsTrigger value="following">Following</TabsTrigger>
          </TabsList>
          <TabsContent value="foryou" className="mt-4 space-y-4">
            <ForYouFeed />
          </TabsContent>
          <TabsContent value="trending" className="mt-4 space-y-4">
              <TrendingPosts subjectFilter={subjectFilter} />
            </TabsContent>
          <TabsContent value="following" className="mt-4">
             <FollowingFeed />
          </TabsContent>
        </Tabs>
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
                  </Link>
                  <div className='flex justify-around mt-2'>
                        <UserListDialog users={followers} title="Followers">
                            <div className='text-center cursor-pointer p-2 rounded-lg hover:bg-muted'>
                                <p className='font-bold text-lg'>{followers.length}</p>
                                <p className='text-xs text-muted-foreground flex items-center gap-1'><UsersIcon className='h-3 w-3'/>Followers</p>
                            </div>
                        </UserListDialog>
                         <UserListDialog users={following} title="Following">
                            <div className='text-center cursor-pointer p-2 rounded-lg hover:bg-muted'>
                                <p className='font-bold text-lg'>{following.length}</p>
                                <p className='text-xs text-muted-foreground flex items-center gap-1'><UserCheck className='h-3 w-3'/>Following</p>
                            </div>
                        </UserListDialog>
                  </div>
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
                      {tutors.map(tutor => (
                           <Link key={tutor.userId} href={`/dashboard/tutors`} className="block rounded-md p-2 hover:bg-muted">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={tutor.avatar} />
                                    <AvatarFallback>{tutor.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{tutor.sudoName}</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                    {tutor.subjects?.slice(0, 2).map(subject => (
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
