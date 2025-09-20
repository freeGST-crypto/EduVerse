import { leaderboard, users } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Award } from "lucide-react";

export default function LeaderboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Leaderboard</h1>
        <p className="text-muted-foreground">
          See who's at the top of their game this week.
        </p>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Top Earners</CardTitle>
            <CardDescription>Weekly ranking based on points earned.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[80px]">Rank</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead className="text-right">Points</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {leaderboard.map((entry) => {
                        const user = users.find(u => u.userId === entry.userId);
                        if (!user) return null;

                        return (
                            <TableRow key={entry.userId}>
                                <TableCell>
                                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-muted font-bold text-lg">
                                        {entry.rank === 1 && <Award className="h-6 w-6 text-yellow-500" />}
                                        {entry.rank > 1 && entry.rank}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-4">
                                        <Avatar>
                                            <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait" />
                                            <AvatarFallback>{user.name.split(" ").map(n => n[0]).join('')}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold">{user.name}</p>
                                            <p className="text-sm text-muted-foreground">{user.location}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right font-bold text-primary text-lg">
                                    {entry.points.toLocaleString()}
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
