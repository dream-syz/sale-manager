
export type Role = 'admin' | 'staff';
export type Language = 'en' | 'zh';

export interface User {
  id: string;
  name: string;
  role: Role;
  avatar: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  address: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  listingPrice: number;
  costPrice: number; // Sensitive data
  stock: number;
  images: string[];
  description: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number; // Transaction price (might differ from listing)
  costPriceSnapshot: number; // To calculate profit even if product cost changes later
}

export interface Order {
  id: string;
  date: string; // ISO string
  customerName: string;
  items: OrderItem[];
  totalAmount: number;
  totalProfit: number; // Calculated field
  status: 'completed' | 'pending' | 'cancelled';
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
}

export interface PurchaseOrder {
  id: string;
  date: string;
  supplierName: string;
  items: PurchaseItem[];
  totalAmount: number;
  status: 'received' | 'pending';
}

export type ViewState = 'dashboard' | 'products' | 'sales' | 'purchases' | 'suppliers' | 'settings';