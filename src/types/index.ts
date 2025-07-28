export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'Entrees' | 'Beverages' | 'Appetizers' | 'Desserts' | 'Other';
  imageUrl?: string;
}

export interface InvoiceItem {
  product: Product;
  quantity: number;
}

export interface CustomerInfo {
    name: string;
    documentType: 'CC' | 'NIT' | 'CE';
    documentNumber: string;
    email: string;
    phone: string;
}

export interface Invoice {
  id: string;
  customerName: string;
  customerDocumentType: 'CC' | 'NIT' | 'CE';
  customerDocumentNumber: string;
  customerEmail: string;
  customerPhone: string;
  items: Omit<InvoiceItem, 'product'> & { productName: string, unitPrice: number, productId: string }[];
  subtotal: number;
  taxRate: number; // The tax rate percentage used for the invoice
  tax: number;
  total: number;
  createdAt: number; // Unix timestamp
}

export interface RestaurantInfo {
  name: string;
  address: string;
  email: string;
}
