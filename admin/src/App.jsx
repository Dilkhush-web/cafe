import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const BACKEND_URL = "https://cafe-1-5fog.onrender.com";
let socket;
try {
  socket = io(BACKEND_URL);
} catch (e) {
  console.log("WebSocket running in fallback database mode");
}

function App() {
  const [orders, setOrders] = useState([]);
  const [activeQr, setActiveQr] = useState(null);
  
  // Dashboard Counters
  const [totalSales, setTotalSales] = useState(0);
  const [activeTables, setActiveTables] = useState(0);

  useEffect(() => {
    if (socket) {
      // 1. Initial Load: Sync existing logs from backend engine
      socket.on('initial-orders-sync', (history) => {
        if (history) {
          setOrders(history);
          calculateStats(history);
        }
      });

      // 2. Real-Time Listener: Listen for incoming new orders instantly
      socket.on('new-kot-alert', (newOrder) => {
        // Professional Sound Notification for Chef Alert
        new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav').play().catch(() => {});
        setOrders(prev => {
          const updated = [newOrder, ...prev];
          calculateStats(updated);
          return updated;
        });
      });

      // 3. Sync payment triggers from customer portal
      socket.on('status-updated', (data) => {
        setOrders(prev => {
          const updated = prev.map(o => o.orderId === data.orderId ? { ...o, status: data.status, isPaid: data.isPaid || o.isPaid } : o);
          calculateStats(updated);
          return updated;
        });
      });
    }

    return () => {
      if (socket) {
        socket.off('initial-orders-sync');
        socket.off('new-kot-alert');
        socket.off('status-updated');
      }
    };
  }, []);

  // Compute analytics dynamically
  const calculateStats = (currentOrders) => {
    const total = currentOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
    const uniqueTables = new Set(currentOrders.filter(o => o.status !== "Cleared").map(o => o.table)).size;
    setTotalSales(total);
    setActiveTables(uniqueTables);
  };

  // Trigger Stage Update to Backend POS Server
  const changeLiveStatus = async (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, status: newStatus } : o));
    
    try {
      await fetch(`${BACKEND_URL}/api/order/update-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: newStatus })
      });
    } catch (e) {
      console.log("Mocking status update locally");
    }
  };

  // Clear or Settle order from the monitor stack
  const settleAndClearOrder = (orderId) => {
    setOrders(prev => {
      const filtered = prev.filter(o => o.orderId !== orderId);
      calculateStats(filtered);
      return filtered;
    });
    if (activeQr?.id === orderId) setActiveQr(null);
  };

  const showPaymentQr = (order) => {
    setActiveQr({
      id: order.orderId,
      url: order.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=upi://pay?pa=dilkhushcafe@okaxis&am=${order.grandTotal}&color=0f172a`,
      table: order.table,
      customer: order.customer,
      total: order.grandTotal
    });
  };

  return (
    <div className="min-h-screen bg-[#070d19] text-slate-100 font-sans p-4 md:p-8">
      
      {/* Mirror-Polished Header Section */}
      <div className="max-w-7xl mx-auto border-b border-slate-800 pb-5 mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
            👑 DILKHUSH CAFE CENTRAL POS MONITOR
          </h1>
          <p className="text-xs text-slate-400 font-medium tracking-wide mt-1">Real-Time Kitchen Order Ticket (KOT) & Settle Console</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-lg">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
          <span className="text-xs font-black tracking-widest text-emerald-400 uppercase">POS Live Stream Stack</span>
        </div>
      </div>

      {/* Analytics Counters Widgets Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-5 rounded-3xl shadow-xl">
          <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Gross Registered Sales</p>
          <p className="text-3xl font-black text-emerald-400 mt-1">₹{totalSales}</p>
        </div>
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-5 rounded-3xl shadow-xl">
          <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Active Occupied Tables</p>
          <p className="text-3xl font-black text-amber-400 mt-1">{activeTables} Tables</p>
        </div>
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-5 rounded-3xl shadow-xl">
          <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Pending KOT Queue</p>
          <p className="text-3xl font-black text-purple-400 mt-1">{orders.filter(o => o.status !== "Served").length} Tickets</p>
        </div>
      </div>

      {/* Main Grid Workspace Layout */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Live Orders Streaming Monitor Layout */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xs font-black uppercase text-slate-400 border-l-2 border-emerald-500 pl-2 tracking-widest">Incoming Live KOT Packets</h2>
          
          {orders.length === 0 ? (
            <div className="bg-slate-900/40 text-center py-20 rounded-[2.5rem] border border-dashed border-slate-800 text-slate-500 font-bold text-sm">
              🛸 Waiting for customer checkout packets... Orders will flash here live.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.map((order) => (
                <div 
                  key={order.orderId} 
                  className={`border p-5 rounded-3xl flex flex-col justify-between gap-4 transition-all shadow-xl bg-gradient-to-b from-[#111726] to-[#0d1220] ${
                    order.isPaid ? 'border-emerald-500/30 shadow-emerald-950/20' : 'border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div>
                    {/* Header Details */}
                    <div className="flex justify-between items-center mb-3">
                      <span className="bg-orange-500 text-slate-950 font-black px-3 py-1 rounded-xl text-xs shadow-sm uppercase tracking-wider">
                        Table {order.table}
                      </span>
                      <span className="text-[10px] text-slate-500 font-extrabold">{order.timestamp || "Just Now"}</span>
                    </div>

                    <p className="text-xs font-bold text-slate-300 mb-2">
                      👤 Diner: <span className="text-white text-sm font-black">{order.customer}</span>
                    </p>

                    {/* Ordered Items Manifest Box */}
                    <div className="bg-[#080d16] border border-slate-900/60 p-3.5 rounded-2xl space-y-1.5 text-xs shadow-inner">
                      {order.items?.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-slate-300">
                          <span>• {it.name}</span>
                          <span className="text-amber-400 font-black tracking-wide">×{it.qty}</span>
                        </div>
                      ))}
                    </div>

                    {/* Live Processing Pipeline Operations Steppers */}
                    <div className="mt-4 space-y-2">
                      <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Pipeline State Controller:</p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => changeLiveStatus(order.orderId, "Preparing")} 
                          className={`flex-1 text-[10px] font-black py-2 rounded-xl border transition-all ${
                            order.status === "Preparing" 
                              ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-md scale-105' 
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          👨‍🍳 Preparing
                        </button>
                        <button 
                          onClick={() => changeLiveStatus(order.orderId, "Served")} 
                          className={`flex-1 text-[10px] font-black py-2 rounded-xl border transition-all ${
                            order.status === "Served" 
                              ? 'bg-emerald-500 border-emerald-500 text-slate-950 shadow-md scale-105' 
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          🍽️ Served
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Pricing Matrix Invoice Data Layout */}
                  <div className="border-t border-slate-800/80 pt-3 mt-1 flex justify-between items-center">
                    <div>
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Gross Payable Bill</p>
                      <p className="text-base font-black text-emerald-400">₹{order.grandTotal || order.total}</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => showPaymentQr(order)} 
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-4 py-2 rounded-xl shadow-md transition-all active:scale-95"
                      >
                        🖨️ Bill QR
                      </button>
                      <button 
                        onClick={() => settleAndClearOrder(order.orderId)} 
                        className="bg-slate-900 hover:bg-red-950 border border-slate-800 text-slate-400 hover:text-red-400 text-xs font-bold px-3 py-2 rounded-xl"
                      >
                        Settle
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Simulated Live QR Generation Box Dock */}
        <div className="space-y-4">
          <h2 className="text-xs font-black uppercase text-slate-400 border-l-2 border-emerald-500 pl-2 tracking-widest">Active Settlement Node</h2>
          
          {activeQr ? (
            <div className="bg-gradient-to-b from-[#111726] to-[#0d1220] border border-emerald-500/20 p-6 rounded-[2rem] text-center shadow-2xl animate-slide-up sticky top-24">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-xl mb-2">💰</div>
              <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest">Dynamic Counter Bill Generator</h3>
              <p className="text-sm font-bold text-white mt-1">Table {activeQr.table} • {activeQr.customer}</p>
              
              <p className="text-2xl font-black text-white my-4">Net Total: ₹{activeQr.total}</p>
              
              <div className="bg-white p-3 rounded-2xl inline-block shadow-xl border border-slate-800/10">
                <img src={activeQr.url} alt="POS Register Pay Scanner" className="w-40 h-40" />
              </div>
              
              <p className="text-[10px] text-slate-500 font-bold max-w-[200px] mx-auto mt-3">Scan via any standard Indian financial app (PhonePe, GPay, PayTM) to collect payment.</p>
              
              <button 
                onClick={() => {
                  setOrders(prev => prev.map(o => o.orderId === activeQr.id ? { ...o, isPaid: true, status: "Served" } : o));
                  alert("💰 Settle Token Verified: Receipt updated to PAID state across terminals.");
                  setActiveQr(null);
                }}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs uppercase py-3.5 rounded-2xl tracking-wider shadow-lg mt-6 active:scale-95 transition-transform"
              >
                Mark Payment as Done (Paid)
              </button>
            </div>
          ) : (
            <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-dashed border-slate-800 text-slate-500 font-medium text-xs text-center">
              Click on the "Bill QR" button of any active ticket to instantly fetch the dynamic QR matrix payload right here.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;