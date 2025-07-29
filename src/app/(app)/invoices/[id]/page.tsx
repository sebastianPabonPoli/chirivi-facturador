'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from '@/lib/firebase';
import { Invoice, RestaurantInfo } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, FileWarning, Download } from 'lucide-react';
import Link from 'next/link';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(amount);

const formatDate = (timestamp: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

export default function InvoiceDetailPage() {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (typeof id !== 'string') {
        setError('ID de factura inválido.');
        setIsLoading(false);
        return;
    }

    const fetchInvoiceAndSettings = async () => {
      setIsLoading(true);
      try {
        // Fetch Invoice
        const invoiceDocRef = doc(firestore, 'invoices', id);
        const invoiceDocSnap = await getDoc(invoiceDocRef);

        if (invoiceDocSnap.exists()) {
          setInvoice({ id: invoiceDocSnap.id, ...invoiceDocSnap.data() } as Invoice);
        } else {
          setError('Factura no encontrada.');
          toast({
            variant: 'destructive',
            title: 'Error',
            description: `No se encontró ninguna factura con el ID: ${id}`,
          });
        }
        
        // Fetch Restaurant Info
        const restaurantInfoDocRef = doc(firestore, 'settings', 'restaurantInfo');
        const restaurantInfoDocSnap = await getDoc(restaurantInfoDocRef);
        if (restaurantInfoDocSnap.exists()) {
          setRestaurantInfo(restaurantInfoDocSnap.data() as RestaurantInfo);
        } else {
          // Set default or handle case where info is not set
          setRestaurantInfo({
            name: 'Restaurante Chirivi',
            address: 'Calle Falsa 123, Ciudad Comida',
            email: 'contacto@chirivi.com',
          });
        }

      } catch (err) {
        console.error('Error al obtener los datos:', err);
        setError('Error al obtener los datos de la factura.');
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Ocurrió un error al cargar la factura.',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvoiceAndSettings();
  }, [id, toast]);
  
  const handleDownloadPdf = async () => {
    const invoiceElement = document.getElementById('printable-area');
    if (!invoiceElement || !invoice) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo encontrar el elemento de la factura para imprimir.' });
        return;
    }

    setIsGeneratingPdf(true);

    try {
        const canvas = await html2canvas(invoiceElement, {
            scale: 2, // Improves quality
            useCORS: true,
            backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4'
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`factura-${invoice.id}.pdf`);

    } catch (error) {
        console.error("Error al generar el PDF:", error);
        toast({ variant: 'destructive', title: 'Error de PDF', description: 'No se pudo generar el PDF.' });
    } finally {
        setIsGeneratingPdf(false);
    }
};

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
       <div className="flex flex-col justify-center items-center h-screen text-center p-4">
            <FileWarning className="h-16 w-16 text-destructive mb-4" />
            <h1 className="font-headline text-2xl font-bold text-destructive">{error}</h1>
            <p className="text-muted-foreground mt-2 mb-6">La factura solicitada no se pudo cargar. Puede que haya sido eliminada o que el ID sea incorrecto.</p>
            <Button asChild>
                <Link href="/invoices">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Facturas
                </Link>
            </Button>
        </div>
    );
  }

  if (!invoice) {
    return null; 
  }

  return (
    <div className="bg-background min-h-screen p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
            <header className="flex justify-between items-center mb-8 no-print">
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver
                </Button>
                <Button onClick={handleDownloadPdf} disabled={isGeneratingPdf}>
                    {isGeneratingPdf ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Generando...
                        </>
                    ) : (
                        <>
                            <Download className="mr-2 h-4 w-4" />
                            Descargar PDF
                        </>
                    )}
                </Button>
            </header>

            <main id="printable-area" className="bg-card border rounded-lg p-8 shadow-sm">
                <div className="grid grid-cols-2 gap-8 items-start mb-8 pb-8 border-b">
                    <div>
                        <h1 className="font-headline text-4xl font-bold text-primary">Factura</h1>
                        <p className="text-muted-foreground">ID: {invoice.id}</p>
                    </div>
                    <div className="text-right">
                        <p className="font-semibold">{restaurantInfo?.name}</p>
                        <p className="text-sm text-muted-foreground">{restaurantInfo?.address}</p>
                         <p className="text-sm text-muted-foreground">{restaurantInfo?.email}</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                        <h2 className="font-headline text-lg font-semibold mb-2">Facturado a</h2>
                        <p className="font-bold">{invoice.customerName}</p>
                        <p className="text-muted-foreground">{invoice.customerEmail}</p>
                        <p className="text-muted-foreground">{invoice.customerPhone}</p>
                        <p className="text-muted-foreground">{invoice.customerDocumentType}: {invoice.customerDocumentNumber}</p>
                    </div>
                     <div className="text-right">
                        <p><span className="font-semibold">Fecha de Factura:</span> {formatDate(invoice.createdAt)}</p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left font-sans">
                        <thead className="border-b">
                        <tr>
                            <th className="py-2 pr-4 font-semibold">Producto</th>
                            <th className="py-2 px-4 font-semibold text-center">Cantidad</th>
                            <th className="py-2 px-4 font-semibold text-right">Precio Unitario</th>
                            <th className="py-2 pl-4 font-semibold text-right">Total</th>
                        </tr>
                        </thead>
                        <tbody>
                        {invoice.items.map((item, index) => (
                            <tr key={index} className="border-b">
                            <td className="py-3 pr-4">{item.productName}</td>
                            <td className="py-3 px-4 text-center">{item.quantity}</td>
                            <td className="py-3 px-4 text-right">{formatCurrency(item.unitPrice)}</td>
                            <td className="py-3 pl-4 text-right">{formatCurrency(item.quantity * item.unitPrice)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex justify-end mt-8">
                    <div className="w-full max-w-xs space-y-3 font-sans">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span>{formatCurrency(invoice.subtotal)}</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Impuesto ({invoice.taxRate}%)</span>
                            <span>{formatCurrency(invoice.tax)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg text-primary pt-2 border-t">
                            <span>Total</span>
                            <span>{formatCurrency(invoice.total)}</span>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    </div>
  );
}
