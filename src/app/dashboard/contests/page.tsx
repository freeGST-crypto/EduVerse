
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Trophy,
  Star,
  Clapperboard,
  Mic,
  FlaskConical,
  LocateIcon,
  Calendar,
  Info,
  Brain,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';
import { Contest } from '@/lib/types';
import { getContests } from '@/lib/services/contests';

const annualAwards = [
    { title: 'Brilliant of the Year', icon: Trophy, href: '/dashboard/leaderboard', description: 'Highest score across all quizzes.' },
    { title: 'Talent of the Year', icon: Star, href: '/dashboard/talent-hub', description: 'Most celebrated creative talent.' },
    { title: 'Dance of the Year', icon: Clapperboard, href: '/dashboard/entertainment', description: 'Most liked dance performance.' },
    { title: 'Experiment of the Year', icon: FlaskConical, href: '/dashboard/subjects/science', description: 'Most innovative science experiment video.' },
    { title: 'Singer of the Year', icon: Mic, href: '/dashboard/entertainment', description: 'Best vocal performance.' },
];

export default function ContestsPage() {
    const [allContests, setAllContests] = useState<Contest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchContests = async () => {
            setLoading(true);
            const contests = await getContests();
            setAllContests(contests);
            setLoading(false);
        };
        fetchContests();
    }, []);

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin"/></div>
    }

    const offlineEvents = allContests.filter(c => c.isOfflineEvent);
    const onlineContests = allContests.filter(c => !c.isOfflineEvent);
    
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Contests & Awards</h1>
                <p className="text-muted-foreground">
                    Compete for prestigious awards and showcase your excellence.
                </p>
            </div>
            
            <section>
                <h2 className="text-2xl font-bold mb-4">Annual Awards</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    {annualAwards.map(award => (
                    <Link href={award.href} key={award.title}>
                        <Card className="h-full flex flex-col items-center justify-center text-center p-4 hover:bg-primary/10 hover:shadow-lg transition-all">
                            <award.icon className="h-10 w-10 text-primary mb-2" />
                            <CardHeader className="p-0">
                                <CardTitle className="text-lg">{award.title}</CardTitle>
                            </CardHeader>
                            <CardDescription className="text-xs mt-1">{award.description}</CardDescription>
                        </Card>
                    </Link>
                    ))}
                </div>
            </section>
            
            {onlineContests.length > 0 && (
                <section>
                    <h2 className="text-2xl font-bold mb-4">Online E-Sports & Tournaments</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {onlineContests.map(event => (
                            <Card key={event.id}>
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle className='flex items-center gap-2'>
                                            {event.icon === 'Brain' ? <Brain/> : <Trophy/>}
                                            {event.title}
                                        </CardTitle>
                                        <Badge variant={event.status === 'Upcoming' ? 'default' : 'secondary'}>{event.status}</Badge>
                                    </div>
                                    <CardDescription>{event.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span>{format(new Date(event.startDate as Date), 'PP')} - {format(new Date(event.endDate as Date), 'PP')}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Info className="h-4 w-4 text-muted-foreground" />
                                        <span>Eligibility: {event.eligibility}</span>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button asChild className="w-full">
                                        <Link href={event.title.includes('Chess') ? '/dashboard/contests/chess-championship' : '/dashboard/games'}>
                                            Register & Play
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </section>
            )}

            {offlineEvents.length > 0 && (
                <section>
                    <h2 className="text-2xl font-bold mb-4">Offline Sports & Events</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {offlineEvents.map(event => (
                            <Card key={event.id}>
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle>{event.title}</CardTitle>
                                        <Badge variant={event.status === 'Upcoming' ? 'default' : 'secondary'}>{event.status}</Badge>
                                    </div>
                                    <CardDescription>{event.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span>{format(new Date(event.startDate as Date), 'PP')} - {format(new Date(event.endDate as Date), 'PP')}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <LocateIcon className="h-4 w-4 text-muted-foreground" />
                                        <span>{event.venue}, {event.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Info className="h-4 w-4 text-muted-foreground" />
                                        <span>Eligibility: {event.eligibility}</span>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button className="w-full">Register Now</Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </section>
            )}

             <Card>
                <CardHeader>
                    <CardTitle>About Contests</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-muted-foreground">
                    <p>Contests run throughout the year, and winners are announced at the end of the academic session.</p>
                    <p>Your participation and performance in various activities across the platform, such as quizzes, talent hub submissions, and community engagement, are automatically considered for these awards.</p>
                    <p>Keep an eye on the leaderboards to track your progress!</p>
                </CardContent>
            </Card>
        </div>
    )
}

    
