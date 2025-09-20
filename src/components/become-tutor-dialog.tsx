'use client';

import {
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
import type { Tutor } from '@/lib/types';

const becomeTutorSchema = z.object({
  bio: z.string().min(20, { message: 'Bio must be at least 20 characters long.' }),
  subjects: z.array(z.string()).min(1, { message: 'Please select at least one subject.' }),
  price_per_hour: z.preprocess(
    (a) => parseInt(z.string().parse(a), 10),
    z.number().positive({ message: 'Price must be a positive number.' })
  ),
});

type BecomeTutorFormValues = z.infer<typeof becomeTutorSchema>;

interface BecomeTutorDialogProps {
  onBecomeTutor: (data: Omit<Tutor, 'id' | 'userId' | 'name' | 'sudoName' | 'avatar' | 'role' | 'class' | 'rating' | 'reviews'>) => void;
}

export function BecomeTutorDialog({ onBecomeTutor }: BecomeTutorDialogProps) {
  const form = useForm<BecomeTutorFormValues>({
    resolver: zodResolver(becomeTutorSchema),
    defaultValues: {
      bio: '',
      subjects: [],
      price_per_hour: 100,
    },
  });
  
  const onSubmit = (data: BecomeTutorFormValues) => {
    onBecomeTutor(data);
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Become a Tutor</DialogTitle>
        <DialogDescription>
          Share your knowledge with the community and earn points. Fill out your
          tutor profile below.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="bio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your Bio</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Tell students about your teaching style, experience, and what makes you a great tutor."
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="subjects"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subjects You Can Teach</FormLabel>
                <FormControl>
                    {/* In a real app, this would be a multi-select component */}
                  <Input 
                    placeholder="e.g., Mathematics, Physics, English"
                    onChange={(e) => field.onChange(e.target.value.split(',').map(s => s.trim()))}
                   />
                </FormControl>
                 <p className="text-xs text-muted-foreground">Enter subjects separated by commas.</p>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="price_per_hour"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your Rate (Coins per hour)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="submit">Submit Application</Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
