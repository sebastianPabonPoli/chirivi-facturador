'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Invoice } from '@/types';
import { format } from 'date-fns';

const formatCurrency = (amount: number) => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

export const columns: ColumnDef<Invoice>[] = [
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }) => {
      const date = new Date(row.original.createdAt);
      return <div className="font-medium">{format(date, 'MMM d, yyyy')}</div>;
    },
  },
  {
    accessorKey: 'customerName',
    header: 'Customer',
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
    header: 'Document',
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
    header: 'Invoice ID',
    cell: ({ row }) => <div className="text-sm text-muted-foreground">{row.original.id}</div>
  },
];
