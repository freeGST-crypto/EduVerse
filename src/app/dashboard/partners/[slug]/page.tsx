
'use client';

import { useParams, useRouter } from 'next/navigation';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight, BookOpen, Clock, Globe, IndianRupee, ArrowLeft, Loader2 } from 'lucide-react';
import { Partner } from '@/lib/types';
import { useState, useEffect } from 'react';
import { getPartnerBySlug } from '@/lib/services/partners';

export default function PartnerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const [partner, setPartner] = useState<Partner | null | undefined>(undefined);

  useEffect(() => {
      const fetchPartner = async () => {
          const fetchedPartner = await getPartnerBySlug(slug);
          setPartner(fetchedPartner);
      }
      fetchPartner();
  }, [slug]);

  if (partner === undefined) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  if (!partner) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Partners
      </Button>
      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/30 p-8 flex flex-col md:flex-row items-center gap-6">
          <div className="bg-background p-4 rounded-xl shadow-md inline-block">
            <Image 
                src={partner.logo} 
                alt={`${partner.name} logo`}
                width={160}
                height={80}
                className="object-contain"
            />
          </div>
          <div className='flex-1 text-center md:text-left'>
            <h1 className="text-4xl font-bold font-headline">{partner.name}</h1>
            <p className="text-muted-foreground mt-2 text-lg">{partner.description}</p>
          </div>
        </CardHeader>
      </Card>
      
      <div>
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary"/>
            Featured Courses
        </h2>
        {partner.featuredCourses?.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {partner.featuredCourses.map(course => (
                <Card key={course.id} className="flex flex-col overflow-hidden transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
                    <div className="relative aspect-video w-full">
                        <Image src={course.imageUrl} alt={course.title} fill className="object-cover" />
                    </div>
                    <CardHeader>
                        <CardTitle>{course.title}</CardTitle>
                        <CardDescription>{course.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <IndianRupee className="h-4 w-4" />
                            <span className="font-semibold">{course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>{course.duration}</span>
                    </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Globe className="h-4 w-4" />
                            <span>{course.mode}</span>
                    </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full">
                            Start Course <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </CardFooter>
                </Card>
            ))}
            </div>
        ) : (
             <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                    This partner has not featured any courses yet.
                </CardContent>
            </Card>
        )}
      </div>
    </div>
  );
}

    
