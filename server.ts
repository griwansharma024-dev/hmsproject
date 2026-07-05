import crypto from "crypto";
import fs from "fs";
import express from "express";
import path from "path";
import dotenv from "dotenv";
import compression from "compression";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

declare global {
  namespace Express {
    interface Request {
      session?: any;
    }
  }
}

dotenv.config();

const app = express();

// Trust reverse proxy for correct protocol detection (e.g. x-forwarded-proto)
app.set("trust proxy", true);

// Enforce HTTPS redirection in production environment
app.use((req, res, next) => {
  if (process.env.NODE_ENV === "production" && !req.secure) {
    return res.redirect(301, `https://${req.headers.host || req.hostname}${req.url}`);
  }
  next();
});

// Production level security optimizations
app.disable("x-powered-by"); // Hide Express implementation details

// Enable Gzip/Deflate compression for optimal JSON and static delivery sizing
app.use(compression());

// In-memory sliding-window IP rate limiter to defend against brute-force and Denial of Service (DoS) attempts
const ipRequestLimits = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute window
const MAX_REQUESTS_PER_WINDOW = 120; // Allow maximum of 120 requests per minute per IP

function rateLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  const ip = (req.headers["x-forwarded-for"] as string || req.ip || "unknown-ip").split(",")[0].trim();
  const now = Date.now();
  
  if (!ipRequestLimits.has(ip)) {
    ipRequestLimits.set(ip, []);
  }
  
  const timestamps = ipRequestLimits.get(ip)!;
  // Clean up timestamps older than 1 minute
  const activeTimestamps = timestamps.filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
  
  if (activeTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    return res.status(429).json({
      error: "Too Many Requests",
      message: "Security layer active: Excessive request volume detected. Please wait a moment before trying again."
    });
  }
  
  activeTimestamps.push(now);
  ipRequestLimits.set(ip, activeTimestamps);
  
  // Occasional garbage collection of dead IP records
  if (ipRequestLimits.size > 1500) {
    for (const [key, val] of ipRequestLimits.entries()) {
      if (val.filter(ts => now - ts < RATE_LIMIT_WINDOW_MS).length === 0) {
        ipRequestLimits.delete(key);
      }
    }
  }
  
  next();
}

// Input validation and request sanitization helper to strip HTML script injections
function sanitizeInput(data: any): any {
  if (typeof data === "string") {
    return data
      .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "")
      .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "")
      .replace(/javascript:/gi, "")
      .replace(/<iframe[^>]*>([\s\S]*?)<\/iframe>/gi, "");
  }
  if (Array.isArray(data)) {
    return data.map(sanitizeInput);
  }
  if (data !== null && typeof data === "object") {
    const sanitized: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        sanitized[key] = sanitizeInput(data[key]);
      }
    }
    return sanitized;
  }
  return data;
}

function securitySanitizer(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (req.body) req.body = sanitizeInput(req.body);
  if (req.query) req.query = sanitizeInput(req.query);
  if (req.params) req.params = sanitizeInput(req.params);
  next();
}

// Global HTTP security headers (Helmet equivalents + HSTS + CSP)
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  
  // HSTS (HTTP Strict Transport Security) - Force HTTPS
  res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  
  // Content Security Policy (CSP) - Allow fonts, static images, Gemini endpoints, & styling with local framing
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https: wss: ws:",
    "frame-ancestors 'self' https://ai.studio https://*.google.com https://*.run.app",
    "object-src 'none'"
  ].join("; ");
  res.setHeader("Content-Security-Policy", csp);
  
  next();
});

// Configure strict size limits on payload parsing to counter Denial of Service (DoS) buffer attacks
app.use(express.json({ limit: "512kb" }));

// Mount rate limiter and input sanitizer on all APIs
app.use("/api", rateLimiter, securitySanitizer);

// Auto-saving database synchronization middleware on all successful data mutations
app.use((req, res, next) => {
  if (["POST", "PUT", "DELETE", "PATCH"].includes(req.method)) {
    const originalJson = res.json;
    const originalSend = res.send;

    res.json = function(body) {
      const result = originalJson.call(this, body);
      if (res.statusCode >= 200 && res.statusCode < 300) {
        saveDatabase();
      }
      return result;
    };

    res.send = function(body) {
      const result = originalSend.call(this, body);
      if (res.statusCode >= 200 && res.statusCode < 300) {
        saveDatabase();
      }
      return result;
    };
  }
  next();
});

const PORT = 3000;

// Initialize Gemini API with user-agent telemetry and error-handling fallback
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini API:", err);
  }
} else {
  console.log("No GEMINI_API_KEY found. AI Assistant will run in simulated expert mode.");
}

// MULTI-TENANT IN-MEMORY DATABASE SEED DATA
interface Hotel {
  id: string;
  name: string;
  tagline: string;
  plan: "Basic" | "Professional" | "Enterprise";
  status: "Active" | "Suspended";
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  font?: string;
  currency: string;
  branches: { id: string; name: string; location: string }[];
  username?: string;
  password?: string;
}

interface Table {
  id: string;
  hotelId: string;
  branchId: string;
  number: string;
  seatingCapacity: number;
  qrUrl: string; // Dynamic URL identifier
  status: "Vacant" | "Occupied" | "Reserved";
  reservedName?: string;
  reservedTime?: string;
}

interface MenuItem {
  id: string;
  hotelId: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  ingredients: string[];
  allergens: string[];
  nutrition: { calories: number; protein: string; carbs: string };
  prepTime: string;
  isAvailable: boolean;
  isPopular: boolean;
}

interface Order {
  id: string;
  hotelId: string;
  branchId: string;
  tableId: string;
  tableNumber: string;
  items: { menuItemId: string; name: string; quantity: number; price: number; notes?: string }[];
  totalAmount: number;
  status: "Received" | "Accepted" | "Preparing" | "Ready" | "Served" | "Completed" | "Cancelled";
  paymentStatus: "Pending" | "Paid";
  paymentMethod?: "eSewa" | "Khalti" | "Fonepay" | "Stripe" | "Cash";
  timestamp: string;
  customerNotes?: string;
  rating?: number;
  feedback?: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
}

interface StockItem {
  id: string;
  hotelId: string;
  name: string;
  quantity: number;
  unit: string;
  minLevel: number;
  expiryDate: string;
  supplier: string;
}

interface Employee {
  id: string;
  hotelId: string;
  name: string;
  role: "Manager" | "Receptionist" | "Cashier" | "Waiter" | "Kitchen Staff" | "Housekeeping";
  branchId: string;
  attendance: "Present" | "Absent" | "On Leave";
  schedule: string;
}

interface Room {
  id: string;
  hotelId: string;
  number: string;
  type: "Deluxe Suite" | "Standard Room" | "Executive Suite" | "Family Room";
  price: number;
  status: "Available" | "Occupied" | "Cleaning" | "Maintenance";
  guestName?: string;
  checkInDate?: string;
}

interface ServiceCall {
  id: string;
  hotelId: string;
  branchId: string;
  tableId: string;
  tableNumber: string;
  type: "Call Waiter" | "Request Bill" | "Water Refill";
  status: "Pending" | "Resolved";
  timestamp: string;
}

// Initial Seeds
const hotels: Hotel[] = [
  {
    id: "h-yak-yeti",
    name: "Yak & Yeti Palace",
    tagline: "Himalayan Luxury & Heritage",
    plan: "Enterprise",
    status: "Active",
    logoUrl: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=100&h=100&fit=crop",
    primaryColor: "#C96A4A",
    secondaryColor: "#EEDC82",
    font: "Inter",
    currency: "NPR",
    branches: [
      { id: "b-ktm", name: "Kathmandu Durbar Marg", location: "Durbar Marg, Kathmandu" },
      { id: "b-pkr", name: "Lakeside Pokhara", location: "Lakeside, Pokhara" }
    ],
    username: "yeti",
    password: "yeti123"
  },
  {
    id: "h-himalayan-java",
    name: "Himalayan Java & Kitchen",
    tagline: "Fine Nepalese Coffee & Organic Bakery",
    plan: "Professional",
    status: "Active",
    logoUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=100&h=100&fit=crop",
    primaryColor: "#3B2F2F",
    secondaryColor: "#D2B48C",
    font: "Space Grotesk",
    currency: "NPR",
    branches: [
      { id: "b-bkt", name: "Bhaktapur Square", location: "Bhaktapur Durbar Square" }
    ],
    username: "java",
    password: "java123"
  }
];

