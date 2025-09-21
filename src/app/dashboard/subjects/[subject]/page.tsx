
'use client';

import { useParams, useRouter } from 'next/navigation';
import PostsFeed from '@/components/posts-feed';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function SubjectFeedPage() {
    const params = useParams();
    const router = useRouter();
    const subject = typeof params.subject === 'string' ? decodeURIComponent(params.subject.replace('-', ' & ')) : '';

    return (
        <div className="space-y-8">
            <div>
                 <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Subjects
                </Button>
                <h1 className="text-3xl font-bold capitalize">{subject}</h1>
                <p className="text-muted-foreground">Posts and Q&A related to {subject}.</p>
            </div>
            <div className="max-w-2xl mx-auto w-full">
                <PostsFeed feedType="subject" subject={subject} />
            </div>
        </div>
    );
}
