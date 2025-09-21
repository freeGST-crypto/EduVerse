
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
    if (loading || !isClient) return;

    if (!currentUser) {
      router.push("/login");
      return;
    }

    const parentAllowedPaths = ['/dashboard/parent', '/dashboard/parental-controls', '/dashboard/wallet', '/dashboard/profile'];
    const isParentOnAllowedPath = parentAllowedPaths.some(p => pathname.startsWith(p));
    
    const teacherAllowedPaths = ['/dashboard/my-classes', '/dashboard/profile'];
    const isTeacherOnAllowedPath = teacherAllowedPaths.some(p => pathname.startsWith(p));

    // Admin users are handled by their own layout, but as a safeguard:
    if (currentUser.role === 'admin' && !pathname.startsWith('/admin')) {
      router.push('/admin');
    } else if (currentUser.role === 'parent' && !isParentOnAllowedPath) {
      router.push('/dashboard/parent');
    } else if (currentUser.role === 'teacher' && !isTeacherOnAllowedPath) {
      router.push('/dashboard/my-classes');
    } else if (currentUser.role === 'student' && !pathname.startsWith('/dashboard')) {
        // This handles cases where a student might land on a non-dashboard authenticated page
        router.push('/dashboard');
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
