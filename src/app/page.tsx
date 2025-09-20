
"use client";

import UserSelection from "@/components/user-selection";
import { users } from "@/lib/data";

export default function Home() {
  const selectableUsers = users.filter(u => ['student', 'parent', 'teacher'].includes(u.role));

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 bg-background">
       <div className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tight text-primary">Welcome to EduVerse Architect</h1>
            <p className="mt-2 text-lg text-muted-foreground">
                Select a user profile to log in and explore the application.
            </p>
        </div>
        <UserSelection users={selectableUsers} />
       </div>
    </main>
  );
}
