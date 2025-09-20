
'use client';

import { useParams } from 'next/navigation';
import PostsFeed from '@/components/posts-feed';

export default function SubjectFeedPage() {
    const params = useParams();
    const subject = typeof params.subject === 'string' ? decodeURIComponent(params.subject.replace('-', ' & ')) : '';

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold capitalize">{subject}</h1>
                <p className="text-muted-foreground">Posts and Q&A related to {subject}.</p>
            </div>
            <div className="max-w-2xl mx-auto w-full">
                <PostsFeed feedType="subject" subject={subject} />
            </div>
        </div>
    );
}
