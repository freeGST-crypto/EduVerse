
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Menu,
  BookCopy,
  Wallet,
  LogOut,
  Trophy,
  Star,
  Gamepad2,
  Gift,
  Users,
  FileCode,
  Home,
  MessageSquare,
  CircleUser,
  Book,
  Clapperboard,
  GraduationCap,
  School,
  ShoppingCart,
  Shield,
  Handshake,
  BrainCircuit,
  Map,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/types";

const navItems = [
    { href: "/dashboard", icon: Home, label: "Home" },
    { href: "/dashboard/posts", icon: MessageSquare, label: "Community Feed" },
    { href: "/dashboard/subjects", icon: Book, label: "Subjects" },
    { href: "/dashboard/entertainment", icon: Clapperboard, label: "Entertainment" },
    { href: "/dashboard/profile", icon: CircleUser, label: "Profile" },
    { href: "/dashboard/leaderboard", icon: Trophy, label: "Leaderboard" },
    { href: "/dashboard/contests", icon: Trophy, label: "Contests" },
    { href: "/dashboard/talent-hub", icon: Star, label: "Talent Hub" },
    { href: "/dashboard/study-rooms", icon: Users, label: "Study Rooms" },
    { href: "/dashboard/games", icon: Gamepad2, label: "Brain Hub" },
    { href: "/dashboard/brain-lab", icon: BrainCircuit, label: "Brain Lab" },
    { href: "/dashboard/brain-quest", icon: Map, label: "Brain Quest" },
    { href: "/dashboard/tutors", icon: GraduationCap, label: "Find a Tutor" },
    { href: "/dashboard/partners", icon: Handshake, label: "Partners" },
    { href: "/dashboard/chat", icon: MessageSquare, label: "Chat" },
    { href: "/dashboard/shop", icon: ShoppingCart, label: "Shop" },
    { href: "/dashboard/rewards", icon: Gift, label: "Rewards" },
    { href: "/dashboard/wallet", icon: Wallet, label: "Wallet" },
    { href: "/dashboard/rules-generator", icon: FileCode, label: "Rules Generator" },
];

const teacherNavItems = [
    { href: "/dashboard/my-classes", icon: School, label: "My Classes" },
]

const adminNavItems = [
    { href: "/admin", icon: Shield, label: "Admin Dashboard" },
]

const parentNavItems = [
    { href: "/dashboard/parent", icon: Home, label: "Parent Dashboard" },
    { href: "/dashboard/wallet", icon: Wallet, label: "Wallet" },
];


export default function DashboardHeader({ user }: { user: User }) {
  const pathname = usePathname();
  const { logout } = useAuth();

  let allNavItems;
    switch(user.role) {
        case 'teacher':
            allNavItems = [...navItems, ...teacherNavItems];
            break;
        case 'admin':
            allNavItems = [...navItems, ...adminNavItems];
            break;
        case 'parent':
            allNavItems = parentNavItems;
            break;
        default:
            allNavItems = navItems;
    }

  const currentPage = allNavItems.find(item => pathname.startsWith(item.href)) || allNavItems[0] || { label: "Dashboard" };

  return (
    <header className="flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 lg:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col p-0 bg-background">
          <div className="flex h-16 items-center border-b px-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-primary">
              <BookCopy className="h-6 w-6" />
              <span>EduVerse</span>
            </Link>
          </div>
          <nav className="grid gap-2 p-4 text-lg font-medium">
            {allNavItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground ${
                  pathname.startsWith(item.href) ? "bg-muted text-foreground" : ""
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto border-t p-4">
            <Button onClick={() => logout && logout()} className="w-full justify-start gap-4" variant="ghost">
                <LogOut className="h-5 w-5" />
                Logout
            </Button>
          </div>
        </SheetContent>
      </Sheet>
      <div className="w-full flex-1">
        <h1 className="text-xl font-semibold">{currentPage.label}</h1>
      </div>
    </header>
  );
}
