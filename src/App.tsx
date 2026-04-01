import React, { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import { 
  Utensils, 
  ChefHat, 
  BarChart3, 
  LayoutDashboard,
  ShoppingCart,
  Plus,
  Minus,
  X,
  CheckCircle2,
  Clock,
  Table as TableIcon,
  User,
  Users,
  AlertCircle,
  Calendar,
  CreditCard,
  Trash2,
  RotateCcw,
  Settings,
  Globe,
  PlusCircle,
  Edit3,
  Save,
  ArrowLeft
} from 'lucide-react';
import { cn } from './lib/utils';
import { format } from 'date-fns';
import { TableStatus, MenuItem, Table } from './types';

const STATUS_CONFIG: Record<TableStatus, { color: string; icon: any; label: string }> = {
  available: { color: 'text-pos-success', icon: CheckCircle2, label: 'Available' },
  occupied: { color: 'text-pos-accent', icon: User, label: 'Occupied' },
  dirty: { color: 'text-pos-warning', icon: AlertCircle, label: 'Dirty' },
  reserved: { color: 'text-pos-info', icon: Calendar, label: 'Reserved' },
};

export default function App() {
  const { 
    view, 
    setView, 
    initSocket, 
    tables, 
    activeTableId, 
    setActiveTable,
    menu,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    submitOrder,
    orders,
    updateOrderStatus,
    updateTableStatus,
    addTable,
    updateTable,
    deleteTable,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    staff,
    timeEntries,
    addStaff,
    updateStaff,
    deleteStaff,
    clockIn,
    clockOut
  } = useStore();

  const [adminTab, setAdminTab] = useState<'overview' | 'tables' | 'menu' | 'staff'>('overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'table' | 'menu' | 'staff'>('table');
  const [editingItem, setEditingItem] = useState<any>(null);

  useEffect(() => {
    initSocket();
  }, [initSocket]);

  const activeTable = tables.find(t => t.id === activeTableId);
  const activeOrder = orders.find(o => o.tableId === activeTableId && o.status !== 'paid');

  const cartTotal = cart.reduce((acc, item) => {
    const menuItem = menu.find(m => m.id === item.menuItemId);
    return acc + (menuItem?.price || 0) * item.quantity;
  }, 0);

  const handlePayment = (orderId: string) => {
    updateOrderStatus(orderId, 'paid');
    setActiveTable(null);
  };

  const handleClearTable = (tableId: string) => {
    updateTableStatus(tableId, 'available');
  };

  const handleSaveTable = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const tableData = {
      number: parseInt(formData.get('number') as string),
      capacity: parseInt(formData.get('capacity') as string),
      status: (formData.get('status') as TableStatus) || 'available',
    };

    if (editingItem) {
      updateTable(editingItem.id, tableData);
    } else {
      addTable(tableData);
    }
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSaveMenuItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const itemData = {
      name: formData.get('name') as string,
      price: parseFloat(formData.get('price') as string),
      category: formData.get('category') as string,
      isAvailable: formData.get('isAvailable') === 'on',
    };

    if (editingItem) {
      updateMenuItem(editingItem.id, itemData);
    } else {
      addMenuItem(itemData);
    }
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSaveStaff = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const staffData = {
      name: formData.get('name') as string,
      role: formData.get('role') as string,
      isClockedIn: editingItem?.isClockedIn || false,
    };

    if (editingItem) {
      updateStaff(editingItem.id, staffData);
    } else {
      addStaff(staffData);
    }
    setIsModalOpen(false);
    setEditingItem(null);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-pos-bg text-white">
      {/* Sidebar Navigation */}
      <nav className="w-20 flex flex-col items-center py-6 border-r border-white/5 bg-pos-card">
        <div className="mb-12 text-pos-accent">
          <Utensils size={32} />
        </div>
        <div className="flex flex-col gap-8 flex-1">
          <button 
            onClick={() => setView('foh')}
            title="Front of House"
            className={cn(
              "p-3 rounded-xl transition-all",
              view === 'foh' ? "bg-pos-accent text-white shadow-lg shadow-pos-accent/20" : "text-pos-muted hover:text-white"
            )}
          >
            <LayoutDashboard size={24} />
          </button>
          <button 
            onClick={() => setView('boh')}
            title="Kitchen Display"
            className={cn(
              "p-3 rounded-xl transition-all",
              view === 'boh' ? "bg-pos-accent text-white shadow-lg shadow-pos-accent/20" : "text-pos-muted hover:text-white"
            )}
          >
            <ChefHat size={24} />
          </button>
          <button 
            onClick={() => setView('online')}
            title="Online Ordering"
            className={cn(
              "p-3 rounded-xl transition-all",
              view === 'online' ? "bg-pos-accent text-white shadow-lg shadow-pos-accent/20" : "text-pos-muted hover:text-white"
            )}
          >
            <Globe size={24} />
          </button>
          <button 
            onClick={() => setView('admin')}
            title="Management Dashboard"
            className={cn(
              "p-3 rounded-xl transition-all",
              view === 'admin' ? "bg-pos-accent text-white shadow-lg shadow-pos-accent/20" : "text-pos-muted hover:text-white"
            )}
          >
            <Settings size={24} />
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto p-6">
        {view === 'foh' && (
          <div className="h-full flex flex-col gap-6">
            <header className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold">Front of House</h1>
                <p className="text-pos-muted text-sm">Table Management & Ordering</p>
              </div>
              <div className="flex gap-6">
                {Object.entries(STATUS_CONFIG).map(([status, config]) => (
                  <div key={status} className="flex items-center gap-2 text-xs text-pos-muted">
                    <config.icon size={14} className={config.color} />
                    <span className="uppercase tracking-wider">{config.label}</span>
                  </div>
                ))}
              </div>
            </header>

            {!activeTableId ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {tables.map(table => {
                  const config = STATUS_CONFIG[table.status];
                  const Icon = config.icon;
                  return (
                    <div key={table.id} className="relative group">
                      <button
                        onClick={() => table.status !== 'dirty' && setActiveTable(table.id)}
                        className={cn(
                          "w-full aspect-square glass-panel flex flex-col items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95",
                          table.status === 'occupied' && "border-pos-accent/50 bg-pos-accent/5",
                          table.status === 'dirty' && "border-pos-warning/50 bg-pos-warning/5 cursor-default",
                          table.status === 'reserved' && "border-pos-info/50 bg-pos-info/5"
                        )}
                      >
                        <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 text-[10px] text-pos-muted font-bold border border-white/5">
                          <Users size={10} />
                          {table.capacity}
                        </div>

                        <div className={cn("p-3 rounded-full bg-white/5", config.color)}>
                          <Icon size={24} />
                        </div>
                        <span className="text-lg font-bold">Table {table.number}</span>
                        <span className="text-[10px] text-pos-muted uppercase tracking-widest">Floor 1</span>
                      </button>
                      
                      {table.status === 'dirty' && (
                        <button 
                          onClick={() => handleClearTable(table.id)}
                          className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-pos-success text-pos-bg flex items-center justify-center shadow-lg hover:scale-110 transition-all"
                          title="Clear Table"
                        >
                          <RotateCcw size={16} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex-1 flex gap-6 overflow-hidden">
                <div className="flex-1 flex flex-col gap-6 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => setActiveTable(null)}
                        className="btn-secondary flex items-center gap-2"
                      >
                        <X size={18} /> Back
                      </button>
                      <h2 className="text-xl font-bold">Table {activeTable?.number}</h2>
                      <div className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2",
                        STATUS_CONFIG[activeTable?.status || 'available'].color,
                        "bg-white/5"
                      )}>
                        {STATUS_CONFIG[activeTable?.status || 'available'].label}
                      </div>
                    </div>

                    {activeOrder && (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handlePayment(activeOrder.id)}
                          className="btn-primary bg-pos-success hover:bg-pos-success/90 flex items-center gap-2"
                        >
                          <CreditCard size={18} /> Pay & Close
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-auto pb-6">
                    {menu.filter(m => m.isAvailable).map(item => (
                      <button
                        key={item.id}
                        onClick={() => addToCart(item.id)}
                        className="glass-panel p-4 text-left flex flex-col justify-between hover:border-pos-accent/50 transition-all group"
                      >
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-mono text-pos-accent uppercase tracking-widest">{item.category}</span>
                            <span className="font-bold text-pos-accent">${item.price.toFixed(2)}</span>
                          </div>
                          <h3 className="font-bold text-lg group-hover:text-pos-accent transition-colors">{item.name}</h3>
                        </div>
                        <div className="mt-4 flex justify-end">
                          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-pos-accent group-hover:text-white transition-all">
                            <Plus size={18} />
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="w-96 glass-panel flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShoppingCart size={20} className="text-pos-accent" />
                      <h3 className="font-bold">Current Order</h3>
                    </div>
                    {activeOrder && (
                      <span className="text-[10px] font-mono text-pos-muted">#{activeOrder.id}</span>
                    )}
                  </div>
                  
                  <div className="flex-1 overflow-auto p-4 flex flex-col gap-4">
                    {activeOrder && activeOrder.items.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <span className="text-[10px] font-mono text-pos-muted uppercase tracking-widest">In Kitchen</span>
                        {activeOrder.items.map(item => (
                          <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-pos-accent">{item.quantity}x</span>
                              <span className="text-sm font-medium">{item.name}</span>
                            </div>
                            <div className={cn(
                              "px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-tighter",
                              item.status === 'ready' ? "bg-pos-success/20 text-pos-success" : "bg-pos-warning/20 text-pos-warning"
                            )}>
                              {item.status}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {cart.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <span className="text-[10px] font-mono text-pos-accent uppercase tracking-widest">New Items</span>
                        {cart.map(item => {
                          const menuItem = menu.find(m => m.id === item.menuItemId);
                          return (
                            <div key={item.menuItemId} className="flex items-center gap-3 bg-pos-accent/5 p-3 rounded-lg border border-pos-accent/10">
                              <div className="flex-1">
                                <h4 className="font-bold text-sm">{menuItem?.name}</h4>
                                <p className="text-xs text-pos-muted">${menuItem?.price.toFixed(2)} each</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button 
                                  onClick={() => updateCartQuantity(item.menuItemId, -1)}
                                  className="w-6 h-6 rounded bg-white/10 flex items-center justify-center hover:bg-white/20"
                                >
                                  <Minus size={14} />
                                </button>
                                <span className="w-6 text-center font-mono">{item.quantity}</span>
                                <button 
                                  onClick={() => updateCartQuantity(item.menuItemId, 1)}
                                  className="w-6 h-6 rounded bg-white/10 flex items-center justify-center hover:bg-white/20"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                              <button 
                                onClick={() => removeFromCart(item.menuItemId)}
                                className="text-pos-danger hover:text-red-300"
                              >
                                <X size={18} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {cart.length === 0 && !activeOrder && (
                      <div className="h-full flex flex-col items-center justify-center text-pos-muted gap-2 opacity-50">
                        <ShoppingCart size={48} />
                        <p>No active items</p>
                      </div>
                    )}
                  </div>

                  <div className="p-6 border-t border-white/5 bg-white/5">
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-pos-muted font-mono uppercase tracking-widest text-xs">Total Amount</span>
                      <span className="text-2xl font-bold text-pos-accent">
                        ${((activeOrder?.total || 0) + cartTotal).toFixed(2)}
                      </span>
                    </div>
                    <button 
                      disabled={cart.length === 0}
                      onClick={submitOrder}
                      className="w-full btn-primary py-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <CheckCircle2 size={20} /> {activeOrder ? 'Add to Order' : 'Submit Order'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'boh' && (
          <div className="h-full flex flex-col gap-6">
            <header>
              <h1 className="text-2xl font-bold">Kitchen Display System</h1>
              <p className="text-pos-muted text-sm">Real-time Order Processing</p>
            </header>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 content-start overflow-auto pb-6">
              {orders.filter(o => o.status !== 'paid' && o.status !== 'cancelled').map(order => (
                <div key={order.id} className={cn(
                  "glass-panel flex flex-col overflow-hidden border-l-4",
                  order.status === 'pending' ? "border-pos-danger" : "border-pos-success"
                )}>
                  <div className="p-4 bg-white/5 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold">
                        {order.type === 'online' ? 'Online Order' : `Table ${tables.find(t => t.id === order.tableId)?.number}`}
                      </h3>
                      <p className="text-xs text-pos-muted font-mono">{format(new Date(order.createdAt), 'HH:mm:ss')}</p>
                    </div>
                    <div className={cn(
                      "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                      order.status === 'pending' ? "bg-pos-danger/20 text-pos-danger" : "bg-pos-success/20 text-pos-success"
                    )}>
                      {order.status}
                    </div>
                  </div>
                  
                  <div className="flex-1 p-4 flex flex-col gap-2">
                    {order.items.map(item => (
                      <div key={item.id} className="flex justify-between items-center text-sm">
                        <span>{item.quantity}x {item.name}</span>
                        <span className={cn(
                          "text-[10px] font-bold uppercase",
                          item.status === 'ready' ? "text-pos-success" : "text-pos-warning"
                        )}>{item.status}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 border-t border-white/5 flex gap-2">
                    {order.status === 'pending' ? (
                      <button 
                        onClick={() => updateOrderStatus(order.id, 'in-progress')}
                        className="flex-1 btn-primary text-xs py-2"
                      >
                        Start Cooking
                      </button>
                    ) : (
                      <button 
                        onClick={() => updateOrderStatus(order.id, 'ready')}
                        className="flex-1 bg-pos-success hover:bg-pos-success/90 text-pos-bg font-bold text-xs py-2 rounded-lg"
                      >
                        Mark Ready
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'online' && (
          <div className="h-full flex flex-col gap-6 max-w-4xl mx-auto">
            <header className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold">Online Ordering</h1>
                <p className="text-pos-muted text-sm">Browse our menu and place your order</p>
              </div>
              <div className="relative">
                <ShoppingCart size={24} className="text-pos-accent" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-pos-danger text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {cart.reduce((acc, i) => acc + i.quantity, 0)}
                  </span>
                )}
              </div>
            </header>

            <div className="flex-1 flex gap-6 overflow-hidden">
              <div className="flex-1 overflow-auto pb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {menu.filter(m => m.isAvailable).map(item => (
                    <div key={item.id} className="glass-panel p-4 flex justify-between items-center">
                      <div>
                        <h3 className="font-bold">{item.name}</h3>
                        <p className="text-pos-accent font-bold">${item.price.toFixed(2)}</p>
                        <p className="text-xs text-pos-muted mt-1">{item.category}</p>
                      </div>
                      <button 
                        onClick={() => addToCart(item.id)}
                        className="w-10 h-10 rounded-full bg-pos-accent text-white flex items-center justify-center hover:scale-110 transition-all"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {cart.length > 0 && (
                <div className="w-80 glass-panel flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-white/5 font-bold">Your Cart</div>
                  <div className="flex-1 overflow-auto p-4 flex flex-col gap-3">
                    {cart.map(item => {
                      const menuItem = menu.find(m => m.id === item.menuItemId);
                      return (
                        <div key={item.menuItemId} className="flex items-center gap-2">
                          <div className="flex-1">
                            <p className="text-sm font-bold">{menuItem?.name}</p>
                            <p className="text-xs text-pos-muted">${menuItem?.price.toFixed(2)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => updateCartQuantity(item.menuItemId, -1)} className="w-5 h-5 rounded bg-white/10 flex items-center justify-center"><Minus size={10} /></button>
                            <span className="text-xs font-mono">{item.quantity}</span>
                            <button onClick={() => updateCartQuantity(item.menuItemId, 1)} className="w-5 h-5 rounded bg-white/10 flex items-center justify-center"><Plus size={10} /></button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="p-4 border-t border-white/5 bg-white/5">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm text-pos-muted">Total</span>
                      <span className="text-xl font-bold text-pos-accent">${cartTotal.toFixed(2)}</span>
                    </div>
                    <button 
                      onClick={submitOrder}
                      className="w-full btn-primary py-3"
                    >
                      Place Order
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'admin' && (
          <div className="h-full flex flex-col gap-6">
            <header className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold">Management Dashboard</h1>
                <p className="text-pos-muted text-sm">Configure your restaurant operations</p>
              </div>
              <div className="flex bg-pos-card rounded-lg p-1 border border-white/5">
                <button 
                  onClick={() => setAdminTab('overview')}
                  className={cn("px-4 py-2 rounded-md text-sm font-medium transition-all", adminTab === 'overview' ? "bg-pos-accent text-white" : "text-pos-muted hover:text-white")}
                >
                  Overview
                </button>
                <button 
                  onClick={() => setAdminTab('tables')}
                  className={cn("px-4 py-2 rounded-md text-sm font-medium transition-all", adminTab === 'tables' ? "bg-pos-accent text-white" : "text-pos-muted hover:text-white")}
                >
                  Tables
                </button>
                <button 
                  onClick={() => setAdminTab('menu')}
                  className={cn("px-4 py-2 rounded-md text-sm font-medium transition-all", adminTab === 'menu' ? "bg-pos-accent text-white" : "text-pos-muted hover:text-white")}
                >
                  Menu
                </button>
                <button 
                  onClick={() => setAdminTab('staff')}
                  className={cn("px-4 py-2 rounded-md text-sm font-medium transition-all", adminTab === 'staff' ? "bg-pos-accent text-white" : "text-pos-muted hover:text-white")}
                >
                  Staff
                </button>
              </div>
            </header>

            {adminTab === 'overview' && (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="glass-panel p-6">
                    <div className="flex items-center gap-3 text-pos-muted mb-4">
                      <BarChart3 size={20} />
                      <span className="text-xs font-mono uppercase tracking-widest">Total Sales</span>
                    </div>
                    <div className="text-4xl font-bold text-pos-accent">
                      ${orders.reduce((acc, o) => acc + o.total, 0).toFixed(2)}
                    </div>
                  </div>

                  <div className="glass-panel p-6">
                    <div className="flex items-center gap-3 text-pos-muted mb-4">
                      <Globe size={20} />
                      <span className="text-xs font-mono uppercase tracking-widest">Online Orders</span>
                    </div>
                    <div className="text-4xl font-bold text-pos-info">
                      {orders.filter(o => o.type === 'online').length}
                    </div>
                  </div>

                  <div className="glass-panel p-6">
                    <div className="flex items-center gap-3 text-pos-muted mb-4">
                      <TableIcon size={20} />
                      <span className="text-xs font-mono uppercase tracking-widest">Dine-in Orders</span>
                    </div>
                    <div className="text-4xl font-bold text-pos-success">
                      {orders.filter(o => o.type === 'dine-in').length}
                    </div>
                  </div>
                </div>

                <div className="glass-panel overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-white/5 font-bold">Recent Transactions</div>
                  <div className="overflow-auto max-h-[400px]">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-white/5 text-pos-muted font-mono text-[10px] uppercase tracking-widest">
                        <tr>
                          <th className="p-4">Order ID</th>
                          <th className="p-4">Type</th>
                          <th className="p-4">Total</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {orders.slice().reverse().map(order => (
                          <tr key={order.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-4 font-mono text-xs">{order.id}</td>
                            <td className="p-4 capitalize">{order.type}</td>
                            <td className="p-4 font-bold">${order.total.toFixed(2)}</td>
                            <td className="p-4">
                              <span className={cn(
                                "px-2 py-1 rounded-[4px] text-[10px] font-bold uppercase",
                                order.status === 'paid' ? "bg-pos-success/20 text-pos-success" : "bg-pos-accent/20 text-pos-accent"
                              )}>
                                {order.status}
                              </span>
                            </td>
                            <td className="p-4 text-pos-muted">{format(new Date(order.createdAt), 'HH:mm')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'tables' && (
              <div className="flex flex-col gap-6">
                <div className="flex justify-end">
                  <button 
                    onClick={() => { setModalType('table'); setEditingItem(null); setIsModalOpen(true); }}
                    className="btn-primary flex items-center gap-2"
                  >
                    <PlusCircle size={18} /> Add New Table
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {tables.map(table => (
                    <div key={table.id} className="glass-panel p-4 flex flex-col gap-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-xl font-bold">Table {table.number}</h3>
                          <p className="text-sm text-pos-muted">Capacity: {table.capacity} persons</p>
                        </div>
                        <div className={cn(
                          "px-2 py-1 rounded text-[10px] font-bold uppercase",
                          STATUS_CONFIG[table.status].color,
                          "bg-white/5"
                        )}>
                          {table.status}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-auto">
                        <button 
                          onClick={() => { setModalType('table'); setEditingItem(table); setIsModalOpen(true); }}
                          className="flex-1 btn-secondary flex items-center justify-center gap-2 py-2"
                        >
                          <Edit3 size={16} /> Edit
                        </button>
                        <button 
                          onClick={() => deleteTable(table.id)}
                          className="p-2 rounded-lg bg-pos-danger/10 text-pos-danger hover:bg-pos-danger hover:text-white transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'menu' && (
              <div className="flex flex-col gap-6">
                <div className="flex justify-end">
                  <button 
                    onClick={() => { setModalType('menu'); setEditingItem(null); setIsModalOpen(true); }}
                    className="btn-primary flex items-center gap-2"
                  >
                    <PlusCircle size={18} /> Add Menu Item
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {menu.map(item => (
                    <div key={item.id} className="glass-panel p-4 flex flex-col gap-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold">{item.name}</h3>
                          <p className="text-pos-accent font-bold">${item.price.toFixed(2)}</p>
                          <p className="text-xs text-pos-muted mt-1 uppercase tracking-widest">{item.category}</p>
                        </div>
                        <div className={cn(
                          "px-2 py-1 rounded text-[10px] font-bold uppercase",
                          item.isAvailable ? "text-pos-success bg-pos-success/10" : "text-pos-danger bg-pos-danger/10"
                        )}>
                          {item.isAvailable ? 'Available' : 'Out of Stock'}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-auto">
                        <button 
                          onClick={() => { setModalType('menu'); setEditingItem(item); setIsModalOpen(true); }}
                          className="flex-1 btn-secondary flex items-center justify-center gap-2 py-2"
                        >
                          <Edit3 size={16} /> Edit
                        </button>
                        <button 
                          onClick={() => deleteMenuItem(item.id)}
                          className="p-2 rounded-lg bg-pos-danger/10 text-pos-danger hover:bg-pos-danger hover:text-white transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'staff' && (
              <div className="flex flex-col gap-6">
                <div className="flex justify-end">
                  <button 
                    onClick={() => { setModalType('staff'); setEditingItem(null); setIsModalOpen(true); }}
                    className="btn-primary flex items-center gap-2"
                  >
                    <PlusCircle size={18} /> Add New Staff
                  </button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="glass-panel flex flex-col">
                    <div className="p-4 border-b border-white/5 font-bold flex items-center gap-2">
                      <Users size={18} className="text-pos-accent" />
                      Staff Directory
                    </div>
                    <div className="overflow-auto max-h-[500px]">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-white/5 text-pos-muted font-mono text-[10px] uppercase tracking-widest">
                          <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {staff.map(member => (
                            <tr key={member.id} className="hover:bg-white/5 transition-colors">
                              <td className="p-4 font-bold">{member.name}</td>
                              <td className="p-4 text-pos-muted">{member.role}</td>
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  <div className={cn(
                                    "w-2 h-2 rounded-full",
                                    member.isClockedIn ? "bg-pos-success animate-pulse" : "bg-pos-muted"
                                  )} />
                                  <span className={cn(
                                    "text-[10px] font-bold uppercase",
                                    member.isClockedIn ? "text-pos-success" : "text-pos-muted"
                                  )}>
                                    {member.isClockedIn ? 'Clocked In' : 'Clocked Out'}
                                  </span>
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  <button 
                                    onClick={() => member.isClockedIn ? clockOut(member.id) : clockIn(member.id)}
                                    className={cn(
                                      "px-3 py-1 rounded text-[10px] font-bold uppercase transition-all",
                                      member.isClockedIn 
                                        ? "bg-pos-danger/20 text-pos-danger hover:bg-pos-danger hover:text-white" 
                                        : "bg-pos-success/20 text-pos-success hover:bg-pos-success hover:text-white"
                                    )}
                                  >
                                    {member.isClockedIn ? 'Clock Out' : 'Clock In'}
                                  </button>
                                  <button 
                                    onClick={() => { setModalType('staff'); setEditingItem(member); setIsModalOpen(true); }}
                                    className="p-1.5 rounded bg-white/5 text-pos-muted hover:text-white"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                  <button 
                                    onClick={() => deleteStaff(member.id)}
                                    className="p-1.5 rounded bg-pos-danger/10 text-pos-danger hover:bg-pos-danger hover:text-white"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="glass-panel flex flex-col">
                    <div className="p-4 border-b border-white/5 font-bold flex items-center gap-2">
                      <Clock size={18} className="text-pos-accent" />
                      Recent Time Logs
                    </div>
                    <div className="overflow-auto max-h-[500px]">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-white/5 text-pos-muted font-mono text-[10px] uppercase tracking-widest">
                          <tr>
                            <th className="p-4">Staff</th>
                            <th className="p-4">Clock In</th>
                            <th className="p-4">Clock Out</th>
                            <th className="p-4 text-right">Hours</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {timeEntries.slice().reverse().map(entry => {
                            const member = staff.find(s => s.id === entry.staffId);
                            return (
                              <tr key={entry.id} className="hover:bg-white/5 transition-colors">
                                <td className="p-4">
                                  <p className="font-bold">{member?.name || 'Unknown'}</p>
                                  <p className="text-[10px] text-pos-muted">{member?.role}</p>
                                </td>
                                <td className="p-4 text-xs font-mono text-pos-muted">
                                  {format(new Date(entry.clockIn), 'MMM dd, HH:mm')}
                                </td>
                                <td className="p-4 text-xs font-mono text-pos-muted">
                                  {entry.clockOut ? format(new Date(entry.clockOut), 'MMM dd, HH:mm') : '-'}
                                </td>
                                <td className="p-4 text-right font-bold text-pos-accent">
                                  {entry.totalHours ? `${entry.totalHours}h` : '-'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Management Modals */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-pos-bg/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                {editingItem ? 'Edit' : 'Add New'} {modalType === 'table' ? 'Table' : modalType === 'menu' ? 'Menu Item' : 'Staff Member'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-pos-muted hover:text-white">
                <X size={24} />
              </button>
            </div>

            {modalType === 'table' ? (
              <form onSubmit={handleSaveTable} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-mono text-pos-muted uppercase tracking-widest mb-2">Table Number</label>
                  <input 
                    name="number" 
                    type="number" 
                    defaultValue={editingItem?.number} 
                    required 
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:border-pos-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-pos-muted uppercase tracking-widest mb-2">Capacity</label>
                  <input 
                    name="capacity" 
                    type="number" 
                    defaultValue={editingItem?.capacity} 
                    required 
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:border-pos-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-pos-muted uppercase tracking-widest mb-2">Status</label>
                  <select 
                    name="status" 
                    defaultValue={editingItem?.status || 'available'}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:border-pos-accent outline-none appearance-none"
                  >
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="dirty">Dirty</option>
                    <option value="reserved">Reserved</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary py-3 mt-4 flex items-center justify-center gap-2">
                  <Save size={18} /> Save Table
                </button>
              </form>
            ) : modalType === 'menu' ? (
              <form onSubmit={handleSaveMenuItem} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-mono text-pos-muted uppercase tracking-widest mb-2">Item Name</label>
                  <input 
                    name="name" 
                    type="text" 
                    defaultValue={editingItem?.name} 
                    required 
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:border-pos-accent outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-pos-muted uppercase tracking-widest mb-2">Price ($)</label>
                    <input 
                      name="price" 
                      type="number" 
                      step="0.01" 
                      defaultValue={editingItem?.price} 
                      required 
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:border-pos-accent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-pos-muted uppercase tracking-widest mb-2">Category</label>
                    <input 
                      name="category" 
                      type="text" 
                      defaultValue={editingItem?.category} 
                      required 
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:border-pos-accent outline-none"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
                  <input 
                    name="isAvailable" 
                    type="checkbox" 
                    defaultChecked={editingItem ? editingItem.isAvailable : true}
                    className="w-5 h-5 accent-pos-accent"
                  />
                  <label className="text-sm font-medium">Available for Ordering</label>
                </div>
                <button type="submit" className="btn-primary py-3 mt-4 flex items-center justify-center gap-2">
                  <Save size={18} /> Save Item
                </button>
              </form>
            ) : (
              <form onSubmit={handleSaveStaff} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-mono text-pos-muted uppercase tracking-widest mb-2">Full Name</label>
                  <input 
                    name="name" 
                    type="text" 
                    defaultValue={editingItem?.name} 
                    required 
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:border-pos-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-pos-muted uppercase tracking-widest mb-2">Role</label>
                  <select 
                    name="role" 
                    defaultValue={editingItem?.role || 'Server'}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:border-pos-accent outline-none appearance-none"
                  >
                    <option value="Server">Server</option>
                    <option value="Chef">Chef</option>
                    <option value="Manager">Manager</option>
                    <option value="Host">Host</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary py-3 mt-4 flex items-center justify-center gap-2">
                  <Save size={18} /> Save Staff Member
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
