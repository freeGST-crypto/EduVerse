'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { partners } from '@/lib/data';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

export default function PartnersPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Our Partners</h1>
        <p className="text-muted-foreground">
          Collaborating with leading educational organizations to bring you the best content.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {partners.map((partner) => (
          <Link key={partner.slug} href={`/dashboard/partners/${partner.slug}`} className="block">
            <Card className="flex flex-col h-full transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
              <CardHeader className="items-center text-center">
                 <div className="bg-white p-2 rounded-lg shadow-md inline-block">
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
    </div>
  );
}
