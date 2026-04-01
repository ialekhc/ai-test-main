export type TableStatus = 'available' | 'occupied' | 'dirty' | 'reserved';
export type OrderStatus = 'pending' | 'in-progress' | 'ready' | 'delivered' | 'paid' | 'cancelled';

export interface Table {
  id: string;
  number: number;
  status: TableStatus;
  capacity: number;
  currentOrderId?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
  image?: string;
  isAvailable: boolean;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
  status: 'pending' | 'cooking' | 'ready' | 'served';
}

export interface Order {
  id: string;
  tableId: string;
  items: OrderItem[];
  status: OrderStatus;
  type: 'dine-in' | 'online';
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  isClockedIn: boolean;
  lastClockIn?: string;
}

export interface TimeEntry {
  id: string;
  staffId: string;
  clockIn: string;
  clockOut?: string;
  totalHours?: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}