const tables: Table[] = [
  { id: "t-1", hotelId: "h-yak-yeti", branchId: "b-ktm", number: "01", seatingCapacity: 4, qrUrl: "h-yak-yeti/b-ktm/t-1", status: "Vacant" },
  { id: "t-2", hotelId: "h-yak-yeti", branchId: "b-ktm", number: "02", seatingCapacity: 2, qrUrl: "h-yak-yeti/b-ktm/t-2", status: "Occupied" },
  { id: "t-3", hotelId: "h-yak-yeti", branchId: "b-ktm", number: "03", seatingCapacity: 6, qrUrl: "h-yak-yeti/b-ktm/t-3", status: "Vacant" },
  { id: "t-4", hotelId: "h-yak-yeti", branchId: "b-ktm", number: "04", seatingCapacity: 4, qrUrl: "h-yak-yeti/b-ktm/t-4", status: "Vacant" },
  { id: "t-5", hotelId: "h-yak-yeti", branchId: "b-ktm", number: "05", seatingCapacity: 2, qrUrl: "h-yak-yeti/b-ktm/t-5", status: "Reserved" },
  { id: "t-6", hotelId: "h-himalayan-java", branchId: "b-bkt", number: "M1", seatingCapacity: 2, qrUrl: "h-himalayan-java/b-bkt/t-6", status: "Vacant" },
  { id: "t-7", hotelId: "h-himalayan-java", branchId: "b-bkt", number: "M2", seatingCapacity: 4, qrUrl: "h-himalayan-java/b-bkt/t-7", status: "Vacant" }
];

const menuItems: MenuItem[] = [
  {
    id: "m-1",
    hotelId: "h-yak-yeti",
    name: "Classic Steamed Buff Momos",
    category: "Momo & Dumplings",
    price: 380,
    description: "Minced buffalo meat wrapped in thin flour dough, seasoned with garlic, ginger, and local Himalayan spices. Served with fire-roasted tomato and sesame chutney.",
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&auto=format&fit=crop&q=60",
    ingredients: ["Buffalo Meat", "Wheat Flour", "Onion", "Ginger", "Garlic", "Szechuan Pepper"],
    allergens: ["Gluten", "Sesame"],
    nutrition: { calories: 420, protein: "24g", carbs: "48g" },
    prepTime: "15 min",
    isAvailable: true,
    isPopular: true
  },
  {
    id: "m-2",
    hotelId: "h-yak-yeti",
    name: "Kothey Pan-Fried Chicken Momos",
    category: "Momo & Dumplings",
    price: 420,
    description: "Half-steamed, half-fried chicken momos served with spicy peanut dipping sauce. Delightfully crispy bottom and tender filling.",
    image: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=400&auto=format&fit=crop&q=60",
    ingredients: ["Minced Chicken", "Coriander", "Sesame Oil", "Flour", "Himalayan Herbs"],
    allergens: ["Gluten", "Peanuts", "Sesame"],
    nutrition: { calories: 480, protein: "26g", carbs: "50g" },
    prepTime: "18 min",
    isAvailable: true,
    isPopular: true
  },
  {
    id: "m-3",
    hotelId: "h-yak-yeti",
    name: "Himalayan Thakali Thali (Mutton)",
    category: "Traditional Meals",
    price: 780,
    description: "Authentic Thakali platter with organic local rice, slow-cooked mutton curry, black lentil soup, dry mustard greens, spicy radish pickle, and fresh ghee.",
    image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=400&auto=format&fit=crop&q=60",
    ingredients: ["Local Rice", "Local Mutton", "Black Lentils", "Spinach", "Radish", "Ghee"],
    allergens: ["Dairy"],
    nutrition: { calories: 750, protein: "38g", carbs: "90g" },
    prepTime: "25 min",
    isAvailable: true,
    isPopular: true
  },
  {
    id: "m-4",
    hotelId: "h-yak-yeti",
    name: "Newari Samay Baji Platter",
    category: "Traditional Meals",
    price: 650,
    description: "Traditional ceremonial Newari feast with beaten rice, spiced grilled buffalo meat (Choila), roasted soy beans, marinated potato salad, garlic ginger greens, and boiled egg.",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60",
    ingredients: ["Beaten Rice", "Buffalo Choila", "Black Soy Beans", "Potato", "Ginger", "Garlic", "Egg"],
    allergens: ["Eggs"],
    nutrition: { calories: 590, protein: "32g", carbs: "75g" },
    prepTime: "20 min",
    isAvailable: true,
    isPopular: false
  },
  {
    id: "m-5",
    hotelId: "h-yak-yeti",
    name: "Sadeko Gundruk & Bhatmas",
    category: "Starters",
    price: 240,
    description: "Fermented dried leafy greens and crunchy dry-roasted soybeans tossed with fresh mustard oil, green chillies, onions, coriander, and Himalayan pink salt.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop&q=60",
    ingredients: ["Fermented Mustard Leaves", "Soybeans", "Mustard Oil", "Green Chillies", "Onions"],
    allergens: ["Soy"],
    nutrition: { calories: 180, protein: "12g", carbs: "22g" },
    prepTime: "10 min",
    isAvailable: true,
    isPopular: false
  },
  {
    id: "m-6",
    hotelId: "h-yak-yeti",
    name: "Spicy Szechuan Chilli Chicken",
    category: "Starters",
    price: 450,
    description: "Stir-fried crispy chicken cubes tossed with bell peppers, green chillies, spring onions, and spicy dark soy sauce.",
    image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&auto=format&fit=crop&q=60",
    ingredients: ["Chicken", "Bell Peppers", "Soy Sauce", "Szechuan Peppercorns", "Chillies"],
    allergens: ["Soy", "Gluten"],
    nutrition: { calories: 390, protein: "28g", carbs: "18g" },
    prepTime: "12 min",
    isAvailable: true,
    isPopular: true
  },
  {
    id: "m-7",
    hotelId: "h-yak-yeti",
    name: "Organic Honey Latte",
    category: "Beverages",
    price: 280,
    description: "Double shot espresso of organic single-origin coffee with steamed organic milk and a splash of wild Himalayan honey.",
    image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&auto=format&fit=crop&q=60",
    ingredients: ["Espresso", "Organic Milk", "Wild Honey"],
    allergens: ["Dairy"],
    nutrition: { calories: 160, protein: "8g", carbs: "24g" },
    prepTime: "5 min",
    isAvailable: true,
    isPopular: true
  },
  {
    id: "m-8",
    hotelId: "h-yak-yeti",
    name: "Fresh Himalayan Mint Lemonade",
    category: "Beverages",
    price: 190,
    description: "Freshly squeezed lemons with wild mountain mint leaves, pure sugarcane syrup, and sparkling spring water.",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&auto=format&fit=crop&q=60",
    ingredients: ["Lemon Juice", "Wild Mint", "Cane Sugar", "Sparkling Water"],
    allergens: [],
    nutrition: { calories: 95, protein: "0g", carbs: "24g" },
    prepTime: "4 min",
    isAvailable: true,
    isPopular: false
  }
];

