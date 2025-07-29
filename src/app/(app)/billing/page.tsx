'use client';
import { useState, useEffect } from 'react';
import ProductSelection from '@/components/billing/product-selection';
import InvoicePanel from '@/components/billing/invoice-panel';
import { Product, InvoiceItem, CustomerInfo } from '@/types';
import { collection, onSnapshot } from 'firebase/firestore';
import { firestore } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';

export default function BillingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [customerInfo, setCustomerInfo] = useState<Partial<CustomerInfo>>({
    name: '',
    documentType: 'CC',
    documentNumber: '',
    email: '',
    phone: ''
  });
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
          description: 'No se pudieron cargar los productos para la facturación.',
        });
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  const handleCustomerInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setCustomerInfo(prev => ({ ...prev, [id]: value }));
  };

  const handleDocumentTypeChange = (value: CustomerInfo['documentType']) => {
    setCustomerInfo(prev => ({ ...prev, documentType: value }));
  };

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
    setCustomerInfo({
      name: '',
      documentType: 'CC',
      documentNumber: '',
      email: '',
      phone: ''
    });
  };

  return (
    <div className="min-h-[calc(100vh-1rem)] flex flex-col">
      <header className="p-4 sm:p-6 lg:p-8 border-b">
        <h1 className="font-headline text-4xl font-bold text-primary">Facturación</h1>
        <p className="font-sans text-muted-foreground mt-1">Crea una nueva factura de cliente.</p>
      </header>

      <Card className="m-4 sm:m-6 lg:m-8 mt-4 border-0 shadow-none">
        <CardContent className="p-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 font-sans">
            <div className="space-y-1">
              <Label htmlFor="name">Nombre del Cliente</Label>
              <Input id="name" placeholder="Ej., Juan Pérez" value={customerInfo.name} onChange={handleCustomerInfoChange} />
            </div>
             <div className="space-y-1">
              <Label htmlFor="phone">Teléfono</Label>
              <Input id="phone" placeholder="Ej., 3001234567" value={customerInfo.phone} onChange={handleCustomerInfoChange} />
            </div>
            <div className="grid grid-cols-3 gap-x-6">
                <div className="space-y-1">
                    <Label htmlFor="documentType">Tipo de Documento</Label>
                    <Select value={customerInfo.documentType} onValueChange={handleDocumentTypeChange}>
                    <SelectTrigger id="documentType">
                        <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="CC">CC</SelectItem>
                        <SelectItem value="NIT">NIT</SelectItem>
                        <SelectItem value="CE">CE</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1 col-span-2">
                    <Label htmlFor="documentNumber">Número de Documento</Label>
                    <Input id="documentNumber" placeholder="Ej., 123456789" value={customerInfo.documentNumber} onChange={handleCustomerInfoChange} />
                </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input id="email" type="email" placeholder="Ej., juan@ejemplo.com" value={customerInfo.email} onChange={handleCustomerInfoChange} />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {isLoading ? (
        <div className="flex-1 flex justify-center items-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-0 overflow-hidden">
          <div className="lg:col-span-3 overflow-y-auto">
            <ProductSelection products={products} onAddToInvoice={addToInvoice} />
          </div>
          <div className="lg:col-span-2 bg-card/80 border-l overflow-y-auto">
            <InvoicePanel
              items={invoiceItems}
              customerInfo={customerInfo}
              onUpdateQuantity={updateQuantity}
              onReset={resetInvoice}
            />
          </div>
        </div>
      )}
    </div>
  );
}
