"use client";

import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Post } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth";

const subjects = [
  'Mathematics', 'Science', 'English', 'History', 'Geography', 'Biology', 'Chemistry', 'Physics', 'Computer Science', 'Art', 'Music', 'Mythology', 'Entertainment', 'General Knowledge', 'Current Affairs', 'Environmental Science', 'Civics', 'Economics', 'Cooking'
];

const formSchema = z.object({
  content: z.string().min(10, {
    message: "Post must be at least 10 characters.",
  }),
  subject: z.string({
    required_error: "Please select a subject.",
  }),
});

export function CreatePostDialog({ postType, onCreatePost, initialSubject }: {
    postType: 'video' | 'qa',
    onCreatePost: (postData: Omit<Post, 'id' | 'postId' | 'authorId' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'createdAt' | 'updatedAt' | 'commentsCount' | 'authorInfo'>) => void;
    initialSubject?: string;
}) {
    const { user } = useAuth();
    
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            content: "",
            subject: initialSubject || "",
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        if (!user) return;
        const postData = {
            content: values.content,
            subject: values.subject,
            type: postType,
            authorId: user.id,
            class: user.class,
        };
        onCreatePost(postData as any);
        form.reset();
    }
  
  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Create a {postType === 'video' ? 'Video Post' : 'New Question'}</DialogTitle>
        <DialogDescription>
            {postType === 'qa' ? 'Ask a question to the community. Be specific and clear.' : 'Share a video with a short description.'}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{postType === 'qa' ? 'Your Question' : 'Description'}</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={postType === 'qa' ? "e.g., How does photosynthesis work?" : "e.g., Check out this cool science experiment!"}
                    {...field}
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a subject for your post" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {subjects.map(subject => (
                      <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter>
            <Button type="submit">Post</Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
