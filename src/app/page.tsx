"use client";

import { useEffect } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { login } = useCurrentUser();

  useEffect(() => {
    // Automatically log in as Rohan Sharma (child01)
    login("child01");
  }, [login]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 bg-grid-zinc-700/[0.2]">
      <div className="flex flex-col items-center text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-lg text-muted-foreground">
          Logging in as Rohan Sharma...
        </p>
      </div>
    </main>
  );
}
