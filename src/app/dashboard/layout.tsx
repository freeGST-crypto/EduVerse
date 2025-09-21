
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
    // This layout should only handle redirects for the /dashboard path, not /admin
    if (pathname.startsWith('/admin')) return;

    if (isClient && !loading && !currentUser) {
      router.push("/login");
    }
    
    // Redirect parents to their specific dashboard
    if (isClient && !loading && currentUser?.role === 'parent' && !pathname.startsWith('/dashboard/parent') && pathname !== '/dashboard/wallet' && !pathname.startsWith('/dashboard/parental-controls')) {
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
