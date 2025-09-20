import { rewards } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ticket, FileText, Book } from "lucide-react";

const iconMap = {
    coupon: <Ticket className="h-8 w-8 text-primary" />,
    certification: <FileText className="h-8 w-8 text-primary" />,
    ebook: <Book className="h-8 w-8 text-primary" />,
};

export default function RewardsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Rewards Store</h1>
        <p className="text-muted-foreground">
          Redeem your hard-earned points for awesome rewards.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rewards.map((reward) => (
          <Card key={reward.rewardId} className="flex flex-col">
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div>
                        <CardTitle>{reward.title}</CardTitle>
                        <CardDescription className="capitalize">{reward.type}</CardDescription>
                    </div>
                    {iconMap[reward.type]}
                </div>
            </CardHeader>
            <CardContent className="flex-grow">
                <p className="text-2xl font-bold text-amber-500">{reward.pointsRequired.toLocaleString()} Points</p>
                <p className="text-xs text-muted-foreground">{reward.inventory} remaining</p>
            </CardContent>
            <CardFooter>
              <Button className="w-full">Redeem</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
