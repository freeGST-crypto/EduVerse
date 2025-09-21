
'use client';

import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { coinPackages } from '@/lib/data';
import { useAuth } from '@/hooks/use-auth';
import { Database, IndianRupee } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface BuyCoinsDialogProps {
  onPurchase: () => void;
}

export function BuyCoinsDialog({ onPurchase }: BuyCoinsDialogProps) {
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(coinPackages[1].id);

  const handlePurchase = () => {
    if (!user || !setUser || !selectedPackageId) return;
    
    const selectedPackage = coinPackages.find(p => p.id === selectedPackageId);
    if (!selectedPackage) return;

    setUser(prevUser => {
      if (!prevUser) return null;
      return {
        ...prevUser,
        coins: prevUser.coins + selectedPackage.coins,
      };
    });

    toast({
      title: 'Purchase Successful!',
      description: `You've added ${selectedPackage.coins} coins to your wallet.`,
    });
    
    onPurchase();
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Buy Knowledge Coins</DialogTitle>
        <DialogDescription>
          Need more coins? Choose a package below to top up your wallet.
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        {coinPackages.map(pkg => (
          <div
            key={pkg.id}
            className={cn(
              "flex items-center justify-between rounded-lg border p-4 cursor-pointer transition-all",
              selectedPackageId === pkg.id && "ring-2 ring-primary border-primary"
            )}
            onClick={() => setSelectedPackageId(pkg.id)}
          >
            <div className="flex items-center gap-3">
                <Database className="h-8 w-8 text-primary"/>
                <div>
                    <p className="font-bold text-lg">{pkg.coins.toLocaleString()} Coins</p>
                    <p className="text-sm text-muted-foreground">Recommended</p>
                </div>
            </div>
            <div className="flex items-center gap-2 font-bold text-lg">
                <IndianRupee className="h-5 w-5"/>
                <span>{pkg.price}</span>
            </div>
          </div>
        ))}
      </div>
      <DialogFooter>
        <Button onClick={handlePurchase} disabled={!selectedPackageId}>Buy Now</Button>
      </DialogFooter>
    </DialogContent>
  );
}
