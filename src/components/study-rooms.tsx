"use client";

import { useState } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { users, studyRooms as initialStudyRooms } from "@/lib/data";
import type { StudyRoom } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Clock, PlusCircle } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { awardPoints } from "@/lib/points";

export default function StudyRooms() {
    const { currentUser, login } = useCurrentUser();
    const [studyRooms, setStudyRooms] = useState<StudyRoom[]>(initialStudyRooms);
    const { toast } = useToast();

    const handleJoinRoom = (roomId: string) => {
        if (!currentUser) return;
        
        setStudyRooms(prevRooms => prevRooms.map(room => {
            if (room.roomId === roomId && !room.participants.includes(currentUser.userId)) {
                
                const updatedUser = awardPoints(currentUser.userId, 5, 'study_room');
                login(updatedUser.userId);

                toast({
                    title: "Joined Study Room!",
                    description: `You've earned 5 points for joining "${room.topic}".`,
                });

                return { ...room, participants: [...room.participants, currentUser.userId] };
            }
            return room;
        }));
    };

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
             <AnimatePresence>
                {studyRooms.map((room, index) => {
                    const host = users.find(u => u.userId === room.hostId);
                    const isParticipant = currentUser && room.participants.includes(currentUser.userId);

                    return (
                        <motion.div
                            key={room.roomId}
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
                                        <Badge variant="secondary">{room.participants.length} / 20</Badge>
                                    </div>
                                    <CardDescription>{room.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow space-y-4">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Clock className="h-4 w-4" />
                                        <span>{format(new Date(room.startTime), "PPp")}</span>
                                    </div>
                                     <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Avatar className="h-6 w-6">
                                            <AvatarImage src={host?.avatarUrl} alt={host?.name} data-ai-hint="person portrait" />
                                            <AvatarFallback>{host?.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                                        </Avatar>
                                        <span>Hosted by {host?.name}</span>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-xs mb-2">Participants</h4>
                                        <div className="flex flex-wrap gap-1">
                                            {room.participants.map(pId => {
                                                const participant = users.find(u => u.userId === pId);
                                                return <Avatar key={pId} className="h-8 w-8 border-2">
                                                     <AvatarImage src={participant?.avatarUrl} alt={participant?.name} data-ai-hint="person portrait"/>
                                                     <AvatarFallback>{participant?.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                                                </Avatar>
                                            })}
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button 
                                        className="w-full" 
                                        onClick={() => handleJoinRoom(room.roomId)} 
                                        disabled={isParticipant || currentUser?.isParent}
                                    >
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        {isParticipant ? "Joined" : "Join & Earn 5 Points"}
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
