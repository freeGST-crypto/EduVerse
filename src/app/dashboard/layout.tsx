
"use client";

import { useAuth } from "@/hooks/use-auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { Loader2 } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import ParentDashboardPage from "./parent/page";
import MyClassesPage from "./my-classes/page";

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
    if (currentUser.role === 'parent' && pathname !== '/dashboard/parental-controls' && pathname !== '/dashboard/wallet' && pathname !== '/dashboard/profile') {
        if (pathname !== '/dashboard/parent') router.push('/dashboard/parent');
    } else if (currentUser.role === 'teacher' && !pathname.startsWith('/dashboard/my-classes')) {
         if (pathname !== '/dashboard/my-classes') router.push('/dashboard/my-classes');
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

  // Render dedicated portal based on role
  let portalContent;
  if (currentUser.role === 'parent') {
    portalContent = <ParentDashboardPage />;
  } else if (currentUser.role === 'teacher' && pathname.startsWith('/dashboard/my-classes')) {
    portalContent = <MyClassesPage />;
  } else {
    portalContent = children;
  }
  
  const isTeacherOnTeacherPage = currentUser.role === 'teacher' && pathname.startsWith('/dashboard/my-classes');
  const isParentOnParentPage = currentUser.role === 'parent' && pathname.startsWith('/dashboard/parent');
  
  // To avoid showing the student dashboard while redirecting for teacher
  if (currentUser.role === 'teacher' && !isTeacherOnTeacherPage) {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Teacher Dashboard...</p>
      </div>
    );
  }
  
   // To avoid showing the student dashboard while redirecting for parent
  if (currentUser.role === 'parent' && !isParentOnParentPage && !pathname.startsWith('/dashboard/parental-controls')) {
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
          {portalContent}
        </main>
      </div>
    </div>
  );
}
