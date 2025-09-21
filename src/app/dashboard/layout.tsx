
"use client";

import { useAuth } from "@/hooks/use-auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { Loader2 } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import ParentDashboardPage from "./parent/page";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user: currentUser, authLoading: loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || loading) return;

    // Redirect unauthenticated users to login
    if (!currentUser) {
      router.push("/login");
      return;
    }
    
    const isParent = currentUser.role === 'parent';
    
    // If a parent is on the main dashboard page, redirect them to their portal
    if (isParent && pathname === '/dashboard') {
        router.push('/dashboard/parent');
    }

  }, [currentUser, loading, router, isClient, pathname]);

  // Do not render this layout for the admin path
  if (pathname.startsWith('/admin')) {
      return <>{children}</>;
  }

  if (loading || !currentUser || !isClient) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // If the user is a parent, render the specific parent layout and content
  if (currentUser.role === 'parent') {
    return (
       <div className="flex min-h-screen w-full">
        <DashboardSidebar user={currentUser} />
        <div className="flex flex-1 flex-col">
          <DashboardHeader user={currentUser} />
          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <ParentDashboardPage />
          </main>
        </div>
      </div>
    )
  }

  // Standard student/teacher/admin layout
  return (
    <div className="flex min-h-screen w-full">
      <DashboardSidebar user={currentUser} />
      <div className="flex flex-1 flex-col">
        <DashboardHeader user={currentUser} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
