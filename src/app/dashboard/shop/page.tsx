
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShoppingCart, Star, Database, PlusCircle, User, Edit, Trash2 } from 'lucide-react';
import { useSearch } from '@/hooks/use-search';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SellItemDialog } from '@/components/sell-item-dialog';
import { Product } from '@/lib/types';
import { Dialog, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { useAuth } from '@/hooks/use-auth';
import { getProducts, createProduct, updateProduct, deleteProduct as deleteProductFromDb } from '@/lib/services/products';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const categories = [
  'All', 'Stationery', 'Books', 'Study Materials', 'Notes'
];

export default function ShopPage() {
  const { user: currentUser, setUser } = useAuth();
  const { searchQuery, setSearchQuery } = useSearch();
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [isSellItemDialogOpen, setSellItemDialogOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<Product | undefined>(undefined);
  
  useEffect(() => {
    const fetchProducts = async () => {
        setLoading(true);
        try {
            const fetchedProducts = await getProducts();
            setProducts(fetchedProducts);
        } catch (error) {
            console.error("Failed to fetch products:", error);
            toast({
                variant: 'destructive',
                title: 'Error loading products',
                description: 'Could not fetch products from the database.'
            });
        } finally {
            setLoading(false);
        }
    };
    fetchProducts();
  }, [toast]);


  const filteredProducts = products.filter(product => {
    const categoryMatch = categoryFilter === 'All' || product.category.toLowerCase() === categoryFilter.toLowerCase();
    const searchMatch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || product.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  const handleBuy = (product: Product) => {
    if (!currentUser || !setUser) return;

    if (currentUser.coins < product.price) {
        toast({
            variant: 'destructive',
            title: "Not Enough Coins",
            description: `You need ${product.price} Knowledge Coins to buy ${product.name}.`,
        });
        return;
    }

    // Deduct coins and confirm purchase directly
    setUser(prevUser => {
        if (!prevUser) return null;
        const newTransaction = {
            id: `tx-shop-${Date.now()}`,
            type: 'spend' as const,
            description: `Purchased: ${product.name}`,
            amount: product.price,
            date: new Date().toISOString(),
        };
        return {
            ...prevUser,
            coins: prevUser.coins - product.price,
            transactions: [newTransaction, ...prevUser.transactions],
        };
    });

    toast({
        title: "Purchase Successful!",
        description: `You have purchased "${product.name}" for ${product.price} coins.`,
    });
  };
  
  const handleSellItem = async (item: Omit<Product, 'id' | 'seller' | 'created_at' | 'updated_at' | 'image_url'>) => {
     if (!currentUser) return;

     try {
        if (itemToEdit) {
            // Update existing item
            const updatedItem = await updateProduct(itemToEdit.id, item);
            setProducts(prev => prev.map(p => p.id === itemToEdit.id ? updatedItem : p));
            toast({ title: "Item Updated!", description: `${item.name} has been updated.`});
        } else {
            // Add new item
            const newProduct = await createProduct(item, currentUser);
            setProducts(prev => [newProduct, ...prev]);
            toast({
                title: "Item Listed!",
                description: `${item.name} has been listed for sale in the marketplace.`
            });
        }
        setSellItemDialogOpen(false);
        setItemToEdit(undefined);
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Operation Failed',
            description: 'Could not save the item to the database.'
        });
    }
  }

  const handleDeleteItem = async (productId: string) => {
      try {
        await deleteProductFromDb(productId);
        setProducts(prev => prev.filter(p => p.id !== productId));
        toast({
            variant: 'destructive',
            title: "Item Removed",
            description: "Your item has been removed from the marketplace."
        });
      } catch (error) {
          toast({
              variant: 'destructive',
              title: 'Deletion Failed',
              description: 'Could not remove the item from the database.'
          });
      }
  }
  
  const openEditDialog = (product: Product) => {
      setItemToEdit(product);
      setSellItemDialogOpen(true);
  }

  const openCreateDialog = () => {
      setItemToEdit(undefined);
      setSellItemDialogOpen(true);
  }


  const getProductImageHint = (category: string) => {
    switch (category) {
        case 'Stationery': return 'stationery items';
        case 'Books': return 'text books';
        case 'Study Materials': return 'study notes';
        case 'Notes': return 'handwritten notes';
        default: return 'educational product';
    }
  }

  if (!currentUser) {
      return <div>Loading...</div>
  }

  return (
    <Dialog open={isSellItemDialogOpen} onOpenChange={setSellItemDialogOpen}>
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className='space-y-1'>
            <h1 className="text-3xl font-bold">EduVerse Marketplace</h1>
            <p className="text-muted-foreground">Buy and sell educational items with Knowledge Coins!</p>
        </div>
        <div className='flex gap-4 items-center'>
            <div className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-semibold">
                <Database className="h-5 w-5 text-primary" />
                <span>{currentUser.coins} Coins</span>
            </div>
             <DialogTrigger asChild>
                <Button onClick={openCreateDialog}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Sell an Item
                </Button>
            </DialogTrigger>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        <div className="relative flex-1">
          <Input 
            placeholder="Search for products..." 
            className="w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map(category => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <p>Loading products...</p>
      ) : filteredProducts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <Card key={product.id} className="flex flex-col overflow-hidden transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-lg relative group">
               {product.seller.id === currentUser.id && (
                  <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                     <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => openEditDialog(product)}>
                        <Edit className="h-4 w-4"/>
                     </Button>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button size="icon" variant="destructive" className="h-8 w-8">
                                <Trash2 className="h-4 w-4"/>
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete your listing for "{product.name}".
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteItem(product.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                     </AlertDialog>
                  </div>
              )}
              <CardContent className="p-0">
                 <div className="relative aspect-square w-full">
                    <Image 
                        src={product.image_url} 
                        alt={product.name} 
                        fill
                        className="object-cover"
                        data-ai-hint={getProductImageHint(product.category)}
                    />
                 </div>
                 <div className='p-4 space-y-2'>
                    <Badge variant="secondary">{product.category}</Badge>
                    <h3 className="font-semibold text-lg truncate">{product.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1 h-10 line-clamp-2">{product.description}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Avatar className="h-5 w-5">
                            <AvatarImage src={product.seller.avatar} />
                            <AvatarFallback>{product.seller.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span>Sold by {product.seller.sudoName}</span>
                    </div>
                 </div>
              </CardContent>
              <CardFooter className="p-4 pt-0 mt-auto flex justify-between items-center">
                <div className="flex flex-col">
                    <div className="font-bold text-lg flex items-center gap-1">
                        <Database className="h-5 w-5 text-primary" />
                        <span>{product.price}</span>
                    </div>
                    <span className="text-xs text-muted-foreground -mt-1">approx. ₹{product.price/10}</span>
                </div>
                <Button size="sm" onClick={() => handleBuy(product)} disabled={product.seller.id === currentUser.id}>
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  {product.seller.id === currentUser.id ? 'Your Item' : 'Buy Now'}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
            <h3 className="text-xl font-medium">No products found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
    <SellItemDialog 
        onSellItem={handleSellItem}
        item={itemToEdit}
    />
    </Dialog>
  );
}

    