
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
    if (loading || !isClient || !currentUser) {
      return;
    }

    const role = currentUser.role;
    const isAtBaseDashboard = pathname === "/dashboard";

    // 1. Redirect users from the base /dashboard path to their specific home.
    if (isAtBaseDashboard) {
      if (role === "admin") router.push("/admin");
      else if (role === "parent") router.push("/dashboard/parent");
      else if (role === "teacher") router.push("/dashboard/my-classes");
      else router.push("/dashboard/student");
      return;
    }

    // 2. For users on a specific path, ensure they are allowed to be there.
    const allowedParentPaths = [
      "/dashboard/parent",
      "/dashboard/parental-controls",
      "/dashboard/wallet",
      "/dashboard/profile",
    ];

    const allowedTeacherPaths = [
        "/dashboard/my-classes",
        "/dashboard/profile",
    ];
    
    // Check if the current path is NOT the base path and NOT allowed for the specific role.
    if (
      role === 'parent' &&
      !allowedParentPaths.some((p) => pathname.startsWith(p))
    ) {
      router.push("/dashboard/parent");
    } else if (
      role === 'teacher' &&
      !allowedTeacherPaths.some((p) => pathname.startsWith(p))
    ) {
      router.push("/dashboard/my-classes");
    } else if (role === 'admin' && !pathname.startsWith('/admin')) {
      router.push('/admin');
    } else if (
      role === 'student' && (
        pathname.startsWith('/dashboard/parent') || 
        pathname.startsWith('/dashboard/my-classes') ||
        pathname.startsWith('/admin')
      )
    ) {
      router.push('/dashboard/student');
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

  // Show a loading screen during the initial redirect from /dashboard
  if (pathname === '/dashboard') {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Routing to your dashboard...</p>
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

    