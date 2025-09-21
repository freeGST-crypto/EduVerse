
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, Award, MessageSquare, Video, Medal, Share2 } from 'lucide-react';
import { getPosts, createPost } from '@/lib/services/posts';
import type { User, Post, GameScore } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { getGameScores } from '@/lib/services/games';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { CreatePostDialog } from '@/components/create-post-dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

type LeaderboardUser = {
    user: Pick<User, 'id' | 'name' | 'avatar' | 'sudoName' | 'class' | 'school'>;
    score: number;
    rank: number;
};

const LeaderboardTable = ({ users, scoreLabel, onShare }: { users: LeaderboardUser[], scoreLabel: string, onShare: (user: LeaderboardUser) => void }) => (
    <Table>
        <TableHeader>
            <TableRow>
                <TableHead className="w-16 text-center">Rank</TableHead>
                <TableHead>Student</TableHead>
                <TableHead className="text-right">{scoreLabel}</TableHead>
                <TableHead className="text-right">Actions</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
            {users.map((leaderboardUser) => (
                <TableRow key={leaderboardUser.user.id}>
                    <TableCell className="text-center font-bold text-lg">
                        {leaderboardUser.rank <= 3 ? (
                            <Medal className={`mx-auto h-7 w-7 ${
                                leaderboardUser.rank === 1 ? 'text-yellow-400' :
                                leaderboardUser.rank === 2 ? 'text-slate-400' :
                                'text-orange-400'
                            }`} />
                        ) : leaderboardUser.rank}
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={leaderboardUser.user.avatar} />
                                <AvatarFallback>{leaderboardUser.user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{leaderboardUser.user.sudoName}</p>
                                <p className="text-xs text-muted-foreground">@{leaderboardUser.user.name} &middot; Class {leaderboardUser.user.class} &middot; {leaderboardUser.user.school}</p>
                            </div>
                        </div>
                    </TableCell>
                    <TableCell className="text-right font-bold text-lg">{leaderboardUser.score.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => onShare(leaderboardUser)}>
                            <Share2 className="mr-2 h-4 w-4" /> Share
                        </Button>
                    </TableCell>
                </TableRow>
            ))}
        </TableBody>
    </Table>
);


const LeaderboardSkeleton = () => (
     <Card>
        <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full max-w-sm" />
        </CardHeader>
        <CardContent>
             <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-4 p-2">
                        <Skeleton className="h-12 w-16" />
                        <div className="space-y-2 flex-1">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                        </div>
                        <Skeleton className="h-6 w-12" />
                    </div>
                ))}
            </div>
        </CardContent>
    </Card>
)


