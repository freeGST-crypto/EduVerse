
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookCopy, GraduationCap, Loader2, User, Shield } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useToast } from "@/hooks/use-toast";
import { auth, db } from "@/lib/firebase/client-app";
import { 
  createUserWithEmailAndPassword, 
  updateProfile,
  User as FirebaseUser,
} from "firebase/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, setDoc, Timestamp } from "firebase/firestore";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

function SignupFormComponent() {
    const { toast } = useToast();
    const router = useRouter();
    const searchParams = useSearchParams();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'student' | 'parent' | 'teacher'>('student');
    const [loading, setLoading] = useState(false);
    
    useEffect(() => {
        const roleFromQuery = searchParams.get('role');
        if (roleFromQuery === 'teacher' || roleFromQuery === 'parent' || roleFromQuery === 'student') {
            setRole(roleFromQuery);
        }
    }, [searchParams]);

    const handleSuccess = () => {
        setLoading(false);
        toast({
            title: "Account Created",
            description: "Welcome to EduVerse! Let's get started.",
        });
        router.push('/dashboard');
    }

    const handleError = (error: any) => {
        setLoading(false);
        toast({
            variant: "destructive",
            title: "Sign-up Failed",
            description: error.message || "An unknown error occurred.",
        });
    }

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Step 1: Create user with Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;

            // Step 2: Update Firebase Auth profile
            await updateProfile(firebaseUser, { displayName: name });
            
            // Step 3: Create user document in Firestore
            const userDocRef = doc(db, "users", firebaseUser.uid);
            const now = Timestamp.now();
            
            const validRoles = ["student", "parent", "teacher"];
            let finalRole: 'student' | 'parent' | 'teacher' | 'admin' = role;

            if (!validRoles.includes(finalRole)) {
              finalRole = "student"; // fallback just in case
            }

            // Backdoor for admin
            if (email === 'admin@test.com') {
              finalRole = 'admin';
            }
            
            const newUserProfile = {
                id: firebaseUser.uid,
                userId: firebaseUser.uid,
                name: name,
                sudoName: name.replace(/\s+/g, '_').toLowerCase() || 'new_user',
                email: firebaseUser.email,
                role: finalRole, // Use the validated finalRole
                avatar: `https://picsum.photos/seed/${firebaseUser.uid}/200/200`,
                avatarUrl: `https://picsum.photos/seed/${firebaseUser.uid}/200/200`,
                class: '1', // Default value
                school: 'Not Set', // Default value
                syllabus: 'CBSE',
                area: 'Not Set',
                state: 'Not Set',
                languages: ['English'],
                sports: [],
                willing_to_tutor: finalRole === 'teacher',
                coins: 100, // Welcome bonus
                subscription_status: 'free' as const,
                transactions: [{
                  id: `tx-welcome-${Date.now()}`,
                  type: 'earn' as const,
                  description: 'Welcome Bonus',
                  amount: 100,
                  date: now.toDate().toISOString(),
                }],
                parental_controls: { max_screen_time: 120, history_enabled: true },
                achievements: [],
                following: [],
                followers: [],
                createdAt: now,
                updatedAt: now,
            };
            await setDoc(userDocRef, newUserProfile);

            handleSuccess();
        } catch (error) {
            handleError(error);
        }
    }
    
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
            <Link href="/" className="flex items-center justify-center gap-2 font-semibold text-primary mb-4">
              <BookCopy className="h-6 w-6" />
              <span className="text-2xl font-headline">EduVerse</span>
            </Link>
            <h1 className="text-2xl font-bold">Create an Account</h1>
            <p className="text-muted-foreground">Join our community of learners and educators.</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label>I am a...</Label>
                <RadioGroup
                  className="grid grid-cols-3 gap-2"
                  value={role}
                  onValueChange={(value: 'student' | 'parent' | 'teacher') => setRole(value)}
                >
                  <div>
                    <RadioGroupItem value="student" id="student" className="peer sr-only" />
                    <Label
                      htmlFor="student"
                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                    >
                      <User className="mb-1 h-5 w-5" />
                      Student
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="parent" id="parent" className="peer sr-only" />
                    <Label
                      htmlFor="parent"
                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                    >
                       <Shield className="mb-1 h-5 w-5" />
                      Parent
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="teacher" id="teacher" className="peer sr-only" />
                    <Label
                      htmlFor="teacher"
                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                    >
                      <GraduationCap className="mb-1 h-5 w-5" />
                      Teacher
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" type="text" placeholder="Your Name" required value={name} onChange={e => setName(e.target.value)} disabled={loading}/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={e => setEmail(e.target.value)} disabled={loading}/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="••••••••" required value={password} onChange={e => setPassword(e.target.value)} disabled={loading}/>
              </div>
               <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Account
                </Button>
            </form>
          </CardContent>
           <CardFooter className="text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline ml-1">
                Sign in
            </Link>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}

export default function SignupPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SignupFormComponent />
        </Suspense>
    )
}

    