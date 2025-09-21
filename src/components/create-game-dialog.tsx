

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import type { Game, QuizQuestion } from '@/lib/types';
import { PlusCircle, Trash2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

const gameFormSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long.'),
  description: z.string().min(10, 'Description must be at least 10 characters long.'),
  type: z.enum(['quiz', 'puzzle', 'memory', 'riddle', 'brain', 'spelling', 'study', 'forward', 'database', 'trophy', 'clock', 'tv', 'award', 'math-quiz', 'logic-puzzle', 'shape-puzzle', 'sequence', 'word-ninja', 'focus-taps', 'chess-puzzle']),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date" }),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date" }),
  questions: z.array(z.object({
      question: z.string().min(1, "Question cannot be empty"),
      options: z.array(z.string().min(1, "Option cannot be empty")).min(2, "Must have at least 2 options"),
      correctAnswer: z.string().min(1, "Please specify a correct answer")
  })).optional(),
});

type GameFormValues = z.infer<typeof gameFormSchema>;

type CreateGameDialogProps = {
  onCreateGame: (gameData: Omit<Game, 'id'>) => void;
};

export function CreateGameDialog({ onCreateGame }: CreateGameDialogProps) {
  const form = useForm<GameFormValues>({
    resolver: zodResolver(gameFormSchema),
    defaultValues: {
      title: '',
      description: '',
      type: 'quiz',
      startTime: new Date().toISOString().slice(0, 16),
      endTime: new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16),
      questions: [{ question: '', options: ['', ''], correctAnswer: '' }],
    },
  });

  const gameType = form.watch('type');

  function onSubmit(data: GameFormValues) {
    const gameData = {
        ...data,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime)
    }
    onCreateGame(gameData as Omit<Game, 'id'>);
    form.reset();
  }
  
  const handleAddQuestion = () => {
    const currentQuestions = form.getValues('questions') || [];
    form.setValue('questions', [...currentQuestions, { question: '', options: ['', ''], correctAnswer: '' }]);
  }

  const handleRemoveQuestion = (index: number) => {
    const currentQuestions = form.getValues('questions') || [];
    form.setValue('questions', currentQuestions.filter((_, i) => i !== index));
  }

  return (
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Create a New Game</DialogTitle>
          <DialogDescription>
            Set up a new game for the community to play.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <ScrollArea className='h-96 p-1'>
            <div className='space-y-4 p-5'>
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Game Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Ultimate Science Challenge" {...field} />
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
                    <Textarea placeholder="Describe the game..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Game Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a game type" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="quiz">Quiz</SelectItem>
                        <SelectItem value="math-quiz">Math Quiz</SelectItem>
                        <SelectItem value="puzzle">Puzzle</SelectItem>
                        <SelectItem value="chess-puzzle">Chess Puzzle</SelectItem>
                        <SelectItem value="brain">Brain Teaser</SelectItem>
                        <SelectItem value="spelling">Spelling Bee</SelectItem>
                    </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="startTime"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Start Time</FormLabel>
                        <FormControl>
                            <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="endTime"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>End Time</FormLabel>
                        <FormControl>
                            <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                 />
            </div>

            {gameType === 'quiz' && (
                <div className="space-y-4 rounded-md border p-4">
                    <h4 className="font-medium">Quiz Questions</h4>
                    {form.watch('questions')?.map((_, index) => (
                        <div key={index} className="space-y-2 rounded-md border p-3 relative">
                             <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute top-1 right-1 h-6 w-6"
                                onClick={() => handleRemoveQuestion(index)}
                                >
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                            <FormField
                                control={form.control}
                                name={`questions.${index}.question`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Question {index + 1}</FormLabel>
                                        <FormControl><Input placeholder="What is..." {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`questions.${index}.options`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Options</FormLabel>
                                        <FormControl>
                                            <div className='space-y-1'>
                                                <Input placeholder="Option 1" value={field.value?.[0] || ''} onChange={e => field.onChange([e.target.value, field.value?.[1], field.value?.[2], field.value?.[3]])} />
                                                <Input placeholder="Option 2" value={field.value?.[1] || ''} onChange={e => field.onChange([field.value?.[0], e.target.value, field.value?.[2], field.value?.[3]])} />
                                                <Input placeholder="Option 3 (optional)" value={field.value?.[2] || ''} onChange={e => field.onChange([field.value?.[0], field.value?.[1], e.target.value, field.value?.[3]])} />
                                                <Input placeholder="Option 4 (optional)" value={field.value?.[3] || ''} onChange={e => field.onChange([field.value?.[0], field.value?.[1], field.value?.[2], e.target.value])} />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`questions.${index}.correctAnswer`}
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Correct Answer</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                        <SelectValue placeholder="Select correct option" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {form.watch(`questions.${index}.options`)?.filter(Boolean).map(opt => (
                                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={handleAddQuestion}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Question
                    </Button>
                </div>
            )}
            </div>
            </ScrollArea>
            <DialogFooter>
              <Button type="submit">Create Game</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
  );
}
