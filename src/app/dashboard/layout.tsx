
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

    const path = pathname;

    // Parent role
    if (currentUser.role === "parent") {
      const parentPaths = [
        "/dashboard/parent",
        "/dashboard/parental-controls",
        "/dashboard/wallet",
        "/dashboard/profile"
      ];
      if (!parentPaths.some(p => path.startsWith(p))) {
        router.push("/dashboard/parent"); // redirect parent to main parent dashboard
      }
      return;
    }

    // Teacher role
    if (currentUser.role === "teacher" && !path.startsWith("/dashboard/my-classes") && !path.startsWith('/dashboard/profile')) {
      router.push("/dashboard/my-classes");
      return;
    }

    // Student role
    if (currentUser.role === "student" && (path === '/dashboard' || path === '/dashboard/')) {
        router.push('/dashboard/student');
        return;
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
  const parentPaths = [
      "/dashboard/parent",
      "/dashboard/parental-controls",
      "/dashboard/wallet",
      "/dashboard/profile"
    ];
  const isParentOnAllowedPath = parentPaths.some(p => pathname.startsWith(p));

  if (currentUser.role === 'parent' && !isParentOnAllowedPath) {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Parent Dashboard...</p>
      </div>
    );
  }

  const isTeacherOnAllowedPath = pathname.startsWith('/dashboard/my-classes') || pathname.startsWith('/dashboard/profile');
  if (currentUser.role === 'teacher' && !isTeacherOnAllowedPath) {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Teacher Dashboard...</p>
      </div>
    );
  }
  
  if (currentUser.role === 'student' && (pathname === '/dashboard' || pathname === '/dashboard/')) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Student Dashboard...</p>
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
