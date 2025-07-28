'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Product } from '@/types';

interface AddProductDialogProps {
  children: React.ReactNode;
  productToEdit?: Product;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
}

const categories = ['Entrees', 'Beverages', 'Appetizers', 'Desserts', 'Other'];

export default function AddProductDialog({ children, productToEdit, onAddProduct }: AddProductDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<Product['category']>('Other');
  const [imageUrl, setImageUrl] = useState('');
  
  const isEditMode = !!productToEdit;

  useEffect(() => {
    if (isEditMode && productToEdit) {
      setName(productToEdit.name);
      setDescription(productToEdit.description);
      setPrice(String(productToEdit.price));
      setCategory(productToEdit.category);
      setImageUrl(productToEdit.imageUrl || '');
    }
  }, [productToEdit, isEditMode, isOpen]);
  
  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('Other');
    setImageUrl('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct: Omit<Product, 'id'> = {
      name,
      description,
      price: parseFloat(price) || 0,
      category,
      imageUrl,
    };
    onAddProduct(newProduct);
    setIsOpen(false);
    if (!isEditMode) {
      resetForm();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[480px] font-sans">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            {isEditMode ? 'Edit Product' : 'Add New Product'}
          </DialogTitle>
          <DialogDescription>
            {isEditMode ? 'Update the details of your product.' : 'Fill in the details for your new menu item.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input id="name" value={name} onChange={e => setName(e.target.value)} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">Description</Label>
              <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="price" className="text-right">Price</Label>
              <Input id="price" type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category" className="text-right">Category</Label>
              <Select value={category} onValueChange={(value: Product['category']) => setCategory(value)}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="imageUrl" className="text-right">Image URL</Label>
              <Input id="imageUrl" value={imageUrl} onChange={e => setImageUrl(e.target.value)} className="col-span-3" placeholder="https://example.com/image.png" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">{isEditMode ? 'Save Changes' : 'Add Product'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
