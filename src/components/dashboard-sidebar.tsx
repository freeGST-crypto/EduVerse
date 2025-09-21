
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  BookCopy,
  LogOut,
  Users,
  Wallet,
  Trophy,
  Star,
  Gamepad2,
  Gift,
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
  Swords,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/types";

const navItems = [
    { href: "/dashboard", icon: Home, label: "Home" },
    { href: "/dashboard/profile", icon: CircleUser, label: "Profile" },
    { href: "/dashboard/posts", icon: MessageSquare, label: "Community" },
    { href: "/dashboard/study-rooms", icon: Users, label: "Study Rooms" },
    { href: "/dashboard/subjects", icon: Book, label: "Subjects" },
    { href: "/dashboard/talent-hub", icon: Star, label: "Talent Hub" },
    { href: "/dashboard/contests", icon: Trophy, label: "Contests" },
    { href: "/dashboard/tutors", icon: GraduationCap, label: "Find a Tutor" },
    { href: "/dashboard/games", icon: Gamepad2, label: "Brain Hub" },
    { href: "/dashboard/chess", icon: Swords, label: "Chess" },
    { href: "/dashboard/chat", icon: MessageSquare, label: "Chat" },
    { href: "/dashboard/entertainment", icon: Clapperboard, label: "Entertainment" },
    { href: "/dashboard/leaderboard", icon: Trophy, label: "Leadership Board" },
    { href: "/dashboard/wallet", icon: Wallet, label: "Wallet" },
    { href: "/dashboard/rewards", icon: Gift, label: "Reward Store" },
    { href: "/dashboard/shop", icon: ShoppingCart, label: "Shop" },
    { href: "/dashboard/partners", icon: Handshake, label: "Partners" },
];

const teacherNavItems = [
    { href: "/dashboard/my-classes", icon: School, label: "My Classes" },
]

const adminNavItems = [
    { href: "/admin", icon: Shield, label: "Admin Dashboard" },
]

export default function DashboardSidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const { logout } = useAuth();

  const allNavItems = user.role === 'teacher' ? [...navItems, ...teacherNavItems] : user.role === 'admin' ? [...navItems, ...adminNavItems] : navItems;
  if(user.role === 'parent') {
    // Parents only see their dashboard and wallet
    const parentNav = [
        { href: "/dashboard/parent", icon: Home, label: "Parent Dashboard" },
        { href: "/dashboard/wallet", icon: Wallet, label: "Wallet" },
    ]
    return (
         <aside className="hidden w-64 flex-col border-r bg-background lg:flex">
         <div className="flex h-16 items-center border-b px-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-primary">
            <BookCopy className="h-6 w-6" />
            <span>EduVerse Architect</span>
            </Link>
        </div>
        <div className="flex flex-1 flex-col justify-between">
            <nav className="flex-1 space-y-1 p-4">
            {parentNav.map((item) => (
                <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground ${
                    pathname.startsWith(item.href) && item.href !== "/dashboard" || pathname === item.href
                    ? "bg-primary/10 font-bold text-primary"
                    : ""
                }`}
                >
                <item.icon className="h-4 w-4" />
                {item.label}
                </Link>
            ))}
            </nav>
            <div className="mt-auto border-t p-4">
                <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10 border">
                        <AvatarImage src={user.avatar} alt={user.name} data-ai-hint="person portrait" />
                        <AvatarFallback>{user.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 truncate">
                        <p className="font-semibold truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => logout && logout()} className="shrink-0">
                        <LogOut className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                        <span className="sr-only">Logout</span>
                    </Button>
                </div>
            </div>
        </div>
        </aside>
    )
  }


  return (
    <aside className="hidden w-64 flex-col border-r bg-background lg:flex">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-primary">
          <BookCopy className="h-6 w-6" />
          <span>EduVerse Architect</span>
        </Link>
      </div>
      <div className="flex flex-1 flex-col justify-between">
        <nav className="flex-1 space-y-1 p-4">
          {allNavItems.map((item) => {
            const isActive = (pathname.startsWith(item.href) && item.href !== "/dashboard") || 
                             pathname === item.href || 
                             (item.href === "/dashboard/games" && (pathname.startsWith("/dashboard/brain-lab") || pathname.startsWith("/dashboard/brain-quest")));
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:bg-secondary hover:text-foreground ${
                  isActive ? "bg-primary/10 font-bold text-primary" : ""
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="mt-auto border-t p-4">
            <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10 border">
                    <AvatarImage src={user.avatar} alt={user.name} data-ai-hint="person portrait" />
                    <AvatarFallback>{user.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div className="flex-1 truncate">
                    <p className="font-semibold truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => logout && logout()} className="shrink-0">
                    <LogOut className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                    <span className="sr-only">Logout</span>
                </Button>
            </div>
        </div>
      </div>
    </aside>
  );
}
