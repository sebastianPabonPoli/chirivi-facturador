'use client';

import { Product } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Badge } from './ui/badge';
import { ChefHat, Coffee, Cake, Vegan, Pencil, Trash2 } from 'lucide-react';
import AddProductDialog from './add-product-dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';


interface ProductCardProps {
  product: Product;
  onUpdate: (productId: string, updatedProduct: Partial<Product>) => void;
  onDelete: (productId: string) => void;
}

const categoryIcons: { [key in Product['category']]: React.ReactElement } = {
  'Entradas': <ChefHat className="h-5 w-5" />,
  'Bebidas': <Coffee className="h-5 w-5" />,
  'Aperitivos': <Vegan className="h-5 w-5" />,
  'Postres': <Cake className="h-5 w-5" />,
  'Otros': <ChefHat className="h-5 w-5" />,
};

export default function ProductCard({ product, onUpdate, onDelete }: ProductCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(amount);
  };
  
  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300">
      <CardHeader>
        <div className="relative h-48 -mx-6 -mt-6">
          <Image
            src={product.imageUrl || `https://placehold.co/600x400.png`}
            alt={product.name}
            layout="fill"
            objectFit="cover"
            data-ai-hint="food item"
          />
        </div>
        <div className="pt-4">
          <div className="flex justify-between items-start">
            <CardTitle className="font-headline text-2xl">{product.name}</CardTitle>
            <Badge variant="outline" className="font-sans flex items-center gap-2 border-accent text-accent-foreground bg-accent/20">
              {categoryIcons[product.category]}
              {product.category}
            </Badge>
          </div>
          <CardDescription className="font-sans pt-1">{product.description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="font-headline text-3xl font-bold text-primary">{formatCurrency(product.price)}</p>
      </CardContent>
      <CardFooter className="flex justify-end gap-2 bg-muted/30 p-4">
         <AddProductDialog productToEdit={product} onAddProduct={(p) => onUpdate(product.id, p)}>
            <Button variant="outline" size="sm" className="font-sans">
              <Pencil className="h-4 w-4 mr-2" /> Editar
            </Button>
         </AddProductDialog>
         <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="font-sans">
                    <Trash2 className="h-4 w-4 mr-2" /> Eliminar
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="font-sans">
                <AlertDialogHeader>
                    <AlertDialogTitle className="font-headline">¿Estás seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta acción no se puede deshacer. Esto eliminará permanentemente el producto "{product.name}".
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(product.id)}>
                        Eliminar
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>
      </CardFooter>
    </Card>
  );
}
