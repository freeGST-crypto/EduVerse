
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { DialogClose } from '@radix-ui/react-dialog';

interface SecretCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

// In a real app, this would be securely managed, perhaps via a one-time code sent to the parent's email.
const SECRET_CODE = "123456";

export function SecretCodeDialog({ open, onOpenChange, onSuccess }: SecretCodeDialogProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const { toast } = useToast();

  const handleVerify = () => {
    if (code === SECRET_CODE) {
      setError('');
      toast({
        title: 'Authentication Successful',
        description: 'You can now manage parental controls.',
      });
      onSuccess();
    } else {
      setError('Invalid code. Please try again.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Parental Verification</DialogTitle>
          <DialogDescription>
            For security, please enter your secret parent code to access these settings.
            For this demo, the code is <span className="font-bold text-primary">{SECRET_CODE}</span>.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="secret-code" className="text-right">
              Secret Code
            </Label>
            <Input
              id="secret-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="col-span-3"
              type="password"
            />
          </div>
          {error && (
             <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Authentication Failed</AlertTitle>
                <AlertDescription>
                    {error}
                </AlertDescription>
            </Alert>
          )}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleVerify}>Verify</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
