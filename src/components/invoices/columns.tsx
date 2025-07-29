'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Invoice } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const formatCurrency = (amount: number) => 
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(amount);

export const columns: ColumnDef<Invoice>[] = [
  {
    accessorKey: 'createdAt',
    header: 'Fecha',
    cell: ({ row }) => {
      const date = new Date(row.original.createdAt);
      return <div className="font-medium">{format(date, 'd MMM, yyyy', { locale: es })}</div>;
    },
  },
  {
    accessorKey: 'customerName',
    header: 'Cliente',
    cell: ({ row }) => {
        const invoice = row.original;
        return (
            <div>
                <div className="font-medium">{invoice.customerName}</div>
                <div className="text-sm text-muted-foreground">{invoice.customerEmail}</div>
            </div>
        )
    }
  },
  {
    accessorKey: 'customerDocumentNumber',
    header: 'Documento',
    cell: ({ row }) => {
        const invoice = row.original;
        return (
            <div>
                <div className="font-medium">{invoice.customerDocumentNumber}</div>
                <div className="text-sm text-muted-foreground">{invoice.customerDocumentType}</div>
            </div>
        )
    }
  },
  {
    accessorKey: 'total',
    header: () => <div className="text-right">Total</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('total'));
      return <div className="text-right font-bold text-primary">{formatCurrency(amount)}</div>;
    },
  },
   {
    accessorKey: 'id',
    header: 'ID de Factura',
    cell: ({ row }) => <div className="text-sm text-muted-foreground">{row.original.id}</div>
  },
  {
    id: 'actions',
    cell: ({ row }) => (
      <div className="text-right">
        <Button asChild variant="ghost" size="sm">
          <Link href={`/invoices/${row.original.id}`}>
            Ver <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    ),
  },
];
