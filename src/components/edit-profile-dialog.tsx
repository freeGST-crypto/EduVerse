
'use client';

import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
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
import type { User } from '@/lib/types';
import { useEffect } from 'react';
import { updateUserProfile } from '@/lib/services/users';

const profileSchema = z.object({
  sudoName: z.string().min(3, 'Pseudonym must be at least 3 characters long.'),
  bio: z.string().max(160, 'Bio must be less than 160 characters.').optional(),
  avatar: z.string().url('Avatar must be a valid URL.').optional(),
  school: z.string().min(2, 'School name is required.'),
  class: z.string().min(1, 'Class is required.'),
  languages: z.string().transform(val => val.split(',').map(s => s.trim()).filter(Boolean)),
  sports: z.string().transform(val => val.split(',').map(s => s.trim()).filter(Boolean)),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface EditProfileDialogProps {
  user: User;
  onUpdate: (data: Partial<User>) => void;
  onClose: () => void;
}

export function EditProfileDialog({ user, onUpdate, onClose }: EditProfileDialogProps) {
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      sudoName: user.sudoName || '',
      bio: user.bio || '',
      avatar: user.avatar || '',
      school: user.school || '',
      class: user.class || '',
      languages: user.languages?.join(', ') || '',
      sports: user.sports?.join(', ') || '',
    },
  });
  
  useEffect(() => {
    form.reset({
      sudoName: user.sudoName || '',
      bio: user.bio || '',
      avatar: user.avatar || '',
      school: user.school || '',
      class: user.class || '',
      languages: user.languages?.join(', ') || '',
      sports: user.sports?.join(', ') || '',
    });
  }, [user, form]);

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      const updatedUser = await updateUserProfile(user.id, data);
      onUpdate(updatedUser);
    } catch(error) {
        console.error("Failed to update profile", error);
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit Your Profile</DialogTitle>
        <DialogDescription>
          Make changes to your profile. Click save when you're done.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="sudoName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pseudonym</FormLabel>
                <FormControl>
                  <Input placeholder="Your cool nickname" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="avatar"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Avatar URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="bio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bio</FormLabel>
                <FormControl>
                  <Textarea placeholder="Tell everyone a little about yourself" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-4">
             <FormField
                control={form.control}
                name="school"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>School</FormLabel>
                    <FormControl>
                    <Input placeholder="Your school" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="class"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Class</FormLabel>
                    <FormControl>
                    <Input placeholder="e.g., 9th" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
          </div>
            <FormField
                control={form.control}
                name="languages"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Languages</FormLabel>
                    <FormControl>
                    <Input placeholder="e.g., English, Hindi, Tamil" {...field} />
                    </FormControl>
                    <p className="text-xs text-muted-foreground">Enter languages separated by commas.</p>
                    <FormMessage />
                </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="sports"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Sports & Interests</FormLabel>
                    <FormControl>
                    <Input placeholder="e.g., Cricket, Chess, Painting" {...field} />
                    </FormControl>
                    <p className="text-xs text-muted-foreground">Enter interests separated by commas.</p>
                    <FormMessage />
                </FormItem>
                )}
            />

          <DialogFooter>
            <DialogClose asChild>
                <Button type="button" variant="ghost">Cancel</Button>
            </DialogClose>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
