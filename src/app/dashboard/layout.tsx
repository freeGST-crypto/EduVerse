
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
    if (loading || !isClient || !currentUser) return;

    // Define allowed paths for non-student roles
    const parentAllowedPaths = ['/dashboard/parent', '/dashboard/parental-controls', '/dashboard/wallet', '/dashboard/profile'];
    const teacherAllowedPaths = ['/dashboard/my-classes', '/dashboard/profile']; // Teachers can also view their profile
    const adminAllowedPaths = ['/admin'];

    // Check if the current path is valid for the user's role
    const isParentOnAllowedPath = parentAllowedPaths.some(p => pathname.startsWith(p));
    const isTeacherOnAllowedPath = teacherAllowedPaths.some(p => pathname.startsWith(p));
    const isAdminOnAllowedPath = adminAllowedPaths.some(p => pathname.startsWith(p));

    // Redirect logic
    if (currentUser.role === 'parent' && !isParentOnAllowedPath) {
      router.push('/dashboard/parent');
    } else if (currentUser.role === 'teacher' && !isTeacherOnAllowedPath) {
      router.push('/dashboard/my-classes');
    } else if (currentUser.role === 'admin' && !isAdminOnAllowedPath) {
      router.push('/admin');
    }
    
  }, [currentUser, loading, router, isClient, pathname]);

  if (loading || !currentUser || !isClient) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading your dashboard...</p>
      </div>
    );
  }

  // --- Start: Robust Role-Based Loading States ---
  // These checks prevent the wrong dashboard from ever rendering during a redirect.

  const parentAllowedPaths = ['/dashboard/parent', '/dashboard/parental-controls', '/dashboard/wallet', '/dashboard/profile'];
  const isParentOnAllowedPath = parentAllowedPaths.some(p => pathname.startsWith(p));
  if (currentUser.role === 'parent' && !isParentOnAllowedPath) {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Parent Dashboard...</p>
      </div>
    );
  }

  const teacherAllowedPaths = ['/dashboard/my-classes', '/dashboard/profile'];
  const isTeacherOnAllowedPath = teacherAllowedPaths.some(p => pathname.startsWith(p));
   if (currentUser.role === 'teacher' && !isTeacherOnAllowedPath) {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Teacher Dashboard...</p>
      </div>
    );
  }
  // --- End: Robust Role-Based Loading States ---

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
