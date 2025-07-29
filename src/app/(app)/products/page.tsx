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
        console.error("Error al obtener los productos:", error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudieron cargar los productos de la base de datos.',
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
        title: 'Éxito',
        description: 'Producto añadido correctamente.',
      });
    } catch (error) {
      console.error("Error al añadir producto:", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo añadir el producto.',
      });
    }
  };

  const handleUpdateProduct = async (productId: string, updatedProduct: Partial<Product>) => {
    try {
      await updateDoc(doc(firestore, 'products', productId), updatedProduct);
      toast({
        title: 'Éxito',
        description: 'Producto actualizado correctamente.',
      });
    } catch (error) {
      console.error("Error al actualizar producto:", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo actualizar el producto.',
      });
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(firestore, 'products', productId));
      toast({
        title: 'Éxito',
        description: 'Producto eliminado correctamente.',
      });
    } catch (error) {
      console.error("Error al eliminar producto:", error);
       toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo eliminar el producto.',
      });
    }
  };
  
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="flex items-center justify-between mb-8">
        <h1 className="font-headline text-4xl font-bold text-primary">Productos</h1>
        <AddProductDialog onAddProduct={handleAddProduct}>
          <Button className="font-sans">
            <PlusCircle className="mr-2 h-4 w-4" />
            Añadir Producto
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
            <h3 className="mt-4 text-xl font-headline font-semibold text-foreground">Aún no hay productos</h3>
            <p className="mt-2 text-sm text-muted-foreground font-sans">
                Parece un poco vacío por aquí. Empieza añadiendo tu primer producto.
            </p>
            <div className="mt-6">
                 <AddProductDialog onAddProduct={handleAddProduct}>
                    <Button className="font-sans">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Añadir Primer Producto
                    </Button>
                </AddProductDialog>
            </div>
        </div>
      )}
    </div>
  );
}