export default function LeaderboardsPage() {
    const { user: currentUser } = useAuth();
    const { toast } = useToast();
    const [posts, setPosts] = useState<Post[]>([]);
    const [gameScores, setGameScores] = useState<GameScore[]>([]);
    const [loading, setLoading] = useState(true);

    const [isSharePostDialogOpen, setSharePostDialogOpen] = useState(false);
    const [shareText, setShareText] = useState('');
    

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const [fetchedPosts, fetchedGameScores] = await Promise.all([
                getPosts({feedType: 'trending'}),
                getGameScores()
            ]);
            setPosts(fetchedPosts);
            setGameScores(fetchedGameScores);
            setLoading(false);
        }
        fetchData();
    }, []);

    const quizMasters = useMemo((): LeaderboardUser[] => {
        const scores: Record<string, { user: GameScore['user'], totalScore: number }> = {};
        gameScores.forEach(gs => {
            if (!scores[gs.user.id]) {
                scores[gs.user.id] = { user: gs.user, totalScore: 0 };
            }
            scores[gs.user.id].totalScore += gs.score;
        });
        return Object.values(scores)
            .sort((a, b) => b.totalScore - a.totalScore)
            .slice(0, 10)
            .map((item, index) => ({ user: item.user, score: item.totalScore, rank: index + 1 }));
    }, [gameScores]);

    const contributors = useMemo((): LeaderboardUser[] => {
        const scores: Record<string, { user: Post['authorInfo'] & { class: string; school: string }, totalScore: number }> = {};
        posts.forEach(p => {
             const user = {
                ...p.authorInfo,
                class: p.class,
                school: 'Unknown School', // Replace with actual school if available
            };

            if (!scores[p.authorInfo.id]) {
                scores[p.authorInfo.id] = { user, totalScore: 0 };
            }
            scores[p.authorInfo.id].totalScore += (p.type === 'video' ? 10 : 5);
        });
        return Object.values(scores)
            .sort((a, b) => b.totalScore - a.totalScore)
            .slice(0, 10)
            .map((item, index) => ({ user: item.user, score: item.totalScore, rank: index + 1 }));
    }, [posts]);

    const communityHelpers = useMemo((): LeaderboardUser[] => {
        const scores: Record<string, { user: Post['authorInfo'] & { class: string, school: string }, totalScore: number }> = {};
        posts.forEach(p => {
            if (p.type === 'qa' && p.comments) {
                p.comments.forEach(c => {
                    const user = {
                        ...c.authorInfo,
                        class: 'Unknown', // Ideally fetched from user profile
                        school: 'Unknown School',
                    };

                    if (!scores[c.authorInfo.id]) {
                        scores[c.authorInfo.id] = { user, totalScore: 0 };
                    }
                    scores[c.authorInfo.id].totalScore += 1;
                });
            }
        });
        return Object.values(scores)
            .sort((a, b) => b.totalScore - a.totalScore)
            .slice(0, 10)
            .map((item, index) => ({ user: item.user, score: item.totalScore, rank: index + 1 }));
    }, [posts]);
    
    const handleShare = (leaderboardUser: LeaderboardUser) => {
        const text = `🎉 Let's celebrate @${leaderboardUser.user.sudoName} for achieving Rank #${leaderboardUser.rank} on the leaderboard! 🏆 #EduVerse #Leaderboard`;
        setShareText(text);
        setSharePostDialogOpen(true);
    };

    const handleCreatePost = async (postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>) => {
        if (!currentUser) return;
        try {
            await createPost(postData, currentUser);
            toast({
                title: 'Shared to Feed!',
                description: 'Your post celebrating the achievement has been shared.',
            });
        } catch (e) {
            toast({
                variant: 'destructive',
                title: 'Failed to share',
                description: 'Could not share the post to the feed.',
            });
        }
        setSharePostDialogOpen(false);
    };


    return (
        <Dialog open={isSharePostDialogOpen} onOpenChange={setSharePostDialogOpen}>
            <div className="space-y-8">
                <div className='flex items-center gap-4'>
                    <Trophy className="h-10 w-10 text-yellow-400" />
                    <div>
                    <h1 className="text-3xl font-bold">Leaderboards</h1>
                    <p className="text-muted-foreground">
                        See who's topping the charts in the EduVerse community!
                    </p>
                    </div>
                </div>

                 <Tabs defaultValue="quiz-masters" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="quiz-masters">
                            <Award className="mr-2 h-4 w-4"/>
                            Quiz Masters
                        </TabsTrigger>
                        <TabsTrigger value="top-contributors">
                             <Video className="mr-2 h-4 w-4"/>
                            Top Contributors
                        </TabsTrigger>
                        <TabsTrigger value="community-helpers">
                             <MessageSquare className="mr-2 h-4 w-4"/>
                            Community Helpers
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="quiz-masters">
                        {loading ? <LeaderboardSkeleton /> : (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Quiz Masters</CardTitle>
                                    <CardDescription>Top 10 students with the highest scores across all quizzes and games.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <LeaderboardTable users={quizMasters} scoreLabel="Total Score" onShare={handleShare} />
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                     <TabsContent value="top-contributors">
                        {loading ? <LeaderboardSkeleton /> : (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Top Contributors</CardTitle>
                                    <CardDescription>Top 10 students who have contributed the most by posting videos and questions.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <LeaderboardTable users={contributors} scoreLabel="Contribution Points" onShare={handleShare} />
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                     <TabsContent value="community-helpers">
                         {loading ? <LeaderboardSkeleton /> : (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Community Helpers</CardTitle>
                                    <CardDescription>Top 10 students who have helped others the most by answering questions.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <LeaderboardTable users={communityHelpers} scoreLabel="Answers Provided" onShare={handleShare} />
                                </CardContent>
                            </Card>
                         )}
                    </TabsContent>
                </Tabs>
            </div>
            <CreatePostDialog
                postType="qa"
                onCreatePost={handleCreatePost}
                initialContent={shareText}
                initialSubject="General Knowledge"
                onClose={() => setSharePostDialogOpen(false)}
            />
        </Dialog>
    );
}
    

    