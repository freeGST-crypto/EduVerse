
"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";
import { users, studyRooms as initialStudyRooms } from "@/lib/data";
import type { StudyRoom, User } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Clock, PlusCircle, Radio, BadgeDollarSign } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { awardPoints } from "@/lib/points";
import { useCurrentUser } from "@/hooks/use-current-user";
import Link from "next/link";

const RoomCard = ({ room }: { room: StudyRoom }) => {
    const { user: currentUser } = useAuth();
    const { login } = useCurrentUser();
    const { toast } = useToast();
    const host = users.find(u => u.id === room.hostId);
    const isParticipant = currentUser && room.participantIds.includes(currentUser.id);
    const isLive = new Date(room.startTime || '') <= new Date();

    const handleJoinRoom = () => {
        if (!currentUser) return;
        
        // This part is for simulation, in real app, you'd call a server function
        const updatedUser = awardPoints(currentUser.id, 5, 'study_room');
        if (login) login(updatedUser.id);

        toast({
            title: "Joined Study Room!",
            description: `You've earned 5 points for joining "${room.topic}".`,
        });

        // Here you would also update the room's participants list in your backend
    };

    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle>{room.name}</CardTitle>
                    <div className="flex items-center gap-2">
                        {room.isSponsored && (
                            <Badge variant="outline" className="text-amber-500 border-amber-500">
                                <BadgeDollarSign className="w-3 h-3 mr-1" /> Sponsored
                            </Badge>
                        )}
                        <Badge variant={isLive ? "destructive" : "secondary"} className="flex items-center">
                            {isLive && <Radio className="mr-1.5 h-3 w-3 animate-pulse" />}
                            {room.participantIds.length} / 20
                        </Badge>
                    </div>
                </div>
                <CardDescription>{room.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{format(new Date(room.startTime || ''), "PPp")}</span>
                </div>
                 <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Avatar className="h-6 w-6">
                        <AvatarImage src={host?.avatar} alt={host?.name} data-ai-hint="person portrait" />
                        <AvatarFallback>{host?.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <span>Hosted by {host?.name}</span>
                </div>
                <div>
                    <h4 className="font-semibold text-xs mb-2">Participants</h4>
                    <div className="flex flex-wrap gap-1">
                        {room.participantIds.slice(0, 5).map(pId => {
                            const participant = users.find(u => u.id === pId);
                            return participant ? <Avatar key={pId} className="h-8 w-8 border-2">
                                 <AvatarImage src={participant?.avatar} alt={participant?.name} data-ai-hint="person portrait"/>
                                 <AvatarFallback>{participant?.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar> : null
                        })}
                        {room.participantIds.length > 5 && (
                            <Avatar className="h-8 w-8 border-2 bg-muted">
                                <AvatarFallback>+{room.participantIds.length - 5}</AvatarFallback>
                            </Avatar>
                        )}
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                 <Button asChild className="w-full">
                    <Link href={`/dashboard/study-rooms/${room.id}`}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        {isLive ? "Enter Room" : (isParticipant ? "View Room" : "Join & Earn 5 Points")}
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    );
};


export default function StudyRooms() {
    const [studyRooms] = useState<StudyRoom[]>(initialStudyRooms);

    const { liveNow, upcoming } = useMemo(() => {
        const now = new Date();
        const live: StudyRoom[] = [];
        const future: StudyRoom[] = [];

        studyRooms.forEach(room => {
            if (new Date(room.startTime || '') <= now) {
                live.push(room);
            } else {
                future.push(room);
            }
        });
        
        live.sort((a,b) => new Date(b.startTime || '').getTime() - new Date(a.startTime || '').getTime());
        future.sort((a,b) => new Date(a.startTime || '').getTime() - new Date(b.startTime || '').getTime());

        return { liveNow: live, upcoming: future };
    }, [studyRooms]);

    return (
        <div className="space-y-8">
            {liveNow.length > 0 && (
                 <section>
                    <div className="flex items-center gap-2 mb-4">
                        <Radio className="h-6 w-6 text-destructive animate-pulse" />
                        <h2 className="text-2xl font-bold">Live Now</h2>
                    </div>
                     <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                         <AnimatePresence>
                            {liveNow.map((room, index) => (
                                 <motion.div
                                    key={room.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.3, delay: index * 0.1 }}
                                >
                                    <RoomCard room={room} />
                                </motion.div>
                            ))}
                         </AnimatePresence>
                    </div>
                 </section>
            )}
             {upcoming.length > 0 && (
                 <section>
                    <h2 className="text-2xl font-bold mb-4">Upcoming</h2>
                     <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                         <AnimatePresence>
                            {upcoming.map((room, index) => (
                                 <motion.div
                                    key={room.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.3, delay: index * 0.1 }}
                                >
                                    <RoomCard room={room} />
                                </motion.div>
                            ))}
                         </AnimatePresence>
                    </div>
                 </section>
            )}
            {liveNow.length === 0 && upcoming.length === 0 && (
                <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
                    <p className="text-muted-foreground">No study rooms scheduled yet.</p>
                </div>
            )}
        </div>
    );
}
