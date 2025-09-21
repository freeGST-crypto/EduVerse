
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { Handshake } from 'lucide-react';
import { getPartners } from '@/lib/services/partners';
import { Partner } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function PartnerCardSkeleton() {
    return (
        <Card>
            <CardHeader className="items-center text-center">
                <Skeleton className="h-16 w-32" />
                <Skeleton className="h-6 w-24 mt-4" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6 mt-2" />
            </CardContent>
        </Card>
    )
}


export default function PartnersPage() {
    const [partners, setPartners] = useState<Partner[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPartners = async () => {
            setLoading(true);
            const fetchedPartners = await getPartners();
            setPartners(fetchedPartners);
            setLoading(false);
        }
        fetchPartners();
    }, []);


  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Handshake className="h-10 w-10 text-primary" />
        <div>
          <h1 className="text-3xl font-bold font-headline">Schools & Partners</h1>
          <p className="text-muted-foreground">
            Collaborating with leading schools and organizations to bring you the best learning content.
          </p>
        </div>
      </div>
        
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <PartnerCardSkeleton />
            <PartnerCardSkeleton />
            <PartnerCardSkeleton />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {partners.map((partner) => (
            <Link key={partner.slug} href={`/dashboard/partners/${partner.slug}`} className="block group">
                <Card className="flex flex-col h-full transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-xl border-2 border-transparent group-hover:border-primary/50">
                <CardHeader className="items-center text-center">
                    <div className="bg-background p-2 rounded-lg inline-block transition-shadow group-hover:shadow-md">
                        <Image 
                            src={partner.logo} 
                            alt={`${partner.name} logo`}
                            width={120}
                            height={60}
                            className="object-contain"
                        />
                    </div>
                    <CardTitle className="pt-4">{partner.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                    <CardDescription>{partner.description}</CardDescription>
                </CardContent>
                </Card>
            </Link>
            ))}
        </div>
      )}
    </div>
  );
}
