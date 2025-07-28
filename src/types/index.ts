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

export interface Invoice {
  id: string;
  customerName: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  createdAt: number; // Unix timestamp
}
