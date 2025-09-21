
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
  CardContent,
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
        if (!authLoading && user && user.role === 'parent') {
            const fetchChildren = async () => {
                setLoadingChildren(true);
                if (user.following && user.following.length > 0) {
                    const childrenPromises = user.following.map(id => getUserProfile(id));
                    const fetchedChildren = (await Promise.all(childrenPromises)).filter(Boolean) as User[];
                    setChildrenData(fetchedChildren);
                }
                setLoadingChildren(false);
            };
            fetchChildren();
        } else if (!authLoading && user && user.role !== 'parent') {
            // This is a safeguard, but routing should prevent this.
            setLoadingChildren(false);
        }
    }, [user, authLoading]);

    if (authLoading || !user || loadingChildren) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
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
            <ParentView parent={user} childrenData={childrenData} />
        </div>
    );
}
