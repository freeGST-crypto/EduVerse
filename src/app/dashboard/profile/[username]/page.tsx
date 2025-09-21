
"use client";

import { useAuth } from "@/hooks/use-auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ShieldAlert, BookText, Gamepad2, Users, Heart, Award, GraduationCap, School, Edit, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useState, useEffect } from "react";
import { EditProfileDialog } from "@/components/edit-profile-dialog";
import { User } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { useParams, useRouter } from "next/navigation";
import { getUserProfile } from "@/lib/services/users";
import { UserPosts } from "@/components/user-posts";

export default function OtherProfilePage() {
  const { user: currentUser, setUser } = useAuth();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { toast } = useToast();
  const params = useParams();
  const router = useRouter();
  
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  const username = typeof params.username === 'string' ? params.username : '';

  useEffect(() => {
    const fetchUser = async () => {
        if (!username) {
            // Redirect to own profile if no username is provided
            router.push('/dashboard/profile');
            return;
        };
        setLoading(true);
        // This is a simplified search. In a real app, you'd query by username/sudoName.
        const fetchedUser = await getUserProfile(username);
        setProfileUser(fetchedUser);
        setLoading(false);
    }
    fetchUser();
  }, [username, router]);


  if (loading || !profileUser) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  const isOwnProfile = currentUser?.id === profileUser.id;

  const handleProfileUpdate = (updatedData: Partial<User>) => {
    if (!setUser) return;
    setUser(prevUser => {
        if (!prevUser) return null;
        return { ...prevUser, ...updatedData };
    });
    setProfileUser(prev => prev ? {...prev, ...updatedData} : null);
    toast({
        title: "Profile Updated",
        description: "Your changes have been saved successfully.",
    });
    setIsEditDialogOpen(false);
  };

  const totalPoints = profileUser.coins;
  const earned = profileUser.transactions?.filter(t => t.type === 'earn').reduce((acc, t) => acc + t.amount, 0) || totalPoints;
  const redeemed = earned - totalPoints;

  return (
    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
      <div className="space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader className="flex flex-col items-center gap-4 p-6 sm:flex-row sm:text-left">
              <Avatar className="h-24 w-24 border-4 border-primary">
                <AvatarImage src={profileUser.avatar} alt={profileUser.name} data-ai-hint="person portrait" />
                <AvatarFallback className="text-3xl">
                  {profileUser.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1">
                <CardTitle className="text-3xl font-bold text-primary">{profileUser.sudoName}</CardTitle>
                <CardDescription className="text-lg">{profileUser.name} ({profileUser.email})</CardDescription>
                <div className="flex items-center justify-center sm:justify-start gap-4 pt-1 text-muted-foreground text-sm">
                  <div className="flex items-center gap-1.5">
                      <School className="h-4 w-4" />
                      <span>{profileUser.school}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                      <GraduationCap className="h-4 w-4" />
                      <span>Class {profileUser.class}</span>
                  </div>
                </div>
              </div>
              {isOwnProfile && (
                <DialogTrigger asChild>
                    <Button variant="outline">
                        <Edit className="mr-2 h-4 w-4"/>
                        Edit Profile
                    </Button>
                </DialogTrigger>
              )}
            </CardHeader>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card>
                <CardHeader>
                  <CardTitle>Profile Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profileUser.bio && (
                      <div>
                          <h4 className="font-semibold mb-2 text-sm text-muted-foreground">About Me</h4>
                          <p className="text-sm italic text-foreground/80">{profileUser.bio}</p>
                      </div>
                  )}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><strong>Syllabus/Stream:</strong> {profileUser.syllabus}</div>
                    <div><strong>Area:</strong> {profileUser.area}</div>
                    <div><strong>Role:</strong> <span className="capitalize">{profileUser.role}</span></div>
                    <div><strong>Willing to Tutor:</strong> {profileUser.willing_to_tutor ? 'Yes' : 'No'}</div>
                    <div>
                      <h4 className="font-semibold mb-2">Medium:</h4>
                      <div className="flex flex-wrap gap-2">
                          {profileUser.languages.map(lang => <Badge key={lang} variant="secondary">{lang}</Badge>)}
                      </div>
                  </div>
                  </div>
                  <div>
                      <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Parental Control</h4>
                      {profileUser.isParentalVerified ? (
                          <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                          <CheckCircle className="mr-2 h-4 w-4" /> Verified
                          </Badge>
                      ) : (
                          <Badge variant="destructive">
                          <ShieldAlert className="mr-2 h-4 w-4" /> Not Verified
                          </Badge>
                      )}
                  </div>
                  <div>
                      <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Interests</h4>
                      <div className="flex flex-wrap gap-2">
                          {profileUser.sports.map(interest => <Badge key={interest} variant="secondary">{interest}</Badge>)}
                      </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
             <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <Card>
                    <CardHeader>
                        <CardTitle>Posts by {profileUser.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UserPosts userId={profileUser.id} />
                    </CardContent>
                </Card>
             </motion.div>
          </div>
          <div className="lg:col-span-1 space-y-8">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <Link href="/dashboard/wallet">
                      <Card className="hover:bg-muted/50 transition-colors">
                          <CardHeader className="flex flex-row items-center justify-between pb-2">
                              <CardTitle className="text-sm font-medium">Knowledge Coins</CardTitle>
                              <Award className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          <CardContent>
                              <div className="text-4xl font-bold text-primary">{totalPoints.toLocaleString()}</div>
                              <p className="text-xs text-muted-foreground">Total points available</p>
                              <div className="mt-4">
                                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                      <span>Earned: {earned.toLocaleString()}</span>
                                      <span>Redeemed: {redeemed.toLocaleString()}</span>
                                  </div>
                                  <Progress value={(totalPoints / (earned || 1)) * 100} />
                              </div>
                          </CardContent>
                      </Card>
                  </Link>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Card>
                      <CardHeader>
                          <CardTitle>Activity Overview</CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-wrap gap-2">
                          <Link href="/dashboard/games"><Badge variant="outline" className="cursor-pointer hover:bg-accent"><BookText className="mr-1 h-3 w-3" /> Quizzes</Badge></Link>
                          <Link href="/dashboard/games"><Badge variant="outline" className="cursor-pointer hover:bg-accent"><Gamepad2 className="mr-1 h-3 w-3" /> Games</Badge></Link>
                          <Link href="/dashboard/study-rooms"><Badge variant="outline" className="cursor-pointer hover:bg-accent"><Users className="mr-1 h-3 w-3" /> Study Rooms</Badge></Link>
                          <Link href="/dashboard/posts"><Badge variant="outline" className="cursor-pointer hover:bg-accent"><Heart className="mr-1 h-3 w-3" /> Engagement</Badge></Link>
                      </CardContent>
                  </Card>
              </motion.div>
          </div>
        </div>
      </div>
      {isOwnProfile && (
        <EditProfileDialog
            user={profileUser}
            onUpdate={handleProfileUpdate}
            onClose={() => setIsEditDialogOpen(false)}
        />
      )}
    </Dialog>
  );
}
