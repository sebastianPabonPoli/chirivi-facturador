'use client';
import { useState } from 'react';
import { Product } from '@/types';
import { Input } from '@/components/ui/input';
import { Search, Plus, ChefHat, Coffee, Cake, Vegan } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

interface ProductSelectionProps {
  products: Product[];
  onAddToInvoice: (product: Product) => void;
}

const categoryIcons: { [key in Product['category']]: React.ReactElement } = {
  'Entradas': <ChefHat className="h-4 w-4 mr-2" />,
  'Bebidas': <Coffee className="h-4 w-4 mr-2" />,
  'Aperitivos': <Vegan className="h-4 w-4 mr-2" />,
  'Postres': <Cake className="h-4 w-4 mr-2" />,
  'Otros': <ChefHat className="h-4 w-4 mr-2" />,
};

export default function ProductSelection({ products, onAddToInvoice }: ProductSelectionProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const categorizedProducts = filteredProducts.reduce((acc, product) => {
    (acc[product.category] = acc[product.category] || []).push(product);
    return acc;
  }, {} as Record<Product['category'], Product[]>);

  const formatCurrency = (amount: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(amount);

  return (
    <div className="p-4 sm:p-6 lg:p-8 h-full flex flex-col">
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Buscar productos..."
          className="pl-10 font-sans"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="flex-1 overflow-y-auto -mx-4 px-4">
        {Object.entries(categorizedProducts).map(([category, items]) => (
          <div key={category} className="mb-8">
            <div className="flex items-center mb-4">
              {categoryIcons[category as Product['category']]}
              <h2 className="font-headline text-2xl font-semibold">{category}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {items.map((product) => (
                <Card key={product.id} className="group overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
                  <CardContent className="p-0 flex">
                    <div className="relative w-24 h-24 flex-shrink-0">
                      <Image
                        src={product.imageUrl || `https://placehold.co/100x100.png`}
                        alt={product.name}
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint="food item"
                      />
                    </div>
                    <div className="p-3 flex flex-col justify-between flex-grow">
                      <div>
                        <h3 className="font-headline text-lg leading-tight font-semibold">{product.name}</h3>
                        <p className="font-sans text-muted-foreground text-sm">{formatCurrency(product.price)}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="font-sans self-end mt-2"
                        onClick={() => onAddToInvoice(product)}
                      >
                        <Plus className="h-4 w-4 mr-1" /> Añadir
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
         {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <h3 className="font-headline text-xl">No se encontraron productos</h3>
            <p className="font-sans text-muted-foreground mt-2">Intenta ajustar tu término de búsqueda.</p>
          </div>
        )}
      </div>
    </div>
  );
}
