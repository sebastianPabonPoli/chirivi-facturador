'use client';
import { useState, useEffect } from 'react';
import ProductSelection from '@/components/billing/product-selection';
import InvoicePanel from '@/components/billing/invoice-panel';
import { Product, InvoiceItem } from '@/types';
import { collection, onSnapshot } from 'firebase/firestore';
import { firestore } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function BillingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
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
          description: 'Could not fetch products for billing.',
        });
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  const addToInvoice = (product: Product) => {
    setInvoiceItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.product.id === product.id);
      if (existingItem) {
        return prevItems.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevItems, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setInvoiceItems((prevItems) => {
      if (quantity <= 0) {
        return prevItems.filter((item) => item.product.id !== productId);
      }
      return prevItems.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      );
    });
  };
  
  const resetInvoice = () => {
    setInvoiceItems([]);
  };

  return (
    <div className="h-[calc(100vh-1rem)] flex flex-col">
      <header className="p-4 sm:p-6 lg:p-8 border-b">
        <h1 className="font-headline text-4xl font-bold text-primary">Billing</h1>
        <p className="font-sans text-muted-foreground mt-1">Create a new customer invoice.</p>
      </header>
      
      {isLoading ? (
        <div className="flex-1 flex justify-center items-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-0 overflow-hidden">
          <div className="lg:col-span-2 overflow-y-auto">
            <ProductSelection products={products} onAddToInvoice={addToInvoice} />
          </div>
          <div className="lg:col-span-1 bg-card/80 border-l overflow-y-auto">
            <InvoicePanel
              items={invoiceItems}
              onUpdateQuantity={updateQuantity}
              onReset={resetInvoice}
            />
          </div>
        </div>
      )}
    </div>
  );
}
