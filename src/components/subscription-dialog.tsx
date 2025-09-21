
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
import { useAuth } from '@/hooks/use-auth';
import { CheckCircle, Gem } from 'lucide-react';

interface SubscriptionDialogProps {
  onSubscribe: () => void;
}

const premiumFeatures = [
    "Monthly coin allotment",
    "Ad-free experience",
    "Premium profile badge",
    "Free access to AI features"
]

export function SubscriptionDialog({ onSubscribe }: SubscriptionDialogProps) {
  const { setUser } = useAuth();
  const { toast } = useToast();

  const handleSubscribe = () => {
    if (!setUser) return;
    
    setUser(prevUser => {
        if (!prevUser) return null;
        return {
            ...prevUser,
            subscription_status: 'premium'
        }
    });

    toast({
      title: 'Subscription Successful!',
      description: 'Welcome to Premium! You can now enjoy all the exclusive benefits.',
    });
    onSubscribe();
  };

  return (
    <DialogContent>
      <DialogHeader className="items-center text-center">
        <Gem className="h-12 w-12 text-yellow-400" />
        <DialogTitle className="text-2xl">Unlock EduVerse Premium</DialogTitle>
        <DialogDescription>
          Get the most out of your learning journey with exclusive features.
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-3 py-4">
        {premiumFeatures.map(feature => (
            <div key={feature} className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="font-medium">{feature}</span>
            </div>
        ))}
      </div>
      <DialogFooter>
        <Button onClick={handleSubscribe} className="w-full text-lg h-12 bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg hover:shadow-xl">
          Subscribe for ₹9 / month
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
