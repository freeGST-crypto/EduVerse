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
import type { Product } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useEffect } from 'react';

const sellItemSchema = z.object({
  name: z.string().min(3, { message: 'Item name must be at least 3 characters long.' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters long.' }),
  price: z.preprocess(
    (a) => parseInt(z.string().parse(a), 10),
    z.number().positive({ message: 'Price must be a positive number.' })
  ),
  category: z.string().min(1, { message: 'Please select a category.' }),
});

type SellItemFormValues = z.infer<typeof sellItemSchema>;

interface SellItemDialogProps {
  onSellItem: (data: Omit<Product, 'id' | 'seller' | 'created_at' | 'updated_at' | 'image_url'>) => void;
  item?: Product;
}

const categories = ['Stationery', 'Books', 'Study Materials', 'Notes'];

export function SellItemDialog({ onSellItem, item }: SellItemDialogProps) {
  const form = useForm<SellItemFormValues>({
    resolver: zodResolver(sellItemSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 10,
      category: 'Stationery',
    },
  });

  useEffect(() => {
    if (item) {
        form.reset({
            name: item.name,
            description: item.description,
            price: item.price,
            category: item.category,
        });
    } else {
        form.reset({
            name: '',
            description: '',
            price: 10,
            category: 'Stationery',
        });
    }
  }, [item, form]);


  const onSubmit = (data: SellItemFormValues) => {
    onSellItem(data);
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{item ? 'Edit Item' : 'Sell an Item'}</DialogTitle>
        <DialogDescription>
          {item ? 'Update the details of your item.' : 'List your educational item on the marketplace for others to buy using their Knowledge Coins.'}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Item Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Class 10 Science Notes" {...field} />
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
                  <Textarea
                    placeholder="Describe your item in detail."
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price (in Knowledge Coins)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="submit">{item ? 'Save Changes' : 'List Item'}</Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
