"use client";

import { useAuth } from "@/hooks/use-auth";
import { users } from "@/lib/data";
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

export default function ParentDashboardPage() {
    const { user, authLoading } = useAuth();

    if (authLoading || !user) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    // Find children associated with the parent
    const childrenData = users.filter(u => u.role === 'student' && user.following.includes(u.id));

    return (
        <div className="space-y-8">
             <Card>
                <CardHeader className="flex-col items-start sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle className="font-headline">Welcome, {user.name}!</CardTitle>
                        <CardDescription>
                        Here's an overview of your children's activity and spending on EduVerse.
                        </CardDescription>
                    </div>
                    <Link href="/dashboard/parental-controls" className={buttonVariants({ variant: "outline" })}>
                        <Shield className="mr-2 h-4 w-4" />
                        Manage Parental Controls
                    </Link>
                </CardHeader>
            </Card>
            <ParentView parent={user} childrenData={childrenData} />
        </div>
    );
}
