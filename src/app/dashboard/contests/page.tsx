
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Trophy,
  Star,
  Clapperboard,
  Mic,
  FlaskConical,
} from 'lucide-react';
import Link from 'next/link';

const annualAwards = [
    { title: 'Brilliant of the Year', icon: Trophy, href: '/dashboard/leaderboard', description: 'Highest score across all quizzes.' },
    { title: 'Talent of the Year', icon: Star, href: '/dashboard/talent-hub', description: 'Most celebrated creative talent.' },
    { title: 'Dance of the Year', icon: Clapperboard, href: '/dashboard/entertainment', description: 'Most liked dance performance.' },
    { title: 'Experiment of the Year', icon: FlaskConical, href: '/dashboard/subjects/science', description: 'Most innovative science experiment video.' },
    { title: 'Singer of the Year', icon: Mic, href: '/dashboard/entertainment', description: 'Best vocal performance.' },
];

export default function ContestsPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Contests & Awards</h1>
                <p className="text-muted-foreground">
                    Compete for prestigious annual awards and showcase your excellence.
                </p>
            </div>
            <section>
                <h2 className="text-2xl font-bold mb-4">Student of the Year - Annual Awards</h2>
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