const orders: Order[] = [
  {
    id: "ord-101",
    hotelId: "h-yak-yeti",
    branchId: "b-ktm",
    tableId: "t-2",
    tableNumber: "02",
    items: [
      { menuItemId: "m-1", name: "Classic Steamed Buff Momos", quantity: 2, price: 380, notes: "Extra spicy sauce" },
      { menuItemId: "m-7", name: "Organic Honey Latte", quantity: 1, price: 280 }
    ],
    totalAmount: 1040,
    status: "Preparing",
    paymentStatus: "Pending",
    timestamp: new Date().toISOString(),
    customerNotes: "Please make the momos extra spicy."
  },
  {
    id: "ord-102",
    hotelId: "h-yak-yeti",
    branchId: "b-ktm",
    tableId: "t-5",
    tableNumber: "05",
    items: [
      { menuItemId: "m-3", name: "Himalayan Thakali Thali (Mutton)", quantity: 1, price: 780 }
    ],
    totalAmount: 780,
    status: "Received",
    paymentStatus: "Pending",
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString()
  },
  {
    id: "ord-100",
    hotelId: "h-yak-yeti",
    branchId: "b-ktm",
    tableId: "t-1",
    tableNumber: "01",
    items: [
      { menuItemId: "m-2", name: "Kothey Pan-Fried Chicken Momos", quantity: 1, price: 420 },
      { menuItemId: "m-8", name: "Fresh Himalayan Mint Lemonade", quantity: 2, price: 190 }
    ],
    totalAmount: 800,
    status: "Completed",
    paymentStatus: "Paid",
    paymentMethod: "eSewa",
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    rating: 5,
    feedback: "Exceptional momos! Best in Kathmandu."
  },
  {
    id: "ord-hist-1",
    hotelId: "h-yak-yeti",
    branchId: "b-ktm",
    tableId: "t-1",
    tableNumber: "01",
    items: [{ menuItemId: "m-3", name: "Himalayan Thakali Thali (Mutton)", quantity: 2, price: 780 }],
    totalAmount: 1560,
    status: "Completed",
    paymentStatus: "Paid",
    paymentMethod: "Fonepay",
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-hist-2",
    hotelId: "h-yak-yeti",
    branchId: "b-ktm",
    tableId: "t-3",
    tableNumber: "03",
    items: [{ menuItemId: "m-1", name: "Classic Steamed Buff Momos", quantity: 3, price: 380 }],
    totalAmount: 1140,
    status: "Completed",
    paymentStatus: "Paid",
    paymentMethod: "Khalti",
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-hist-3",
    hotelId: "h-yak-yeti",
    branchId: "b-ktm",
    tableId: "t-4",
    tableNumber: "04",
    items: [
      { menuItemId: "m-3", name: "Himalayan Thakali Thali (Mutton)", quantity: 2, price: 780 },
      { menuItemId: "m-6", name: "Spicy Szechuan Chilli Chicken", quantity: 2, price: 450 }
    ],
    totalAmount: 2460,
    status: "Completed",
    paymentStatus: "Paid",
    paymentMethod: "Cash",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-hist-4",
    hotelId: "h-yak-yeti",
    branchId: "b-ktm",
    tableId: "t-1",
    tableNumber: "01",
    items: [
      { menuItemId: "m-2", name: "Kothey Pan-Fried Chicken Momos", quantity: 2, price: 420 },
      { menuItemId: "m-7", name: "Organic Honey Latte", quantity: 3, price: 280 }
    ],
    totalAmount: 1680,
    status: "Completed",
    paymentStatus: "Paid",
    paymentMethod: "eSewa",
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-hist-5",
    hotelId: "h-yak-yeti",
    branchId: "b-ktm",
    tableId: "t-2",
    tableNumber: "02",
    items: [
      { menuItemId: "m-3", name: "Himalayan Thakali Thali (Mutton)", quantity: 3, price: 780 },
      { menuItemId: "m-8", name: "Fresh Himalayan Mint Lemonade", quantity: 3, price: 190 }
    ],
    totalAmount: 2910,
    status: "Completed",
    paymentStatus: "Paid",
    paymentMethod: "Khalti",
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-hist-6",
    hotelId: "h-yak-yeti",
    branchId: "b-ktm",
    tableId: "t-5",
    tableNumber: "05",
    items: [
      { menuItemId: "m-4", name: "Newari Samay Baji Platter", quantity: 2, price: 650 },
      { menuItemId: "m-5", name: "Sadeko Gundruk & Bhatmas", quantity: 3, price: 240 }
    ],
    totalAmount: 2020,
    status: "Completed",
    paymentStatus: "Paid",
    paymentMethod: "Fonepay",
    timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const stockItems: StockItem[] = [
  { id: "s-1", hotelId: "h-yak-yeti", name: "Buffalo Meat Minced", quantity: 45, unit: "kg", minLevel: 10, expiryDate: "2026-07-03", supplier: "Valley Meat Suppliers" },
  { id: "s-2", hotelId: "h-yak-yeti", name: "Organic Coffee Beans (Lalitpur)", quantity: 18, unit: "kg", minLevel: 5, expiryDate: "2026-12-15", supplier: "EcoHimal Coffee Farms" },
  { id: "s-3", hotelId: "h-yak-yeti", name: "Himalayan Wild Honey", quantity: 4, unit: "Litre", minLevel: 8, expiryDate: "2027-01-20", supplier: "Solukhumbu Cooperatives" },
  { id: "s-4", hotelId: "h-yak-yeti", name: "Local Thakali Rice (Mustang)", quantity: 150, unit: "kg", minLevel: 50, expiryDate: "2026-11-30", supplier: "Thakali Food Traders" },
  { id: "s-5", hotelId: "h-yak-yeti", name: "Sesame Seeds", quantity: 2.5, unit: "kg", minLevel: 3, expiryDate: "2026-08-10", supplier: "Makwanpur Seeds Co." }
];

const employees: Employee[] = [
  { id: "e-1", hotelId: "h-yak-yeti", name: "Subash Tamang", role: "Manager", branchId: "b-ktm", attendance: "Present", schedule: "09:00 - 18:00" },
  { id: "e-2", hotelId: "h-yak-yeti", name: "Sita Sharma", role: "Cashier", branchId: "b-ktm", attendance: "Present", schedule: "08:00 - 16:00" },
  { id: "e-3", hotelId: "h-yak-yeti", name: "Niranjan Shrestha", role: "Kitchen Staff", branchId: "b-ktm", attendance: "Present", schedule: "11:00 - 22:00" },
  { id: "e-4", hotelId: "h-yak-yeti", name: "Maya Lama", role: "Housekeeping", branchId: "b-ktm", attendance: "Present", schedule: "07:00 - 15:00" },
  { id: "e-5", hotelId: "h-yak-yeti", name: "Ram Bahadur", role: "Waiter", branchId: "b-ktm", attendance: "Present", schedule: "12:00 - 21:00" }
];

const rooms: Room[] = [
  { id: "r-201", hotelId: "h-yak-yeti", number: "201", type: "Deluxe Suite", price: 12000, status: "Occupied", guestName: "Sarah Jenkins", checkInDate: "2026-06-28" },
  { id: "r-202", hotelId: "h-yak-yeti", number: "202", type: "Standard Room", price: 6500, status: "Available" },
  { id: "r-203", hotelId: "h-yak-yeti", number: "203", type: "Executive Suite", price: 18000, status: "Cleaning" },
  { id: "r-204", hotelId: "h-yak-yeti", number: "204", type: "Family Room", price: 10000, status: "Maintenance" }
];

const serviceCalls: ServiceCall[] = [
  { id: "sc-1", hotelId: "h-yak-yeti", branchId: "b-ktm", tableId: "t-2", tableNumber: "02", type: "Call Waiter", status: "Pending", timestamp: new Date().toISOString() }
];

const DB_FILE = path.join(process.cwd(), "data-store.json");

function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
      if (Array.isArray(data.hotels)) hotels.splice(0, hotels.length, ...data.hotels);
      if (Array.isArray(data.tables)) tables.splice(0, tables.length, ...data.tables);
      if (Array.isArray(data.menuItems)) menuItems.splice(0, menuItems.length, ...data.menuItems);
      if (Array.isArray(data.orders)) orders.splice(0, orders.length, ...data.orders);
      if (Array.isArray(data.stockItems)) stockItems.splice(0, stockItems.length, ...data.stockItems);
      if (Array.isArray(data.employees)) employees.splice(0, employees.length, ...data.employees);
      if (Array.isArray(data.rooms)) rooms.splice(0, rooms.length, ...data.rooms);
      if (Array.isArray(data.serviceCalls)) serviceCalls.splice(0, serviceCalls.length, ...data.serviceCalls);
      if (data.activeBalancingAlgorithm) activeBalancingAlgorithm = data.activeBalancingAlgorithm;
      if (typeof data.autoBalancingEnabled === "boolean") autoBalancingEnabled = data.autoBalancingEnabled;
      console.log("Database successfully loaded from data-store.json.");
    } else {
      saveDatabase();
      console.log("Created new database file data-store.json with initial seeds.");
    }
  } catch (err) {
    console.error("Error loading database file:", err);
  }
}

