import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 3000;

  app.use(express.json());

  // Mock Data Store (In-memory for demo)
  let orders: any[] = [];
  let tables: any[] = [
    { id: '1', number: 1, status: 'available', capacity: 2 },
    { id: '2', number: 2, status: 'occupied', capacity: 4 },
    { id: '3', number: 3, status: 'available', capacity: 4 },
    { id: '4', number: 4, status: 'dirty', capacity: 6 },
    { id: '5', number: 5, status: 'available', capacity: 2 },
    { id: '6', number: 6, status: 'reserved', capacity: 4 },
  ];

  let menu: any[] = [
    { id: 'm1', name: 'Classic Burger', price: 12.99, category: 'Mains', isAvailable: true },
    { id: 'm2', name: 'Truffle Fries', price: 6.50, category: 'Sides', isAvailable: true },
    { id: 'm3', name: 'Caesar Salad', price: 9.99, category: 'Mains', isAvailable: true },
    { id: 'm4', name: 'Margherita Pizza', price: 14.00, category: 'Mains', isAvailable: true },
    { id: 'm5', name: 'Chocolate Lava Cake', price: 7.99, category: 'Desserts', isAvailable: true },
    { id: 'm6', name: 'Craft Beer', price: 6.00, category: 'Drinks', isAvailable: true },
    { id: 'm7', name: 'Fresh Lemonade', price: 3.50, category: 'Drinks', isAvailable: true },
  ];

  let staff: any[] = [
    { id: 's1', name: 'John Doe', role: 'Server', isClockedIn: false },
    { id: 's2', name: 'Jane Smith', role: 'Chef', isClockedIn: false },
  ];

  let timeEntries: any[] = [];
  
  // Socket.io logic
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    
    // Send current state on connection
    socket.emit("initial_data", { orders, tables, menu, staff, timeEntries });

    socket.on("new_order", (order) => {
      orders.push(order);
      // Update table status to occupied if it's a table order
      if (order.tableId !== 'online') {
        tables = tables.map(t => t.id === order.tableId ? { ...t, status: 'occupied' } : t);
      }
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("update_order_status", ({ orderId, status }) => {
      orders = orders.map(o => o.id === orderId ? { ...o, status } : o);
      
      // If order is paid, set table to dirty
      if (status === 'paid') {
        const order = orders.find(o => o.id === orderId);
        if (order && order.tableId !== 'online') {
          tables = tables.map(t => t.id === order.tableId ? { ...t, status: 'dirty' } : t);
        }
      }
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("update_table_status", ({ tableId, status }) => {
      tables = tables.map(t => t.id === tableId ? { ...t, status } : t);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    // Management Events
    socket.on("add_table", (table) => {
      tables.push(table);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("update_table", (updatedTable) => {
      tables = tables.map(t => t.id === updatedTable.id ? updatedTable : t);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("delete_table", (tableId) => {
      tables = tables.filter(t => t.id !== tableId);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("add_menu_item", (item) => {
      menu.push(item);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("update_menu_item", (updatedItem) => {
      menu = menu.map(m => m.id === updatedItem.id ? updatedItem : m);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("delete_menu_item", (itemId) => {
      menu = menu.filter(m => m.id !== itemId);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    // Staff Management
    socket.on("add_staff", (newStaff) => {
      staff.push(newStaff);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("update_staff", (updatedStaff) => {
      staff = staff.map(s => s.id === updatedStaff.id ? updatedStaff : s);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("delete_staff", (staffId) => {
      staff = staff.filter(s => s.id !== staffId);
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("clock_in", (staffId) => {
      const now = new Date().toISOString();
      staff = staff.map(s => s.id === staffId ? { ...s, isClockedIn: true, lastClockIn: now } : s);
      
      const newEntry = {
        id: Math.random().toString(36).substr(2, 9),
        staffId,
        clockIn: now
      };
      timeEntries.push(newEntry);
      
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("clock_out", (staffId) => {
      const now = new Date().toISOString();
      staff = staff.map(s => s.id === staffId ? { ...s, isClockedIn: false } : s);
      
      // Find the active time entry (one without clockOut)
      timeEntries = timeEntries.map(entry => {
        if (entry.staffId === staffId && !entry.clockOut) {
          const clockIn = new Date(entry.clockIn);
          const clockOut = new Date(now);
          const diffMs = clockOut.getTime() - clockIn.getTime();
          const diffHours = diffMs / (1000 * 60 * 60);
          
          return {
            ...entry,
            clockOut: now,
            totalHours: parseFloat(diffHours.toFixed(2))
          };
        }
        return entry;
      });
      
      io.emit("data_update", { orders, tables, menu, staff, timeEntries });
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected");
    });
  });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/orders", (req, res) => {
    res.json(orders);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
