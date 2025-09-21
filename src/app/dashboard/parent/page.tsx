
"use client";

import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/types";
import ParentView from "@/components/parent-view";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Shield } from "lucide-react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useEffect, useState } from "react";
import { getUserProfile } from "@/lib/services/users";

export default function ParentDashboardPage() {
    const { user, authLoading } = useAuth();
    const [childrenData, setChildrenData] = useState<User[]>([]);
    const [loadingChildren, setLoadingChildren] = useState(true);

    useEffect(() => {
        const fetchChildren = async () => {
            if (user && user.role === 'parent' && user.following && user.following.length > 0) {
                try {
                    const childrenPromises = user.following.map(id => getUserProfile(id));
                    const fetchedChildren = (await Promise.all(childrenPromises)).filter(Boolean) as User[];
                    setChildrenData(fetchedChildren);
                } catch (error) {
                    console.error("Failed to fetch children data", error);
                }
            }
            setLoadingChildren(false);
        };

        if (!authLoading) {
            fetchChildren();
        }
    }, [user, authLoading]);

    if (authLoading || loadingChildren) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    if (!user) {
        return null; // Should be handled by layout, but as a safeguard
    }


    return (
        <div className="space-y-8">
             <Card>
                <CardHeader className="flex-col items-start sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle className="font-headline text-3xl">Parent Dashboard</CardTitle>
                        <CardDescription>
                        Here's an overview of your children's activity and spending on EduVerse.
                        </CardDescription>
                    </div>
                    <Link href="/dashboard/parental-controls" className={buttonVariants({ variant: "outline" })}>
                        <Shield className="mr-2 h-4 w-4" />
                        Manage All Controls
                    </Link>
                </CardHeader>
            </Card>
            <ParentView parent={user} childrenData={childrenData} setChildrenData={setChildrenData} />
        </div>
    );
}
