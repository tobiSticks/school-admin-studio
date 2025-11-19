/**
 * School Shop Management Types
 */

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  reorderLevel: number;
  supplier: string;
  sku: string;
  description?: string;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  customerType: 'student' | 'staff' | 'visitor' | 'other';
  customerId?: string;
  customerName: string;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'account';
  date: string;
  time: string;
  soldBy: string;
}

export interface PurchaseRecord {
  id: string;
  customerId: string;
  customerName: string;
  customerType: 'student' | 'staff' | 'visitor' | 'other';
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'account';
  date: string;
  time: string;
  status: 'completed' | 'pending' | 'cancelled';
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export type CustomerType = 'student' | 'staff' | 'visitor' | 'other';
