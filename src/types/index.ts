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
    email: string;
    phone: string;
}

export interface Invoice {
  id: string;
  customerName: string;
  customerDocumentType: 'CC' | 'NIT' | 'CE';
  customerEmail: string;
  customerPhone: string;
  items: Omit<InvoiceItem, 'product'> & { productName: string, unitPrice: number, productId: string }[];
  subtotal: number;
  tax: number;
  total: number;
  createdAt: number; // Unix timestamp
}
