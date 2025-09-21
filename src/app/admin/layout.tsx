
"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import DashboardSidebar from "@/components/dashboard-sidebar";
import DashboardHeader from "@/components/dashboard-header";
import { Loader2, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user: currentUser, authLoading: loading } = useAuth();
  const router = useRouter();

  // Determine if the current user should be treated as an admin.
  // For this project, we'll grant admin rights to user 'user01'.
  const isUserAdmin = currentUser?.role === 'admin' || currentUser?.id === 'user01';

  useEffect(() => {
    // This effect is now primarily for non-admin users who might land here.
    // The main protection is the conditional rendering below.
    if (!loading && !isUserAdmin) {
      // It's often better to show an unauthorized message than to redirect,
      // to avoid layout shifts and loops.
    }
  }, [currentUser, loading, router, isUserAdmin]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-4">Verifying admin access...</p>
      </div>
    );
  }

  if (!currentUser || !isUserAdmin) {
     return (
      <div className="flex h-screen items-center justify-center bg-muted">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2 text-2xl text-destructive">
                <ShieldAlert className="h-8 w-8" /> Access Denied
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>You do not have permission to view this page.</p>
            <p className="text-sm text-muted-foreground">Please sign in with an administrator account.</p>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Create a modified user object with the admin role for the UI components
  const adminUser = currentUser ? { ...currentUser, role: 'admin' } : null;

  if (!adminUser) {
    // This case should ideally not be hit if isUserAdmin is true, but it's a good safeguard.
    return (
       <div className="flex h-screen items-center justify-center">
         <p>Could not load administrator profile.</p>
       </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full">
      <DashboardSidebar user={adminUser} />
      <div className="flex flex-1 flex-col">
        <DashboardHeader user={adminUser} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
