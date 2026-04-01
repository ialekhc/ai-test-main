import { create } from 'zustand';
import { Table, MenuItem, Order, Category, OrderStatus, TableStatus, Staff, TimeEntry } from '../types';
import { io, Socket } from 'socket.io-client';

interface POSState {
  tables: Table[];
  menu: MenuItem[];
  categories: Category[];
  orders: Order[];
  staff: Staff[];
  timeEntries: TimeEntry[];
  activeTableId: string | null;
  cart: { menuItemId: string; quantity: number; notes?: string }[];
  socket: Socket | null;
  view: 'foh' | 'boh' | 'admin' | 'online';

  // Actions
  setView: (view: 'foh' | 'boh' | 'admin' | 'online') => void;
  setActiveTable: (id: string | null) => void;
  addToCart: (menuItemId: string) => void;
  removeFromCart: (menuItemId: string) => void;
  updateCartQuantity: (menuItemId: string, delta: number) => void;
  clearCart: () => void;
  submitOrder: () => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateTableStatus: (tableId: string, status: TableStatus) => void;
  
  // Management Actions
  addTable: (table: Omit<Table, 'id' | 'status'>) => void;
  updateTable: (id: string, table: Partial<Table>) => void;
  deleteTable: (tableId: string) => void;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (itemId: string) => void;
  
  // Staff Actions
  addStaff: (staff: Omit<Staff, 'id' | 'isClockedIn'>) => void;
  updateStaff: (id: string, staff: Partial<Staff>) => void;
  deleteStaff: (staffId: string) => void;
  clockIn: (staffId: string) => void;
  clockOut: (staffId: string) => void;
  
  initSocket: () => void;
}

export const useStore = create<POSState>((set, get) => ({
  tables: [],
  menu: [],
  categories: [
    { id: 'c1', name: 'Mains', icon: 'Utensils' },
    { id: 'c2', name: 'Sides', icon: 'Pizza' },
    { id: 'c3', name: 'Drinks', icon: 'Beer' },
    { id: 'c4', name: 'Desserts', icon: 'IceCream' },
  ],
  orders: [],
  staff: [],
  timeEntries: [],
  activeTableId: null,
  cart: [],
  socket: null,
  view: 'foh',

  setView: (view) => set({ view }),
  setActiveTable: (id) => set({ activeTableId: id, cart: [] }),
  
  addToCart: (menuItemId) => set((state) => {
    const existing = state.cart.find(item => item.menuItemId === menuItemId);
    if (existing) {
      return {
        cart: state.cart.map(item => 
          item.menuItemId === menuItemId ? { ...item, quantity: item.quantity + 1 } : item
        )
      };
    }
    return { cart: [...state.cart, { menuItemId, quantity: 1 }] };
  }),

  removeFromCart: (menuItemId) => set((state) => ({
    cart: state.cart.filter(item => item.menuItemId !== menuItemId)
  })),

  updateCartQuantity: (menuItemId, delta) => set((state) => ({
    cart: state.cart.map(item => 
      item.menuItemId === menuItemId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
    )
  })),

  clearCart: () => set({ cart: [] }),

  submitOrder: () => {
    const { cart, activeTableId, menu, socket, view } = get();
    if (cart.length === 0 || !socket) return;

    const orderItems = cart.map(item => {
      const menuItem = menu.find(m => m.id === item.menuItemId)!;
      return {
        id: Math.random().toString(36).substr(2, 9),
        menuItemId: item.menuItemId,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        status: 'pending' as const
      };
    });

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      tableId: view === 'foh' ? activeTableId || 'online' : 'online',
      items: orderItems,
      status: 'pending',
      type: view === 'foh' ? 'dine-in' : 'online',
      total: orderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    socket.emit('new_order', newOrder);
    set({ cart: [], activeTableId: null });
  },

  updateOrderStatus: (orderId, status) => {
    const { socket } = get();
    if (socket) {
      socket.emit('update_order_status', { orderId, status });
    }
  },

  updateTableStatus: (tableId, status) => {
    const { socket } = get();
    if (socket) {
      socket.emit('update_table_status', { tableId, status });
    }
  },

  addTable: (table) => {
    const { socket } = get();
    if (socket) {
      socket.emit('add_table', { ...table, id: Math.random().toString(36).substr(2, 9), status: 'available' });
    }
  },

  updateTable: (id, table) => {
    const { socket, tables } = get();
    if (socket) {
      const existing = tables.find(t => t.id === id);
      if (existing) {
        socket.emit('update_table', { ...existing, ...table });
      }
    }
  },

  deleteTable: (tableId) => {
    const { socket } = get();
    if (socket) {
      socket.emit('delete_table', tableId);
    }
  },

  addMenuItem: (item) => {
    const { socket } = get();
    if (socket) {
      socket.emit('add_menu_item', { ...item, id: Math.random().toString(36).substr(2, 9) });
    }
  },

  updateMenuItem: (id, item) => {
    const { socket, menu } = get();
    if (socket) {
      const existing = menu.find(m => m.id === id);
      if (existing) {
        socket.emit('update_menu_item', { ...existing, ...item });
      }
    }
  },

  deleteMenuItem: (itemId) => {
    const { socket } = get();
    if (socket) {
      socket.emit('delete_menu_item', itemId);
    }
  },

  addStaff: (staff) => {
    const { socket } = get();
    if (socket) {
      socket.emit('add_staff', { ...staff, id: Math.random().toString(36).substr(2, 9), isClockedIn: false });
    }
  },

  updateStaff: (id, staff) => {
    const { socket, staff: staffList } = get();
    if (socket) {
      const existing = staffList.find(s => s.id === id);
      if (existing) {
        socket.emit('update_staff', { ...existing, ...staff });
      }
    }
  },

  deleteStaff: (staffId) => {
    const { socket } = get();
    if (socket) {
      socket.emit('delete_staff', staffId);
    }
  },

  clockIn: (staffId) => {
    const { socket } = get();
    if (socket) {
      socket.emit('clock_in', staffId);
    }
  },

  clockOut: (staffId) => {
    const { socket } = get();
    if (socket) {
      socket.emit('clock_out', staffId);
    }
  },

  initSocket: () => {
    const socket = io();
    socket.on('initial_data', ({ orders, tables, menu, staff, timeEntries }) => set({ orders, tables, menu, staff, timeEntries }));
    socket.on('data_update', ({ orders, tables, menu, staff, timeEntries }) => set({ orders, tables, menu, staff, timeEntries }));
    set({ socket });
  }
}));
