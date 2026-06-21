const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// Socket.io Config with CORS support for Frontend
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// In-Memory Database (Demo के लिए बेस्ट है, डेटा तुरंत रिफ्लेक्ट होगा)
let liveOrders = [];

// --- API ENDPOINTS ---

// 1. Get All Orders (Admin Dashboard के लिए)
app.get('/api/orders', (req, res) => {
    res.json(liveOrders);
});

// 2. Place New Order (Frontend 'Order Now' से यहाँ डेटा आएगा)
app.post('/api/order', (req, res) => {
    const { orderId, table, customer, subTotal, gst, grandTotal, items } = req.body;

    // डेटा को स्ट्रक्चर करना जो फ्रंटएंड के 'Track Order' और 'Invoice' से मैच करे
    const newOrder = {
        orderId: orderId || Math.floor(100000 + Math.random() * 900000),
        table: table || "N/A",
        customer: customer || "Guest",
        subTotal: parseInt(subTotal) || 0,
        gst: parseInt(gst) || 0,
        packingCharge: 30, // फ्रंटएंड के साथ फिक्स्ड सिंक
        grandTotal: parseInt(grandTotal) || 0,
        items: items || [],
        status: "KOT Dispatched", // Initial Status
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isPaid: false
    };

    liveOrders.unshift(newOrder); // लेटेस्ट आर्डर सबसे ऊपर दिखेगा

    // Socket Event: एडमिन पैनल को तुरंत सूचित करें कि नया आर्डर आया है
    io.emit('new-kot-alert', newOrder);

    console.log(`✅ Order Received: ID #${newOrder.orderId} for Table ${newOrder.table}`);
    res.status(201).json({ success: true, message: "KOT Sent to Kitchen Dashboard", order: newOrder });
});

// 3. Update Order Status (जब शेफ 'Preparing' या 'Served' बटन दबाएगा)
app.post('/api/order/update-status', (req, res) => {
    const { orderId, status } = req.body;
    
    let orderIndex = liveOrders.findIndex(o => o.orderId === parseInt(orderId));
    
    if (orderIndex !== -1) {
        liveOrders[orderIndex].status = status;
        
        // Socket Event: फ्रंटएंड के 'Track Order' पेज पर लाइव स्टेटस बदलेगा
        io.emit('status-updated', { orderId: parseInt(orderId), status: status });
        
        console.log(`⚡ Order #${orderId} Status Updated to: ${status}`);
        res.json({ success: true, message: "Status Synced with Track Order Page" });
    } else {
        res.status(404).json({ success: false, message: "Order not found in logs" });
    }
});

// 4. Mark as Paid (जब यूजर 'Click after Paying' दबाएगा)
app.post('/api/order/pay', (req, res) => {
    const { orderId } = req.body;
    let orderIndex = liveOrders.findIndex(o => o.orderId === parseInt(orderId));
    
    if (orderIndex !== -1) {
        liveOrders[orderIndex].isPaid = true;
        liveOrders[orderIndex].status = "Served"; // पेमेंट के बाद सर्व माना जाएगा
        
        io.emit('status-updated', { orderId: parseInt(orderId), status: "Served", isPaid: true });
        
        res.json({ success: true, message: "Payment Verified & Invoice Stamped" });
    }
});

// --- SOCKET CONNECTION LOGIC ---
io.on('connection', (socket) => {
    console.log('📡 A terminal connected to the POS system');

    // आर्डर हिस्ट्री सिंक करें
    socket.emit('initial-orders-sync', liveOrders);

    socket.on('disconnect', () => {
        console.log('❌ Connection lost with a terminal');
    });
});

// Server Start
const PORT = 5000;
server.listen(PORT, () => {
    console.log(`
    🚀==================================================🚀
       DILKHUSH CAFE GOLD - BACKEND ENGINE OPERATIONAL
       URL: http://localhost:${PORT}
       SOCKET: Connected & Synchronized
    🚀==================================================🚀
    `);
});