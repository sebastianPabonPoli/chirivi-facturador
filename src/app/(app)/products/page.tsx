'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2, Utensils, VenetianMask } from 'lucide-react';
import ProductCard from '@/components/product-card';
import AddProductDialog from '@/components/add-product-dialog';
import { Product } from '@/types';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { firestore } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setIsLoading(true);
    const unsubscribe = onSnapshot(collection(firestore, 'products'), 
      (snapshot) => {
        const productsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
        setProducts(productsData);
        setIsLoading(false);
      },
      (error) => {
        console.error("Error fetching products:", error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not fetch products from the database.',
        });
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);
  
  const handleAddProduct = async (product: Omit<Product, 'id'>) => {
    try {
      await addDoc(collection(firestore, 'products'), product);
      toast({
        title: 'Success',
        description: 'Product added successfully.',
      });
    } catch (error) {
      console.error("Error adding product:", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not add the product.',
      });
    }
  };

  const handleUpdateProduct = async (productId: string, updatedProduct: Partial<Product>) => {
    try {
      await updateDoc(doc(firestore, 'products', productId), updatedProduct);
      toast({
        title: 'Success',
        description: 'Product updated successfully.',
      });
    } catch (error) {
      console.error("Error updating product:", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not update the product.',
      });
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(firestore, 'products', productId));
      toast({
        title: 'Success',
        description: 'Product deleted successfully.',
      });
    } catch (error) {
      console.error("Error deleting product:", error);
       toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not delete the product.',
      });
    }
  };
  
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="flex items-center justify-between mb-8">
        <h1 className="font-headline text-4xl font-bold text-primary">Products</h1>
        <AddProductDialog onAddProduct={handleAddProduct}>
          <Button className="font-sans">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </AddProductDialog>
      </header>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onUpdate={handleUpdateProduct}
              onDelete={handleDeleteProduct}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-6 border-2 border-dashed rounded-lg">
            <Utensils className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-xl font-headline font-semibold text-foreground">No Products Yet</h3>
            <p className="mt-2 text-sm text-muted-foreground font-sans">
                It looks a bit empty here. Get started by adding your first product.
            </p>
            <div className="mt-6">
                 <AddProductDialog onAddProduct={handleAddProduct}>
                    <Button className="font-sans">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add First Product
                    </Button>
                </AddProductDialog>
            </div>
        </div>
      )}
    </div>
  );
}
