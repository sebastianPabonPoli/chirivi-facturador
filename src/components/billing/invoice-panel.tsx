'use client';
import { useState } from 'react';
import { InvoiceItem, CustomerInfo } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Minus, Plus, Percent } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { collection, addDoc } from 'firebase/firestore';
import { firestore } from '@/lib/firebase';

interface InvoicePanelProps {
  items: InvoiceItem[];
  customerInfo: Partial<CustomerInfo>;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onReset: () => void;
}

export default function InvoicePanel({ items, customerInfo, onUpdateQuantity, onReset }: InvoicePanelProps) {
  const [taxRate, setTaxRate] = useState(8); // Default 8%
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const tax = subtotal * (taxRate / 100);
  const total = subtotal + tax;

  const formatCurrency = (amount: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(amount);
  
  const handleTaxRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    const newRate = value === '' ? 0 : parseFloat(value);
    if (!isNaN(newRate) && newRate >= 0) {
      setTaxRate(newRate);
    }
  };
  
  const handleCreateInvoice = async () => {
    if (items.length === 0) {
        toast({ variant: 'destructive', title: 'Factura Vacía', description: 'Por favor, añade productos a la factura.' });
        return;
    }
     if (!customerInfo.name?.trim() || !customerInfo.documentNumber?.trim() || !customerInfo.email?.trim() || !customerInfo.phone?.trim() || !customerInfo.documentType) {
        toast({ variant: 'destructive', title: 'Falta Información del Cliente', description: 'Por favor, completa todos los campos del cliente.' });
        return;
    }
    
    setIsProcessing(true);
    const invoiceData = {
        customerName: customerInfo.name.trim(),
        customerDocumentType: customerInfo.documentType,
        customerDocumentNumber: customerInfo.documentNumber.trim(),
        customerEmail: customerInfo.email.trim(),
        customerPhone: customerInfo.phone.trim(),
        items: items.map(item => ({ 
            productId: item.product.id, 
            productName: item.product.name,
            quantity: item.quantity,
            unitPrice: item.product.price
        })),
        subtotal,
        taxRate: taxRate,
        tax,
        total,
        createdAt: Date.now()
    };
    
    try {
        await addDoc(collection(firestore, 'invoices'), invoiceData);
        toast({ title: 'Éxito', description: 'Factura creada correctamente.' });
        onReset(); // This will now also reset the customer info in the parent
        setTaxRate(8); // Reset tax rate to default
    } catch (error) {
        console.error("Error al crear la factura:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo crear la factura.' });
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 flex flex-col h-full font-sans">
      <h2 className="font-headline text-2xl font-semibold mb-4">Factura Actual</h2>
      <Separator />
      <ScrollArea className="flex-grow my-4">
        {items.length === 0 ? (
          <div className="text-center text-muted-foreground py-10">
            <p>Tu factura está vacía.</p>
            <p className="text-sm">Añade productos desde el panel izquierdo.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.product.id} className="flex items-center gap-4">
                <div className="flex-grow">
                  <p className="font-medium">{item.product.name}</p>
                  <p className="text-sm text-muted-foreground">{formatCurrency(item.product.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}><Minus className="h-4 w-4" /></Button>
                  <span className="w-6 text-center">{item.quantity}</span>
                  <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}><Plus className="h-4 w-4" /></Button>
                </div>
                 <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => onUpdateQuantity(item.product.id, 0)}><X className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
      <Separator />
      <div className="space-y-3 mt-4">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
        <div className="flex justify-between items-center text-muted-foreground">
          <Label htmlFor="taxRate" className="flex items-center gap-2">
            Impuesto ({taxRate.toFixed(2)}%)
            <Percent className="h-4 w-4" />
          </Label>
          <div className="flex items-center gap-2">
            <Input 
              id="taxRate" 
              type="number"
              value={taxRate}
              onChange={handleTaxRateChange}
              className="h-8 w-20 text-right"
              step="0.01"
            />
             <span>{formatCurrency(tax)}</span>
          </div>
        </div>
        <Separator className="my-3"/>
        <div className="flex justify-between font-bold text-xl font-headline text-primary pt-3 mt-2"><span>Total</span><span>{formatCurrency(total)}</span></div>
      </div>
      <Button size="lg" className="w-full mt-8 text-lg h-12" onClick={handleCreateInvoice} disabled={isProcessing}>
        {isProcessing ? 'Procesando...' : 'Crear Factura'}
      </Button>
    </div>
  );
}