function saveDatabase() {
  try {
    const data = {
      hotels,
      tables,
      menuItems,
      orders,
      stockItems,
      employees,
      rooms,
      serviceCalls,
      activeBalancingAlgorithm,
      autoBalancingEnabled
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving database file:", err);
  }
}

// Perform instant initialization
loadDatabase();

// --- ORDER LOAD BALANCING ENGINE STATE & HELPER ---
let activeBalancingAlgorithm = "RoundRobin"; // "RoundRobin" | "LeastWorkload" | "QueueDepth" | "Manual"
let autoBalancingEnabled = true;

function balanceAndAssignOrder(order: Order) {
  if (!autoBalancingEnabled || activeBalancingAlgorithm === "Manual") return;

  const presentStaff = employees.filter(
    e => e.hotelId === order.hotelId && 
         e.branchId === order.branchId && 
         e.attendance === "Present" && 
         (e.role === "Kitchen Staff" || e.role === "Waiter")
  );

  if (presentStaff.length === 0) return;

  let chosenStaff: Employee | null = null;

  if (activeBalancingAlgorithm === "RoundRobin") {
    // Get all orders in the current hotel & branch that have staff assigned
    const assignedOrders = orders.filter(
      o => o.hotelId === order.hotelId && 
           o.branchId === order.branchId && 
           o.assignedStaffId
    );
    if (assignedOrders.length > 0) {
      // Sort by timestamp descending
      assignedOrders.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      const lastAssignedId = assignedOrders[0].assignedStaffId;
      const lastIdx = presentStaff.findIndex(e => e.id === lastAssignedId);
      const nextIdx = (lastIdx + 1) % presentStaff.length;
      chosenStaff = presentStaff[nextIdx];
    } else {
      chosenStaff = presentStaff[0];
    }
  } else if (activeBalancingAlgorithm === "LeastWorkload") {
    let minLoad = Infinity;
    presentStaff.forEach(staff => {
      const activeLoad = orders.filter(
        o => o.assignedStaffId === staff.id && 
             o.status !== "Completed" && 
             o.status !== "Cancelled"
      ).length;
      if (activeLoad < minLoad) {
        minLoad = activeLoad;
        chosenStaff = staff;
      }
    });
  } else if (activeBalancingAlgorithm === "QueueDepth") {
    let minQueueMs = Infinity;
    presentStaff.forEach(staff => {
      const assignedActiveOrders = orders.filter(
        o => o.assignedStaffId === staff.id && 
             o.status !== "Completed" && 
             o.status !== "Cancelled"
      );
      
      let queueMs = 0;
      assignedActiveOrders.forEach(o => {
        let maxPrepMinutes = 10;
        o.items.forEach(item => {
          const menuItem = menuItems.find(m => m.id === item.menuItemId);
          const rawPrep = menuItem?.prepTime || "10 min";
          const matched = rawPrep.match(/\d+/);
          if (matched) {
            const mins = parseInt(matched[0], 10);
            if (mins > maxPrepMinutes) maxPrepMinutes = mins;
          }
        });
        queueMs += maxPrepMinutes * 60 * 1000;
      });

      if (queueMs < minQueueMs) {
        minQueueMs = queueMs;
        chosenStaff = staff;
      }
    });
  }

  if (chosenStaff) {
    order.assignedStaffId = chosenStaff.id;
    order.assignedStaffName = chosenStaff.name;
    console.log(`[Load Balancer] Auto-assigned Order #${order.id} to ${chosenStaff.name} using ${activeBalancingAlgorithm} algorithm.`);
  }
}


// --- REST API MIDDLEWARE & ROUTES ---

// --- CRYPTO AND SECURITY HELPERS ---
function generateSalt() {
  return crypto.randomBytes(16).toString("hex");
}

function hashPassword(password, salt) {
  return crypto.createHmac("sha256", salt).update(password).digest("hex");
}

function validatePassword(password) {
  if (password.length < 8) {
    return { isValid: false, error: "Password must be at least 8 characters long." };
  }
  if (!/[A-Z]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one capital letter." };
  }
  if (!/[0-9]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one numeric character." };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one special character (e.g., !, @, #, $, etc.)." };
  }
  return { isValid: true };
}

// Automatically convert all pre-seeded hotel passwords to secure SHA-256 HMACs with random salts at startup
hotels.forEach(h => {
  if (h.password && !h.password.startsWith("sha256:")) {
    const salt = generateSalt();
    const hash = hashPassword(h.password, salt);
    h.password = `sha256:${salt}:${hash}`;
  }
});

const SUPER_ADMIN_USER = "admin";
function getSuperAdminPasswordHash(password) {
  const salt = "static-super-admin-salt-for-integrity";
  return hashPassword(password, salt);
}

// Secure in-memory Session Store
// Expired sessions are pruned automatically to prevent memory leaks
const sessions = new Map();

function createSession(userId, role, hotelId, branchId, tableId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24-hour expiration
  sessions.set(token, { id: token, userId, role, hotelId, branchId, tableId, expiresAt });
  return token;
}

// Prune expired sessions every hour
setInterval(() => {
  const now = Date.now();
  for (const [token, sess] of sessions.entries()) {
    if (sess.expiresAt < now) {
      sessions.delete(token);
    }
  }
}, 60 * 60 * 1000);

// --- SECURITY MIDDLEWARES ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access Denied: Bearer authorization token is required." });
  }

  const session = sessions.get(token);
  if (!session) {
    return res.status(401).json({ error: "Access Denied: Invalid or expired session token." });
  }

  if (session.expiresAt < Date.now()) {
    sessions.delete(token);
    return res.status(401).json({ error: "Session token expired. Please authenticate again." });
  }

  // Refresh expiration on activity
  session.expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  req.session = session;
  next();
};

const requireSuperAdmin = (req, res, next) => {
  if (req.session.role !== "SuperAdmin") {
    return res.status(403).json({ error: "Forbidden: Super Admin access required." });
  }
  next();
};

const requireHotelAdmin = (req, res, next) => {
  if (req.session.role === "SuperAdmin") return next();
  if (req.session.role !== "HotelAdmin") {
    return res.status(403).json({ error: "Forbidden: Hotel Admin access required." });
  }
  next();
};

const requireStaffOrAdmin = (req, res, next) => {
  if (req.session.role === "SuperAdmin") return next();
  if (!["HotelAdmin", "Kitchen", "WaiterCashier"].includes(req.session.role)) {
    return res.status(403).json({ error: "Forbidden: Staff or Admin privileges required." });
  }
  next();
};

// --- AUTH ENDPOINTS ---

// Failed login attempt tracking (6 attempts maximum)
const failedLoginAttempts = new Map();

function checkAndIncrementAttempts(username) {
  const normUser = username.toLowerCase();
  const current = failedLoginAttempts.get(normUser) || 0;
  
  if (current >= 6) {
    return { allowed: false, remaining: 0 };
  }
  
  const nextVal = current + 1;
  failedLoginAttempts.set(normUser, nextVal);
  return { allowed: true, remaining: 6 - nextVal };
}

function clearAttempts(username) {
  failedLoginAttempts.delete(username.toLowerCase());
}

// 1. Super Admin Authentication Login
app.post("/api/superadmin/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const normUser = username.toLowerCase();
  const currentAttempts = failedLoginAttempts.get(normUser) || 0;
  if (currentAttempts >= 6) {
    return res.status(423).json({
      error: "Account Temporarily Locked",
      message: "Too many failed login attempts. Please contact the Super Admin to unlock or reset your account.",
      contactSuperAdmin: true
    });
  }

  if (username === SUPER_ADMIN_USER) {
    const rawExpected = process.env.SUPER_ADMIN_PASSWORD || "adminsecure123";
    const salt = "static-super-admin-salt-for-integrity";
    const inputHash = hashPassword(password, salt);
    const expectedHash = hashPassword(rawExpected, salt);

    if (inputHash === expectedHash) {
      clearAttempts(username);
      const token = createSession("superadmin", "SuperAdmin", null, null, null);
      return res.json({ success: true, token, role: "SuperAdmin" });
    }
  }

  // Increment failed attempt
  const { remaining } = checkAndIncrementAttempts(username);
  if (remaining === 0) {
    return res.status(423).json({
      error: "Account Locked",
      message: "Too many failed login attempts. Please contact the Super Admin to unlock or reset your account.",
      contactSuperAdmin: true
    });
  }

  res.status(401).json({ 
    error: `Invalid Super Admin credentials. ${remaining} attempts remaining before lock.`,
    remainingAttempts: remaining
  });
});

// 2. Hotel Operator Authentication Login
app.post("/api/hotels/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const normUser = username.toLowerCase();
  const currentAttempts = failedLoginAttempts.get(normUser) || 0;
  if (currentAttempts >= 6) {
    return res.status(423).json({
      error: "Account Locked",
      message: "Too many failed login attempts. Please contact the Super Admin to unlock your account or reset your password.",
      contactSuperAdmin: true
    });
  }

  const hotel = hotels.find(
    h => h.username?.toLowerCase() === username.toLowerCase()
  );

  if (!hotel) {
    const { remaining } = checkAndIncrementAttempts(username);
    if (remaining === 0) {
      return res.status(423).json({
        error: "Account Locked",
        message: "Too many failed login attempts. Please contact the Super Admin to unlock your account or reset your password.",
        contactSuperAdmin: true
      });
    }
    return res.status(401).json({ 
      error: `Invalid hotel credentials. ${remaining} attempts remaining before lock.`,
      remainingAttempts: remaining
    });
  }

  if (hotel.status === "Suspended") {
    return res.status(403).json({ error: "This hotel subscription is currently suspended." });
  }

  const parts = hotel.password.split(":");
  if (parts.length === 3 && parts[0] === "sha256") {
    const salt = parts[1];
    const storedHash = parts[2];
    const inputHash = hashPassword(password, salt);

    if (inputHash === storedHash) {
      clearAttempts(username);
      // Create session
      const token = createSession(hotel.username, "HotelAdmin", hotel.id, null, null);
      
      const { password: _, username: __, ...sanitizedHotel } = hotel;
      return res.json({ success: true, token, hotel: sanitizedHotel });
    }
  }

  // Increment failed attempt
  const { remaining } = checkAndIncrementAttempts(username);
  if (remaining === 0) {
    return res.status(423).json({
      error: "Account Locked",
      message: "Too many failed login attempts. Please contact the Super Admin to unlock your account or reset your password.",
      contactSuperAdmin: true
    });
  }

  res.status(401).json({ 
    error: `Invalid hotel credentials. ${remaining} attempts remaining before lock.`,
    remainingAttempts: remaining
  });
});

