'use client';
import { useState } from 'react';
import { InvoiceItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Minus, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { collection, addDoc } from 'firebase/firestore';
import { firestore } from '@/lib/firebase';

interface InvoicePanelProps {
  items: InvoiceItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onReset: () => void;
}

export default function InvoicePanel({ items, onUpdateQuantity, onReset }: InvoicePanelProps) {
  const [customerName, setCustomerName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const TAX_RATE = 0.08; // 8%

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  
  const handleCreateInvoice = async () => {
    if (items.length === 0) {
        toast({ variant: 'destructive', title: 'Empty Invoice', description: 'Please add items to the invoice.' });
        return;
    }
     if (!customerName.trim()) {
        toast({ variant: 'destructive', title: 'Missing Customer Name', description: 'Please enter a name for the customer.' });
        return;
    }
    
    setIsProcessing(true);
    const invoiceData = {
        customerName: customerName.trim(),
        items: items.map(item => ({ 
            productId: item.product.id, 
            productName: item.product.name,
            quantity: item.quantity,
            unitPrice: item.product.price
        })),
        subtotal,
        tax,
        total,
        createdAt: Date.now()
    };
    
    try {
        await addDoc(collection(firestore, 'invoices'), invoiceData);
        toast({ title: 'Success', description: 'Invoice created successfully.' });
        setCustomerName('');
        onReset();
    } catch (error) {
        console.error("Error creating invoice:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not create the invoice.' });
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 flex flex-col h-full font-sans">
      <h2 className="font-headline text-2xl font-semibold mb-4">Current Invoice</h2>
      <div className="mb-4">
        <Label htmlFor="customerName">Customer Name</Label>
        <Input
          id="customerName"
          placeholder="e.g., Jane Doe"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="mt-1"
        />
      </div>
      <Separator />
      <ScrollArea className="flex-grow my-4">
        {items.length === 0 ? (
          <div className="text-center text-muted-foreground py-10">
            <p>Your invoice is empty.</p>
            <p className="text-sm">Add products from the left panel.</p>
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
      <div className="space-y-2 mt-4">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
        <div className="flex justify-between text-muted-foreground"><span>Tax ({(TAX_RATE * 100).toFixed(0)}%)</span><span>{formatCurrency(tax)}</span></div>
        <div className="flex justify-between font-bold text-lg font-headline text-primary"><span>Total</span><span>{formatCurrency(total)}</span></div>
      </div>
      <Button size="lg" className="w-full mt-6" onClick={handleCreateInvoice} disabled={isProcessing}>
        {isProcessing ? 'Processing...' : 'Create Invoice'}
      </Button>
    </div>
  );
}
