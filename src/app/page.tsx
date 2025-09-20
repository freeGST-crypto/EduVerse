import UserSelection from "@/components/user-selection";
import { users } from "@/lib/data";
import { BookCopy } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 bg-grid-zinc-700/[0.2]">
      <div className="w-full max-w-4xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary">
            <BookCopy className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-primary">
            EduVerse Architect
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Welcome! Select a profile to simulate logging in.
          </p>
        </div>
        <UserSelection users={users} />
      </div>
    </main>
  );
}