// 3. Guest Secure Authentication (issued upon table QR-code scan)
app.post("/api/guest/auth", (req, res) => {
  const { hotelId, branchId, tableId } = req.body;
  if (!hotelId || !tableId) {
    return res.status(400).json({ error: "Missing hotelId or tableId parameters." });
  }

  const hotel = hotels.find(h => h.id === hotelId);
  if (!hotel) {
    return res.status(404).json({ error: "Hotel not found." });
  }

  const table = tables.find(t => t.id === tableId && t.hotelId === hotelId);
  if (!table) {
    return res.status(404).json({ error: "Table context not found for this hotel." });
  }

  // Create highly restrictive Guest session
  const token = createSession(`guest-${tableId}-${Date.now()}`, "Guest", hotelId, branchId || null, tableId);
  res.json({ success: true, token, role: "Guest", hotelId, branchId, tableId });
});


// --- MULTI-TENANT SECURE ENDPOINTS ---

// 1. Hotel Management (Super Admin & Self-Branding Actions)
app.get("/api/hotels", (req, res) => {
  // Check if there is an authorization header with a valid SuperAdmin session
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  let isSuperAdmin = false;
  
  if (token) {
    const session = sessions.get(token);
    if (session && session.role === "SuperAdmin" && session.expiresAt > Date.now()) {
      isSuperAdmin = true;
    }
  }

  res.json(hotels.map(h => {
    const normUser = h.username ? h.username.toLowerCase() : "";
    const currentAttempts = failedLoginAttempts.get(normUser) || 0;
    const isLocked = currentAttempts >= 6;

    if (isSuperAdmin) {
      // SuperAdmin is authorized to view usernames for client credential management
      const { password, ...rest } = h;
      return { ...rest, isLocked, loginAttempts: currentAttempts, username: h.username };
    } else {
      // CRITICAL SECURITY: Never return credentials, salts, or usernames to public/client calls
      const { password, username, ...rest } = h;
      return rest;
    }
  }));
});

// Unlock a locked tenant account
app.post("/api/hotels/:id/unlock", authenticateToken, requireSuperAdmin, (req, res) => {
  const { id } = req.params;
  const hotel = hotels.find(h => h.id === id);
  if (!hotel) return res.status(404).json({ error: "Hotel not found" });
  
  if (hotel.username) {
    clearAttempts(hotel.username);
  }
  res.json({ success: true, message: `Login attempts for "${hotel.name}" have been successfully reset.` });
});

