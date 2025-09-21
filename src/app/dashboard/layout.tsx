
"use client";

import { useAuth } from "@/hooks/use-auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { Loader2 } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";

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

    if (!currentUser) {
      router.push("/login");
      return;
    }
    
    // Redirect logic based on role
    if (currentUser.role === 'parent' && !['/dashboard/parent', '/dashboard/parental-controls', '/dashboard/wallet', '/dashboard/profile'].some(p => pathname.startsWith(p))) {
        router.push('/dashboard/parent');
    } else if (currentUser.role === 'teacher' && !pathname.startsWith('/dashboard/my-classes')) {
         router.push('/dashboard/my-classes');
    }
    
  }, [currentUser, loading, router, isClient, pathname]);

  if (pathname.startsWith('/admin')) {
      return <>{children}</>;
  }

  if (loading || !currentUser || !isClient) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading your dashboard...</p>
      </div>
    );
  }
  
  // Specific checks to show a loading state during redirection for non-student roles on the wrong page.
  if (currentUser.role === 'teacher' && !pathname.startsWith('/dashboard/my-classes')) {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Teacher Dashboard...</p>
      </div>
    );
  }
  
  if (currentUser.role === 'parent' && !['/dashboard/parent', '/dashboard/parental-controls', '/dashboard/wallet', '/dashboard/profile'].some(p => pathname.startsWith(p))) {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Parent Dashboard...</p>
      </div>
    );
  }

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
