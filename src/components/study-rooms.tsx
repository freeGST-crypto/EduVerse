"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { users, studyRooms as initialStudyRooms } from "@/lib/data";
import type { StudyRoom, User } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Clock, PlusCircle } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { awardPoints } from "@/lib/points";
import { useCurrentUser } from "@/hooks/use-current-user";
import Link from "next/link";

export default function StudyRooms() {
    const { user: currentUser } = useAuth();
    const { login } = useCurrentUser();
    const [studyRooms, setStudyRooms] = useState<StudyRoom[]>(initialStudyRooms);
    const { toast } = useToast();

    const handleJoinRoom = (roomId: string) => {
        if (!currentUser) return;
        
        setStudyRooms(prevRooms => prevRooms.map(room => {
            if (room.id === roomId && !room.participantIds.includes(currentUser.id)) {
                
                const updatedUser = awardPoints(currentUser.id, 5, 'study_room');
                if (login) login(updatedUser.id);

                toast({
                    title: "Joined Study Room!",
                    description: `You've earned 5 points for joining "${room.topic}".`,
                });

                return { ...room, participantIds: [...room.participantIds, currentUser.id] };
            }
            return room;
        }));
    };

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
             <AnimatePresence>
                {studyRooms.map((room, index) => {
                    const host = users.find(u => u.id === room.hostId);
                    const isParticipant = currentUser && room.participantIds.includes(currentUser.id);

                    return (
                        <motion.div
                            key={room.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                        >
                            <Card className="flex flex-col h-full">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle>{room.topic}</CardTitle>
                                        <Badge variant="secondary">{room.participantIds.length} / 20</Badge>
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
                                            {isParticipant ? "Enter Room" : "Join & Earn 5 Points"}
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        </motion.div>
                    )
                })}
            </AnimatePresence>
        </div>
    );
}
