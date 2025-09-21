
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { UserPlus, UserCheck, Loader2 } from 'lucide-react';
import { recommendFriends, RecommendFriendsOutput } from '@/ai/flows/recommend-friends-flow';
import { getAllUsers, updateUserProfile } from '@/lib/services/users';
import { User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

export function PeopleYouMayKnow() {
  const { user: currentUser, setUser: setCurrentUser } = useAuth();
  const [recommendations, setRecommendations] = useState<RecommendFriendsOutput>([]);
  const [loading, setLoading] = useState(true);
  const [followed, setFollowed] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  useEffect(() => {
    if (!currentUser) return;

    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        const allUsers = await getAllUsers();
        const candidateUsers = allUsers.filter(
          u => u.id !== currentUser.id && !currentUser.following.includes(u.id)
        );

        if (candidateUsers.length === 0) {
            setLoading(false);
            return;
        }

        // Create plain objects to pass to the server action
        const plainCurrentUser = {
            id: currentUser.id,
            name: currentUser.name,
            sudoName: currentUser.sudoName,
            avatar: currentUser.avatar,
            school: currentUser.school,
            class: currentUser.class,
            area: currentUser.area,
            subjects: currentUser.subjects || [],
            sports: currentUser.sports || [],
        };

        const plainCandidateUsers = candidateUsers.map(u => ({
            id: u.id,
            name: u.name,
            sudoName: u.sudoName,
            avatar: u.avatar,
            school: u.school,
            class: u.class,
            area: u.area,
            subjects: u.subjects || [],
            sports: u.sports || [],
        }));


        const recommended = await recommendFriends({
          currentUser: plainCurrentUser,
          candidateUsers: plainCandidateUsers,
        });
        setRecommendations(recommended);
      } catch (error) {
        console.error("Failed to fetch friend recommendations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [currentUser]);

  const handleFollow = async (userIdToFollow: string) => {
    if (!currentUser || !setCurrentUser) return;
    
    setFollowed(prev => ({...prev, [userIdToFollow]: true}));
    
    try {
        const newFollowing = [...currentUser.following, userIdToFollow];
        await updateUserProfile(currentUser.id, { following: newFollowing });
        
        setCurrentUser(prev => prev ? ({ ...prev, following: newFollowing }) : null);

        toast({
            title: "Followed!",
            description: "You are now following this user.",
        });

    } catch (error) {
        setFollowed(prev => ({...prev, [userIdToFollow]: false}));
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not follow user."
        });
    }
  };

  if (loading) {
    return <PeopleYouMayKnow.Skeleton />;
  }

  if (recommendations.length === 0) {
    return null; // Don't show the card if there are no recommendations
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>People You May Know</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map(({ user, reason }) => {
          const isFollowed = followed[user.id] || currentUser?.following.includes(user.id);
          return (
            <div key={user.id} className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={user.avatar} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden">
                <p className="font-semibold truncate">{user.sudoName}</p>
                <p className="text-xs text-muted-foreground truncate">{reason}</p>
              </div>
              <Button
                size="sm"
                variant={isFollowed ? "ghost" : "default"}
                onClick={() => !isFollowed && handleFollow(user.id)}
                disabled={isFollowed}
              >
                {isFollowed ? (
                    <>
                        <UserCheck className="mr-2 h-4 w-4" /> Following
                    </>
                ) : (
                    <>
                        <UserPlus className="mr-2 h-4 w-4" /> Follow
                    </>
                )}
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

PeopleYouMayKnow.Skeleton = function PeopleYouMayKnowSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1 space-y-1">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-3 w-32" />
                        </div>
                        <Skeleton className="h-9 w-24 rounded-md" />
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
