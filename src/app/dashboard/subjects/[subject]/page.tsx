
'use client';

import { useParams, useRouter } from 'next/navigation';
import PostsFeed from '@/components/posts-feed';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { PostCard } from '@/components/post-card';
import { getPosts } from '@/lib/services/posts';
import { Post } from '@/lib/types';


export default function SubjectFeedPage() {
    const params = useParams();
    const router = useRouter();
    const subject = typeof params.subject === 'string' ? decodeURIComponent(params.subject.replace('-', ' & ')) : '';

    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            setLoading(true);
            const subjectPosts = await getPosts({ feedType: 'subject', subject });
            setPosts(subjectPosts);
            setLoading(false);
        }
        fetchPosts();
    }, [subject]);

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
               {loading ? (
                 <div className="space-y-4">
                        <PostCard.Skeleton />
                        <PostCard.Skeleton />
                    </div>
               ) : (
                <PostsFeed initialPosts={posts} feedType="subject" subject={subject} />
               )}
            </div>
        </div>
    );
}
