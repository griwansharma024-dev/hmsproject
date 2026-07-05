import { useState, useEffect, useRef, FormEvent, useMemo } from "react";
import { 
  Building2, 
  Layers, 
  Users, 
  Utensils, 
  ClipboardList, 
  Package, 
  LineChart as LucideLineChart, 
  Smartphone, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  Plus, 
  QrCode, 
  ShoppingBag, 
  Trash2, 
  Coffee, 
  ChefHat, 
  CreditCard, 
  Search, 
  Clock, 
  Info, 
  Sliders, 
  Compass, 
  User, 
  MapPin, 
  Settings, 
  HelpCircle, 
  RefreshCw,
  X,
  PlusCircle,
  Bell,
  Bed,
  CheckCircle,
  DollarSign,
  Download,
  FileText
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { Hotel, Table, MenuItem, Order, StockItem, Employee, Room, ServiceCall } from "./types";
import { TableQRCode } from "./components/TableQRCode";
import { OrderHistory } from "./components/OrderHistory";
import { AnimatePresence, motion } from "motion/react";
import { SuperAdminPanel } from "./components/SuperAdminPanel";
import { HotelAdminPanel } from "./components/HotelAdminPanel";
import { KitchenPanel } from "./components/KitchenPanel";
import { WaiterCashierPanel } from "./components/WaiterCashierPanel";
import { GuestPanel } from "./components/GuestPanel";

export default function App() {
  // NAVIGATION & ROLE MANAGERS
  const [activeRole, setActiveRole] = useState<"SuperAdmin" | "HotelAdmin" | "Kitchen" | "WaiterCashier" | "Guest">("Guest");
  const [currentHotelId, setCurrentHotelId] = useState<string>("h-yak-yeti");
  const [currentBranchId, setCurrentBranchId] = useState<string>("b-ktm");
  const [activeGuestTableId, setActiveGuestTableId] = useState<string>("t-2"); // default simulated table scan
  
  // LOGIN STATE FOR HOTELS
  const [loggedInHotelId, setLoggedInHotelId] = useState<string | null>(null);
  const [loginUsername, setLoginUsername] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [loginError, setLoginError] = useState<string | null>(null);
  
  const [loginLoading, setLoginLoading] = useState<boolean>(false);

  // SUPER ADMIN AUTHENTICATION STATE
  const [superAdminUsername, setSuperAdminUsername] = useState<string>("");
  const [superAdminPassword, setSuperAdminPassword] = useState<string>("");
  const [isSuperAdminLoggedIn, setIsSuperAdminLoggedIn] = useState<boolean>(false);
  const [superAdminLoginError, setSuperAdminLoginError] = useState<string | null>(null);
  const [superAdminLoginLoading, setSuperAdminLoginLoading] = useState<boolean>(false);


  // SYSTEM DATA STATES (Synchronized with Server API)
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [serviceCalls, setServiceCalls] = useState<ServiceCall[]>([]);

  // FRONTEND SPECIFIC INTERACTION STATES
  const [loading, setLoading] = useState<boolean>(true);
  const [syncStatus, setSyncStatus] = useState<string>("Synchronized");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cart, setCart] = useState<{ menuItem: MenuItem; quantity: number; notes: string }[]>([]);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [customerOrderNotes, setCustomerOrderNotes] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<"eSewa" | "Khalti" | "Fonepay" | "Stripe" | "Cash">("eSewa");
  
  // AI INTERFACES
  const [guestAiQuery, setGuestAiQuery] = useState<string>("");
  const [guestAiResponse, setGuestAiResponse] = useState<string>("");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [biInsights, setBiInsights] = useState<string>("");
  const [biLoading, setBiLoading] = useState<boolean>(false);
  const [restockPrediction, setRestockPrediction] = useState<string>("");
  const [restockLoading, setRestockLoading] = useState<boolean>(false);
  const [nowTick, setNowTick] = useState<number>(Date.now());
  const [tableFilterStatus, setTableFilterStatus] = useState<string>("All");
  const [reservingTable, setReservingTable] = useState<Table | null>(null);
  const [reservationName, setReservationName] = useState<string>("");
  const [reservationTime, setReservationTime] = useState<string>("");

  // SELECTION & SUB-PANEL TAB NAVIGATION
  const [adminActiveTab, setAdminActiveTab] = useState<"analytics" | "menu" | "tables" | "staff" | "inventory" | "rooms">("analytics");
  const [guestRightTab, setGuestRightTab] = useState<"cart" | "orders" | "history">("cart");
  const [newStaffForm, setNewStaffForm] = useState({
    name: "",
    role: "Kitchen Staff" as Employee["role"],
    schedule: "09:00 - 18:00",
    attendance: "Present" as Employee["attendance"]
  });

  // LOAD BALANCER CLIENT STATE
  const [loadBalancerAlgorithm, setLoadBalancerAlgorithm] = useState<string>("RoundRobin");
  const [loadBalancerAutoEnabled, setLoadBalancerAutoEnabled] = useState<boolean>(true);
  const [loadBalancerLogs, setLoadBalancerLogs] = useState<string[]>([]);

  // CREATION FORMS
  const [newHotelForm, setNewHotelForm] = useState({
    name: "",
    tagline: "",
    plan: "Basic" as "Basic" | "Professional" | "Enterprise",
    primaryColor: "#C96A4A",
    secondaryColor: "#EEDC82",
    username: "",
    password: ""
  });
  
  const [newTableForm, setNewTableForm] = useState({
    number: "",
    seatingCapacity: 4
  });

  const [newMenuForm, setNewMenuForm] = useState({
    name: "",
    category: "Momo & Dumplings",
    price: 300,
    description: "",
    prepTime: "15 min",
    ingredients: "",
    allergens: "",
    image: ""
  });

  const [superAdminSelectedHotelId, setSuperAdminSelectedHotelId] = useState<string>("");
  const [superAdminMenuForm, setSuperAdminMenuForm] = useState({
    name: "",
    category: "Momo & Dumplings",
    price: 300,
    description: "",
    prepTime: "15 min",
    ingredients: "",
    allergens: "",
    image: ""
  });

  // TENANT CUSTOM BRAND BRANDING STATE
  const [customizerHotelId, setCustomizerHotelId] = useState<string>("");
  const [customizerName, setCustomizerName] = useState<string>("");
  const [customizerTagline, setCustomizerTagline] = useState<string>("");
  const [customizerPrimary, setCustomizerPrimary] = useState<string>("#C96A4A");
  const [customizerSecondary, setCustomizerSecondary] = useState<string>("#EEDC82");
  const [customizerFont, setCustomizerFont] = useState<string>("Inter");
  const [customizerUsername, setCustomizerUsername] = useState<string>("");
  const [customizerPassword, setCustomizerPassword] = useState<string>("");

  useEffect(() => {
    const targetId = customizerHotelId || (hotels.length ? hotels[0].id : "");
    if (targetId) {
      const selected = hotels.find(h => h.id === targetId);
      if (selected) {
        setCustomizerName(selected.name || "");
        setCustomizerTagline(selected.tagline || "");
        setCustomizerPrimary(selected.primaryColor || "#C96A4A");
        setCustomizerSecondary(selected.secondaryColor || "#EEDC82");
        setCustomizerFont(selected.font || "Inter");
        setCustomizerUsername(selected.username || "");
        setCustomizerPassword("");
      }
    }
  }, [customizerHotelId, hotels]);

  const [deleteConfirmState, setDeleteConfirmState] = useState<{ isOpen: boolean; itemId: string; itemName: string } | null>(null);

  const [showNotification, setShowNotification] = useState<string | null>(null);

  // SECURE API FETCH WRAPPER & NOTIFICATIONS UTILITY
  const triggerNotification = (msg: string) => {
    setShowNotification(msg);
  };

  const activeSyncIdRef = useRef<number>(0);
  const isSyncingRef = useRef<boolean>(false);

  // Helper to generate a unique request ID for trace logging & CSRF defense
  const generateRequestId = () => {
    return "req-" + Math.random().toString(36).substring(2, 15) + "-" + Date.now().toString(36);
  };

  // Upgraded, secure, resilient apiFetch with timeout & exponential backoff retries
  const apiFetch = async (url: string, options: any = {}, retries = 2, delay = 500): Promise<Response> => {
    const token = localStorage.getItem("hospitality_auth_token");
    const requestId = generateRequestId();
    
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest", // CSRF Defense
      "X-Request-ID": requestId,            // Connection Auditing
      "X-Client-Timestamp": new Date().toISOString(), // Timing & replay defense
      ...(options.headers || {}),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    // Set AbortController for connection timeout protection
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 seconds timeout

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // Handle token expiration / unauthorized
      if (response.status === 401) {
        localStorage.removeItem("hospitality_auth_token");
        setLoggedInHotelId(null);
        setIsSuperAdminLoggedIn(false);
      }

      // Retry safe GET requests or server error status (5xx) with exponential backoff
      const isSafeMethod = !options.method || options.method === "GET";
      if (response.status >= 500 && isSafeMethod && retries > 0) {
        console.warn(`Server returned ${response.status}. Retrying ${url}... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return apiFetch(url, options, retries - 1, delay * 2);
      }

      return response;
    } catch (err: any) {
      clearTimeout(timeoutId);

      // If the request was aborted due to timeout or failed due to network error, retry if applicable
      const isTimeout = err.name === "AbortError";
      const isSafeMethod = !options.method || options.method === "GET";
      
      if (retries > 0 && (isTimeout || !navigator.onLine || err.message?.includes("Failed to fetch"))) {
        console.warn(`Network connection issue (${isTimeout ? "timeout" : "offline"}). Retrying ${url}...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return apiFetch(url, options, retries - 1, delay * 2);
      }
      throw err;
    }
  };

  // FETCH ALL DATA (Optimized with Race Condition Cancellation & Redundancy Coalescing)
  const fetchData = async () => {
    // Prevent overlapping redundant sync calls
    if (isSyncingRef.current) {
      return;
    }

    const currentSyncId = ++activeSyncIdRef.current;
    isSyncingRef.current = true;

    try {
      setSyncStatus("Syncing...");
      const token = localStorage.getItem("hospitality_auth_token");
      if (!token) {
        setSyncStatus("Unauthorized");
        setLoading(false);
        isSyncingRef.current = false;
        return;
      }

      // 1. Always fetch public hotels (credentials are stripped on the server side)
      const resHotels = await apiFetch("/api/hotels").then(r => r.ok ? r.json() : []);
      
      // Check if a newer sync has taken over before setting state
      if (currentSyncId !== activeSyncIdRef.current) return;
      setHotels(resHotels);

      // 2. Super Admin doesn't require operational context
      if (activeRole === "SuperAdmin") {
        setSyncStatus("Synchronized");
        setLoading(false);
        isSyncingRef.current = false;
        return;
      }

      // 3. Construct role-specific request mapping
      const fetchTables = apiFetch(`/api/tables?hotelId=${currentHotelId}`).then(r => r.ok ? r.json() : []);
      const fetchMenu = apiFetch(`/api/menu?hotelId=${currentHotelId}`).then(r => r.ok ? r.json() : []);
      const fetchOrders = apiFetch(`/api/orders?hotelId=${currentHotelId}`).then(r => r.ok ? r.json() : []);
      const fetchCalls = apiFetch(`/api/service-calls?hotelId=${currentHotelId}`).then(r => r.ok ? r.json() : []);

      let fetchStock = Promise.resolve([]);
      let fetchEmployees = Promise.resolve([]);
      let fetchRooms = Promise.resolve([]);
      let fetchLb = Promise.resolve({ activeBalancingAlgorithm: "RoundRobin", autoBalancingEnabled: true });

      if (activeRole === "HotelAdmin" || activeRole === "Kitchen" || activeRole === "WaiterCashier") {
        fetchStock = apiFetch("/api/inventory").then(r => r.ok ? r.json() : []);
        fetchRooms = apiFetch("/api/rooms").then(r => r.ok ? r.json() : []);
      }

      if (activeRole === "HotelAdmin") {
        fetchEmployees = apiFetch("/api/employees").then(r => r.ok ? r.json() : []);
        fetchLb = apiFetch("/api/load-balancer/config").then(r => r.ok ? r.json() : { activeBalancingAlgorithm: "RoundRobin", autoBalancingEnabled: true });
      }

      const [tablesData, menuData, ordersData, callsData, stockData, roomsData, employeesData, lbData] = await Promise.all([
        fetchTables,
        fetchMenu,
        fetchOrders,
        fetchCalls,
        fetchStock,
        fetchRooms,
        fetchEmployees,
        fetchLb
      ]);

      // Check if a newer sync has taken over during Promise.all resolution
      if (currentSyncId !== activeSyncIdRef.current) return;

      // Protect states from structure anomalies (ensures array types)
      setTables(Array.isArray(tablesData) ? tablesData : []);
      setMenuItems(Array.isArray(menuData) ? menuData : []);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setServiceCalls(Array.isArray(callsData) ? callsData : []);
      setStockItems(Array.isArray(stockData) ? stockData : []);
      setRooms(Array.isArray(roomsData) ? roomsData : []);
      setEmployees(Array.isArray(employeesData) ? employeesData : []);

      if (lbData && !("error" in lbData)) {
        setLoadBalancerAlgorithm(lbData.activeBalancingAlgorithm || "RoundRobin");
        setLoadBalancerAutoEnabled(lbData.autoBalancingEnabled !== false);
      }

      setSyncStatus("Synchronized");
      setLoading(false);
    } catch (err) {
      console.error("Error synchronizing system data:", err);
      // Only set failed if this is the active sync thread
      if (currentSyncId === activeSyncIdRef.current) {
        setSyncStatus("Failed to Sync");
        setLoading(false);
      }
    } finally {
      if (currentSyncId === activeSyncIdRef.current) {
        isSyncingRef.current = false;
      }
    }
  };

  useEffect(() => {
    // Check if we have an existing session
    const existingToken = localStorage.getItem("hospitality_auth_token");

    // Parse URL Search Parameters for Table QR scans
    const params = new URLSearchParams(window.location.search);
    const hId = params.get("hotelId");
    const bId = params.get("branchId");
    const tId = params.get("tableId");

    if (hId && tId) {
      setActiveRole("Guest");
      setCurrentHotelId(hId);
      setCurrentBranchId(bId || "");
      setActiveGuestTableId(tId);

      fetch("/api/guest/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId: hId, branchId: bId, tableId: tId })
      })
      .then(r => r.json())
      .then(async (data) => {
        if (data.success && data.token) {
          localStorage.setItem("hospitality_auth_token", data.token);
          await fetchData();
        }
      })
      .catch(err => console.error("Guest authentication error:", err));
    } else if (existingToken) {
      fetchData();
    } else {
      // Boot default guest token context to avoid unauthenticated starts
      fetch("/api/guest/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId: currentHotelId, branchId: currentBranchId, tableId: activeGuestTableId })
      })
      .then(r => r.json())
      .then(async (data) => {
        if (data.success && data.token) {
          localStorage.setItem("hospitality_auth_token", data.token);
          await fetchData();
        }
      })
      .catch(err => console.error("Initial Guest autologin failed:", err));
    }

    const interval = setInterval(() => {
      fetchData();
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  // Sync token whenever role, hotel, branch, or table changes (Automatic Tenant Contextual Authentication)
  useEffect(() => {
    if (activeRole === "Guest") {
      fetch("/api/guest/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId: currentHotelId, branchId: currentBranchId, tableId: activeGuestTableId })
      })
      .then(r => r.json())
      .then(async (data) => {
        if (data.success && data.token) {
          localStorage.setItem("hospitality_auth_token", data.token);
          await fetchData();
        }
      })
      .catch(err => console.error("Guest table switch auth error:", err));
    } else if (activeRole !== "SuperAdmin") {
      // For operators, clear guest session context and rely on login token
      const token = localStorage.getItem("hospitality_auth_token");
      if (token) {
        fetchData();
      }
    } else {
      // Super Admin
      fetchData();
    }
  }, [activeRole, currentHotelId, currentBranchId, activeGuestTableId]);

  const handleHotelLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const response = await fetch("/api/hotels/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        const hotel = data.hotel;
        localStorage.setItem("hospitality_auth_token", data.token);
        setLoggedInHotelId(hotel.id);
        setCurrentHotelId(hotel.id);
        if (hotel.branches && hotel.branches.length > 0) {
          setCurrentBranchId(hotel.branches[0].id);
        }
        triggerNotification(`Logged in successfully to ${hotel.name}!`);
        setLoginUsername("");
        setLoginPassword("");
        await fetchData();
      } else {
        setLoginError(data.error || "Login failed. Please verify credentials.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setLoginError("Connection error while logging in.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleHotelLogout = () => {
    localStorage.removeItem("hospitality_auth_token");
    setLoggedInHotelId(null);
    triggerNotification("Logged out of hotel session.");
  };

  const handleSuperAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setSuperAdminLoginError(null);
    setSuperAdminLoginLoading(true);
    try {
      const response = await apiFetch("/api/superadmin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: superAdminUsername, password: superAdminPassword })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        localStorage.setItem("hospitality_auth_token", data.token);
        setIsSuperAdminLoggedIn(true);
        triggerNotification("Authenticated successfully as Super Admin!");
        setSuperAdminUsername("");
        setSuperAdminPassword("");
        await fetchData();
      } else {
        setSuperAdminLoginError(data.error || "Authentication failed. Please verify credentials.");
      }
    } catch (err) {
      console.error("Super Admin Login error:", err);
      setSuperAdminLoginError("Connection error while authenticating.");
    } finally {
      setSuperAdminLoginLoading(false);
    }
  };

  const handleSuperAdminLogout = () => {
    localStorage.removeItem("hospitality_auth_token");
    setIsSuperAdminLoggedIn(false);
    triggerNotification("Logged out of Super Admin session.");
  };

  const handleOnboardHotel = async (e: FormEvent) => {
    e.preventDefault();
    if (!newHotelForm.name) return;
    try {
      setSyncStatus("Onboarding...");
      const response = await apiFetch("/api/hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newHotelForm)
      });
      const data = await response.json();
      if (response.ok) {
        triggerNotification(`Hotel "${newHotelForm.name}" has been successfully onboarded and default systems provisioned.`);
        setNewHotelForm({
          name: "",
          tagline: "",
          plan: "Basic",
          primaryColor: "#C96A4A",
          secondaryColor: "#EEDC82",
          username: "",
          password: ""
        });
        await fetchData();
      } else {
        triggerNotification(`Onboarding failed: ${data.error || "Please verify fields."}`);
      }
    } catch (err) {
      console.error(err);
      triggerNotification("Connection error during onboarding.");
    } finally {
      setSyncStatus("Synchronized");
    }
  };

  const handleAddTable = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTableForm.number) return;
    try {
      const response = await apiFetch("/api/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: currentHotelId,
          branchId: currentBranchId,
          number: newTableForm.number,
          seatingCapacity: newTableForm.seatingCapacity
        })
      });
      if (response.ok) {
        triggerNotification(`Table ${newTableForm.number} added and unique QR code configured.`);
        setNewTableForm({ number: "", seatingCapacity: 4 });
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMenuItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!newMenuForm.name || !newMenuForm.price) return;
    try {
      const response = await apiFetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: currentHotelId,
          name: newMenuForm.name,
          category: newMenuForm.category,
          price: newMenuForm.price,
          description: newMenuForm.description,
          prepTime: newMenuForm.prepTime,
          ingredients: newMenuForm.ingredients.split(",").map(i => i.trim()),
          allergens: newMenuForm.allergens.split(",").map(i => i.trim()),
          image: newMenuForm.image || undefined,
        })
      });
      if (response.ok) {
        triggerNotification(`Menu Item "${newMenuForm.name}" has been added to the dynamic catalog.`);
        setNewMenuForm({
          name: "",
          category: "Momo & Dumplings",
          price: 300,
          description: "",
          prepTime: "15 min",
          ingredients: "",
          allergens: "",
          image: ""
        });
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMenuItem = (itemId: string, itemName: string) => {
    setDeleteConfirmState({ isOpen: true, itemId, itemName });
  };

  const executeDeleteMenuItem = async (itemId: string, itemName: string) => {
    try {
      const response = await apiFetch(`/api/menu/${itemId}`, {
        method: "DELETE"
      });
      if (response.ok) {
        triggerNotification(`Menu Item "${itemName}" has been successfully deleted.`);
        await fetchData();
      } else {
        triggerNotification(`Failed to delete menu item.`);
      }
    } catch (err) {
      console.error(err);
      triggerNotification(`Error deleting menu item.`);
    } finally {
      setDeleteConfirmState(null);
    }
  };

  const handleSaveCustomBranding = async (e: FormEvent) => {
    e.preventDefault();
    const targetId = customizerHotelId || (hotels.length ? hotels[0].id : "");
    if (!targetId) {
      triggerNotification("Please select a hotel tenant first.");
      return;
    }
    
    try {
      setSyncStatus("Persisting branding...");
      const response = await apiFetch(`/api/hotels/${targetId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customizerName,
          tagline: customizerTagline,
          primaryColor: customizerPrimary,
          secondaryColor: customizerSecondary,
          font: customizerFont,
          username: customizerUsername || undefined,
          password: customizerPassword || undefined
        })
      });
      
      if (response.ok) {
        triggerNotification(`SaaS Node Config & credentials for "${customizerName}" successfully updated.`);
        setCustomizerPassword("");
        await fetchData();
      } else {
        const errData = await response.json().catch(() => ({}));
        triggerNotification(errData.error || "Failed to save brand & credential customization.");
      }
    } catch (err) {
      console.error(err);
      triggerNotification("Error persisting branding suite.");
    }
  };

  const handleSuperAdminAddMenuItem = async (e: FormEvent) => {
    e.preventDefault();
    const targetHotelId = superAdminSelectedHotelId || (hotels.length ? hotels[0].id : "");
    if (!targetHotelId) {
      triggerNotification("No hotel selected or available to add menu items to.");
      return;
    }
    if (!superAdminMenuForm.name || !superAdminMenuForm.price) return;
    try {
      const response = await apiFetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: targetHotelId,
          name: superAdminMenuForm.name,
          category: superAdminMenuForm.category,
          price: superAdminMenuForm.price,
          description: superAdminMenuForm.description,
          prepTime: superAdminMenuForm.prepTime,
          ingredients: superAdminMenuForm.ingredients.split(",").map(i => i.trim()),
          allergens: superAdminMenuForm.allergens.split(",").map(i => i.trim()),
          image: superAdminMenuForm.image || undefined,
        })
      });
      if (response.ok) {
        triggerNotification(`Menu Item "${superAdminMenuForm.name}" has been added to the catalog for tenant ${targetHotelId}.`);
        setSuperAdminMenuForm({
          name: "",
          category: "Momo & Dumplings",
          price: 300,
          description: "",
          prepTime: "15 min",
          ingredients: "",
          allergens: "",
          image: ""
        });
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const response = await apiFetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        triggerNotification(`Order #${orderId} state updated to: ${status}`);
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderPayment = async (orderId: string, paymentStatus: string, paymentMethod?: string) => {
    try {
      const response = await apiFetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus, paymentMethod })
      });
      if (response.ok) {
        triggerNotification(`Order #${orderId} marked as ${paymentStatus}`);
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateRoomStatus = async (roomId: string, status: string) => {
    try {
      const response = await apiFetch(`/api/rooms/${roomId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        triggerNotification(`Room ${roomId} housekeeping status: ${status}`);
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStockQuantity = async (stockId: string, quantity: number) => {
    try {
      const response = await apiFetch(`/api/inventory/${stockId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity })
      });
      if (response.ok) {
        triggerNotification("Inventory stock adjustments recorded.");
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleServiceCall = async (type: "Call Waiter" | "Request Bill" | "Water Refill") => {
    const activeTable = tables.find(t => t.id === activeGuestTableId);
    if (!activeTable) return;
    try {
      const response = await apiFetch("/api/service-calls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: currentHotelId,
          branchId: currentBranchId,
          tableId: activeGuestTableId,
          tableNumber: activeTable.number,
          type
        })
      });
      if (response.ok) {
        triggerNotification(`Service Alert dispatched: "${type}" for Table ${activeTable.number}`);
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveServiceCall = async (callId: string) => {
    try {
      const response = await apiFetch(`/api/service-calls/${callId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Resolved" })
      });
      if (response.ok) {
        triggerNotification("Service request resolved and logged.");
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // GUEST GOURMET CART FUNCTIONS
  const handleAddToCart = (item: MenuItem) => {
    const existing = cart.find(c => c.menuItem.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.menuItem.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { menuItem: item, quantity: 1, notes: "" }]);
    }
    triggerNotification(`Added ${item.name} to order.`);
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCart(cart.filter(c => c.menuItem.id !== itemId));
  };

  const handleCheckoutCart = async () => {
    if (!cart.length) return;
    const activeTable = tables.find(t => t.id === activeGuestTableId);
    if (!activeTable) return;

    try {
      const items = cart.map(c => ({
        menuItemId: c.menuItem.id,
        name: c.menuItem.name,
        quantity: c.quantity,
        price: c.menuItem.price,
        notes: c.notes
      }));

      const response = await apiFetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: currentHotelId,
          branchId: currentBranchId,
          tableId: activeGuestTableId,
          tableNumber: activeTable.number,
          items,
          customerNotes: customerOrderNotes,
          paymentMethod
        })
      });

      if (response.ok) {
        const orderData = await response.json();
        setPlacedOrderId(orderData.id);
        setCart([]);
        setCustomerOrderNotes("");
        triggerNotification(`Order Placed! ID: ${orderData.id}. Send to Kitchen instantly.`);
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI BUTLER GENERATIONS
  const handleAiRecommend = async (queryText?: string) => {
    const searchVal = queryText || guestAiQuery;
    if (!searchVal) return;
    setAiLoading(true);
    setGuestAiResponse("");
    try {
      const response = await apiFetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchVal, hotelId: currentHotelId })
      });
      const data = await response.json();
      setGuestAiResponse(data.recommendation);
    } catch (err) {
      console.error(err);
      setGuestAiResponse("System error generating AI culinary response.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleFetchBiInsights = async () => {
    setBiLoading(true);
    setBiInsights("");
    try {
      const response = await apiFetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId: currentHotelId })
      });
      const data = await response.json();
      setBiInsights(data.insights);
    } catch (err) {
      console.error(err);
      setBiInsights("Failed to compile real-time AI metrics.");
    } finally {
      setBiLoading(false);
    }
  };

  const handleFetchRestockPrediction = async () => {
    setRestockLoading(true);
    setRestockPrediction("");
    try {
      const response = await apiFetch("/api/ai/restock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId: currentHotelId })
      });
      const data = await response.json();
      setRestockPrediction(data.prediction);
    } catch (err) {
      console.error(err);
    } finally {
      setRestockLoading(false);
    }
  };

  // LOAD BALANCER EVENT HANDLERS
  const handleAddEmployee = async (e: FormEvent) => {
    e.preventDefault();
    if (!newStaffForm.name) return;
    try {
      const response = await apiFetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: currentHotelId,
          name: newStaffForm.name,
          role: newStaffForm.role,
          branchId: currentBranchId,
          attendance: newStaffForm.attendance,
          schedule: newStaffForm.schedule
        })
      });
      if (response.ok) {
        triggerNotification(`Employee "${newStaffForm.name}" successfully added to staff registry.`);
        setNewStaffForm({
          name: "",
          role: "Kitchen Staff",
          schedule: "09:00 - 18:00",
          attendance: "Present"
        });
        await fetchData();
      } else {
        triggerNotification(`Failed to add employee.`);
      }
    } catch (err) {
      console.error("Error adding employee:", err);
      triggerNotification(`Error registering employee.`);
    }
  };

  const handleDeleteEmployee = async (empId: string, empName: string) => {
    try {
      const response = await apiFetch(`/api/employees/${empId}`, {
        method: "DELETE"
      });
      if (response.ok) {
        triggerNotification(`Employee "${empName}" successfully removed from staff registry.`);
        await fetchData();
      } else {
        triggerNotification(`Failed to remove employee.`);
      }
    } catch (err) {
      console.error("Error removing employee:", err);
      triggerNotification(`Error removing employee.`);
    }
  };

  const handleUpdateEmployeeAttendance = async (employeeId: string, attendance: "Present" | "Absent" | "On Leave") => {
    try {
      const response = await apiFetch(`/api/employees/${employeeId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attendance })
      });
      if (response.ok) {
        triggerNotification(`Staff status updated successfully.`);
        await fetchData();
      }
    } catch (err) {
      console.error("Error updating employee status:", err);
    }
  };

  const handleUpdateLoadBalancerConfig = async (algorithm: string, enabled: boolean) => {
    try {
      const response = await apiFetch("/api/load-balancer/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ algorithm, enabled })
      });
      if (response.ok) {
        const data = await response.json();
        setLoadBalancerAlgorithm(data.activeBalancingAlgorithm);
        setLoadBalancerAutoEnabled(data.autoBalancingEnabled);
        triggerNotification(`Load balancer mode updated to: ${data.activeBalancingAlgorithm}`);
        await fetchData();
      }
    } catch (err) {
      console.error("Error updating load balancer config:", err);
    }
  };

  const handleTriggerRebalance = async () => {
    try {
      const response = await apiFetch("/api/load-balancer/rebalance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId: currentHotelId, branchId: currentBranchId })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.logs) {
          setLoadBalancerLogs(data.logs);
        }
        triggerNotification(data.message || "Active workload re-allocated successfully!");
        await fetchData();
      } else {
        const err = await response.json();
        triggerNotification(err.error || "Failed to trigger workload re-balancing.");
      }
    } catch (err) {
      console.error("Error triggering workload rebalance:", err);
    }
  };

  const handleAssignOrderStaff = async (orderId: string, staffId: string, staffName: string) => {
    try {
      const response = await apiFetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedStaffId: staffId, assignedStaffName: staffName })
      });
      if (response.ok) {
        triggerNotification(`Order #${orderId} assigned to ${staffName}`);
        await fetchData();
      }
    } catch (err) {
      console.error("Error assigning order staff:", err);
    }
  };

  const handleConfirmReservation = async (tableId: string, guestName: string, time: string) => {
    try {
      const response = await apiFetch(`/api/tables/${tableId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Reserved",
          reservedName: guestName,
          reservedTime: time
        })
      });
      if (response.ok) {
        triggerNotification(`Table reservation confirmed for ${guestName} at ${time}.`);
        setReservingTable(null);
        setReservationName("");
        setReservationTime("");
        await fetchData();
      } else {
        triggerNotification("Failed to update table reservation.");
      }
    } catch (err) {
      console.error("Error reserving table:", err);
      triggerNotification("Error reserving table.");
    }
  };

  // UTILITIES
  interface BiInsightData {
    executiveSummary: string;
    insights: {
      title: string;
      category: string;
      metric: string;
      description: string;
      action: string;
    }[];
  }

  interface RestockReportData {
    reportTitle: string;
    predictions: {
      itemName: string;
      currentQuantity: string;
      depletionRisk: "HIGH" | "MEDIUM" | "LOW";
      recommendedOrder: string;
      supplier: string;
    }[];
  }

  const parseBiInsights = (raw: string): BiInsightData | null => {
    try {
      return JSON.parse(raw) as BiInsightData;
    } catch {
      return null;
    }
  };

  const parseRestockPrediction = (raw: string): RestockReportData | null => {
    try {
      return JSON.parse(raw) as RestockReportData;
    } catch {
      return null;
    }
  };

  const activeHotel = useMemo(() => hotels.find(h => h.id === currentHotelId) || hotels[0], [hotels, currentHotelId]);
  const activeBranch = useMemo(() => activeHotel?.branches.find(b => b.id === currentBranchId) || activeHotel?.branches[0], [activeHotel, currentBranchId]);
  const hotelTables = useMemo(() => tables.filter(t => t.hotelId === currentHotelId), [tables, currentHotelId]);
  const hotelMenu = useMemo(() => menuItems.filter(m => m.hotelId === currentHotelId), [menuItems, currentHotelId]);
  const hotelOrders = useMemo(() => orders.filter(o => o.hotelId === currentHotelId), [orders, currentHotelId]);
  const activeGuestTable = useMemo(() => tables.find(t => t.id === activeGuestTableId), [tables, activeGuestTableId]);

  // PLAN ENABLERS FOR MODULAR SAAS CAPABILITIES
  const planModules = {
    Basic: ["QR Ordering", "Billing", "Reports"],
    Professional: ["QR Ordering", "Billing", "Reports", "Kitchen Display", "Inventory", "Analytics", "AI Assistant"],
    Enterprise: ["QR Ordering", "Billing", "Reports", "Kitchen Display", "Inventory", "Analytics", "AI Assistant", "CRM", "Hotel Rooms", "Housekeeping", "Multi Branch"]
  };

  const currentPlan = activeHotel?.plan || "Basic";
  const enabledModules = useMemo(() => planModules[currentPlan], [currentPlan]);

  const hasModule = (moduleName: string) => {
    return enabledModules.includes(moduleName);
  };

  const filteredMenu = useMemo(() => {
    return hotelMenu.filter(item => {
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [hotelMenu, selectedCategory, searchQuery]);

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(hotelMenu.map(item => item.category)))];
  }, [hotelMenu]);

  // METRICS FOR DASHBOARD
  const metrics = useMemo(() => {
    const completedOrders = hotelOrders.filter(o => o.paymentStatus === "Paid");
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalVolume = hotelOrders.length;
    const avgOrder = totalVolume ? Math.round(totalRevenue / (completedOrders.length || 1)) : 0;
    return { totalRevenue, totalVolume, avgOrder };
  }, [hotelOrders]);

  const getRevenueTrendData = () => {
    const data = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split("T")[0]; // YYYY-MM-DD
      const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" }); // e.g. "Jul 3"
      
      const dayRevenue = hotelOrders
        .filter(o => {
          if (o.paymentStatus !== "Paid") return false;
          const orderDateStr = o.timestamp ? o.timestamp.split("T")[0] : "";
          return orderDateStr === dateStr;
        })
        .reduce((sum, o) => sum + o.totalAmount, 0);

      data.push({
        date: dateStr,
        label,
        revenue: dayRevenue
      });
    }
    return data;
  };

  const revenueTrendData = useMemo(() => {
    return getRevenueTrendData();
  }, [hotelOrders]);

  const staffAttendanceData = useMemo(() => {
    return employees
      .filter(e => e.hotelId === currentHotelId)
      .map(emp => {
        const idSum = emp.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        
        let baseHours = 160;
        if (emp.role === "Manager") baseHours = 176;
        else if (emp.role === "Kitchen Staff" || emp.role === "Kitchen Staff" as any) baseHours = 168;
        else if (emp.role === "Waiter") baseHours = 144;
        else if (emp.role === "Cashier") baseHours = 160;

        const randomAddition = idSum % 24;
        const hoursWorked = baseHours + randomAddition - (emp.attendance === "Absent" ? 16 : emp.attendance === "On Leave" ? 8 : 0);
        
        const totalDays = 30;
        const offDays = 4;
        let absentDays = idSum % 3;
        let leaveDays = idSum % 2;
        if (emp.attendance === "Absent") absentDays += 2;
        if (emp.attendance === "On Leave") leaveDays += 3;
        const presentDays = Math.max(0, totalDays - offDays - absentDays - leaveDays);

        return {
          id: emp.id,
          name: emp.name,
          role: emp.role,
          hours: hoursWorked,
          present: presentDays,
          absent: absentDays,
          leave: leaveDays,
          off: offDays,
          attendanceRate: Math.round((presentDays / (totalDays - offDays)) * 100)
        };
      });
  }, [employees, currentHotelId]);

  // Get preparation time limit in minutes for an order (maximum of items' prep times)
  const getOrderPrepTimeMinutes = (order: Order) => {
    let maxMinutes = 10; // Default to 10 minutes if no matching item found or no prepTime set
    order.items.forEach(item => {
      const menuItem = menuItems.find(m => m.id === item.menuItemId);
      const rawPrep = menuItem?.prepTime || "10 min";
      const matched = rawPrep.match(/\d+/);
      if (matched) {
        const mins = parseInt(matched[0], 10);
        if (mins > maxMinutes) {
          maxMinutes = mins;
        }
      }
    });
    return maxMinutes;
  };

  // Get countdown string and exceeded status
  const getOrderRemainingTime = (order: Order) => {
    const prepMinutes = getOrderPrepTimeMinutes(order);
    const orderTime = new Date(order.timestamp).getTime();
    const elapsedMs = nowTick - orderTime;
    const totalPrepMs = prepMinutes * 60 * 1000;
    const remainingMs = totalPrepMs - elapsedMs;
    const isExceeded = remainingMs < 0;
    
    const absoluteMs = Math.abs(remainingMs);
    const minutes = Math.floor(absoluteMs / 60000);
    const seconds = Math.floor((absoluteMs % 60000) / 1000);
    
    const formattedStr = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    return {
      formatted: isExceeded ? `-${formattedStr}` : formattedStr,
      isExceeded,
      percentage: Math.max(0, Math.min(100, (remainingMs / totalPrepMs) * 100))
    };
  };

  // Get last used payment method in the order system history
  const getLastUsedPaymentMethod = () => {
    const paidOrders = hotelOrders
      .filter(o => o.paymentStatus === "Paid" && o.paymentMethod)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    return paidOrders.length > 0 ? paidOrders[0].paymentMethod : "Cash";
  };

  // Export current order revenue and metrics as a CSV file
  const handleExportCSV = () => {
    try {
      const headers = ["Order ID", "Table Number", "Timestamp", "Status", "Payment Status", "Payment Method", "Total Amount"];
      const rows = hotelOrders.map(o => [
        `"${o.id}"`,
        `"${o.tableNumber}"`,
        `"${o.timestamp}"`,
        `"${o.status}"`,
        `"${o.paymentStatus}"`,
        `"${o.paymentMethod || "N/A"}"`,
        o.totalAmount
      ]);

      const csvContent = [
        ["--- DASHBOARD REVENUE & METRICS SUMMARY ---"],
        ["Total Sales (Completed)", `NPR ${metrics.totalRevenue}`],
        ["Orders Volume", `${metrics.totalVolume} Placed`],
        ["Average Order Value", `NPR ${metrics.avgOrder}`],
        [],
        ["--- DETAILED AUDITED ORDER LIST ---"],
        headers,
        ...rows
      ].map(e => e.join(",")).join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `revenue_report_${currentHotelId}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerNotification("Corporate CSV statement exported successfully.");
    } catch (err) {
      console.error(err);
      triggerNotification("Error exporting revenue statement.");
    }
  };

  return (
    <div className="min-h-screen bg-swiss-light text-swiss-dark selection:bg-terracotta selection:text-white antialiased flex flex-col font-sans">
      
      {/* SYSTEM META STATUS HEADER */}
      {activeRole === "SuperAdmin" && (
        <div className="bg-swiss-dark text-swiss-light py-2 px-4 text-xs font-mono flex flex-wrap justify-between items-center gap-2 border-b-4 border-terracotta">
          <div className="flex items-center gap-3">
            <span className="font-bold uppercase tracking-wider text-sand">HospitalityOS v4.1</span>
            <span className="text-swiss-gray/60">|</span>
            <span>Tenant Domain: {activeHotel ? `${activeHotel.id}.hospitalityos.net` : "resolving..."}</span>
            <span className="text-swiss-gray/60">|</span>
            <span>SaaS Service: Cloud Run Active</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${syncStatus.includes("Sync") ? "bg-amber-400" : "bg-emerald-500"}`}></span>
              {syncStatus}
            </span>
            <button 
              onClick={fetchData} 
              className="hover:text-sand flex items-center gap-1 cursor-pointer transition-colors"
              title="Force synchronization with server storage"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sync
            </button>
          </div>
        </div>
      )}

      {/* SWISS BRAND BAR */}
      <header className="border-b-4 border-swiss-dark bg-white px-6 py-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {activeRole === "SuperAdmin" ? (
          <div>
            <div className="text-xs uppercase tracking-widest font-mono text-terracotta font-bold">
              SWISS DESIGN SYSTEM • MULTI-TENANT HOSPITALITY ARCHITECTURE
            </div>
            <h1 className="text-4xl font-black uppercase tracking-tight swiss-header mt-1 text-swiss-dark flex items-center gap-2">
              HospitalityOS <span className="text-xs bg-swiss-dark text-sand px-2 py-1 font-mono tracking-normal normal-case">Enterprise SaaS</span>
            </h1>
            <p className="text-sm font-mono text-swiss-dark/70 mt-1 max-w-xl">
              Sustaining 10,000+ businesses with absolute tenant data isolation, secure role-based access, and client-side simulated localized payment integrations.
            </p>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight text-swiss-dark flex items-center gap-2 font-mono">
              HospitalityOS <span className="text-xs bg-terracotta text-white px-2.5 py-0.5 font-bold uppercase tracking-wider border border-swiss-dark">{activeRole} View</span>
            </h1>
          </div>
        )}

        {/* ACTIVE PORTAL SELECTOR */}
        <div className="bg-swiss-gray p-1 border-2 border-swiss-dark flex flex-wrap gap-1">
          <motion.button 
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setActiveRole("SuperAdmin")}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer font-bold transition-all ${
              activeRole === "SuperAdmin" ? "bg-terracotta text-white" : "hover:bg-swiss-light text-swiss-dark"
            }`}
          >
            Super Admin
          </motion.button>
          <motion.button 
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setActiveRole("HotelAdmin")}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer font-bold transition-all ${
              activeRole === "HotelAdmin" ? "bg-terracotta text-white" : "hover:bg-swiss-light text-swiss-dark"
            }`}
          >
            Hotel Admin
          </motion.button>
          <motion.button 
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setActiveRole("Kitchen")}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer font-bold transition-all ${
              activeRole === "Kitchen" ? "bg-terracotta text-white" : "hover:bg-swiss-light text-swiss-dark"
            }`}
          >
            Kitchen KDS
          </motion.button>
          <motion.button 
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setActiveRole("WaiterCashier")}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer font-bold transition-all ${
              activeRole === "WaiterCashier" ? "bg-terracotta text-white" : "hover:bg-swiss-light text-swiss-dark"
            }`}
          >
            Waiter/Cashier
          </motion.button>
          <motion.button 
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setActiveRole("Guest");
              // Find first available table if current isn't valid
              if (hotelTables.length && !hotelTables.find(t => t.id === activeGuestTableId)) {
                setActiveGuestTableId(hotelTables[0].id);
              }
            }}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer font-bold transition-all ${
              activeRole === "Guest" ? "bg-terracotta text-white" : "hover:bg-swiss-light text-swiss-dark"
            }`}
          >
            Guest Table View
          </motion.button>
        </div>
      </header>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteConfirmState && deleteConfirmState.isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="bg-white border-2 border-swiss-dark max-w-md w-full p-6 font-mono text-xs shadow-2xl"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="bg-rose-100 border border-rose-800 text-rose-800 p-2.5 shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase text-rose-800 tracking-tight mb-1">
                    Accidental Loss Prevention
                  </h4>
                  <p className="text-swiss-dark/60 uppercase text-[9px] font-bold">
                    Action Required: Confirm Removal
                  </p>
                </div>
              </div>
              
              <p className="text-swiss-dark text-xs mb-6 leading-relaxed">
                Are you absolutely sure you want to remove <span className="font-bold text-swiss-dark underline decoration-terracotta underline-offset-2">"{deleteConfirmState.itemName}"</span> from the active database menu catalog? This action will permanently delete the item and cannot be undone.
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setDeleteConfirmState(null)}
                  className="bg-swiss-light hover:bg-swiss-gray text-swiss-dark py-2.5 border border-swiss-dark font-bold uppercase text-[10px] tracking-wider transition-colors cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  onClick={() => executeDeleteMenuItem(deleteConfirmState.itemId, deleteConfirmState.itemName)}
                  className="bg-rose-800 hover:bg-rose-950 text-white py-2.5 border border-rose-950 font-bold uppercase text-[10px] tracking-wider transition-colors cursor-pointer text-center"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING ACTION NOTIFICATION */}
      <AnimatePresence>
        {showNotification && (
          <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed bottom-6 right-6 z-50 bg-swiss-dark text-swiss-light border-l-8 border-terracotta p-4 max-w-md shadow-xl flex items-start gap-3 font-mono text-xs"
          >
            <Info className="text-sand shrink-0 w-5 h-5 mt-0.5" />
            <div>
              <p className="font-bold uppercase text-sand mb-1">System Event Log</p>
              <p className="text-swiss-gray">{showNotification}</p>
            </div>
            <button onClick={() => setShowNotification(null)} className="text-swiss-gray hover:text-white cursor-pointer ml-auto">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTAINER */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">

        {/* TENANT ROUTING HEADER & AUTH RULES (For roles other than SuperAdmin or Guest) */}
        {activeRole !== "SuperAdmin" && activeRole !== "Guest" && (
          loggedInHotelId === null ? (
            /* HOTEL OPERATOR LOGIN PANEL */
            <div className="max-w-md mx-auto my-12 bg-white border-2 border-swiss-dark p-8 shadow-md animate-fadeIn">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-terracotta text-white rounded-full flex items-center justify-center mx-auto mb-3 font-black text-xl">
                  H
                </div>
                <h2 className="text-xl font-bold uppercase tracking-tight text-swiss-dark">Hotel Operator Login</h2>
                <p className="text-xs font-mono text-swiss-dark/60 mt-1">
                  Enter credentials provided by the Super Admin to access your dashboard.
                </p>
              </div>

              <form onSubmit={handleHotelLogin} className="space-y-4 font-mono text-xs">
                {loginError && (
                  <div className={`border p-3 font-bold uppercase text-[10px] ${
                    loginError.toLowerCase().includes("locked") || loginError.toLowerCase().includes("attempts")
                      ? "bg-rose-100 border-rose-600 text-rose-950 shadow-sm"
                      : "bg-rose-50 border-rose-600 text-rose-800"
                  }`}>
                    {loginError}
                    {loginError.toLowerCase().includes("locked") && (
                      <div className="mt-2 text-[9px] font-normal normal-case text-rose-800 font-sans border-t border-rose-200 pt-1.5 leading-relaxed">
                        ⚠️ Maximum of 6 failed attempts has been exceeded. This account is now locked. Please contact the platform **Super Admin** to request an account unlock or password reset.
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block font-bold mb-1 uppercase text-swiss-dark">Username</label>
                  <input 
                    type="text" 
                    required
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="e.g. yeti"
                    className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta font-bold text-sm"
                    disabled={loginLoading}
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1 uppercase text-swiss-dark">Password</label>
                  <input 
                    type="password" 
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="e.g. yeti123"
                    className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta font-bold text-sm"
                    disabled={loginLoading}
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-terracotta hover:bg-swiss-dark text-white p-3 font-bold uppercase transition-all tracking-wider cursor-pointer border-none flex items-center justify-center gap-2"
                  disabled={loginLoading}
                >
                  {loginLoading ? "Authenticating..." : "Login to Property"}
                </button>
              </form>

              <div className="mt-6 pt-4 border-t border-dashed border-swiss-gray text-[10px] font-mono text-swiss-dark/50">
                <p className="font-bold uppercase mb-1">💡 Quick-Test Demo Credentials:</p>
                <p className="mb-1">Credentials can be dynamically configured in Super Admin dashboard.</p>
                <ul className="space-y-1">
                  <li>• Yak & Yeti: <span className="text-swiss-dark font-bold bg-swiss-gray px-1">yeti</span> / <span className="text-swiss-dark font-bold bg-swiss-gray px-1">yeti123</span></li>
                  <li>• Himalayan Java: <span className="text-swiss-dark font-bold bg-swiss-gray px-1">java</span> / <span className="text-swiss-dark font-bold bg-swiss-gray px-1">java123</span></li>
                </ul>
              </div>
            </div>
          ) : (
            /* TENANT ROUTING HEADER (ONLY SHOW WHEN AUTHENTICATED) */
            <div className="bg-sand-light border-2 border-swiss-dark p-4 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase text-terracotta block font-bold">Active Subscriber Hotel</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-sm font-bold font-mono text-swiss-dark bg-white border border-swiss-dark px-3 py-1">
                      🏨 {activeHotel?.name}
                    </span>
                    <button 
                      onClick={handleHotelLogout}
                      className="text-[10px] text-rose-800 bg-rose-50 border border-rose-300 px-2 py-1 hover:bg-rose-100 hover:text-rose-950 font-mono font-bold uppercase cursor-pointer transition-all"
                    >
                      Logout
                    </button>
                  </div>
                </div>

                {/* Branch selection: only multi-branch hotel admin can select branch */}
                {activeHotel && activeHotel.branches.length > 1 && activeRole === "HotelAdmin" ? (
                  <div>
                    <span className="text-[10px] font-mono uppercase text-terracotta block font-bold">Branch</span>
                    <select 
                      value={currentBranchId} 
                      onChange={(e) => setCurrentBranchId(e.target.value)}
                      className="bg-white border border-swiss-dark text-sm font-mono p-1 mt-0.5 font-bold cursor-pointer"
                    >
                      {activeHotel.branches.map(b => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] font-mono uppercase text-terracotta block font-bold">Branch</span>
                    <span className="text-sm font-bold font-mono text-swiss-dark bg-white border border-swiss-dark px-3 py-1 inline-block mt-0.5">
                      📍 {activeBranch?.name || "Main Branch"}
                    </span>
                  </div>
                )}

                <div className="bg-white px-3 py-1 border border-swiss-dark mt-0.5">
                  <span className="text-[9px] font-mono uppercase text-swiss-dark/60 block">SaaS Package Level</span>
                  <span className="text-xs font-bold font-mono text-terracotta uppercase">{currentPlan} Plan</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase text-swiss-dark/70">Modules active:</span>
                <div className="flex flex-wrap gap-1">
                  {enabledModules?.map(mod => (
                    <span key={mod} className="text-[10px] font-mono bg-swiss-dark text-sand px-2 py-0.5">
                      {mod}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )
        )}

        {/* LOAD CONTEXT WARNING */}
        {loading ? (
          <div className="py-20 text-center font-mono text-swiss-dark">
            <RefreshCw className="animate-spin w-8 h-8 mx-auto mb-4 text-terracotta" />
            <p>Constructing full-stack SaaS isolation layers...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* 1. PORTAL: SUPER ADMIN */}
            {activeRole === "SuperAdmin" && !isSuperAdminLoggedIn && (
              <motion.div
                key="super-admin-login"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-md mx-auto my-12 bg-white border-2 border-swiss-dark p-8 shadow-md font-mono text-xs"
              >
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-swiss-dark text-sand rounded-full flex items-center justify-center mx-auto mb-3 font-black text-xl">
                    SA
                  </div>
                  <h2 className="text-xl font-bold uppercase tracking-tight text-swiss-dark">Super Admin Authorization</h2>
                  <p className="text-xs text-swiss-dark/60 mt-1">
                    Enterprise SaaS administration console. Cryptographic password challenge required.
                  </p>
                </div>

                <form onSubmit={handleSuperAdminLogin} className="space-y-4">
                  {superAdminLoginError && (
                    <div className="bg-rose-50 border border-rose-600 text-rose-800 p-3 font-bold uppercase text-[10px]">
                      {superAdminLoginError}
                    </div>
                  )}

                  <div>
                    <label className="block font-bold mb-1 uppercase text-swiss-dark">System Username</label>
                    <input 
                      type="text" 
                      required
                      value={superAdminUsername}
                      onChange={(e) => setSuperAdminUsername(e.target.value)}
                      placeholder="e.g. admin"
                      className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta font-bold text-sm"
                      disabled={superAdminLoginLoading}
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1 uppercase text-swiss-dark">System Password</label>
                    <input 
                      type="password" 
                      required
                      value={superAdminPassword}
                      onChange={(e) => setSuperAdminPassword(e.target.value)}
                      placeholder="Enter system master password"
                      className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta font-bold text-sm"
                      disabled={superAdminLoginLoading}
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-swiss-dark hover:bg-terracotta text-sand hover:text-white p-3 font-bold uppercase transition-all tracking-wider cursor-pointer border-none flex items-center justify-center gap-2"
                    disabled={superAdminLoginLoading}
                  >
                    {superAdminLoginLoading ? "Authorizing Master Console..." : "Authenticate Session"}
                  </button>
                </form>

                <div className="mt-6 pt-4 border-t border-dashed border-swiss-gray text-[10px] text-swiss-dark/50">
                  <p className="font-bold uppercase mb-1">🛡️ Cryptographic Integrity Enforced</p>
                  <p>Master credentials can be configured dynamically in the environment profile `.env` to prevent credential harvesting.</p>
                  <p className="mt-1">Default Demo Password: <span className="bg-swiss-gray px-1 text-swiss-dark font-bold">adminsecure123</span></p>
                </div>
              </motion.div>
            )}
            
            {activeRole === "SuperAdmin" && isSuperAdminLoggedIn && (
              <motion.div
                key="super-admin-dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="flex justify-end">
                  <button
                    onClick={handleSuperAdminLogout}
                    className="text-xs bg-rose-50 text-rose-800 border border-rose-300 px-3 py-1.5 hover:bg-rose-100 font-mono font-bold uppercase transition-all cursor-pointer"
                  >
                    Terminate Super Admin Session
                  </button>
                </div>

                <SuperAdminPanel
                  hotels={hotels}
                  tables={tables}
                  menuItems={menuItems}
                  newHotelForm={newHotelForm}
                  setNewHotelForm={setNewHotelForm}
                  customizerHotelId={customizerHotelId}
                  setCustomizerHotelId={setCustomizerHotelId}
                  customizerName={customizerName}
                  setCustomizerName={setCustomizerName}
                  customizerTagline={customizerTagline}
                  setCustomizerTagline={setCustomizerTagline}
                  customizerPrimary={customizerPrimary}
                  setCustomizerPrimary={setCustomizerPrimary}
                  customizerSecondary={customizerSecondary}
                  setCustomizerSecondary={setCustomizerSecondary}
                  customizerFont={customizerFont}
                  setCustomizerFont={setCustomizerFont}
                  customizerUsername={customizerUsername}
                  setCustomizerUsername={setCustomizerUsername}
                  customizerPassword={customizerPassword}
                  setCustomizerPassword={setCustomizerPassword}
                  superAdminSelectedHotelId={superAdminSelectedHotelId}
                  setSuperAdminSelectedHotelId={setSuperAdminSelectedHotelId}
                  superAdminMenuForm={superAdminMenuForm}
                  setSuperAdminMenuForm={setSuperAdminMenuForm}
                  handleOnboardHotel={handleOnboardHotel}
                  handleSaveCustomBranding={handleSaveCustomBranding}
                  handleSuperAdminAddMenuItem={handleSuperAdminAddMenuItem}
                  handleDeleteMenuItem={handleDeleteMenuItem}
                  fetchData={fetchData}
                />
              </motion.div>
            )}

            {/* 2. PORTAL: HOTEL ADMIN (OWNER/MANAGER) */}
            {activeRole === "HotelAdmin" && loggedInHotelId !== null && (
              <motion.div
                key="hotel-admin-dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <HotelAdminPanel
                  currentHotelId={currentHotelId}
                  loggedInHotelId={loggedInHotelId}
                  hasModule={hasModule}
                  metrics={metrics}
                  revenueTrendData={revenueTrendData}
                  biInsights={biInsights}
                  biLoading={biLoading}
                  handleFetchBiInsights={handleFetchBiInsights}
                  parseBiInsights={parseBiInsights}
                  hotelTables={hotelTables}
                  handleAddTable={handleAddTable}
                  newTableForm={newTableForm}
                  setNewTableForm={setNewTableForm}
                  setActiveGuestTableId={setActiveGuestTableId}
                  setActiveRole={setActiveRole}
                  triggerNotification={triggerNotification}
                  restockPrediction={restockPrediction}
                  parseRestockPrediction={parseRestockPrediction}
                  handleFetchRestockPrediction={handleFetchRestockPrediction}
                  stockItems={stockItems}
                  handleUpdateStockQuantity={handleUpdateStockQuantity}
                  rooms={rooms}
                  handleUpdateRoomStatus={handleUpdateRoomStatus}
                  handleAddMenuItem={handleAddMenuItem}
                  newMenuForm={newMenuForm}
                  setNewMenuForm={setNewMenuForm}
                  hotelMenu={hotelMenu}
                  handleDeleteMenuItem={handleDeleteMenuItem}
                  handleAddEmployee={handleAddEmployee}
                  newStaffForm={newStaffForm}
                  setNewStaffForm={setNewStaffForm}
                  employees={employees}
                  handleUpdateEmployeeAttendance={handleUpdateEmployeeAttendance}
                  handleDeleteEmployee={handleDeleteEmployee}
                  loadBalancerAutoEnabled={loadBalancerAutoEnabled}
                  handleUpdateLoadBalancerConfig={handleUpdateLoadBalancerConfig}
                  loadBalancerAlgorithm={loadBalancerAlgorithm}
                  handleTriggerRebalance={handleTriggerRebalance}
                  hotelOrders={hotelOrders}
                  menuItems={menuItems}
                  handleAssignOrderStaff={handleAssignOrderStaff}
                  loadBalancerLogs={loadBalancerLogs}
                  setLoadBalancerLogs={setLoadBalancerLogs}
                  staffAttendanceData={staffAttendanceData}
                  handleExportCSV={handleExportCSV}
                  adminActiveTab={adminActiveTab}
                  setAdminActiveTab={setAdminActiveTab}
                />
              </motion.div>
            )}

            {/* 3. PORTAL: KITCHEN STAFF (KDS) */}
            {activeRole === "Kitchen" && loggedInHotelId !== null && (
              <motion.div
                key="kitchen-kds"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <KitchenPanel
                  activeRole={activeRole}
                  loggedInHotelId={loggedInHotelId}
                  hotelOrders={hotelOrders}
                  currentHotelId={currentHotelId}
                  currentBranchId={currentBranchId}
                  employees={employees}
                  menuItems={menuItems}
                  getOrderRemainingTime={getOrderRemainingTime}
                  getOrderPrepTimeMinutes={getOrderPrepTimeMinutes}
                  handleAssignOrderStaff={handleAssignOrderStaff}
                  handleUpdateOrderStatus={handleUpdateOrderStatus}
                  triggerNotification={triggerNotification}
                  fetchData={fetchData}
                />
              </motion.div>
            )}

            {/* 4. PORTAL: WAITER & CASHIER DASHBOARD */}
            {activeRole === "WaiterCashier" && loggedInHotelId !== null && (
              <motion.div
                key="waiter-cashier"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <WaiterCashierPanel
                  activeRole={activeRole}
                  loggedInHotelId={loggedInHotelId}
                  currentHotelId={currentHotelId}
                  serviceCalls={serviceCalls}
                  handleResolveServiceCall={handleResolveServiceCall}
                  tableFilterStatus={tableFilterStatus}
                  setTableFilterStatus={setTableFilterStatus}
                  hotelTables={hotelTables}
                  hotelOrders={hotelOrders}
                  handleUpdateOrderStatus={handleUpdateOrderStatus}
                  handleUpdateOrderPayment={handleUpdateOrderPayment}
                  setReservingTable={setReservingTable}
                  reservingTable={reservingTable}
                  reservationName={reservationName}
                  setReservationName={setReservationName}
                  reservationTime={reservationTime}
                  setReservationTime={setReservationTime}
                  handleConfirmReservation={handleConfirmReservation}
                  getLastUsedPaymentMethod={getLastUsedPaymentMethod}
                  triggerNotification={triggerNotification}
                  fetchData={fetchData}
                />
              </motion.div>
            )}

            {/* 5. PORTAL: GUEST TABLE VIEW (QR SCAN INSTANT ENTRY) */}
            {activeRole === "Guest" && (
              <motion.div
                key="guest-dining"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <GuestPanel
                  activeRole={activeRole}
                  activeHotel={activeHotel}
                  activeGuestTable={activeGuestTable}
                  activeGuestTableId={activeGuestTableId}
                  handleServiceCall={handleServiceCall}
                  hasModule={hasModule}
                  guestAiQuery={guestAiQuery}
                  setGuestAiQuery={setGuestAiQuery}
                  handleAiRecommend={handleAiRecommend}
                  aiLoading={aiLoading}
                  guestAiResponse={guestAiResponse}
                  placedOrderId={placedOrderId}
                  setPlacedOrderId={setPlacedOrderId}
                  categories={categories}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  filteredMenu={filteredMenu}
                  handleAddToCart={handleAddToCart}
                  guestRightTab={guestRightTab}
                  setGuestRightTab={setGuestRightTab}
                  cart={cart}
                  setCart={setCart}
                  handleRemoveFromCart={handleRemoveFromCart}
                  customerOrderNotes={customerOrderNotes}
                  setCustomerOrderNotes={setCustomerOrderNotes}
                  paymentMethod={paymentMethod}
                  setPaymentMethod={setPaymentMethod}
                  handleCheckoutCart={handleCheckoutCart}
                  hotelOrders={hotelOrders}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t-4 border-swiss-dark bg-white py-8 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 font-mono text-xs text-swiss-dark/70">
          <div>
            <span className="font-bold text-swiss-dark">HospitalityOS • Swiss Editorial Layout Standard</span>
            <p className="mt-1 text-[10px]">Terracotta Bloom #C96A4A AND Sand Dune #EEDC82. No unrequested emojis.</p>
          </div>
          <div>
            <span>Global Multi-Tenant Sandbox • All Rights Reserved 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
