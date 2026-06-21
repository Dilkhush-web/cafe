import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const BACKEND_URL = "https://cafe-1-5fog.onrender.com";
let socket;
try {
  socket = io(BACKEND_URL);
} catch (e) {
  console.log("WebSocket running in standalone fallback mode");
}

const CAFE_HELP_NUMBER = "+91 98765 43210";

// 45 Premium Real Food Items Database with Verified High-Res Image Paths
const internationalProMenu = [
  // STARTERS (1-8)
  { id: 1, name: "Crispy Peri-Peri Fries", price: 149, category: "Starters", desc: "Golden crinkle-cut fries tossed in fiery African peri-peri spice dust.", image: "https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400&q=80", isVeg: true, rating: "4.4", reviews: "180", isBestSeller: true, allergens: ["Gluten-Free"] },
  { id: 2, name: "Luxury Cheese Garlic Bread", price: 199, category: "Starters", desc: "Artisan garlic loaf fully loaded with melted mozzarella & fresh Italian herbs.", image: "https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=400&q=80", isVeg: true, rating: "4.6", reviews: "240", isBestSeller: true, allergens: ["Dairy"] },
  { id: 3, name: "Paneer Tikka Angara", price: 289, category: "Starters", desc: "Clay-oven roasted smokey cottage cheese skewers served with mint chutney.", image: "https://images.unsplash.com/photo-1567184109411-47a7a390832d?w=400&q=80", isVeg: true, rating: "4.8", reviews: "310", isBestSeller: true, allergens: ["Dairy", "Spicy 🌶️"] },
  { id: 4, name: "Chilli Mushroom Dry", price: 249, category: "Starters", desc: "Crispy fried golden mushrooms tossed with bell peppers in rich soy glaze.", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=80", isVeg: true, rating: "4.2", reviews: "95", isBestSeller: false, allergens: ["Spicy 🌶️"] },
  { id: 5, name: "Veg Spring Rolls", price: 169, category: "Starters", desc: "Super crispy golden outer wrappers packed with pan-fried julienned veggies.", image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80", isVeg: true, rating: "4.3", reviews: "120", isBestSeller: false, allergens: ["Gluten"] },
  { id: 6, name: "Hara Bhara Kabab", price: 189, category: "Starters", desc: "Deep-fried spiced patties made with spinach, peas, and potatoes.", image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&q=80", isVeg: true, rating: "4.5", reviews: "150", isBestSeller: false, allergens: ["Low Calorie 🥗"] },
  { id: 7, name: "Crispy Corn Pepper Fry", price: 179, category: "Starters", desc: "Tender sweet corn kernels battered and fried, tossed with pepper.", image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&q=80", isVeg: true, rating: "4.1", reviews: "85", isBestSeller: false, allergens: ["Gluten-Free"] },
  { id: 8, name: "Dahi Ke Sholay", price: 210, category: "Starters", desc: "Crispy bread rolls stuffed with a creamy, spiced hung curd filling.", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80", isVeg: true, rating: "4.7", reviews: "190", isBestSeller: true, allergens: ["Dairy", "Gluten"] },

  // CHAAT (9-15)
  { id: 9, name: "Delhi Style Dahi Bhalla", price: 120, category: "Chaat", desc: "Soft lentil dumplings soaked in sweet yogurt, topped with chutneys.", image: "https://images.unsplash.com/photo-1621447509374-29002ce783b4?w=400&q=80", isVeg: true, rating: "4.6", reviews: "420", isBestSeller: true, allergens: ["Dairy"] },
  { id: 10, name: "Premium Raj Kachori", price: 160, category: "Chaat", desc: "Large crispy kachori stuffed with sprouts, yogurt, and tangy sauces.", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&q=80", isVeg: true, rating: "4.5", reviews: "280", isBestSeller: false, allergens: ["Gluten", "Dairy"] },
  { id: 11, name: "Bombay Pav Bhaji", price: 140, category: "Chaat", desc: "Spiced mashed vegetable gravy served with butter-toasted pav bread.", image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400&q=80", isVeg: true, rating: "4.8", reviews: "650", isBestSeller: true, allergens: ["Dairy", "Gluten"] },
  { id: 12, name: "Cheese Vada Pav", price: 80, category: "Chaat", desc: "Classic Mumbai burger with a spiced potato patty and molten cheese slice.", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80", isVeg: true, rating: "4.4", reviews: "380", isBestSeller: false, allergens: ["Dairy", "Gluten"] },
  { id: 13, name: "Crispy Aloo Tikki Chaat", price: 110, category: "Chaat", desc: "Shallow-fried potato patties crushed and topped with hot chole.", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&q=80", isVeg: true, rating: "4.3", reviews: "170", isBestSeller: false, allergens: ["Gluten"] },
  { id: 14, name: "Panipuri / Golgappa (8 Pcs)", price: 60, category: "Chaat", desc: "Crispy hollow puris filled with spicy mint water and chickpeas.", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&q=80", isVeg: true, rating: "4.9", reviews: "980", isBestSeller: true, allergens: ["Gluten", "Spicy 🌶️"] },
  { id: 41, name: "Papdi Chaat Supreme", price: 100, category: "Chaat", desc: "Crispy dough wafers layered with potatoes, chickpeas, yogurt and sweet chutney.", image: "https://images.unsplash.com/photo-1621447509374-29002ce783b4?w=400&q=80", isVeg: true, rating: "4.5", reviews: "140", isBestSeller: false, allergens: ["Dairy", "Gluten"] },

  // MAIN COURSE (15-26)
  { id: 15, name: "Premium Kadahi Paneer", price: 349, category: "Main Course", desc: "Fresh cottage cheese cubes cooked with bell peppers in a freshly pounded coriander gravy.", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80", isVeg: true, rating: "4.8", reviews: "1200", isBestSeller: true, allergens: ["Dairy"] },
  { id: 16, name: "Dal Makhani Royal Bukhara", price: 299, category: "Main Course", desc: "Overnight slow-cooked black lentils cream-infused with white butter.", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&q=80", isVeg: true, rating: "4.7", reviews: "850", isBestSeller: true, allergens: ["Dairy"] },
  { id: 17, name: "Shahi Kaju Curry", price: 389, category: "Main Course", desc: "Velvety roasted cashew nuts in rich gravy finished with fresh cream.", image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=400&q=80", isVeg: true, rating: "4.4", reviews: "410", isBestSeller: false, allergens: ["Dairy", "Nuts 🥜"] },
  { id: 18, name: "Paneer Butter Masala", price: 330, category: "Main Course", desc: "Cottage cheese cubes tossed in a rich, creamy, and mildly sweet tomato gravy.", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80", isVeg: true, rating: "4.6", reviews: "690", isBestSeller: false, allergens: ["Dairy"] },
  { id: 19, name: "Paneer Lababdar", price: 340, category: "Main Course", desc: "Grating and chunks of paneer cooked in a creamy tomato-onion gravy.", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80", isVeg: true, rating: "4.5", reviews: "340", isBestSeller: false, allergens: ["Dairy"] },
  { id: 20, name: "Malai Kofta Signature", price: 360, category: "Main Course", desc: "Deep-fried cottage cheese and potato balls in a rich white cashew gravy.", image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=400&q=80", isVeg: true, rating: "4.7", reviews: "290", isBestSeller: true, allergens: ["Dairy", "Nuts 🥜"] },
  { id: 21, name: "Mix Veg Jhalfrezi", price: 249, category: "Main Course", desc: "Assorted farm-fresh vegetables cooked with tangy tomato masala and spices.", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80", isVeg: true, rating: "4.2", reviews: "180", isBestSeller: false, allergens: ["Low Calorie 🥗"] },
  { id: 22, name: "Mushroom Do Pyaza", price: 299, category: "Main Course", desc: "Fresh button mushrooms cooked with double the amount of onions.", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=80", isVeg: true, rating: "4.3", reviews: "130", isBestSeller: false, allergens: ["Spicy 🌶️"] },
  { id: 23, name: "Amritsari Chole Deluxe", price: 220, category: "Main Course", desc: "Authentic spicy chickpea curry cooked with traditional Punjabi spices.", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80", isVeg: true, rating: "4.6", reviews: "520", isBestSeller: true, allergens: ["Spicy 🌶️"] },
  { id: 24, name: "Jeera Rice Supreme", price: 150, category: "Main Course", desc: "Premium aromatic Basmati rice tossed gently with golden ghee and cumin.", image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&q=80", isVeg: true, rating: "4.5", reviews: "210", isBestSeller: false, allergens: ["Gluten-Free"] },
  { id: 25, name: "Veg Dum Biryani", price: 280, category: "Main Course", desc: "Slow-cooked aromatic basmati rice layered with spiced vegetables.", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=80", isVeg: true, rating: "4.7", reviews: "640", isBestSeller: true, allergens: ["Dairy", "Spicy 🌶️"] },
  { id: 26, name: "Matar Paneer Classic", price: 290, category: "Main Course", desc: "Delicious pairing of green peas and cottage cheese in tomato gravy.", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80", isVeg: true, rating: "4.4", reviews: "190", isBestSeller: false, allergens: ["Dairy"] },
  { id: 42, name: "Veg Fried Rice", price: 199, category: "Main Course", desc: "Fluffy basmati rice stir-fried in a wok with crisp seasoned fresh garden veggies.", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=80", isVeg: true, rating: "4.3", reviews: "210", isBestSeller: false, allergens: ["Soy"] },
  { id: 43, name: "Paneer Bhurji Special", price: 310, category: "Main Course", desc: "Scrambled cottage cheese cooked with finely chopped onions, tomatoes, and green chillies.", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80", isVeg: true, rating: "4.6", reviews: "270", isBestSeller: false, allergens: ["Dairy"] },

  // SOUTH INDIAN (27-32)
  { id: 27, name: "Classic Masala Dosa", price: 160, category: "South Indian", desc: "Crisp rice crepe stuffed with a spiced potato mash, served with sambar.", image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400&q=80", isVeg: true, rating: "4.7", reviews: "890", isBestSeller: true, allergens: ["Gluten-Free"] },
  { id: 28, name: "Mysore Masala Dosa", price: 180, category: "South Indian", desc: "Crispy dosa layered with a fiery red garlic chutney and potato filling.", image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400&q=80", isVeg: true, rating: "4.6", reviews: "430", isBestSeller: false, allergens: ["Spicy 🌶️"] },
  { id: 29, name: "Cheese Butter Dosa", price: 210, category: "South Indian", desc: "A heavy loading of Amul cheese and butter inside our signature dosa.", image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400&q=80", isVeg: true, rating: "4.8", reviews: "510", isBestSeller: true, allergens: ["Dairy", "Gluten-Free"] },
  { id: 30, name: "Steamed Idli (2 Pcs)", price: 80, category: "South Indian", desc: "Fluffy, pillow-soft steamed rice cakes served with piping hot sambar.", image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&q=80", isVeg: true, rating: "4.4", reviews: "310", isBestSeller: false, allergens: ["Low Calorie 🥗", "Gluten-Free"] },
  { id: 31, name: "Crispy Medu Vada (2 Pcs)", price: 90, category: "South Indian", desc: "Deep-fried savory doughnut-shaped fritters from black lentil batter.", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80", isVeg: true, rating: "4.5", reviews: "220", isBestSeller: false, allergens: ["Gluten-Free"] },
  { id: 32, name: "Onion Tomato Uttapam", price: 130, category: "South Indian", desc: "Thick savory rice pancake topped with fresh onions and tomatoes.", image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&q=80", isVeg: true, rating: "4.3", reviews: "140", isBestSeller: false, allergens: ["Gluten-Free"] },
  { id: 44, name: "Rava Onion Dosa", price: 170, category: "South Indian", desc: "Crispy crepe made from semolina batter topped with roasted golden onions.", image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400&q=80", isVeg: true, rating: "4.5", reviews: "190", isBestSeller: false, allergens: ["Gluten"] },

  // BREADS (33-36)
  { id: 33, name: "Butter Tandoori Roti", price: 40, category: "Breads", desc: "Freshly baked whole wheat flatbread smothered in pure Amul butter.", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80", isVeg: true, rating: "4.6", reviews: "1500", isBestSeller: true, allergens: ["Gluten", "Dairy"] },
  { id: 34, name: "Butter Naan Flaky", price: 70, category: "Breads", desc: "Traditional leavened clay-oven flatbread running with pure butter.", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80", isVeg: true, rating: "4.7", reviews: "2200", isBestSeller: true, allergens: ["Gluten", "Dairy"] },
  { id: 35, name: "Garlic Naan Supreme", price: 90, category: "Breads", desc: "Leavened flatbread garnished with minced garlic and coriander.", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80", isVeg: true, rating: "4.8", reviews: "1350", isBestSeller: true, allergens: ["Gluten", "Dairy"] },
  { id: 36, name: "Laccha Paratha Pudina", price: 80, category: "Breads", desc: "Multi-layered flaky whole wheat bread baked with fresh mint dust.", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80", isVeg: true, rating: "4.4", reviews: "380", isBestSeller: false, allergens: ["Gluten", "Dairy"] },
  { id: 45, name: "Plain Tandoori Roti", price: 30, category: "Breads", desc: "Healthy whole wheat flatbread direct baked in clay oven without butter.", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80", isVeg: true, rating: "4.2", reviews: "450", isBestSeller: false, allergens: ["Gluten"] },

  // DRINKS & DESSERTS (37-40)
  { id: 37, name: "Luxury Cafe Latte", price: 189, category: "Drinks & Desserts", desc: "Double shot aromatic espresso with velvety textured steamed milk.", image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&q=80", isVeg: true, rating: "4.6", reviews: "490", isBestSeller: false, allergens: ["Dairy"] },
  { id: 38, name: "Fresh Mint Mojito", price: 149, category: "Drinks & Desserts", desc: "Refreshing blend of muddled mint leaves, lime, sugar syrup and soda.", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=80", isVeg: true, rating: "4.7", reviews: "780", isBestSeller: true, allergens: ["Sugar-Free 🍰"] },
  { id: 39, name: "Sizzling Chocolate Brownie", price: 249, category: "Drinks & Desserts", desc: "Fudgy hot brownie served on a sizzler plate topped with cold vanilla scoop.", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&q=80", isVeg: true, rating: "4.9", reviews: "1400", isBestSeller: true, allergens: ["Dairy", "Gluten"] },
  { id: 40, name: "Blueberry Cheesecake", price: 279, category: "Drinks & Desserts", desc: "Rich buttery crust cream cheese cake topped with fresh tart blueberry glaze.", image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&q=80", isVeg: true, rating: "4.8", reviews: "620", isBestSeller: true, allergens: ["Dairy", "Gluten"] }
];

// 100% Guaranteed Fail-Safe Image Loader Component Block
const SafeFoodImage = ({ src, alt }) => {
  const [imgSrc, setImgSrc] = useState(src);
  // Premium fallback generic platter layout ensuring NO empty cards
  const premiumFallbackPlatter = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80";

  return (
    <img 
      src={imgSrc} 
      alt={alt} 
      onError={() => setImgSrc(premiumFallbackPlatter)} 
      className="w-full h-full object-cover rounded-2xl shadow-md transition-transform duration-500 group-hover:scale-105" 
      loading="lazy" 
    />
  );
};

function App() {
  const [menu] = useState(internationalProMenu);
  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState({});
  
  // Billing Verification States
  const [customerName, setCustomerName] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [needWater, setNeedWater] = useState(false); 
  const [specialRequest, setSpecialRequest] = useState(""); 
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  
  // Real-Time System Tracker Nodes
  const [hasOrdered, setHasOrdered] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState(null);
  const [orderStatus, setOrderStatus] = useState("KOT Dispatched"); 
  const [isPaid, setIsPaid] = useState(false);
  const [showQrBox, setShowQrBox] = useState(false); 

  // Full Screen Router Flags
  const [currentView, setCurrentView] = useState("menu"); // "menu" OR "tracker"
  
  const [darkMode, setDarkMode] = useState(true); 
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyBestSeller, setOnlyBestSeller] = useState(false);
  const [onlyVeg, setOnlyVeg] = useState(false);

  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('table')) setTableNumber(params.get('table') || "");

    if (socket) {
      socket.on('status-updated', (data) => {
        if (data?.status) {
          setOrderStatus(data.status);
          if (data.status === "Served") {
            alert("🍽️ Food served on your table! Enjoy your meal.");
          }
        }
      });
    }
    return () => {
      if (socket) socket.off('status-updated');
    };
  }, []);

  const handleCartChange = (id, action) => {
    setCart(prev => {
      const currentQty = prev[id] || 0;
      let newQty = currentQty;
      if (action === "add" || action === "inc") newQty = currentQty + 1;
      else if (action === "dec") newQty = Math.max(0, currentQty - 1);
      
      const updated = { ...prev };
      if (newQty === 0) delete updated[id];
      else updated[id] = newQty;
      return updated;
    });
  };

  const getCartTotal = () => Object.keys(cart).reduce((sum, id) => {
    const item = menu.find(m => m.id === parseInt(id));
    return sum + ((cart[id] || 0) * (item ? item.price : 0));
  }, 0);

  const getCartCount = () => Object.keys(cart).reduce((sum, id) => sum + (cart[id] || 0), 0);

  const getRecommendation = () => {
    const hasMainCourse = Object.keys(cart).some(id => menu.find(m => m.id === parseInt(id))?.category === "Main Course");
    return hasMainCourse ? menu.find(m => m.id === 34) : menu.find(m => m.id === 37);
  };

  const placeOrderFlow = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !tableNumber.trim()) {
      alert("Name & Table Number are required fields!");
      return;
    }

    const subTotal = getCartTotal();
    const gst = Math.floor(subTotal * 0.05);
    const grandTotal = subTotal + gst + 30 - discount;

    const finalItems = Object.keys(cart).map(id => {
      const item = menu.find(m => m.id === parseInt(id));
      return { name: item ? item.name : "Item", qty: cart[id], price: item ? item.price : 0 };
    });

    if (needWater) finalItems.push({ name: "💧 Added Mineral Water Bottle", qty: 1, price: 20 });
    if (specialRequest.trim()) finalItems.push({ name: `📝 Instruction: "${specialRequest}"`, qty: 1, price: 0 });

    const totalBillWithWater = grandTotal + (needWater ? 20 : 0);

    const invoicePayload = {
      orderId: Math.floor(100000 + Math.random() * 900000),
      table: tableNumber,
      customer: customerName,
      subTotal,
      gst,
      grandTotal: totalBillWithWater,
      items: finalItems,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=160x180&data=${encodeURIComponent(`upi://pay?pa=dilkhushcafe@okaxis&pn=DilkhushCafe&am=${totalBillWithWater}&cu=INR`)}&color=0f172a&bgcolor=f8fafc`
    };

    setActiveInvoice(invoicePayload);
    setHasOrdered(true);
    setOrderStatus("KOT Dispatched"); 
    setIsPaid(false);
    setShowQrBox(false);

    try {
      await fetch(`${BACKEND_URL}/api/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoicePayload)
      });
    } catch (e) {
      console.log("POS Infrastructure compiled locally");
    }

    setCart({});
    setShowCheckoutModal(false);
    setCurrentView("tracker"); // Full Screen router switch
  };

  const simulateFoodServedOnTable = () => {
    setOrderStatus("Served");
    alert("⚙️ Demo Simulator: Food marked as SERVED!");
  };

  const filteredMenu = menu.filter(item => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBestSeller = !onlyBestSeller || item.isBestSeller;
    const matchesVeg = !onlyVeg || item.isVeg;
    return matchesCategory && matchesSearch && matchesBestSeller && matchesVeg;
  });

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-[#0b0f17] text-slate-100' : 'bg-slate-50 text-slate-800'} pb-32`}>
      
      {/* Navbar Container */}
      <nav className={`border-b sticky top-0 z-50 px-4 md:px-12 py-4 flex justify-between items-center shadow-md ${darkMode ? 'bg-[#121824]/90 border-slate-800' : 'bg-white/90 border-slate-100'} backdrop-blur-2xl`}>
        <div onClick={() => setCurrentView("menu")} className="cursor-pointer">
          <h1 className="text-xl font-black text-orange-500 tracking-tight">DILKHUSH CAFE <span className="text-[10px] bg-orange-500 text-white font-black px-2 py-0.5 rounded-md animate-pulse">GOLD</span></h1>
          <p className="text-[9px] text-slate-400 font-extrabold tracking-widest mt-0.5">Automated Scan POS Ecosystem</p>
        </div>
        
        <div className="flex items-center gap-2">
          {hasOrdered && (
            <button 
              onClick={() => setCurrentView(currentView === "menu" ? "tracker" : "menu")}
              className="bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black px-4 py-2.5 rounded-2xl shadow-lg transition-all"
            >
              📊 {currentView === "menu" ? "Track Live Order" : "🗂️ View Menu Card"}
            </button>
          )}
          <button onClick={() => setDarkMode(!darkMode)} className={`p-2.5 rounded-xl border text-xs font-bold ${darkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-slate-100 border-slate-200 text-slate-500'}`}>{darkMode ? '☀️ Light' : '🌙 Dark'}</button>
          <button onClick={() => setShowHelpModal(true)} className="bg-red-50 border border-red-100 text-red-500 text-xs font-black px-3.5 py-2.5 rounded-xl">❓ Help</button>
        </div>
      </nav>

      {/* ================= VIEW 1: FULL SCREEN LIVE INVOICE TRACKING VIEW (NO MENU DISPLAYED) ================= */}
      {currentView === "tracker" && activeInvoice && (
        <div className="max-w-xl mx-auto p-4 md:p-8 animate-slide-up">
          <div className={`p-6 rounded-[2.5rem] border shadow-2xl ${darkMode ? 'bg-[#121824] border-slate-800' : 'bg-white border-slate-200'}`}>
            
            <div className="text-center pb-4 border-b border-slate-800/40">
              <span className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-full ${isPaid ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-amber-400 text-slate-950 animate-pulse'}`}>
                {isPaid ? "🧾 INVOICE SETTLED" : `⚡ CURRENT STATUS: ${orderStatus}`}
              </span>
              <h3 className={`text-lg font-black mt-4 uppercase tracking-wide ${darkMode ? 'text-white' : 'text-slate-800'}`}>DILKHUSH LIVE MONITOR SYSTEM</h3>
              <p className="text-[11px] text-slate-400 font-bold tracking-widest mt-1">Token ID: #{activeInvoice.orderId} • Table No. {activeInvoice.table}</p>
            </div>

            <div className={`my-5 p-4 rounded-2xl flex justify-between text-[9px] font-black tracking-wider border ${darkMode ? 'bg-[#080c14] border-slate-800 text-slate-500' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
              <span className="text-emerald-500">✓ KOT DISPATCHED</span>
              <span className={orderStatus === "Preparing" || orderStatus === "Served" ? "text-amber-500 animate-pulse" : ""}>➔ 👨‍🍳 KITCHEN COOKING</span>
              <span className={orderStatus === "Served" ? "text-emerald-500 font-bold border-b-2 border-emerald-500" : ""}>➔ 🍽️ SERVED ON TABLE</span>
            </div>

            {orderStatus !== "Served" && !isPaid && (
              <button onClick={simulateFoodServedOnTable} className="w-full bg-slate-800 text-slate-300 font-bold py-2 rounded-xl text-[10px] uppercase mb-4 tracking-wider hover:bg-slate-700">
                ⚙️ Demo Simulator: Force Mark As Food Served
              </button>
            )}

            <div className="space-y-4">
              <div className={`p-4 rounded-2xl space-y-2 text-xs border ${darkMode ? 'bg-[#080c14] border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-700'}`}>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Final Bill Items Ordered:</p>
                {activeInvoice.items.map((it, k) => (
                  <div key={k} className="flex justify-between">
                    <span>{it.name} <b className="text-orange-500">×{it.qty}</b></span>
                    <span>{it.price > 0 ? `₹${it.price * it.qty}` : "-"}</span>
                  </div>
                ))}
                <div className="border-t border-slate-700/40 pt-2 mt-2 font-black text-emerald-500 text-sm flex justify-between">
                  <span>Grand Total Payable:</span><span>₹{activeInvoice.grandTotal}</span>
                </div>
              </div>

              {(orderStatus === "Served" || isPaid) && (
                <div className={`p-4 rounded-3xl border text-center space-y-3 ${darkMode ? 'bg-[#080c14] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  {!isPaid ? (
                    <>
                      {!showQrBox ? (
                        <button 
                          onClick={() => setShowQrBox(true)}
                          className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 text-slate-950 font-black py-4 rounded-2xl text-xs uppercase tracking-wider shadow-lg transform hover:scale-105 transition-all"
                        >
                          🎫 Generate Payment QR Code
                        </button>
                      ) : (
                        <div className="space-y-3 animate-slide-up">
                          <p className="text-[10px] text-emerald-400 font-black tracking-widest uppercase">Scan Dynamic UPI Code to Pay Bill</p>
                          <img src={activeInvoice.qrCodeUrl} alt="POS Pay QR" className="mx-auto rounded-2xl p-2 bg-white shadow-2xl border" />
                          <button onClick={() => setIsPaid(true)} className="w-full bg-[#00baf2] text-white text-xs font-black py-3 rounded-xl uppercase tracking-wider shadow-md">
                            📱 Click here after paying via UPI App
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 p-5 rounded-3xl text-center shadow-inner">
                      <div className="text-3xl animate-bounce">✅</div>
                      <h4 className="text-emerald-400 font-black text-sm uppercase tracking-wider mt-2">TRANSACTION SETTLED SUCCESS</h4>
                      <p className="text-[10px] text-slate-400 mt-1">Thank you for dining with us! Digital bill register stamped verified.</p>
                    </div>
                  )}
                </div>
              )}

              {orderStatus !== "Served" && !isPaid && (
                <div className={`p-6 rounded-2xl text-center text-xs font-medium border ${darkMode ? 'bg-[#080c14] border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                  ⏳ Chef is preparing your fresh order in the kitchen monitor stack right now. <p className="text-amber-400 font-black mt-2 uppercase tracking-wide">⚠️ Payment QR will activate here automatically once the food is served on your table!</p>
                </div>
              )}
            </div>

            <button onClick={() => setCurrentView("menu")} className="w-full text-center text-xs font-black text-orange-500 mt-6 uppercase tracking-widest hover:underline">
              ← Go Back to Menu Card View
            </button>
          </div>
        </div>
      )}

      {/* ================= VIEW 2: TRADITIONAL HIGH-PERFORMANCE MENU VIEW CARD ================= */}
      {currentView === "menu" && (
        <>
          {/* Search Bar Hub */}
          <div className={`max-w-4xl mx-auto m-4 p-4 rounded-3xl border shadow-xl flex flex-col md:flex-row gap-3 transition-colors ${darkMode ? 'bg-[#121824]/50 border-slate-800' : 'bg-white border-slate-100'}`}>
            <div className="flex-1 flex gap-2">
              <input type="text" placeholder="🔍 Search delicious dishes (Paneer, Dosa, Fries)..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full p-3 rounded-2xl text-xs font-semibold focus:outline-none border transition-colors ${darkMode ? 'bg-[#080c14] border-slate-800 text-slate-100' : 'bg-slate-50'}`} />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setOnlyVeg(!onlyVeg)} className={`px-4 py-2.5 rounded-2xl text-xs font-black border transition-all ${onlyVeg ? 'bg-green-600 border-green-600 text-white' : (darkMode ? 'bg-[#080c14] border-slate-800' : 'bg-slate-50')}`}>🌱 Veg Only</button>
              <button onClick={() => setOnlyBestSeller(!onlyBestSeller)} className={`px-4 py-2.5 rounded-2xl text-xs font-black border transition-all ${onlyBestSeller ? 'bg-amber-500 text-slate-950' : (darkMode ? 'bg-[#080c14] border-slate-800' : 'bg-slate-50')}`}>⭐ Bestsellers</button>
            </div>
          </div>

          {/* Category Slider Tags Bar */}
          <div className={`w-full border-b sticky top-[68px] z-40 px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar transition-colors ${darkMode ? 'bg-[#121824]/80 border-slate-800' : 'bg-white border-slate-100'}`}>
            {["All", "Starters", "Chaat", "Main Course", "South Indian", "Breads", "Drinks & Desserts"].map((cat, i) => (
              <button key={i} onClick={() => setActiveCategory(cat)} className={`px-5 py-2 rounded-full text-xs font-black border transition-all ${activeCategory === cat ? "bg-orange-500 border-orange-500 text-white shadow-xl scale-105" : (darkMode ? "bg-[#080c14] border-slate-800 text-slate-400" : "bg-slate-100 text-slate-500")}`}>{cat}</button>
            ))}
          </div>

          {/* 100% Full Screen Responsive Menu Stream Layout */}
          <div className="w-full px-4 md:px-12 py-8 max-w-[120rem] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMenu.map((item) => (
              <div key={item.id} className={`border p-4 rounded-[2.2rem] flex justify-between gap-4 items-center shadow-sm hover:shadow-xl transition-all group ${darkMode ? 'bg-[#121824]/40 border-slate-800/80 hover:border-orange-500/20' : 'bg-white border-slate-100'}`}>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-1.5">
                    {item.isVeg && <div className="w-2.5 h-2.5 bg-green-600 rounded-full shadow-sm"></div>}
                    {item.isBestSeller && <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 font-black px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wide">BESTSELLER</span>}
                  </div>
                  <h3 className="font-black text-sm md:text-base tracking-wide line-clamp-1 group-hover:text-orange-500 transition-colors">{item.name}</h3>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                    <span className="bg-emerald-600 text-white px-1.5 py-0.5 rounded font-black text-[9px]">★ {item.rating}</span>
                  </div>
                  <p className="text-xs font-black mt-1 text-orange-500">₹{item.price}</p>
                </div>
                
                {/* Right Image Container Segment */}
                <div className="relative w-24 h-24 flex-shrink-0">
                  <SafeFoodImage src={item.image} alt={item.name} />
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[90%] border shadow-xl rounded-xl py-1 flex justify-between items-center px-2.5 bg-white text-slate-900">
                    {(cart[item.id] || 0) > 0 ? (
                      <>
                        <button onClick={() => handleCartChange(item.id, "dec")} className="text-orange-500 font-black px-1">-</button>
                        <span className="font-black text-xs">{cart[item.id]}</span>
                        <button onClick={() => handleCartChange(item.id, "inc")} className="text-orange-500 font-black px-1">+</button>
                      </>
                    ) : (
                      <button onClick={() => handleCartChange(item.id, "add")} className="w-full text-center text-[11px] font-black text-emerald-600 py-0.5">ADD</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Clean App Bottom Ribbon Bar */}
          <div className={`fixed bottom-0 left-0 right-0 border-t shadow-2xl z-40 p-4 text-center max-w-4xl mx-auto rounded-t-[2rem] ${darkMode ? 'bg-[#121824]/95 border-slate-800' : 'bg-white'}`}>
            <span className="text-orange-500 font-black text-xs uppercase tracking-widest">🍔 Browse Dilkhush Gold Premium Menu</span>
          </div>

          {/* Basket Checkout Fixed Panel Bar Trigger */}
          {getCartCount() > 0 && (
            <div className="fixed bottom-16 left-4 right-4 max-w-xl mx-auto bg-slate-900 text-white px-5 py-4 shadow-2xl flex justify-between items-center z-50 rounded-2xl border border-slate-800 animate-slide-up">
              <div><span className="text-[10px] text-slate-400 uppercase">{getCartCount()} Selected</span><p className="text-lg font-black text-amber-400">₹{getCartTotal()}</p></div>
              <button onClick={() => setShowCheckoutModal(true)} className="bg-orange-500 text-white font-black px-6 py-3 rounded-xl uppercase text-xs shadow-md">Generate Bill →</button>
            </div>
          )}
        </>
      )}

      {/* COMPREHENSIVE KOT DIALOG MODAL GATEWAY (Name, Table, Extra Water & Notes Asked Strictly Here) */}
      {showCheckoutModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white text-slate-900 p-6 rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-y-auto max-h-[90vh]">
            <h3 className="text-lg font-black text-slate-800 border-b pb-3 uppercase tracking-tight">📋 Pro Billing & Extra Pack</h3>
            
            <form onSubmit={placeOrderFlow} className="mt-4 bg-slate-50 p-4 rounded-3xl border space-y-3 shadow-inner">
              <p className="text-xs font-black text-slate-700 uppercase">👤 Diner Seat Details</p>
              <div className="flex gap-2">
                <input type="text" placeholder="Your Name" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="flex-1 bg-white border border-slate-200 p-2.5 rounded-xl text-xs font-bold focus:outline-none" />
                <input type="number" placeholder="Table" required min="1" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} className="w-20 bg-white border border-slate-200 p-2.5 rounded-xl text-xs font-black text-center focus:outline-none" />
              </div>

              {/* EXTRA REQUIREMENT 1: Mineral Water Integration */}
              <div className="border-t pt-3 flex justify-between items-center">
                <div className="text-left"><p className="text-xs font-black text-slate-800">💧 Need Mineral Water Bottle?</p><p className="text-[10px] text-slate-400 font-bold">Adds chilled bottle (+₹20)</p></div>
                <input type="checkbox" checked={needWater} onChange={(e) => setNeedWater(e.target.checked)} className="w-5 h-5 accent-orange-500 cursor-pointer" />
              </div>

              {/* EXTRA REQUIREMENT 2: Kitchen Special Instructions Input */}
              <div className="border-t pt-3 space-y-1.5">
                <p className="text-xs font-black text-slate-800 text-left">📝 Special Cooking Instructions</p>
                <input type="text" placeholder="E.g., Less oil, make it extra spicy..." value={specialRequest} onChange={(e) => setSpecialRequest(e.target.value)} className="w-full bg-white border p-2 rounded-xl text-xs font-medium focus:outline-none" />
              </div>
            </form>

            <div className="my-3 flex gap-2">
              <input type="text" placeholder="Promo: WELCOME10" value={coupon} onChange={(e)=>setCoupon(e.target.value)} className="flex-1 bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs font-bold" />
              <button type="button" onClick={() => { if(coupon.toUpperCase()==="WELCOME10") setDiscount(Math.floor(getCartTotal()*0.1)); }} className="bg-slate-900 text-white text-xs font-bold px-4 rounded-xl">Apply</button>
            </div>

            <div className="space-y-1.5 text-xs font-semibold text-slate-600 bg-slate-50 p-4 rounded-2xl shadow-inner mb-4">
              <div className="flex justify-between"><span>Sub-Total Items Basic:</span><span>₹{getCartTotal()}</span></div>
              <div className="flex justify-between text-red-500"><span>Coupon Off:</span><span>- ₹{discount}</span></div>
              <div className="flex justify-between"><span>GST (5%) + Packing:</span><span>+ ₹{Math.floor(getCartTotal() * 0.05) + 30}</span></div>
              {needWater && <div className="flex justify-between text-blue-600"><span>Mineral Water Bottle:</span><span>+ ₹20</span></div>}
              <div className="flex justify-between text-base font-black text-emerald-600 border-t pt-2 mt-2"><span>Grand Total:</span><span>₹{getCartTotal() + Math.floor(getCartTotal() * 0.05) + 30 - discount + (needWater ? 20 : 0)}</span></div>
            </div>

            <button onClick={placeOrderFlow} className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl uppercase text-xs tracking-wider shadow-md">Order Now & Send to Kitchen</button>
            <button type="button" onClick={() => setShowCheckoutModal(false)} className="w-full text-center text-xs text-slate-400 font-bold mt-3 uppercase">← Cancel</button>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white text-slate-900 p-6 rounded-[2rem] w-full max-w-sm text-center shadow-2xl">
            <h3 className="text-base font-black uppercase text-slate-800">Support Hotline Counter</h3>
            <div className="bg-slate-50 border p-4 rounded-2xl font-black text-lg text-orange-500 my-4 shadow-inner">{CAFE_HELP_NUMBER}</div>
            <button onClick={() => setShowHelpModal(false)} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-xs uppercase">Close</button>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;