
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BookCopy, GraduationCap, Users, Shield } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 bg-background">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-5xl mx-auto text-center"
      >
        <div className="flex justify-center items-center gap-4 mb-6">
          <BookCopy className="h-12 w-12 text-primary" />
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-primary font-headline">
            EduVerse
          </h1>
        </div>
        <p className="mt-4 text-xl text-muted-foreground">
          Your universe of learning, community, and growth.
        </p>
        <div className="mt-8 text-center">
          <Button asChild size="lg">
            <Link href="/login">Sign In</Link>
          </Button>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.5 }}>
                <Card className="h-full flex flex-col">
                    <CardHeader className="items-center">
                        <Users className="h-12 w-12 text-primary mb-4" />
                        <CardTitle className="text-2xl">For Students</CardTitle>
                        <CardDescription>Join the community, learn, play, and grow.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow text-left text-sm text-muted-foreground space-y-2">
                        <p>✓ Ask questions and get help from peers.</p>
                        <p>✓ Compete in games and quizzes to earn points.</p>
                        <p>✓ Showcase your talent and creativity.</p>
                    </CardContent>
                    <CardFooter>
                        <Button asChild variant="outline" className="w-full">
                            <Link href="/signup?role=student">Join as a Student</Link>
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
             <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }}>
                <Card className="h-full flex flex-col border-2 border-primary shadow-lg">
                    <CardHeader className="items-center">
                        <Shield className="h-12 w-12 text-primary mb-4" />
                        <CardTitle className="text-2xl">For Parents</CardTitle>
                        <CardDescription>Guide and monitor your child's journey.</CardDescription>
                    </CardHeader>
                     <CardContent className="flex-grow text-left text-sm text-muted-foreground space-y-2">
                        <p>✓ Set screen time limits and content filters.</p>
                        <p>✓ View activity history and progress reports.</p>
                        <p>✓ Manage your child's wallet and purchases.</p>
                    </CardContent>
                    <CardFooter>
                         <Button asChild variant="outline" className="w-full">
                            <Link href="/signup?role=parent">Sign up as a Parent</Link>
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6, duration: 0.5 }}>
                <Card className="h-full flex flex-col">
                    <CardHeader className="items-center">
                        <GraduationCap className="h-12 w-12 text-primary mb-4" />
                        <CardTitle className="text-2xl">For Tutors & Schools</CardTitle>
                        <CardDescription>Share your knowledge and expand your reach.</CardDescription>
                    </CardHeader>
                     <CardContent className="flex-grow text-left text-sm text-muted-foreground space-y-2">
                        <p>✓ Host live classes for students across India.</p>
                        <p>✓ Get listed as an expert tutor.</p>
                        <p>✓ Partner with us to feature your courses.</p>
                    </CardContent>
                    <CardFooter>
                         <Button asChild variant="outline" className="w-full">
                            <Link href="/signup?role=teacher">Join as an Educator</Link>
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
        </div>
         <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="mt-12 text-sm font-semibold text-muted-foreground"
        >
          Made in India ❤️ Made for India ❤️
        </motion.p>
      </motion.div>
    </main>
  );
}
