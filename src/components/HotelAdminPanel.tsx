import React from "react";
import { 
  LucideLineChart, Sparkles, Utensils, QrCode, Users, Package, Bed, 
  Download, Sliders, Check, RefreshCw, Clock, Trash2 
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { 
  ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, 
  BarChart, Bar, Legend 
} from "recharts";
import { TableQRCode } from "./TableQRCode";
import { Table, MenuItem, StockItem, Employee, Room, Order } from "../types";

interface HotelAdminPanelProps {
  currentHotelId: string;
  loggedInHotelId: string | null;
  hasModule: (moduleName: string) => boolean;
  metrics: {
    totalRevenue: number;
    totalVolume: number;
    avgOrder: number;
  };
  revenueTrendData: any[];
  biInsights: string;
  biLoading: boolean;
  handleFetchBiInsights: () => void;
  parseBiInsights: (ins: string) => any;
  hotelTables: Table[];
  handleAddTable: (e: React.FormEvent) => void;
  newTableForm: {
    number: string;
    seatingCapacity: number;
  };
  setNewTableForm: any;
  setActiveGuestTableId: (id: string) => void;
  setActiveRole: (role: string) => void;
  triggerNotification: (msg: string) => void;
  restockPrediction: string;
  parseRestockPrediction: (res: string) => any;
  handleFetchRestockPrediction: () => void;
  stockItems: StockItem[];
  handleUpdateStockQuantity: (id: string, qty: number) => void;
  rooms: Room[];
  handleUpdateRoomStatus: (id: string, status: any) => void;
  handleAddMenuItem: (e: React.FormEvent) => void;
  newMenuForm: {
    name: string;
    category: string;
    price: number;
    description: string;
    ingredients: string;
    allergens: string;
    prepTime: string;
    image?: string;
  };
  setNewMenuForm: any;
  hotelMenu: MenuItem[];
  handleDeleteMenuItem: (id: string, name: string) => void;
  handleAddEmployee: (e: React.FormEvent) => void;
  newStaffForm: {
    name: string;
    role: "Manager" | "Receptionist" | "Cashier" | "Waiter" | "Kitchen Staff" | "Housekeeping";
    schedule: string;
    attendance: "Present" | "Absent" | "On Leave";
  };
  setNewStaffForm: any;
  employees: Employee[];
  handleUpdateEmployeeAttendance: (id: string, att: any) => void;
  handleDeleteEmployee: (id: string, name: string) => void;
  loadBalancerAutoEnabled: boolean;
  handleUpdateLoadBalancerConfig: (algo: string, enabled: boolean) => void;
  loadBalancerAlgorithm: string;
  handleTriggerRebalance: () => void;
  hotelOrders: Order[];
  menuItems: MenuItem[];
  handleAssignOrderStaff: (orderId: string, empId: string, empName: string) => void;
  loadBalancerLogs: string[];
  setLoadBalancerLogs: any;
  staffAttendanceData: any[];
  handleExportCSV: () => void;
  adminActiveTab: string;
  setAdminActiveTab: (tab: string) => void;
}

export function HotelAdminPanel({
  currentHotelId,
  loggedInHotelId,
  hasModule,
  metrics,
  revenueTrendData,
  biInsights,
  biLoading,
  handleFetchBiInsights,
  parseBiInsights,
  hotelTables,
  handleAddTable,
  newTableForm,
  setNewTableForm,
  setActiveGuestTableId,
  setActiveRole,
  triggerNotification,
  restockPrediction,
  parseRestockPrediction,
  handleFetchRestockPrediction,
  stockItems,
  handleUpdateStockQuantity,
  rooms,
  handleUpdateRoomStatus,
  handleAddMenuItem,
  newMenuForm,
  setNewMenuForm,
  hotelMenu,
  handleDeleteMenuItem,
  handleAddEmployee,
  newStaffForm,
  setNewStaffForm,
  employees,
  handleUpdateEmployeeAttendance,
  handleDeleteEmployee,
  loadBalancerAutoEnabled,
  handleUpdateLoadBalancerConfig,
  loadBalancerAlgorithm,
  handleTriggerRebalance,
  hotelOrders,
  menuItems,
  handleAssignOrderStaff,
  loadBalancerLogs,
  setLoadBalancerLogs,
  staffAttendanceData,
  handleExportCSV,
  adminActiveTab,
  setAdminActiveTab,
}: HotelAdminPanelProps) {
  if (loggedInHotelId === null) return null;

  return (
    <div className="space-y-8 animate-fadeIn" id="hotel-admin-panel">
      <div className="border-b-2 border-swiss-dark pb-2 flex flex-col md:flex-row justify-between items-start md:items-end gap-2">
        <div>
          <h2 className="text-2xl font-black uppercase swiss-header text-terracotta">Hotel Operations Hub</h2>
          <p className="text-sm font-mono text-swiss-dark/70">Secure dashboard to manage branches, menus, QR tables, analytics, and check AI business metrics.</p>
        </div>
        <div className="flex flex-col sm:items-end gap-2 text-left sm:text-right">
          <div className="text-xs font-mono text-swiss-dark/60">
            SaaS Host ID: <span className="font-bold text-swiss-dark">{currentHotelId}</span>
          </div>
          {hasModule("Reports") && (
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-950 text-white font-mono font-bold uppercase text-[10px] tracking-wider transition-colors cursor-pointer border border-emerald-950 shadow-sm"
            >
              <Download className="w-3 h-3" />
              Export Revenue CSV
            </button>
          )}
        </div>
      </div>

      {/* 🧭 HOTEL ADMIN PORTAL NAVIGATION BAR */}
      <div className="bg-swiss-gray p-1 border-2 border-swiss-dark flex flex-wrap gap-1 font-mono text-xs mb-6">
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setAdminActiveTab("analytics")}
          className={`px-3 py-2 uppercase tracking-tight font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
            adminActiveTab === "analytics" ? "bg-swiss-dark text-white" : "bg-white hover:bg-swiss-light text-swiss-dark border border-swiss-dark/20"
          }`}
        >
          <LucideLineChart className="w-3.5 h-3.5" />
          📊 Analytics & AI
        </motion.button>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setAdminActiveTab("menu")}
          className={`px-3 py-2 uppercase tracking-tight font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
            adminActiveTab === "menu" ? "bg-swiss-dark text-white" : "bg-white hover:bg-swiss-light text-swiss-dark border border-swiss-dark/20"
          }`}
        >
          <Utensils className="w-3.5 h-3.5" />
          🍽️ Menu Catalog
        </motion.button>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setAdminActiveTab("tables")}
          className={`px-3 py-2 uppercase tracking-tight font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
            adminActiveTab === "tables" ? "bg-swiss-dark text-white" : "bg-white hover:bg-swiss-light text-swiss-dark border border-swiss-dark/20"
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          📋 QR Tables Map
        </motion.button>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setAdminActiveTab("staff")}
          className={`px-3 py-2 uppercase tracking-tight font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
            adminActiveTab === "staff" ? "bg-swiss-dark text-white" : "bg-white hover:bg-swiss-light text-swiss-dark border border-swiss-dark/20"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          🧑‍🍳 Staffing & Routing
        </motion.button>
        <motion.button
          whileHover={hasModule("Inventory") ? { y: -1 } : {}}
          whileTap={hasModule("Inventory") ? { scale: 0.98 } : {}}
          onClick={() => {
            if (hasModule("Inventory")) {
              setAdminActiveTab("inventory");
            } else {
              triggerNotification("Raw Material Inventory module requires Professional or Enterprise plan.");
            }
          }}
          className={`px-3 py-2 uppercase tracking-tight font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
            !hasModule("Inventory") ? "opacity-50 cursor-not-allowed bg-neutral-100 text-neutral-400 border border-neutral-300" :
            adminActiveTab === "inventory" ? "bg-swiss-dark text-white" : "bg-white hover:bg-swiss-light text-swiss-dark border border-swiss-dark/20"
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          📦 Inventory & AI Restock {!hasModule("Inventory") && "🔒"}
        </motion.button>
        <motion.button
          whileHover={hasModule("Hotel Rooms") ? { y: -1 } : {}}
          whileTap={hasModule("Hotel Rooms") ? { scale: 0.98 } : {}}
          onClick={() => {
            if (hasModule("Hotel Rooms")) {
              setAdminActiveTab("rooms");
            } else {
              triggerNotification("Hotel Rooms Operations module requires Enterprise plan.");
            }
          }}
          className={`px-3 py-2 uppercase tracking-tight font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
            !hasModule("Hotel Rooms") ? "opacity-50 cursor-not-allowed bg-neutral-100 text-neutral-400 border border-neutral-300" :
            adminActiveTab === "rooms" ? "bg-swiss-dark text-white" : "bg-white hover:bg-swiss-light text-swiss-dark border border-swiss-dark/20"
          }`}
        >
          <Bed className="w-3.5 h-3.5" />
          🏨 Rooms & Cleaning {!hasModule("Hotel Rooms") && "🔒"}
        </motion.button>
      </div>

      {/* SWISS GRID ANALYTICS */}
      {adminActiveTab === "analytics" && (
        <div className="space-y-6 animate-fadeIn">
          {hasModule("Reports") && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
              <div className="bg-white border-2 border-swiss-dark p-5">
                <span className="text-xs text-swiss-dark/60 block uppercase font-bold">Total Sales (Completed)</span>
                <span className="text-3xl font-black text-terracotta">NPR {metrics.totalRevenue}</span>
                <span className="text-[10px] text-swiss-dark/50 block mt-1">Real-time isolation active</span>
              </div>
              <div className="bg-white border-2 border-swiss-dark p-5">
                <span className="text-xs text-swiss-dark/60 block uppercase font-bold">Orders Volume</span>
                <span className="text-3xl font-black text-swiss-dark">{metrics.totalVolume} Placed</span>
                <span className="text-[10px] text-swiss-dark/50 block mt-1">Live from tables and cashier</span>
              </div>
              <div className="bg-white border-2 border-swiss-dark p-5">
                <span className="text-xs text-swiss-dark/60 block uppercase font-bold">Average Order Value</span>
                <span className="text-3xl font-black text-swiss-dark">NPR {metrics.avgOrder}</span>
                <span className="text-[10px] text-swiss-dark/50 block mt-1">Consistent upselling analytics</span>
              </div>
            </div>
          )}

          {/* REVENUE TREND VISUALIZATION (RECHARTS) */}
          {hasModule("Reports") && (
            <div className="bg-white border-2 border-swiss-dark p-6 font-mono">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-swiss-dark">
                <h3 className="text-sm font-bold uppercase text-swiss-dark flex items-center gap-2">
                  <LucideLineChart className="w-4 h-4 text-terracotta" />
                  7-Day Revenue Trend Analysis
                </h3>
                <span className="text-[10px] bg-swiss-light border border-swiss-dark px-2 py-0.5 text-swiss-dark font-bold">
                  LIVE REVENUE ANALYTICS
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={revenueTrendData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C96A4A" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#C96A4A" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis
                      dataKey="label"
                      stroke="#1E1E1E"
                      fontSize={10}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#1E1E1E"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `NPR ${value}`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FDFBF7",
                        border: "2px solid #1E1E1E",
                        borderRadius: "0px",
                        fontFamily: "monospace",
                        fontSize: "11px",
                      }}
                      formatter={(value) => [`NPR ${value}`, "Revenue"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#C96A4A"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#revenueGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 text-[10px] text-swiss-dark/60 text-right">
                Hover over data points to review daily transactions and gross earnings.
              </div>
            </div>
          )}

          {/* EXECUTIVE AI BUSINESS INTELLIGENCE (PROFESSIONAL/ENTERPRISE ONLY) */}
          {hasModule("AI Assistant") && (
            <div className="bg-sand-light border-2 border-swiss-dark p-6 font-mono">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-swiss-dark">
                <h4 className="text-sm font-bold uppercase text-terracotta flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-terracotta" />
                  AI Executive Business Analyst
                </h4>
                <button 
                  onClick={handleFetchBiInsights}
                  disabled={biLoading}
                  className="px-3 py-1.5 bg-swiss-dark hover:bg-terracotta text-white font-bold uppercase text-xs cursor-pointer disabled:opacity-50 transition-colors border border-swiss-dark shadow-sm"
                >
                  {biLoading ? "Analyzing..." : "Analyze Performance & Trends"}
                </button>
              </div>

              {biInsights ? (
                (() => {
                  const parsed = parseBiInsights(biInsights);
                  if (parsed) {
                    return (
                      <div className="space-y-4">
                        <div className="bg-white border border-swiss-dark p-3.5">
                          <span className="text-[10px] text-terracotta font-bold uppercase tracking-wider block mb-1">Executive Summary:</span>
                          <p className="text-xs text-swiss-dark leading-relaxed">{parsed.executiveSummary}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {parsed.insights.map((ins: any, idx: number) => (
                            <div key={idx} className="bg-white border border-swiss-dark p-4 flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-start gap-1.5 mb-2">
                                  <span className={`text-[9px] font-bold px-1.5 py-0.5 border border-swiss-dark uppercase ${
                                    ins.category === "REVENUE" ? "bg-emerald-50 text-emerald-800" :
                                    ins.category === "INVENTORY" ? "bg-rose-50 text-rose-800" :
                                    ins.category === "CUSTOMER" ? "bg-blue-50 text-blue-800" : "bg-amber-50 text-amber-800"
                                  }`}>
                                    {ins.category}
                                  </span>
                                  <span className="text-[10px] text-swiss-dark/70 font-bold">{ins.metric}</span>
                                </div>
                                <h5 className="text-xs font-black uppercase text-swiss-dark mb-1">{ins.title}</h5>
                                <p className="text-[11px] text-swiss-dark/80 leading-relaxed mb-3">{ins.description}</p>
                              </div>
                              <div className="bg-swiss-light border-t border-swiss-dark -mx-4 -mb-4 p-3 mt-auto">
                                <span className="text-[9px] font-black uppercase text-terracotta block mb-0.5">Swiss Recommendation:</span>
                                <p className="text-[10px] text-swiss-dark font-medium leading-relaxed">{ins.action}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div className="text-xs leading-relaxed text-swiss-dark space-y-2 whitespace-pre-line">
                      {biInsights}
                    </div>
                  );
                })()
              ) : (
                <p className="text-xs text-swiss-dark/60 font-sans">
                  Click analyze to dynamically evaluate order volumes, peak hours, inventory levels, and customer ratings using the server-side Gemini intelligence engine.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* QR CODE GENERATOR & ACTIVE TABLES */}
      {adminActiveTab === "tables" && (
        <div className="bg-white border-2 border-swiss-dark p-6 animate-fadeIn">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-swiss-dark">
            <h3 className="text-lg font-bold uppercase tracking-tight">QR Code Table System</h3>
            <span className="text-xs bg-swiss-light px-2 py-0.5 font-mono border border-swiss-dark">{hotelTables.length} Tables Registered</span>
          </div>

          <form onSubmit={handleAddTable} className="grid grid-cols-3 gap-2 mb-6 font-mono text-xs">
            <div>
              <label className="block font-bold mb-1 uppercase">Table Number</label>
              <input 
                type="text" 
                required
                value={newTableForm.number}
                onChange={(e) => setNewTableForm({ ...newTableForm, number: e.target.value })}
                placeholder="e.g. 12"
                className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 uppercase">Capacity</label>
              <input 
                type="number" 
                required
                value={newTableForm.seatingCapacity}
                onChange={(e) => setNewTableForm({ ...newTableForm, seatingCapacity: Number(e.target.value) })}
                placeholder="e.g. 4"
                className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <button 
                type="submit"
                className="w-full bg-terracotta hover:bg-swiss-dark text-white p-2 font-bold uppercase cursor-pointer"
              >
                Generate QR
              </button>
            </div>
          </form>

          {/* QR CODES LIST */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {hotelTables.map(t => (
              <TableQRCode 
                key={t.id}
                table={t}
                onScanSimulate={(tableId) => {
                  setActiveGuestTableId(tableId);
                  setActiveRole("Guest");
                  triggerNotification(`Table ${t.number} scanned. Connecting guest session...`);
                }}
                triggerNotification={triggerNotification}
              />
            ))}
          </div>
        </div>
      )}

      {/* PRODUCTS CATALOG & INVENTORY */}
      {adminActiveTab === "inventory" && hasModule("Inventory") && (
        <div className="bg-white border-2 border-swiss-dark p-6 animate-fadeIn">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-swiss-dark">
            <h3 className="text-lg font-bold uppercase tracking-tight">Kitchen Raw Material Inventory</h3>
            <button 
              onClick={handleFetchRestockPrediction}
              className="text-xs bg-swiss-dark hover:bg-terracotta text-white px-2 py-1 uppercase font-mono cursor-pointer"
            >
              AI Restock Predictor
            </button>
          </div>

          {restockPrediction && (
            (() => {
              const parsed = parseRestockPrediction(restockPrediction);
              if (parsed) {
                return (
                  <div className="bg-sand-light border border-swiss-dark p-4 mb-4 font-mono text-[10px] text-swiss-dark">
                    <span className="font-bold text-terracotta uppercase block mb-2 tracking-wider">
                      📊 {parsed.reportTitle || "AI Logistics Prediction Report"}
                    </span>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-swiss-dark bg-white">
                        <thead>
                          <tr className="bg-swiss-dark text-white uppercase text-[9px] tracking-wider">
                            <th className="border border-swiss-dark p-1.5 text-left">Item</th>
                            <th className="border border-swiss-dark p-1.5 text-center">Stock</th>
                            <th className="border border-swiss-dark p-1.5 text-center">Risk</th>
                            <th className="border border-swiss-dark p-1.5 text-center">Reorder</th>
                          </tr>
                        </thead>
                        <tbody>
                          {parsed.predictions.map((p: any, idx: number) => (
                            <tr key={idx} className="hover:bg-swiss-light transition-colors text-[9px]">
                              <td className="border border-swiss-dark p-1.5 font-bold">{p.itemName}</td>
                              <td className="border border-swiss-dark p-1.5 text-center text-swiss-dark/70">{p.currentQuantity}</td>
                              <td className="border border-swiss-dark p-1.5 text-center">
                                <span className={`px-1.5 py-0.5 border text-[8px] font-bold ${
                                  p.depletionRisk === "HIGH" ? "bg-rose-100 text-rose-800 border-rose-800" :
                                  p.depletionRisk === "MEDIUM" ? "bg-amber-100 text-amber-800 border-amber-800" :
                                  "bg-emerald-100 text-emerald-800 border-emerald-800"
                                }`}>
                                  {p.depletionRisk}
                                </span>
                              </td>
                              <td className="border border-swiss-dark p-1.5 text-center font-bold text-terracotta">{p.recommendedOrder}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              }
              return (
                <div className="bg-sand-light border border-swiss-dark p-3 mb-4 font-mono text-[10px] text-swiss-dark leading-relaxed">
                  <span className="font-bold text-terracotta uppercase block mb-1">AI Logistics Prediction Report:</span>
                  {restockPrediction}
                </div>
              );
            })()
          )}

          <div className="space-y-3 font-mono text-xs max-h-96 overflow-y-auto pr-1">
            {stockItems.filter(s => s.hotelId === currentHotelId).map(s => {
              const isLow = s.quantity <= s.minLevel;
              return (
                <div key={s.id} className="border border-swiss-dark p-3 flex justify-between items-center bg-swiss-light">
                  <div>
                    <div className="font-bold flex items-center gap-1.5">
                      {s.name}
                      {isLow && <span className="bg-rose-100 text-rose-800 text-[8px] px-1 font-bold border border-rose-800">LOW STOCK</span>}
                    </div>
                    <div className="text-[10px] text-swiss-dark/60 mt-1">Supplier: {s.supplier}</div>
                    <div className="text-[10px] text-swiss-dark/60">Expiry: {s.expiryDate}</div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm block">{s.quantity} {s.unit}</span>
                    <div className="flex gap-1 mt-1 justify-end">
                      <button 
                        onClick={() => handleUpdateStockQuantity(s.id, s.quantity + 5)}
                        className="px-1.5 py-0.5 bg-swiss-dark text-white text-[10px] cursor-pointer"
                      >
                        +5
                      </button>
                      <button 
                        onClick={() => handleUpdateStockQuantity(s.id, Math.max(0, s.quantity - 5))}
                        className="px-1.5 py-0.5 bg-swiss-dark text-white text-[10px] cursor-pointer"
                      >
                        -5
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* HOTEL ROOMS & RESERVATIONS (ENTERPRISE PLAN ONLY) */}
      {adminActiveTab === "rooms" && hasModule("Hotel Rooms") && (
        <div className="bg-white border-2 border-swiss-dark p-6 animate-fadeIn">
          <h3 className="text-lg font-bold uppercase tracking-tight mb-4 pb-2 border-b border-swiss-dark">
            Rooms & Housekeeping Operations (Enterprise Module)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
            {rooms.filter(r => r.hotelId === currentHotelId).map(room => (
              <div key={room.id} className="border border-swiss-dark p-4 bg-swiss-light">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-sm">Room {room.number}</span>
                  <span className="text-[10px] bg-swiss-dark text-sand px-1.5 py-0.5">{room.type}</span>
                </div>
                
                <div className="space-y-1 mb-3">
                  <div className="flex justify-between">
                    <span className="text-swiss-dark/60">Rate:</span>
                    <span className="font-bold">NPR {room.price}/night</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-swiss-dark/60">Status:</span>
                    <span className={`font-bold ${
                      room.status === "Available" ? "text-emerald-600" :
                      room.status === "Occupied" ? "text-blue-600" :
                      room.status === "Cleaning" ? "text-amber-600" : "text-rose-600"
                    }`}>{room.status}</span>
                  </div>
                  {room.guestName && (
                    <div className="border-t border-swiss-gray pt-1 mt-1">
                      <span className="text-swiss-dark/60 block text-[9px] uppercase font-bold">Registered Guest</span>
                      <span className="font-bold block text-[10px] text-swiss-dark">{room.guestName}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1 pt-2 border-t border-swiss-dark">
                  <button 
                    onClick={() => handleUpdateRoomStatus(room.id, "Available")}
                    className="px-1 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[9px] font-bold uppercase cursor-pointer text-center"
                  >
                    Ready
                  </button>
                  <button 
                    onClick={() => handleUpdateRoomStatus(room.id, "Cleaning")}
                    className="px-1 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 text-[9px] font-bold uppercase cursor-pointer text-center"
                  >
                    Clean
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD MENU ITEMS FORM */}
      {adminActiveTab === "menu" && (
        <>
          <div className="bg-white border-2 border-swiss-dark p-6">
            <h3 className="text-lg font-bold uppercase tracking-tight mb-4 pb-2 border-b border-swiss-dark">Add New Dish to Menu Catalog</h3>
            <form onSubmit={handleAddMenuItem} className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs">
              <div>
                <label className="block font-bold mb-1 uppercase">Dish Name</label>
                <input 
                  type="text" 
                  required
                  value={newMenuForm.name}
                  onChange={(e) => setNewMenuForm({ ...newMenuForm, name: e.target.value })}
                  placeholder="e.g. Steam Pork Momo"
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 uppercase">Category</label>
                <select 
                  value={newMenuForm.category}
                  onChange={(e) => setNewMenuForm({ ...newMenuForm, category: e.target.value })}
                  className="w-full bg-white border border-swiss-dark p-2"
                >
                  <option value="Momo & Dumplings">Momo & Dumplings</option>
                  <option value="Traditional Meals">Traditional Meals</option>
                  <option value="Starters">Starters</option>
                  <option value="Beverages">Beverages</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1 uppercase">Price (NPR)</label>
                <input 
                  type="number" 
                  required
                  value={newMenuForm.price}
                  onChange={(e) => setNewMenuForm({ ...newMenuForm, price: Number(e.target.value) })}
                  placeholder="e.g. 350"
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 uppercase">Prep Time</label>
                <input 
                  type="text" 
                  value={newMenuForm.prepTime}
                  onChange={(e) => setNewMenuForm({ ...newMenuForm, prepTime: e.target.value })}
                  placeholder="e.g. 15 min"
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold mb-1 uppercase">Description</label>
                <input 
                  type="text" 
                  value={newMenuForm.description}
                  onChange={(e) => setNewMenuForm({ ...newMenuForm, description: e.target.value })}
                  placeholder="Detailed flavor profile, spicy level, serving description..."
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 uppercase">Ingredients (comma sep)</label>
                <input 
                  type="text" 
                  value={newMenuForm.ingredients}
                  onChange={(e) => setNewMenuForm({ ...newMenuForm, ingredients: e.target.value })}
                  placeholder="Pork, Flour, Garlic, Herbs"
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 uppercase">Allergens (comma sep)</label>
                <input 
                  type="text" 
                  value={newMenuForm.allergens}
                  onChange={(e) => setNewMenuForm({ ...newMenuForm, allergens: e.target.value })}
                  placeholder="Gluten, Dairy"
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 uppercase">Dish Image URL</label>
                <input 
                  type="text" 
                  value={newMenuForm.image || ""}
                  onChange={(e) => setNewMenuForm({ ...newMenuForm, image: e.target.value })}
                  placeholder="e.g. https://images.unsplash.com/photo-..."
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div className="md:col-span-4 pt-2">
                <button 
                  type="submit"
                  className="w-full bg-terracotta hover:bg-swiss-dark text-white p-3 font-bold uppercase cursor-pointer"
                >
                  Publish Dish to Menu Catalog
                </button>
              </div>
            </form>
          </div>

          {/* MENU CATALOG LIST & REMOVALS */}
          <div className="bg-white border-2 border-swiss-dark p-6">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-swiss-dark">
              <h3 className="text-lg font-bold uppercase tracking-tight">Active Menu Catalog</h3>
              <span className="text-xs bg-swiss-light px-2 py-0.5 font-mono border border-swiss-dark">
                {hotelMenu.length} Dishes Published
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {hotelMenu.map(item => (
                <div key={item.id} className="border border-swiss-dark bg-swiss-light font-mono text-xs flex flex-col justify-between p-3 hover:shadow-sm transition-shadow">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <span className="font-bold text-swiss-dark text-sm leading-tight">{item.name}</span>
                      <span className="bg-white px-2 py-0.5 border border-swiss-dark text-[9px] font-bold uppercase shrink-0">
                        NPR {item.price}
                      </span>
                    </div>
                    <div className="text-[10px] text-terracotta uppercase font-bold mb-2">
                      {item.category}
                    </div>
                    {item.description && (
                      <p className="text-swiss-dark/70 text-[11px] mb-2 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5 text-[10px] text-swiss-dark/60 mt-2">
                      <span>⏱️ {item.prepTime}</span>
                      {item.ingredients && item.ingredients.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="truncate max-w-[150px]">🥕 {item.ingredients.join(", ")}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 pt-2 border-t border-swiss-gray flex justify-end">
                    <button
                      onClick={() => handleDeleteMenuItem(item.id, item.name)}
                      className="bg-rose-100 hover:bg-rose-800 hover:text-white text-rose-800 text-[10px] font-bold uppercase px-3 py-1.5 transition-colors flex items-center gap-1 cursor-pointer border border-rose-800"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove Dish
                    </button>
                  </div>
                </div>
              ))}
              {hotelMenu.length === 0 && (
                <div className="col-span-full border border-dashed border-swiss-dark p-6 text-center text-swiss-dark/60">
                  No dishes configured in catalog yet. Publish your first dish above!
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 4. STAFFING & DYNAMIC LOAD BALANCING TAB */}
      {adminActiveTab === "staff" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* REGISTER NEW STAFF MEMBER */}
            <div className="bg-white border-2 border-swiss-dark p-6 font-mono text-xs">
              <h3 className="text-base font-bold uppercase tracking-tight mb-4 pb-2 border-b border-swiss-dark">
                Register New Staff Member
              </h3>
              <form onSubmit={handleAddEmployee} className="space-y-4">
                <div>
                  <label className="block font-bold mb-1 uppercase">Employee Name</label>
                  <input 
                    type="text" 
                    required
                    value={newStaffForm.name}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
                    placeholder="e.g. Milan Shrestha"
                    className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 uppercase">Role / Responsibility</label>
                  <select 
                    value={newStaffForm.role}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, role: e.target.value as any })}
                    className="w-full bg-white border border-swiss-dark p-2"
                  >
                    <option value="Kitchen Staff">🧑‍🍳 Kitchen Staff</option>
                    <option value="Waiter">🏃 Waiter / Server</option>
                    <option value="Cashier">💵 Cashier / Accountant</option>
                    <option value="Manager">👔 Operations Manager</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1 uppercase">Duty Schedule</label>
                  <input 
                    type="text" 
                    required
                    value={newStaffForm.schedule}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, schedule: e.target.value })}
                    placeholder="e.g. 09:00 - 18:00"
                    className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 uppercase">Initial Attendance</label>
                  <select 
                    value={newStaffForm.attendance}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, attendance: e.target.value as any })}
                    className="w-full bg-white border border-swiss-dark p-2"
                  >
                    <option value="Present">🟢 Present & Available</option>
                    <option value="Absent">🔴 Absent</option>
                    <option value="On Leave">🟡 On Leave</option>
                  </select>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-terracotta hover:bg-swiss-dark text-white p-3 font-bold uppercase cursor-pointer text-[10px]"
                >
                  Add Staff Member
                </button>
              </form>
            </div>

            {/* ACTIVE STAFF REGISTRY DATABASE TABLE */}
            <div className="lg:col-span-2 bg-white border-2 border-swiss-dark p-6 font-mono text-xs">
              <h3 className="text-base font-bold uppercase tracking-tight mb-4 pb-2 border-b border-swiss-dark">
                Active Staff Operations Ledger
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-swiss-dark bg-white text-[11px]">
                  <thead>
                    <tr className="bg-swiss-dark text-white uppercase text-[9px] tracking-wider">
                      <th className="border border-swiss-dark p-2 text-left">Staff Name</th>
                      <th className="border border-swiss-dark p-2 text-left">Role</th>
                      <th className="border border-swiss-dark p-2 text-center">Schedule</th>
                      <th className="border border-swiss-dark p-2 text-center">Attendance Status</th>
                      <th className="border border-swiss-dark p-2 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees
                      .filter(e => e.hotelId === currentHotelId)
                      .map((emp) => (
                        <tr key={emp.id} className="hover:bg-swiss-light transition-colors">
                          <td className="border border-swiss-dark p-2 font-bold text-swiss-dark">{emp.name}</td>
                          <td className="border border-swiss-dark p-2 font-medium text-swiss-dark/70">{emp.role}</td>
                          <td className="border border-swiss-dark p-2 text-center text-swiss-dark/60">{emp.schedule || "10:00 - 22:00"}</td>
                          <td className="border border-swiss-dark p-2 text-center">
                            <select
                              value={emp.attendance}
                              onChange={(e) => handleUpdateEmployeeAttendance(emp.id, e.target.value as any)}
                              className={`text-[10px] font-bold border p-1 focus:outline-none cursor-pointer mx-auto ${
                                emp.attendance === "Present" 
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-400" 
                                  : emp.attendance === "Absent"
                                  ? "bg-rose-50 text-rose-800 border-rose-300"
                                  : "bg-amber-50 text-amber-800 border-amber-400"
                              }`}
                            >
                              <option value="Present">🟢 Present</option>
                              <option value="Absent">🔴 Absent</option>
                              <option value="On Leave">🟡 On Leave</option>
                            </select>
                          </td>
                          <td className="border border-swiss-dark p-2 text-center">
                            <button
                              onClick={() => handleDeleteEmployee(emp.id, emp.name)}
                              className="bg-rose-50 hover:bg-rose-800 hover:text-white text-rose-800 border border-rose-800 px-2 py-1 text-[9px] font-bold uppercase cursor-pointer"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    {employees.filter(e => e.hotelId === currentHotelId).length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-swiss-dark/50 italic bg-swiss-light">
                          No staff currently registered for this hotel.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* DYNAMIC ORDER LOAD BALANCING CENTER */}
          <div className="bg-white border-2 border-swiss-dark p-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-swiss-dark">
              <div>
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-terracotta" />
                  <h3 className="text-base font-black uppercase tracking-tight">Order Load Balancing Control Center</h3>
                </div>
                <p className="text-xs font-mono text-swiss-dark/70 mt-1">
                  Configure dynamic routing algorithms, monitor real-time kitchen staff workloads, and optimize culinary throughput.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer bg-swiss-light px-3 py-2 border border-swiss-dark text-xs font-mono font-bold select-none">
                  <input
                    type="checkbox"
                    checked={loadBalancerAutoEnabled}
                    onChange={(e) => handleUpdateLoadBalancerConfig(loadBalancerAlgorithm, e.target.checked)}
                    className="accent-terracotta cursor-pointer"
                  />
                  <span>AUTO ROUTING ENGINE</span>
                  <span className={`inline-block w-2.5 h-2.5 rounded-full ${loadBalancerAutoEnabled ? "bg-emerald-500 animate-pulse" : "bg-neutral-400"}`}></span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* LEFT PANEL: CONFIG & ACTIONS */}
              <div className="space-y-4">
                <span className="text-[10px] font-mono font-bold uppercase text-swiss-dark/60 block tracking-wider">Dynamic Balancing Mode</span>
                <div className="space-y-2 font-mono text-xs">
                  {[
                    { id: "RoundRobin", title: "🔄 Round Robin", desc: "Allocates incoming orders sequentially across present staff." },
                    { id: "LeastWorkload", title: "⚖️ Least Workload", desc: "Directs orders to staff with lowest count of active orders." },
                    { id: "QueueDepth", title: "⏱️ Queue Depth (Min Prep)", desc: "Directs orders to staff with least combined preparation time queue." },
                    { id: "Manual", title: "✍️ Manual Overrides", desc: "No auto-allocation; relies entirely on manual staff assignment." }
                  ].map((algo) => (
                    <div
                      key={algo.id}
                      onClick={() => handleUpdateLoadBalancerConfig(algo.id, loadBalancerAutoEnabled)}
                      className={`p-3 border-2 cursor-pointer transition-all ${
                        loadBalancerAlgorithm === algo.id 
                          ? "border-swiss-dark bg-sand-light" 
                          : "border-swiss-gray bg-swiss-light hover:border-swiss-dark/50"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold">{algo.title}</span>
                        {loadBalancerAlgorithm === algo.id && <Check className="w-4 h-4 text-terracotta" />}
                      </div>
                      <p className="text-[10px] text-swiss-dark/60 mt-1 leading-normal">{algo.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleTriggerRebalance}
                    className="w-full bg-swiss-dark hover:bg-terracotta text-white font-bold uppercase p-3 text-xs tracking-wider cursor-pointer flex items-center justify-center gap-2 border border-swiss-dark transition-all"
                  >
                    <RefreshCw className="w-4 h-4" />
                    ⚡ Force Queue Re-Balance
                  </button>
                </div>
              </div>

              {/* STAFF WORKLOAD HUD */}
              <div className="lg:col-span-2 space-y-4">
                <span className="text-[10px] font-mono font-bold uppercase text-swiss-dark/60 block tracking-wider">Real-time Staff Workloads (Present Only)</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {employees
                    .filter(e => e.hotelId === currentHotelId && (e.role === "Kitchen Staff" || e.role === "Waiter") && e.attendance === "Present")
                    .map(emp => {
                      const activeEmpOrders = hotelOrders.filter(
                        o => o.assignedStaffId === emp.id && 
                             o.status !== "Completed" && 
                             o.status !== "Cancelled"
                      );
                      const activeCount = activeEmpOrders.length;
                      
                      let totalQueueMinutes = 0;
                      activeEmpOrders.forEach(o => {
                        let maxPrep = 10;
                        o.items.forEach(item => {
                          const mItem = menuItems.find(m => m.id === item.menuItemId);
                          const rawPrep = mItem?.prepTime || "10 min";
                          const matched = rawPrep.match(/\d+/);
                          if (matched) {
                            const mins = parseInt(matched[0], 10);
                            if (mins > maxPrep) maxPrep = mins;
                          }
                        });
                        totalQueueMinutes += maxPrep;
                      });

                      let loadText = "Idle / Available";
                      let loadBg = "bg-emerald-100 text-emerald-800 border-emerald-300";
                      let barColor = "bg-emerald-500";
                      let loadPercent = Math.min((activeCount / 4) * 100, 100);

                      if (activeCount === 1) {
                        loadText = "Optimal";
                        loadBg = "bg-blue-100 text-blue-800 border-blue-300";
                        barColor = "bg-blue-500";
                      } else if (activeCount === 2) {
                        loadText = "Moderate Busy";
                        loadBg = "bg-amber-100 text-amber-800 border-amber-300";
                        barColor = "bg-amber-500";
                      } else if (activeCount >= 3) {
                        loadText = "🔥 Overloaded";
                        loadBg = "bg-rose-100 text-rose-800 border-rose-300 animate-pulse";
                        barColor = "bg-rose-500";
                      }

                      return (
                        <div key={emp.id} className="border border-swiss-dark p-4 bg-swiss-light font-mono text-xs flex flex-col justify-between space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="font-bold text-sm block leading-tight">{emp.name}</span>
                              <span className="text-[10px] text-swiss-dark/60">{emp.role} • {emp.schedule || "11:00 - 22:00"}</span>
                            </div>
                            <span className="bg-emerald-600 text-white font-mono text-[9px] uppercase px-1.5 py-0.5 font-bold">PRESENT</span>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="font-bold">Active Load: {activeCount} Orders</span>
                              <span className="font-bold">{totalQueueMinutes} min queue</span>
                            </div>
                            
                            <div className="w-full bg-swiss-gray h-2.5 border border-swiss-dark overflow-hidden">
                              <div className={`${barColor} h-full transition-all duration-500`} style={{ width: `${loadPercent || 5}%` }}></div>
                            </div>

                            <div className="flex justify-between items-center pt-1">
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 border uppercase ${loadBg}`}>
                                {loadText}
                              </span>
                              <span className="text-[9px] text-swiss-dark/50">Capacity: 4 max</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  {employees.filter(e => e.hotelId === currentHotelId && (e.role === "Kitchen Staff" || e.role === "Waiter") && e.attendance === "Present").length === 0 && (
                    <div className="col-span-full py-12 text-center border border-dashed border-swiss-dark/30 text-swiss-dark/50 bg-neutral-50 font-mono text-xs italic">
                      No employees are currently marked Present. Route operations are halted.
                    </div>
                  )}
                </div>

                {/* Dynamic balancing logs panel */}
                {loadBalancerLogs.length > 0 && (
                  <div className="border border-swiss-dark bg-swiss-dark text-emerald-400 p-3 font-mono text-[10px] h-32 overflow-y-auto space-y-1 rounded-sm animate-fadeIn">
                    <div className="flex justify-between border-b border-emerald-900 pb-1 mb-1 text-emerald-500 font-bold uppercase font-mono">
                      <span>🤖 ROUTING DECISION SYSTEM AUDIT LOG</span>
                      <span onClick={() => setLoadBalancerLogs([])} className="cursor-pointer hover:text-white">CLEAR</span>
                    </div>
                    {loadBalancerLogs.map((log, idx) => (
                      <div key={idx} className="leading-relaxed font-mono">
                        &gt; {log}
                      </div>
                    ))}
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* STAFF ATTENDANCE LEDGER COMPONENT */}
          <div className="bg-white border-2 border-swiss-dark p-6 space-y-6 mt-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-swiss-dark">
              <div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-terracotta" />
                  <h3 className="text-base font-black uppercase tracking-tight">Staff Attendance & Hours Ledger</h3>
                </div>
                <p className="text-xs font-mono text-swiss-dark/70 mt-1">
                  Trailing 30-day timecards, hours worked ledger, and dynamic attendance audits for present staff members.
                </p>
              </div>
              <div className="bg-swiss-light border border-swiss-dark px-3 py-1.5 font-mono text-[10px] text-swiss-dark font-bold">
                SYSTEM METRICS: {staffAttendanceData.length} ACTIVE PROFILES
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* LEFT COLUMN: VISUALIZATION */}
              <div className="lg:col-span-2 space-y-3">
                <span className="text-[10px] font-mono font-bold uppercase text-swiss-dark/60 block tracking-wider">
                  Aggregate Working Hours per Employee
                </span>
                <div className="border border-swiss-dark bg-swiss-light/40 p-4 rounded-sm">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={staffAttendanceData} margin={{ top: 20, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dcdbdb" />
                      <XAxis 
                        dataKey="name" 
                        stroke="#1a1a1a" 
                        tick={{ fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold' }} 
                      />
                      <YAxis 
                        stroke="#1a1a1a" 
                        tick={{ fontSize: 10, fontFamily: 'monospace' }} 
                        label={{ value: 'Hours Worked', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold' }, offset: 10 }} 
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#1a1a1a', fontSize: 11, fontFamily: 'monospace' }} 
                      />
                      <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'monospace' }} />
                      <Bar 
                        dataKey="hours" 
                        name="Total Hours Worked (30d)" 
                        fill="#c34a36" 
                        stroke="#1a1a1a"
                        strokeWidth={1.5}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* RIGHT COLUMN: ATTENDANCE STATS LEDGER */}
              <div className="space-y-4">
                <span className="text-[10px] font-mono font-bold uppercase text-swiss-dark/60 block tracking-wider">
                  Employee Audit Directory
                </span>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {staffAttendanceData.map((emp) => (
                    <div key={emp.id} className="p-3 border border-swiss-dark bg-white font-mono text-[11px] space-y-2">
                      <div className="flex justify-between items-start border-b border-swiss-gray pb-1.5">
                        <div>
                          <span className="font-bold text-swiss-dark block leading-tight">{emp.name}</span>
                          <span className="text-[9px] text-swiss-dark/60">{emp.role}</span>
                        </div>
                        <span className="bg-swiss-dark text-white px-1.5 py-0.5 text-[9px] font-bold uppercase">
                          Rate: {emp.attendanceRate}%
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div>
                          <span className="text-swiss-dark/50 block font-bold uppercase text-[8px]">Present Days</span>
                          <span className="font-bold text-emerald-700">{emp.present} / 30</span>
                        </div>
                        <div>
                          <span className="text-swiss-dark/50 block font-bold uppercase text-[8px]">Absent / On Leave</span>
                          <span className="font-bold text-amber-700">{emp.absent + emp.leave} Days</span>
                        </div>
                        <div className="col-span-2 pt-1.5 border-t border-dashed border-swiss-gray/50 flex justify-between">
                          <span className="text-swiss-dark/60">Hours Authenticated:</span>
                          <span className="font-black text-terracotta">{emp.hours} hrs</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary insights box */}
                <div className="border border-swiss-dark bg-sand-light p-3.5 font-mono text-[10px] text-swiss-dark/80 leading-relaxed space-y-1.5">
                  <span className="font-bold uppercase text-swiss-dark block text-[9px] border-b border-swiss-dark/20 pb-1">Ledger Insights</span>
                  <p>
                    Staff target is 160 hours per month. Under-performing profiles are automatically flagged for manager review.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