app.post("/api/hotels", authenticateToken, requireSuperAdmin, (req, res) => {
  const { name, tagline, plan, primaryColor, secondaryColor, font, username, password } = req.body;
  if (!name) return res.status(400).json({ error: "Hotel name is required." });

  const id = `h-${name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
  
  const resolvedUsername = username || name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const resolvedPassword = password || "Password@123";

  // Check for duplicate subscriber by ID or login username
  const existingHotelById = hotels.find(h => h.id === id);
  const existingHotelByUsername = hotels.find(h => h.username?.toLowerCase() === resolvedUsername.toLowerCase());

  if (existingHotelById) {
    return res.status(400).json({ error: `A subscriber with name "${name}" is already onboarded.` });
  }
  if (existingHotelByUsername) {
    return res.status(400).json({ error: `The login username "${resolvedUsername}" is already taken.` });
  }

  const passCheck = validatePassword(resolvedPassword);
  if (!passCheck.isValid) {
    return res.status(400).json({ error: passCheck.error });
  }

  // Hash password with random salt
  const salt = generateSalt();
  const hashedPassword = `sha256:${salt}:${hashPassword(resolvedPassword, salt)}`;

  const newHotel: Hotel = {
    id,
    name,
    tagline: tagline || "A Fine Hospitality Business",
    plan: plan || "Basic",
    status: "Active",
    logoUrl: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=100&h=100&fit=crop",
    primaryColor: primaryColor || "#C96A4A",
    secondaryColor: secondaryColor || "#EEDC82",
    font: font || "Inter",
    currency: "NPR",
    branches: [
      { id: `b-${id}-main`, name: "Main Head Branch", location: "Kathmandu Central" }
    ],
    username: resolvedUsername,
    password: hashedPassword
  };

  hotels.push(newHotel);

  // Auto Onboarding default systems
  tables.push({
    id: `t-${id}-1`,
    hotelId: id,
    branchId: `b-${id}-main`,
    number: "01",
    seatingCapacity: 4,
    qrUrl: `${id}/b-${id}-main/t-${id}-1`,
    status: "Vacant"
  });

  menuItems.push({
    id: `m-${id}-1`,
    hotelId: id,
    name: `${name} Specialty Dumplings`,
    category: "Signature Dishes",
    price: 350,
    description: `The signature delicious dumplings handcrafted by ${name}.`,
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&auto=format&fit=crop&q=60",
    ingredients: ["Flour", "Organic Veggies", "Chef Spices"],
    allergens: ["Gluten"],
    nutrition: { calories: 350, protein: "14g", carbs: "42g" },
    prepTime: "15 min",
    isAvailable: true,
    isPopular: true
  });

  stockItems.push({
    id: `s-${id}-1`,
    hotelId: id,
    name: "Specialty Flour Blend",
    quantity: 100,
    unit: "kg",
    minLevel: 20,
    expiryDate: "2026-10-30",
    supplier: "Universal Agro Traders"
  });

  employees.push({
    id: `e-${id}-1`,
    hotelId: id,
    name: "Platform Manager",
    role: "Manager",
    branchId: `b-${id}-main`,
    attendance: "Present",
    schedule: "09:00 - 18:00"
  });

  const { password: _, username: __, ...sanitized } = newHotel;
  res.status(201).json(sanitized);
});

app.put("/api/hotels/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  
  // Only SuperAdmin or the HotelAdmin of that specific hotel can modify branding
  if (req.session.role !== "SuperAdmin" && (req.session.role !== "HotelAdmin" || req.session.hotelId !== id)) {
    return res.status(403).json({ error: "Access Denied: You are not authorized to modify this hotel." });
  }

  const idx = hotels.findIndex(h => h.id === id);
  if (idx === -1) return res.status(404).json({ error: "Hotel not found" });

  const oldUsername = hotels[idx].username;
  const { status, plan, name, tagline, primaryColor, secondaryColor, font, password, username } = req.body;

  // Plan, status, and credentials can strictly only be modified by Super Admin
  if (req.session.role === "SuperAdmin") {
    if (status) hotels[idx].status = status;
    if (plan) hotels[idx].plan = plan;
    
    if (username && username !== oldUsername) {
      const existing = hotels.find(h => h.id !== id && h.username?.toLowerCase() === username.toLowerCase());
      if (existing) {
        return res.status(400).json({ error: "The requested username is already taken." });
      }
      hotels[idx].username = username;
      clearAttempts(username);
    }
  }

  if (name) hotels[idx].name = name;
  if (tagline) hotels[idx].tagline = tagline;
  if (primaryColor) hotels[idx].primaryColor = primaryColor;
  if (secondaryColor) hotels[idx].secondaryColor = secondaryColor;
  if (font) hotels[idx].font = font;

  if (password) {
    const passCheck = validatePassword(password);
    if (!passCheck.isValid) {
      return res.status(400).json({ error: passCheck.error });
    }
    const salt = generateSalt();
    hotels[idx].password = `sha256:${salt}:${hashPassword(password, salt)}`;
    if (hotels[idx].username) {
      clearAttempts(hotels[idx].username);
    }
  }

  if (oldUsername) {
    clearAttempts(oldUsername);
  }

  const { password: _, username: __, ...sanitized } = hotels[idx];
  res.json(sanitized);
});

// 2. Table QR & Status Management
app.get("/api/tables", authenticateToken, (req, res) => {
  // Enforce tenant scoping based on token payload
  const hotelId = req.session.role === "SuperAdmin" ? req.query.hotelId : req.session.hotelId;
  if (!hotelId) return res.json([]);

  let filtered = tables.filter(t => t.hotelId === hotelId);
  
  // If a Guest requests, isolate to their specific branch
  if (req.session.role === "Guest" && req.session.branchId) {
    filtered = filtered.filter(t => t.branchId === req.session.branchId);
  }

  res.json(filtered);
});

app.post("/api/tables", authenticateToken, requireHotelAdmin, (req, res) => {
  const { branchId, number, seatingCapacity } = req.body;
  const hotelId = req.session.hotelId;

  if (!branchId || !number) {
    return res.status(400).json({ error: "Missing required table details" });
  }

  const id = `t-${Date.now()}`;
  const newTable: Table = {
    id,
    hotelId,
    branchId,
    number,
    seatingCapacity: Number(seatingCapacity) || 4,
    qrUrl: `${hotelId}/${branchId}/${id}`,
    status: "Vacant"
  };

  tables.push(newTable);
  res.status(201).json(newTable);
});

app.put("/api/tables/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const idx = tables.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: "Table not found" });

  // Enforce absolute tenant isolation
  if (req.session.role !== "SuperAdmin" && tables[idx].hotelId !== req.session.hotelId) {
    return res.status(403).json({ error: "Access Denied: Tenant isolation active." });
  }

  // Guests cannot manually transition table statuses
  if (req.session.role === "Guest") {
    return res.status(403).json({ error: "Access Denied: Guests cannot modify tables manually." });
  }

  const { status, reservedName, reservedTime } = req.body;
  if (status !== undefined) tables[idx].status = status;
  if (reservedName !== undefined) tables[idx].reservedName = reservedName;
  if (reservedTime !== undefined) tables[idx].reservedTime = reservedTime;

  res.json(tables[idx]);
});

// 3. Menu Endpoints
app.get("/api/menu", authenticateToken, (req, res) => {
  const hotelId = req.session.role === "SuperAdmin" ? req.query.hotelId : req.session.hotelId;
  if (!hotelId) return res.json([]);
  res.json(menuItems.filter(m => m.hotelId === hotelId));
});

app.post("/api/menu", authenticateToken, requireHotelAdmin, (req, res) => {
  const { name, category, price, description, prepTime, isAvailable, ingredients, allergens, image } = req.body;
  if (!name || !price) {
    return res.status(400).json({ error: "Missing menu items fields." });
  }

  const hotelId = req.session.role === "SuperAdmin" ? req.body.hotelId : req.session.hotelId;
  if (!hotelId) {
    return res.status(400).json({ error: "Hotel ID context is missing." });
  }

  const newMenuItem = {
    id: `m-${Date.now()}`,
    hotelId,
    name,
    category: category || "General",
    price: Number(price),
    description: description || "",
    image: image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60",
    ingredients: Array.isArray(ingredients) ? ingredients : [],
    allergens: Array.isArray(allergens) ? allergens : [],
    nutrition: { calories: 340, protein: "15g", carbs: "40g" },
    prepTime: prepTime || "15 min",
    isAvailable: isAvailable !== false,
    isPopular: false
  };

  menuItems.push(newMenuItem);
  res.status(201).json(newMenuItem);
});

app.delete("/api/menu/:id", authenticateToken, requireHotelAdmin, (req, res) => {
  const { id } = req.params;
  const idx = menuItems.findIndex(m => m.id === id);
  if (idx === -1) return res.status(404).json({ error: "Menu item not found" });

  if (req.session.role !== "SuperAdmin" && menuItems[idx].hotelId !== req.session.hotelId) {
    return res.status(403).json({ error: "Access Denied: Tenant isolation active." });
  }

  const removedItem = menuItems.splice(idx, 1)[0];
  res.json({ message: "Menu item removed successfully", item: removedItem });
});

// 4. Order Management (Isolate to Tenant, Isolate Guest strictly to Table)
app.get("/api/orders", authenticateToken, (req, res) => {
  const hotelId = req.session.role === "SuperAdmin" ? req.query.hotelId : req.session.hotelId;
  if (!hotelId) return res.json([]);

  let filtered = orders.filter(o => o.hotelId === hotelId);

  // CRITICAL DATA SECURITY: Guests can strictly ONLY fetch orders associated with their own scanned table!
  if (req.session.role === "Guest") {
    filtered = filtered.filter(o => o.tableId === req.session.tableId);
  }

  res.json(filtered);
});

app.post("/api/orders", authenticateToken, (req, res) => {
  const { items, customerNotes, paymentMethod } = req.body;
  if (!items || !items.length) {
    return res.status(400).json({ error: "Missing order information." });
  }

  const hotelId = req.session.hotelId;
  const branchId = req.session.branchId || "b-ktm";
  let tableId = req.body.tableId;
  let tableNumber = req.body.tableNumber;

  // CRITICAL ANTI-DATA-THEFT / ANTI-SPOOFING RULE:
  // If role is Guest, force table details from session token to prevent placing orders on other tables or hotels
  if (req.session.role === "Guest") {
    tableId = req.session.tableId;
    const targetTable = tables.find(t => t.id === tableId);
    tableNumber = targetTable ? targetTable.number : "01";
  }

  if (!tableId) {
    return res.status(400).json({ error: "Missing table context." });
  }

  const totalAmount = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const newOrder: Order = {
    id: `ord-${Math.floor(100 + Math.random() * 900)}`,
    hotelId,
    branchId,
    tableId,
    tableNumber: tableNumber || "01",
    items,
    totalAmount,
    status: "Received",
    paymentStatus: paymentMethod === "Cash" ? "Pending" : "Paid",
    paymentMethod,
    customerNotes,
    timestamp: new Date().toISOString()
  };

  // Mark table as occupied
  const tIdx = tables.findIndex(t => t.id === tableId);
  if (tIdx !== -1) {
    tables[tIdx].status = "Occupied";
  }

  balanceAndAssignOrder(newOrder);
  orders.push(newOrder);
  res.status(201).json(newOrder);
});

app.put("/api/orders/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const idx = orders.findIndex(o => o.id === id);
  if (idx === -1) return res.status(404).json({ error: "Order not found" });

  // Tenant validation
  if (req.session.role !== "SuperAdmin" && orders[idx].hotelId !== req.session.hotelId) {
    return res.status(403).json({ error: "Access Denied: Tenant isolation active." });
  }

  // Guest validation: Guests can only edit feedback, rating, or payment options of their own table's order
  if (req.session.role === "Guest" && orders[idx].tableId !== req.session.tableId) {
    return res.status(403).json({ error: "Access Denied: You cannot modify other table's orders." });
  }

  const { status, paymentStatus, paymentMethod, rating, feedback, assignedStaffId, assignedStaffName } = req.body;

  if (req.session.role === "Guest") {
    // Restrict what parameters Guests can transition
    if (rating) orders[idx].rating = rating;
    if (feedback) orders[idx].feedback = feedback;
    if (paymentMethod) orders[idx].paymentMethod = paymentMethod;
    if (paymentStatus) orders[idx].paymentStatus = paymentStatus;
  } else {
    // Full staff operations
    if (assignedStaffId !== undefined) orders[idx].assignedStaffId = assignedStaffId;
    if (assignedStaffName !== undefined) orders[idx].assignedStaffName = assignedStaffName;

    if (status) {
      orders[idx].status = status;
      // Release table on finalization
      if (status === "Completed" || status === "Cancelled") {
        const tableId = orders[idx].tableId;
        const tIdx = tables.findIndex(t => t.id === tableId);
        if (tIdx !== -1) tables[tIdx].status = "Vacant";
      }
    }
    if (paymentStatus) orders[idx].paymentStatus = paymentStatus;
    if (paymentMethod) orders[idx].paymentMethod = paymentMethod;
    if (rating) orders[idx].rating = rating;
    if (feedback) orders[idx].feedback = feedback;
  }

  res.json(orders[idx]);
});

// 5. Service Calls / Waiter Alerts
app.get("/api/service-calls", authenticateToken, (req, res) => {
  const hotelId = req.session.role === "SuperAdmin" ? req.query.hotelId : req.session.hotelId;
  if (!hotelId) return res.json([]);

  let filtered = serviceCalls.filter(sc => sc.hotelId === hotelId);
  
  if (req.session.role === "Guest") {
    filtered = filtered.filter(sc => sc.tableId === req.session.tableId);
  }

  res.json(filtered);
});

app.post("/api/service-calls", authenticateToken, (req, res) => {
  const { type } = req.body;
  if (!type) {
    return res.status(400).json({ error: "Missing service call request info" });
  }

  const hotelId = req.session.hotelId;
  const branchId = req.session.branchId || "b-ktm";
  let tableId = req.body.tableId;
  let tableNumber = req.body.tableNumber;

  if (req.session.role === "Guest") {
    tableId = req.session.tableId;
    const targetTable = tables.find(t => t.id === tableId);
    tableNumber = targetTable ? targetTable.number : "01";
  }

  if (!tableId) {
    return res.status(400).json({ error: "Missing table context" });
  }

  const newCall: ServiceCall = {
    id: `sc-${Date.now()}`,
    hotelId,
    branchId,
    tableId,
    tableNumber: tableNumber || "01",
    type,
    status: "Pending",
    timestamp: new Date().toISOString()
  };

  serviceCalls.push(newCall);
  res.status(201).json(newCall);
});

app.put("/api/service-calls/:id", authenticateToken, requireStaffOrAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const idx = serviceCalls.findIndex(sc => sc.id === id);
  if (idx === -1) return res.status(404).json({ error: "Service call not found" });

  if (req.session.role !== "SuperAdmin" && serviceCalls[idx].hotelId !== req.session.hotelId) {
    return res.status(403).json({ error: "Access Denied: Tenant isolation active." });
  }

  if (status) serviceCalls[idx].status = status;
  res.json(serviceCalls[idx]);
});

// 6. Rooms (Restricted to Staff/Admin)
app.get("/api/rooms", authenticateToken, requireStaffOrAdmin, (req, res) => {
  const hotelId = req.session.role === "SuperAdmin" ? req.query.hotelId : req.session.hotelId;
  if (!hotelId) return res.json([]);
  res.json(rooms.filter(r => r.hotelId === hotelId));
});

app.put("/api/rooms/:id", authenticateToken, requireStaffOrAdmin, (req, res) => {
  const { id } = req.params;
  const { status, guestName, checkInDate } = req.body;
  const idx = rooms.findIndex(r => r.id === id);
  if (idx === -1) return res.status(404).json({ error: "Room not found" });

  if (req.session.role !== "SuperAdmin" && rooms[idx].hotelId !== req.session.hotelId) {
    return res.status(403).json({ error: "Access Denied: Tenant isolation active." });
  }

  if (status) rooms[idx].status = status;
  if (guestName !== undefined) rooms[idx].guestName = guestName;
  if (checkInDate !== undefined) rooms[idx].checkInDate = checkInDate;

  res.json(rooms[idx]);
});

// 7. Employees (Restricted to Tenant Admin)
app.get("/api/employees", authenticateToken, requireHotelAdmin, (req, res) => {
  const hotelId = req.session.hotelId;
  res.json(employees.filter(e => e.hotelId === hotelId));
});

app.post("/api/employees", authenticateToken, requireHotelAdmin, (req, res) => {
  const { name, role, branchId, attendance, schedule } = req.body;
  if (!name || !role) {
    return res.status(400).json({ error: "Missing required employee details." });
  }
  const hotelId = req.session.hotelId;
  const newEmp = {
    id: `e-${Date.now()}`,
    hotelId,
    name,
    role,
    branchId: branchId || "b-ktm",
    attendance: attendance || "Present",
    schedule: schedule || "09:00 - 18:00"
  };
  employees.push(newEmp);
  res.status(201).json(newEmp);
});

app.put("/api/employees/:id", authenticateToken, requireHotelAdmin, (req, res) => {
  const { id } = req.params;
  const { name, role, attendance, schedule } = req.body;
  const idx = employees.findIndex(e => e.id === id);
  if (idx === -1) return res.status(404).json({ error: "Employee not found." });

  if (req.session.role !== "SuperAdmin" && employees[idx].hotelId !== req.session.hotelId) {
    return res.status(403).json({ error: "Access Denied: Tenant isolation active." });
  }

  if (name !== undefined) employees[idx].name = name;
  if (role !== undefined) employees[idx].role = role;
  if (attendance !== undefined) employees[idx].attendance = attendance;
  if (schedule !== undefined) employees[idx].schedule = schedule;

  res.json(employees[idx]);
});

app.delete("/api/employees/:id", authenticateToken, requireHotelAdmin, (req, res) => {
  const { id } = req.params;
  const idx = employees.findIndex(e => e.id === id);
  if (idx === -1) return res.status(404).json({ error: "Employee not found." });

  if (req.session.role !== "SuperAdmin" && employees[idx].hotelId !== req.session.hotelId) {
    return res.status(403).json({ error: "Access Denied: Tenant isolation active." });
  }

  const deleted = employees.splice(idx, 1);
  res.json(deleted[0]);
});

// 8. Inventory & Stock Controls (Restricted to Tenant Staff/Admin)
app.get("/api/inventory", authenticateToken, requireStaffOrAdmin, (req, res) => {
  const hotelId = req.session.hotelId;
  res.json(stockItems.filter(s => s.hotelId === hotelId));
});

app.put("/api/inventory/:id", authenticateToken, requireStaffOrAdmin, (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  const idx = stockItems.findIndex(s => s.id === id);
  if (idx === -1) return res.status(404).json({ error: "Stock item not found" });

  if (req.session.role !== "SuperAdmin" && stockItems[idx].hotelId !== req.session.hotelId) {
    return res.status(403).json({ error: "Access Denied: Tenant isolation active." });
  }

  if (quantity !== undefined) stockItems[idx].quantity = Number(quantity);
  res.json(stockItems[idx]);
});

// 9. Load Balancer Controls (Restricted to Tenant Admin)
app.get("/api/load-balancer/config", authenticateToken, requireHotelAdmin, (req, res) => {
  res.json({
    activeBalancingAlgorithm,
    autoBalancingEnabled
  });
});

app.put("/api/load-balancer/config", authenticateToken, requireHotelAdmin, (req, res) => {
  const { algorithm, enabled } = req.body;
  if (algorithm !== undefined) activeBalancingAlgorithm = algorithm;
  if (enabled !== undefined) autoBalancingEnabled = !!enabled;
  res.json({
    activeBalancingAlgorithm,
    autoBalancingEnabled,
    message: "Load balancer configurations updated successfully."
  });
});

app.post("/api/load-balancer/rebalance", authenticateToken, requireHotelAdmin, (req, res) => {
  const hotelId = req.session.hotelId;
  const branchId = req.session.branchId || "b-ktm";

  const presentStaff = employees.filter(
    e => e.hotelId === hotelId && 
         e.branchId === branchId && 
         e.attendance === "Present" && 
         (e.role === "Kitchen Staff" || e.role === "Waiter")
  );

  if (presentStaff.length === 0) {
    return res.status(400).json({ error: "No present staff members found to balance workload across." });
  }

  const activeOrders = orders.filter(
    o => o.hotelId === hotelId && 
         o.branchId === branchId && 
         o.status !== "Completed" && 
         o.status !== "Cancelled"
  );

  if (activeOrders.length === 0) {
    return res.json({ message: "No active orders require re-balancing.", logs: [] });
  }

  let rrIndex = 0;
  const staffLoads = presentStaff.map(staff => ({
    staff,
    activeOrdersCount: 0,
    queueMs: 0
  }));

  const rebalancedLogs = [];
  const sortedOrders = [...activeOrders].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  sortedOrders.forEach(order => {
    let chosen = staffLoads[0];

    if (activeBalancingAlgorithm === "RoundRobin") {
      chosen = staffLoads[rrIndex];
      rrIndex = (rrIndex + 1) % staffLoads.length;
    } else if (activeBalancingAlgorithm === "LeastWorkload") {
      chosen = staffLoads.reduce((prev, curr) => prev.activeOrdersCount < curr.activeOrdersCount ? prev : curr);
    } else if (activeBalancingAlgorithm === "QueueDepth") {
      chosen = staffLoads.reduce((prev, curr) => prev.queueMs < curr.queueMs ? prev : curr);
    }

    let maxPrepMinutes = 10;
    order.items.forEach(item => {
      const menuItem = menuItems.find(m => m.id === item.menuItemId);
      const rawPrep = menuItem?.prepTime || "10 min";
      const matched = rawPrep.match(/\d+/);
      if (matched) {
        const mins = parseInt(matched[0], 10);
        if (mins > maxPrepMinutes) maxPrepMinutes = mins;
      }
    });

    order.assignedStaffId = chosen.staff.id;
    order.assignedStaffName = chosen.staff.name;

    chosen.activeOrdersCount += 1;
    chosen.queueMs += maxPrepMinutes * 60 * 1000;

    rebalancedLogs.push(`Order #${order.id} allocated to ${chosen.staff.name} (${activeBalancingAlgorithm})`);
  });

  res.json({
    message: `Workloads successfully re-balanced for ${activeOrders.length} active orders across ${presentStaff.length} present staff members.`,
    logs: rebalancedLogs
  });
});


