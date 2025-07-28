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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface InvoicePanelProps {
  items: InvoiceItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onReset: () => void;
}

export default function InvoicePanel({ items, onUpdateQuantity, onReset }: InvoicePanelProps) {
  const [customerInfo, setCustomerInfo] = useState<Partial<CustomerInfo>>({
    name: '',
    documentType: 'CC',
    documentNumber: '',
    email: '',
    phone: ''
  });
  const [taxRate, setTaxRate] = useState(8); // Default 8%
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const tax = subtotal * (taxRate / 100);
  const total = subtotal + tax;

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    if (id === 'taxRate') {
      const newRate = value === '' ? 0 : parseFloat(value);
      if (!isNaN(newRate) && newRate >= 0) {
        setTaxRate(newRate);
      }
    } else {
      setCustomerInfo(prev => ({ ...prev, [id]: value }));
    }
  };

  const handleSelectChange = (value: CustomerInfo['documentType']) => {
    setCustomerInfo(prev => ({ ...prev, documentType: value }));
  };
  
  const resetForm = () => {
    setCustomerInfo({ name: '', documentType: 'CC', documentNumber: '', email: '', phone: '' });
    setTaxRate(8);
    onReset();
  };

  const handleCreateInvoice = async () => {
    if (items.length === 0) {
        toast({ variant: 'destructive', title: 'Empty Invoice', description: 'Please add items to the invoice.' });
        return;
    }
     if (!customerInfo.name?.trim() || !customerInfo.documentNumber?.trim() || !customerInfo.email?.trim() || !customerInfo.phone?.trim() || !customerInfo.documentType) {
        toast({ variant: 'destructive', title: 'Missing Customer Information', description: 'Please fill out all customer fields.' });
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
        toast({ title: 'Success', description: 'Invoice created successfully.' });
        resetForm();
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
      <div className="space-y-4 mb-4">
        <div>
            <Label htmlFor="name">Customer Name</Label>
            <Input id="name" placeholder="e.g., Jane Doe" value={customerInfo.name} onChange={handleInputChange} className="mt-1" />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div>
                 <Label htmlFor="documentType">Document Type</Label>
                 <Select value={customerInfo.documentType} onValueChange={handleSelectChange}>
                    <SelectTrigger id="documentType" className="mt-1">
                        <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="CC">CC</SelectItem>
                        <SelectItem value="NIT">NIT</SelectItem>
                        <SelectItem value="CE">CE</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div>
                 <Label htmlFor="documentNumber">Document Number</Label>
                 <Input id="documentNumber" placeholder="e.g., 123456789" value={customerInfo.documentNumber} onChange={handleInputChange} className="mt-1" />
            </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div>
                 <Label htmlFor="phone">Phone</Label>
                 <Input id="phone" placeholder="e.g., 3001234567" value={customerInfo.phone} onChange={handleInputChange} className="mt-1" />
            </div>
            <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="e.g., jane@example.com" value={customerInfo.email} onChange={handleInputChange} className="mt-1" />
            </div>
        </div>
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
      <div className="space-y-3 mt-4">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
        <div className="flex justify-between items-center text-muted-foreground">
          <Label htmlFor="taxRate" className="flex items-center gap-2">
            Tax ({taxRate.toFixed(2)}%)
            <Percent className="h-4 w-4" />
          </Label>
          <div className="flex items-center gap-2">
            <Input 
              id="taxRate" 
              type="number"
              value={taxRate}
              onChange={handleInputChange}
              className="h-8 w-20 text-right"
              step="0.01"
            />
             <span>{formatCurrency(tax)}</span>
          </div>
        </div>
        <div className="flex justify-between font-bold text-xl font-headline text-primary pt-3 mt-2 border-t"><span>Total</span><span>{formatCurrency(total)}</span></div>
      </div>
      <Button size="lg" className="w-full mt-8 text-lg h-12" onClick={handleCreateInvoice} disabled={isProcessing}>
        {isProcessing ? 'Processing...' : 'Create Invoice'}
      </Button>
    </div>
  );
}
