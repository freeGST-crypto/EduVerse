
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

    // --- Start: New, simplified redirection logic ---

    const baseDashboardPath = "/dashboard";
    const isAtBaseDashboard = pathname === baseDashboardPath;

    // 1. Redirect users from the base /dashboard path to their specific home.
    if (isAtBaseDashboard) {
      if (currentUser.role === "parent") {
        router.push("/dashboard/parent");
        return;
      }
      if (currentUser.role === "teacher") {
        router.push("/dashboard/my-classes");
        return;
      }
      if (currentUser.role === "admin") {
        router.push("/admin");
        return;
      }
      // Default to student dashboard
      router.push("/dashboard/student");
      return;
    }

    // 2. For users already on a path, ensure they are allowed to be there.

    // Parent role validation
    if (currentUser.role === "parent") {
      const allowedParentPaths = [
        "/dashboard/parent",
        "/dashboard/parental-controls",
        "/dashboard/wallet",
        "/dashboard/profile",
      ];
      if (!allowedParentPaths.some(p => pathname.startsWith(p))) {
        router.push("/dashboard/parent");
      }
      return; // End of logic for parent
    }

    // Teacher role validation
    if (currentUser.role === "teacher") {
        const allowedTeacherPaths = [
            "/dashboard/my-classes",
            "/dashboard/profile",
        ];
        if (!allowedTeacherPaths.some(p => pathname.startsWith(p))) {
            router.push("/dashboard/my-classes");
        }
        return; // End of logic for teacher
    }
    
    // --- End: New, simplified redirection logic ---

  }, [currentUser, loading, router, isClient, pathname]);


  if (loading || !currentUser || !isClient) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading your dashboard...</p>
      </div>
    );
  }

  // --- Start: Simplified Role-Based Loading States ---
  if (currentUser.role === 'parent') {
    const allowedParentPaths = ["/dashboard/parent", "/dashboard/parental-controls", "/dashboard/wallet", "/dashboard/profile"];
    if (!allowedParentPaths.some(p => pathname.startsWith(p))) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="ml-2">Loading Parent Dashboard...</p>
            </div>
        );
    }
  } else if (currentUser.role === 'teacher') {
      const allowedTeacherPaths = ["/dashboard/my-classes", "/dashboard/profile"];
      if (!allowedTeacherPaths.some(p => pathname.startsWith(p))) {
          return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="ml-2">Loading Teacher Dashboard...</p>
            </div>
          );
      }
  } else if (currentUser.role === 'student' && pathname === '/dashboard') {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Student Dashboard...</p>
      </div>
    );
  }
  // --- End: Simplified Role-Based Loading States ---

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
