"use client";

import { useAuth } from "@/hooks/use-auth";
import { users } from "@/lib/data";
import type { User } from "@/lib/types";
import ParentView from "@/components/parent-view";
import { Loader2 } from "lucide-react";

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

    return <ParentView parent={user} childrenData={childrenData} />;
}
