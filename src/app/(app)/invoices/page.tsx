'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { firestore } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Invoice } from '@/types';
import { columns } from '@/components/invoices/columns';
import { DataTable } from '@/components/invoices/data-table';
import { Loader2, ReceiptText } from 'lucide-react';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setIsLoading(true);
    const invoicesQuery = query(collection(firestore, 'invoices'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      invoicesQuery,
      (snapshot) => {
        const invoicesData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Invoice[];
        setInvoices(invoicesData);
        setIsLoading(false);
      },
      (error) => {
        console.error("Error al obtener las facturas:", error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudieron cargar las facturas de la base de datos.',
        });
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="flex items-center justify-between mb-8">
        <h1 className="font-headline text-4xl font-bold text-primary">Facturas</h1>
      </header>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : invoices.length > 0 ? (
        <DataTable columns={columns} data={invoices} />
      ) : (
        <div className="text-center py-16 px-6 border-2 border-dashed rounded-lg">
            <ReceiptText className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-xl font-headline font-semibold text-foreground">Aún no hay facturas</h3>
            <p className="mt-2 text-sm text-muted-foreground font-sans">
                Parece que no has creado ninguna factura. Ve a la página de facturación para crear una.
            </p>
        </div>
      )}
    </div>
  );
}