// --- SERVER-SIDE GEMINI API INTENT PROXIES (Isolate to Active Tenant) ---

const aiCache = {};
const CACHE_TTL_MS = 60 * 1000;

// 10. AI Guest Assistant Recommendation Endpoint
app.post("/api/ai/recommend", authenticateToken, async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: "Search query is required." });

  const hotelId = req.session.hotelId || "h-yak-yeti";

  const cacheKey = `${hotelId}-recommend-${query.toLowerCase().trim()}`;
  if (aiCache[cacheKey] && (Date.now() - aiCache[cacheKey].timestamp) < CACHE_TTL_MS) {
    return res.json(aiCache[cacheKey].data);
  }

  const filteredMenu = menuItems.filter(m => m.hotelId === hotelId);
  const menuContext = filteredMenu.map(m => ({
    name: m.name,
    category: m.category,
    price: m.price,
    description: m.description,
    ingredients: m.ingredients,
    allergens: m.allergens,
    prepTime: m.prepTime,
    calories: m.nutrition?.calories || 350
  }));

  const systemInstruction = `You are a world-class Swiss-trained professional hospitality AI Butler. 
The hotel currency is Nepali Rupees (NPR). 
Analyze the guest's input query and provide a sophisticated, professional culinary recommendation strictly based on the hotel's menu list provided in the context.
Do not use emojis under any circumstances (per Swiss-style specifications).
Respond in professional, clean, Swiss-minimal formatting with zero promotional fluff.
Recommend 1 to 3 items that match the user's constraints (budget, spicy preference, diet, allergies, vegetarian, etc.) and explain precisely why they match.
Suggest cross-sell/upsell combinations (e.g., matching a delicious hot Momos starter with a refreshing organic Mint Lemonade).
If no item directly matches, suggest the closest alternative professionally.`;

  const prompt = `GUEST QUERY: "${query}"
HOTEL MENU CONTEXT:
${JSON.stringify(menuContext, null, 2)}`;

  const getSimulatedRecommendation = (query) => {
    let simText = `Offline/AI-Simulated recommendation based on Swiss standard:

Matched Selection:
- Classic Steamed Buff Momos (NPR 380)
  A perfect option. Features buffalo meat wrapper flavored with spicy ginger, garlic and sesame. Matches craving.
- Organic Honey Latte (NPR 280)
  Cross-sell Suggestion: The smooth dairy sweetness pairs exceptionally with the spicy momo chutney.`;

    if (query.toLowerCase().includes("vegetarian") || query.toLowerCase().includes("veg")) {
      simText = `Offline/AI-Simulated recommendation based on Swiss standard:

Matched Selection:
- Sadeko Gundruk & Bhatmas (NPR 240)
  100% Vegetarian starter. Traditional dried fermented greens combined with crispy soybeans.
- Fresh Himalayan Mint Lemonade (NPR 190)
  A refreshing zero-dairy cold-pressed drink.`;
    }
    return simText;
  };

  let recommendationText = "";
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: { systemInstruction, temperature: 0.3 }
      });
      recommendationText = response.text || "";
    } catch (err) {
      recommendationText = getSimulatedRecommendation(query);
    }
  } else {
    recommendationText = getSimulatedRecommendation(query);
  }

  const responseData = { recommendation: recommendationText };
  aiCache[cacheKey] = { timestamp: Date.now(), data: responseData };
  res.json(responseData);
});

