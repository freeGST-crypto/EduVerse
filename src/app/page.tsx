
"use client";

import { Button } from "@/components/ui/button";
import { BookCopy } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 bg-background">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl mx-auto text-center"
      >
        <div className="flex justify-center items-center gap-4 mb-6">
          <BookCopy className="h-16 w-16 text-primary" />
          <h1 className="text-5xl font-bold tracking-tight text-primary font-headline">
            EduVerse
          </h1>
        </div>
        <p className="mt-4 text-xl text-muted-foreground">
          Your universe of learning, community, and growth.
        </p>
        <p className="mt-2 text-md text-muted-foreground/80">
          Connect, compete, and conquer new skills every day.
        </p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 text-sm font-semibold text-muted-foreground"
        >
          Made in India ❤️ Made for India ❤️
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-10 flex flex-col sm:flex-row justify-center gap-4"
        >
          <Button asChild size="lg" className="sm:w-40">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild size="lg" variant="secondary" className="sm:w-40">
            <Link href="/signup">Sign Up</Link>
          </Button>
        </motion.div>
      </motion.div>
    </main>
  );
}
