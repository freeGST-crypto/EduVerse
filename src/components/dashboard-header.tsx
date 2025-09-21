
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
  Languages,
  Database,
  PlusCircle,
  Gem,
  Swords,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useToast } from "@/hooks/use-toast";
import { coinUsageConfig, coinPackages } from "@/lib/data";
import { translateText } from "@/ai/flows/language-translation-flow";
import { Dialog, DialogTrigger } from "./ui/dialog";
import { SubscriptionDialog } from "./subscription-dialog";
import { useState } from "react";
import { BuyCoinsDialog } from "./buy-coins-dialog";
import { Badge } from "./ui/badge";

const navItems = [
    { href: "/dashboard/student", icon: Home, label: "Home" },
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
    { href: "/dashboard/profile", icon: CircleUser, label: "Profile" },
]

const adminNavItems = [
    { href: "/admin", icon: Shield, label: "Admin Dashboard" },
]

const parentNavItems = [
    { href: "/dashboard/parent", icon: Home, label: "Parent Dashboard" },
    { href: "/dashboard/wallet", icon: Wallet, label: "Wallet" },
    { href: "/dashboard/parental-controls", icon: Shield, label: "Parental Controls" },
    { href: "/dashboard/profile", icon: CircleUser, label: "Profile" },
];

const languages = [
    { value: 'en', label: 'English' },
    { value: 'hi', label: 'हिन्दी' },
    { value: 'bn', label: 'বাংলা' },
    { value: 'te', label: 'తెలుగు' },
    { value: 'mr', label: 'मराठी' },
    { value: 'ta', label: 'தமிழ்' },
    { value: 'ur', label: 'اردو' },
    { value: 'gu', label: 'ગુજરાતી' },
    { value: 'kn', label: 'ಕನ್ನಡ' },
    { value: 'or', label: 'ଓଡ଼ିଆ' },
    { value: 'ml', label: 'മലയാളം' },
    { value: 'pa', label: 'ਪੰਜਾਬੀ' },
];


export default function DashboardHeader({ user }: { user: User }) {
  const pathname = usePathname();
  const { logout, setUser } = useAuth();
  const { toast } = useToast();
  const [isSubDialogOpen, setSubDialogOpen] = useState(false);
  const [isBuyCoinsDialogOpen, setBuyCoinsDialogOpen] = useState(false);


  let currentNavItems;
    switch(user.role) {
        case 'teacher':
            currentNavItems = teacherNavItems;
            break;
        case 'admin':
            currentNavItems = adminNavItems;
            break;
        case 'parent':
            currentNavItems = parentNavItems;
            break;
        default:
            currentNavItems = navItems;
    }

  const currentPage = currentNavItems.find(item => pathname.startsWith(item.href)) || currentNavItems[0] || { label: "Dashboard" };
  
  const handleLanguageChange = async (lang: string) => {
    if (lang === 'en' || !setUser) return;
    
    const cost = coinUsageConfig.languageTranslation;
    if (user.coins < cost) {
        toast({
            variant: "destructive",
            title: "Not enough coins",
            description: `You need ${cost} coins to use premium languages.`,
        });
        return;
    }
    
    setUser(prevUser => {
        if (!prevUser) return null;
        return {
            ...prevUser,
            coins: prevUser.coins - cost,
        };
    });

    toast({
        title: "Translating Content...",
        description: `You have been charged ${cost} coins. (This is a simulation)`,
    });

    try {
        const targetLanguage = languages.find(l => l.value === lang)?.label || 'this language';
        // In a real app, you would translate key UI elements. We'll just show a toast.
        const result = await translateText({ text: `Hello! This content is now in ${targetLanguage}.`, targetLanguage });
        toast({
            title: 'Language Switched!',
            description: result.translatedText,
        });
    } catch(e) {
        toast({
            variant: 'destructive',
            title: 'Translation Failed',
            description: 'Could not translate the content.'
        })
    }
  }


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
            {currentNavItems.map((item) => (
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
      <div className="flex items-center gap-4">
        <Dialog open={isBuyCoinsDialogOpen} onOpenChange={setBuyCoinsDialogOpen}>
            <div className="flex items-center gap-1 rounded-full border bg-card text-sm font-semibold">
                <div className="flex items-center gap-2 px-3 py-1">
                    <Database className="h-4 w-4 text-primary" />
                    <span>{user.coins}</span>
                </div>
                <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                        <PlusCircle className="h-5 w-5" />
                    </Button>
                </DialogTrigger>
            </div>
            <BuyCoinsDialog onPurchase={() => setBuyCoinsDialogOpen(false)} />
        </Dialog>

        <Dialog open={isSubDialogOpen} onOpenChange={setSubDialogOpen}>
            {user.subscription_status === 'premium' ? (
                <Badge className="border-yellow-400 text-yellow-400" variant="outline"><Gem className="mr-1 h-3 w-3"/>Premium</Badge>
            ) : (
                <DialogTrigger asChild>
                    <Button size="sm" className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg hover:shadow-xl">
                        <Gem className="mr-2 h-4 w-4" /> Go Premium
                    </Button>
                </DialogTrigger>
            )}
            <SubscriptionDialog onSubscribe={() => setSubDialogOpen(false)}/>
        </Dialog>

        <Select defaultValue="en" onValueChange={handleLanguageChange}>
          <SelectTrigger className="w-auto gap-2">
            <Languages className="h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map(lang => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label} {lang.value !== 'en' && `(${coinUsageConfig.languageTranslation} coins)`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </header>
  );
}
