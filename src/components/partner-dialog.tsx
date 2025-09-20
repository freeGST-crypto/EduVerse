
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Partner } from '@/lib/types';
import { useEffect } from 'react';

const partnerSchema = z.object({
  name: z.string().min(3, 'Partner name is required.'),
  logo: z.string().url('Must be a valid logo URL.'),
  description: z.string().min(10, 'Description is required.'),
});

type PartnerFormValues = z.infer<typeof partnerSchema>;

interface PartnerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (partnerData: Omit<Partner, 'slug' | 'featuredCourses' | 'coursesOffered' | 'studentsEnrolled'>) => void;
  partner?: Partner;
}

export function PartnerDialog({ open, onOpenChange, onSave, partner }: PartnerDialogProps) {
  const form = useForm<PartnerFormValues>({
    resolver: zodResolver(partnerSchema),
    defaultValues: {
      name: '',
      logo: 'https://placehold.co/120x60/white/black?text=Partner',
      description: '',
    },
  });
  
  useEffect(() => {
    if (partner) {
      form.reset(partner);
    } else {
      form.reset({
        name: '',
        logo: 'https://placehold.co/120x60/white/black?text=Partner',
        description: '',
      });
    }
  }, [partner, form, open]);


  const onSubmit = (data: PartnerFormValues) => {
    onSave(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{partner ? 'Edit Partner' : 'Add New Partner'}</DialogTitle>
          <DialogDescription>
            Fill in the details for the educational partner.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Partner Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., FutureLearn" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="logo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Logo URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://placehold.co/..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Describe the partner organization." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">Save Partner</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
