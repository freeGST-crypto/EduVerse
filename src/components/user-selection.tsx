"use client";

import type { User } from "@/lib/types";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

interface UserSelectionProps {
  users: User[];
}

export default function UserSelection({ users }: UserSelectionProps) {
  const { login } = useCurrentUser();
  const router = useRouter();

  const handleLogin = (userId: string) => {
      login(userId);
      router.push('/dashboard');
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {users.map((user, index) => (
        <motion.div
          key={user.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
        >
          <Card
            onClick={() => handleLogin(user.id)}
            className="cursor-pointer transition-all bg-secondary/50 hover:shadow-lg hover:ring-2 hover:ring-primary/50"
          >
            <CardContent className="flex flex-col items-center p-6 text-center">
              <Avatar className="mb-4 h-20 w-20 border-2 border-primary/20">
                <AvatarImage src={user.avatar} alt={user.name} data-ai-hint="person portrait" />
                <AvatarFallback>
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <h3 className="text-lg font-bold">{user.name}</h3>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <Badge variant="secondary" className="mt-4 capitalize">
                  {user.role}
              </Badge>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