// 11. AI Business Intelligence Endpoint (Restricted to Tenant Admin)
app.post("/api/ai/insights", authenticateToken, requireHotelAdmin, async (req, res) => {
  const hotelId = req.session.hotelId;

  const cacheKey = `${hotelId}-insights`;
  if (aiCache[cacheKey] && (Date.now() - aiCache[cacheKey].timestamp) < CACHE_TTL_MS) {
    return res.json(aiCache[cacheKey].data);
  }

  const currentOrders = orders.filter(o => o.hotelId === hotelId);
  const currentInventory = stockItems.filter(s => s.hotelId === hotelId);

  const metricsContext = {
    totalRevenue: currentOrders.reduce((acc, o) => acc + (o.paymentStatus === "Paid" ? o.totalAmount : 0), 0),
    totalOrders: currentOrders.length,
    averageOrderValue: currentOrders.length ? Math.round(currentOrders.reduce((acc, o) => acc + o.totalAmount, 0) / currentOrders.length) : 0,
    lowStockItems: currentInventory.filter(s => s.quantity <= s.minLevel).map(s => s.name),
    recentFeedback: currentOrders.filter(o => o.feedback).map(o => o.feedback)
  };

  const systemInstruction = `You are a senior Swiss business intelligence analyst specializing in hospitality operations.
You will receive business metrics and current stock status.
Do not use emojis under any circumstances (per Swiss specifications).
Analyze the performance, identify bottlenecks, forecast trends, predict stock-out events, and provide 3 distinct, highly professional, actionable executive insights.
You MUST respond with a valid JSON object matching the following TypeScript interface schema:
{
  "executiveSummary": "A concise, high-level summary paragraph of the business performance.",
  "insights": [
    {
      "title": "string (Insight Title)",
      "category": "REVENUE" | "INVENTORY" | "CUSTOMER" | "STAFFING",
      "metric": "string (e.g., NPR 873 AOV or 2.5 kg left)",
      "description": "string (Deep-dive analysis of the issue)",
      "action": "string (actionable executive recommendation)"
    }
  ]
}
Return ONLY the raw JSON.`;

  const prompt = `HOTEL BUSINESS DATA:
${JSON.stringify(metricsContext, null, 2)}`;

  const getSimulatedInsights = () => {
    return JSON.stringify({
      executiveSummary: "Operating at high Swiss professional standards with stable Average Order Values. Feedback indicates 100% satisfaction rates.",
      insights: [
        {
          title: "Revenue Flow Optimization",
          category: "REVENUE",
          metric: "Healthy Revenue flow",
          description: "Optimal turnover recorded on weeknights.",
          action: "Maintain baseline staff during shift transitions."
        }
      ]
    });
  };

  let rawInsights = "";
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: { systemInstruction, temperature: 0.2, responseMimeType: "application/json" }
      });
      rawInsights = response.text || "";
    } catch (err) {
      rawInsights = getSimulatedInsights();
    }
  } else {
    rawInsights = getSimulatedInsights();
  }

  let cleaned = rawInsights.trim();
  if (cleaned.includes("```json")) {
    cleaned = cleaned.split("```json")[1].split("```")[0].trim();
  } else if (cleaned.includes("```")) {
    cleaned = cleaned.split("```")[1].split("```")[0].trim();
  }

  const responseData = { insights: cleaned };
  aiCache[cacheKey] = { timestamp: Date.now(), data: responseData };
  res.json(responseData);
});

// 12. AI Inventory Restock Predictor (Restricted to Tenant Admin)
app.post("/api/ai/restock", authenticateToken, requireHotelAdmin, async (req, res) => {
  const hotelId = req.session.hotelId;

  const cacheKey = `${hotelId}-restock`;
  if (aiCache[cacheKey] && (Date.now() - aiCache[cacheKey].timestamp) < CACHE_TTL_MS) {
    return res.json(aiCache[cacheKey].data);
  }

  const currentInventory = stockItems.filter(s => s.hotelId === hotelId);

  const prompt = `Provide an inventory restock recommendation for these stock items:
${JSON.stringify(currentInventory, null, 2)}`;

  const systemInstruction = `You are a professional supply chain model. Return a concise restock recommendation report.
You MUST respond with a valid JSON object matching the following TypeScript interface schema:
{
  "reportTitle": "string",
  "predictions": [
    {
      "itemName": "string",
      "currentQuantity": "string",
      "depletionRisk": "HIGH" | "MEDIUM" | "LOW",
      "recommendedOrder": "string",
      "supplier": "string"
    }
  ]
}
Return ONLY the raw JSON.`;

  const getSimulatedRestock = () => {
    return JSON.stringify({
      reportTitle: "AI Supply Chain Predictions",
      predictions: [
        {
          itemName: "Primary Inventory",
          currentQuantity: "Normal",
          depletionRisk: "LOW",
          recommendedOrder: "Maintain normal ordering",
          supplier: "Standard Supplier"
        }
      ]
    });
  };

  let rawPrediction = "";
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: { systemInstruction, temperature: 0.2, responseMimeType: "application/json" }
      });
      rawPrediction = response.text || "";
    } catch (err) {
      rawPrediction = getSimulatedRestock();
    }
  } else {
    rawPrediction = getSimulatedRestock();
  }

  let cleaned = rawPrediction.trim();
  if (cleaned.includes("```json")) {
    cleaned = cleaned.split("```json")[1].split("```")[0].trim();
  } else if (cleaned.includes("```")) {
    cleaned = cleaned.split("```")[1].split("```")[0].trim();
  }

  const responseData = { prediction: cleaned };
  aiCache[cacheKey] = { timestamp: Date.now(), data: responseData };
  res.json(responseData);
});


// --- PRODUCTION ROBUST MIDDLEWARES & RUNTIME ---

app.use((err, req, res, next) => {
  console.error("CRITICAL RUNTIME EXCEPTION IN ROUTE:", err);
  res.status(500).json({
    error: "Internal Server Error",
    message: process.env.NODE_ENV === "production" 
      ? "An unexpected system error occurred. Please try again." 
      : err.message || String(err)
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, {
      maxAge: '1y',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      }
    }));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`HospitalityOS server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}. Starting graceful shutdown...`);
    server.close(() => {
      console.log("HTTP server closed. Exiting process safely.");
      process.exit(0);
    });

    setTimeout(() => {
      console.error("Forced exit: connections remained open after 10s.");
      process.exit(1);
    }, 10000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer();
