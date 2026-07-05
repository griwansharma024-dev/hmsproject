import React from "react";
import { Sparkles, Search, Clock, ShoppingBag, Trash2, FileText } from "lucide-react";
import { Hotel, Table, MenuItem, Order } from "../types";
import { AnimatePresence, motion } from "motion/react";

interface GuestPanelProps {
  activeRole: string;
  activeHotel: Hotel | undefined;
  activeGuestTable: Table | null;
  activeGuestTableId: string;
  handleServiceCall: (type: string) => void;
  hasModule: (moduleName: string) => boolean;
  guestAiQuery: string;
  setGuestAiQuery: (q: string) => void;
  handleAiRecommend: (customPrompt?: string) => void;
  aiLoading: boolean;
  guestAiResponse: string;
  placedOrderId: string | null;
  setPlacedOrderId: (id: string | null) => void;
  categories: string[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filteredMenu: MenuItem[];
  handleAddToCart: (item: MenuItem) => void;
  guestRightTab: "cart" | "orders" | "history";
  setGuestRightTab: (tab: "cart" | "orders" | "history") => void;
  cart: { menuItem: MenuItem; quantity: number; notes: string }[];
  setCart: (c: any) => void;
  handleRemoveFromCart: (id: string) => void;
  customerOrderNotes: string;
  setCustomerOrderNotes: (notes: string) => void;
  paymentMethod: "eSewa" | "Khalti" | "Fonepay" | "Stripe" | "Cash";
  setPaymentMethod: (m: "eSewa" | "Khalti" | "Fonepay" | "Stripe" | "Cash") => void;
  handleCheckoutCart: () => void;
  hotelOrders: Order[];
}

export function GuestPanel({
  activeRole,
  activeHotel,
  activeGuestTable,
  activeGuestTableId,
  handleServiceCall,
  hasModule,
  guestAiQuery,
  setGuestAiQuery,
  handleAiRecommend,
  aiLoading,
  guestAiResponse,
  placedOrderId,
  setPlacedOrderId,
  categories,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  filteredMenu,
  handleAddToCart,
  guestRightTab,
  setGuestRightTab,
  cart,
  setCart,
  handleRemoveFromCart,
  customerOrderNotes,
  setCustomerOrderNotes,
  paymentMethod,
  setPaymentMethod,
  handleCheckoutCart,
  hotelOrders,
}: GuestPanelProps) {
  if (activeRole !== "Guest") return null;

  return (
    <div className="space-y-8 animate-fadeIn" id="guest-panel">
      {/* GUEST HERO SELECTION FOR MOCK QR SECTIONS */}
      <div className="bg-swiss-dark text-swiss-light p-6 border-b-4 border-terracotta">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs uppercase text-sand font-mono font-bold tracking-wider">
              Dining Experience Isolated Session
            </span>
            <h2 className="text-3xl font-black uppercase text-white mt-1">
              Welcome to {activeHotel?.name || "Gourmet Diner"}
            </h2>
            <p className="text-sm text-swiss-gray mt-1 font-mono">
              {activeHotel?.tagline || "Fresh high-quality gastronomy"}
            </p>
          </div>

          <div className="bg-swiss-light text-swiss-dark p-3 border-2 border-sand font-mono text-xs flex flex-col gap-1">
            <div>
              <span className="font-bold text-terracotta uppercase block">Scanned Table Location:</span>
              <span className="text-sm font-bold bg-swiss-dark text-white px-2 py-1 mt-1 inline-block border border-swiss-dark">
                Table {activeGuestTable?.number || "Resolving..."} ({activeGuestTable?.seatingCapacity || 4} seats)
              </span>
            </div>
            <div className="text-[10px] text-swiss-dark/70 mt-1">
              Fixed QR-scanned location session.
            </div>
          </div>
        </div>
      </div>

      {/* ALERTS AND WAITER CALL TRiggers */}
      <div className="bg-white border border-swiss-dark p-4 flex flex-wrap gap-2 items-center justify-between font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Dynamic Table Service active for Table {activeGuestTable?.number}</span>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => handleServiceCall("Call Waiter")}
            className="px-3 py-1.5 bg-swiss-dark hover:bg-terracotta text-white font-bold uppercase cursor-pointer"
          >
            Call Waiter
          </button>
          <button 
            onClick={() => handleServiceCall("Request Bill")}
            className="px-3 py-1.5 bg-swiss-dark hover:bg-terracotta text-white font-bold uppercase cursor-pointer"
          >
            Request Bill
          </button>
        </div>
      </div>

      {/* AI BUTLER CULINARY ASSISTANT */}
      {hasModule("AI Assistant") && (
        <div className="bg-sand-light border-2 border-swiss-dark p-6">
          <h3 className="text-lg font-bold uppercase tracking-tight text-terracotta mb-2 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-terracotta" />
            Himalayan AI Butler Service
          </h3>
          <p className="text-xs font-mono text-swiss-dark/70 mb-4">
            Type dietary constraints, budget limits, or spicy preferences naturally below. No emojis.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* PRE-CHOSEN PROMPTS */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase text-swiss-dark/60 block font-bold">Suggested Inquiries</span>
              <button 
                onClick={() => {
                  setGuestAiQuery("I want something spicy.");
                  handleAiRecommend("I want something spicy.");
                }}
                className="w-full text-left bg-white hover:bg-swiss-gray p-2 border border-swiss-dark font-mono text-[10px] block cursor-pointer"
              >
                "I want something spicy."
              </button>
              <button 
                onClick={() => {
                  setGuestAiQuery("I have a peanut allergy.");
                  handleAiRecommend("I have a peanut allergy.");
                }}
                className="w-full text-left bg-white hover:bg-swiss-gray p-2 border border-swiss-dark font-mono text-[10px] block cursor-pointer"
              >
                "I have a peanut allergy."
              </button>
              <button 
                onClick={() => {
                  setGuestAiQuery("I have NPR 800 budget.");
                  handleAiRecommend("I have NPR 800 budget.");
                }}
                className="w-full text-left bg-white hover:bg-swiss-gray p-2 border border-swiss-dark font-mono text-[10px] block cursor-pointer"
              >
                "I have NPR 800 budget."
              </button>
            </div>

            {/* INPUT CHAT SECTION */}
            <div className="md:col-span-3 space-y-3">
              <div className="flex gap-2 font-mono">
                <input 
                  type="text" 
                  value={guestAiQuery}
                  onChange={(e) => setGuestAiQuery(e.target.value)}
                  placeholder="Type naturally e.g. I am a vegetarian looking for high protein..."
                  className="flex-1 bg-white border-2 border-swiss-dark p-2 text-xs focus:outline-none focus:border-terracotta"
                />
                <button 
                  onClick={() => handleAiRecommend()}
                  disabled={aiLoading}
                  className="bg-terracotta hover:bg-swiss-dark text-white font-bold px-4 text-xs uppercase cursor-pointer border-none disabled:opacity-50"
                >
                  {aiLoading ? "Consulting..." : "Consult Butler"}
                </button>
              </div>

              {guestAiResponse && (
                <div className="bg-white border border-swiss-dark p-4 font-mono text-xs text-swiss-dark leading-relaxed whitespace-pre-line">
                  <span className="font-bold text-terracotta uppercase block mb-1">AI butler recommendation:</span>
                  {guestAiResponse}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GUEST ORDER TRACKER IF ORDER PLACED */}
      {placedOrderId && (
        <div className="bg-emerald-50 border-2 border-emerald-600 p-5 font-mono text-xs text-emerald-800 animate-fadeIn">
          <h4 className="font-bold uppercase text-emerald-900 text-sm mb-1">Live Order Tracker Active</h4>
          <p className="mb-3">Your order #{placedOrderId} is being synchronized live to the kitchen staff.</p>
          
          <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold">
            <div className="bg-emerald-600 text-white p-1">Received</div>
            <div className="bg-neutral-200 text-neutral-600 p-1">Preparing</div>
            <div className="bg-neutral-200 text-neutral-600 p-1">Ready</div>
            <div className="bg-neutral-200 text-neutral-600 p-1">Served</div>
          </div>

          <button 
            onClick={() => setPlacedOrderId(null)}
            className="mt-4 px-3 py-1 bg-neutral-800 text-white text-[10px] font-bold uppercase cursor-pointer"
          >
            Dismiss Tracker
          </button>
        </div>
      )}

      {/* MENU BROWSER AND CART */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* MAIN MENU ITEMS */}
        <div className="lg:col-span-2 space-y-6">
          <div className="border-b border-swiss-dark pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 font-mono">
            <div className="flex flex-wrap gap-1">
              {categories.map(cat => (
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 text-xs uppercase cursor-pointer ${
                    selectedCategory === cat ? "bg-terracotta text-white font-bold" : "bg-swiss-gray hover:bg-swiss-light text-swiss-dark"
                  }`}
                >
                  {cat}
                </motion.button>
              ))}
            </div>

            <div className="relative w-full sm:w-48">
              <Search className="w-3.5 h-3.5 text-swiss-dark absolute left-2 top-2.5" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search menu..."
                className="w-full bg-white border border-swiss-dark pl-7 pr-2 py-1.5 text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* MENU GRID */}
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredMenu.map(item => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  key={item.id} 
                  className="bg-white border-2 border-swiss-dark flex flex-col hover:border-terracotta transition-colors"
                >
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-44 object-cover border-b-2 border-swiss-dark"
                    referrerPolicy="no-referrer"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-base text-swiss-dark">{item.name}</h4>
                        <span className="font-mono text-terracotta font-bold text-sm">NPR {item.price}</span>
                      </div>
                      <p className="text-xs text-swiss-dark/70 font-mono line-clamp-2 mb-2">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {item.allergens.map(a => (
                          <span key={a} className="bg-rose-50 border border-rose-200 text-rose-800 text-[9px] font-mono px-1">
                            Allergen: {a}
                          </span>
                        ))}
                        <span className="bg-swiss-light border border-swiss-gray text-swiss-dark/70 text-[9px] font-mono px-1 flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5" />
                          {item.prepTime}
                        </span>
                      </div>
                    </div>

                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAddToCart(item)}
                      className="w-full bg-swiss-dark hover:bg-terracotta text-white py-2 font-mono font-bold uppercase text-xs cursor-pointer tracking-wider border-none"
                    >
                      Add to Table Order
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* ACTIVE SHOPPING BAG & ORDER PLACER OR ACTIVE TABLE ORDERS LEDGER */}
        <div className="bg-white border-2 border-swiss-dark p-6 flex flex-col justify-between font-mono text-xs h-fit">
          <div>
            {/* SIDE PANEL TAB SELECTOR */}
            <div className="flex border-b-2 border-swiss-dark mb-4 text-center">
              <motion.button
                whileHover={{ backgroundColor: "#2B2D2F", color: "#FFFFFF" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setGuestRightTab("cart")}
                className={`flex-1 py-2 font-mono text-[10px] uppercase tracking-wider font-bold transition-all border-r border-swiss-dark cursor-pointer ${
                  guestRightTab === "cart" 
                    ? "bg-swiss-dark text-white font-black" 
                    : "bg-swiss-light text-swiss-dark"
                }`}
              >
                🛒 Bag ({cart.reduce((sum, c) => sum + c.quantity, 0)})
              </motion.button>
              <motion.button
                whileHover={{ backgroundColor: "#2B2D2F", color: "#FFFFFF" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setGuestRightTab("orders")}
                className={`flex-1 py-2 font-mono text-[10px] uppercase tracking-wider font-bold transition-all border-r border-swiss-dark cursor-pointer ${
                  guestRightTab === "orders" 
                    ? "bg-swiss-dark text-white font-black" 
                    : "bg-swiss-light text-swiss-dark"
                }`}
              >
                📋 Table ({hotelOrders.filter(o => o.tableNumber === activeGuestTable?.number).length})
              </motion.button>
              <motion.button
                whileHover={{ backgroundColor: "#2B2D2F", color: "#FFFFFF" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setGuestRightTab("history")}
                className={`flex-1 py-2 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
                  guestRightTab === "history" 
                    ? "bg-swiss-dark text-white font-black" 
                    : "bg-swiss-light text-swiss-dark"
                }`}
              >
                🕒 History ({hotelOrders.filter(o => o.tableId === activeGuestTableId).length})
              </motion.button>
            </div>

            {guestRightTab === "cart" ? (
              <>
                <h3 className="text-sm font-bold uppercase tracking-tight mb-4 pb-2 border-b border-swiss-gray flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-terracotta" />
                  Gourmet Dining Bag
                </h3>

                <div className="space-y-4 max-h-96 overflow-y-auto mb-4 pr-1">
                  {cart.map((cartItem, idx) => (
                    <div key={idx} className="pb-3 border-b border-swiss-gray flex justify-between items-start">
                      <div className="flex-1 pr-2">
                        <span className="font-bold text-swiss-dark">{cartItem.menuItem.name}</span>
                        <div className="text-[10px] text-swiss-dark/60 mt-0.5">
                          NPR {cartItem.menuItem.price} each
                        </div>
                        <input 
                          type="text" 
                          placeholder="Specific food requests..."
                          value={cartItem.notes}
                          onChange={(e) => {
                            const updated = [...cart];
                            updated[idx].notes = e.target.value;
                            setCart(updated);
                          }}
                          className="bg-swiss-light border border-swiss-dark text-[10px] p-1 mt-1 w-full focus:outline-none"
                        />
                      </div>
                      <div className="text-right shrink-0 font-mono">
                        <span className="font-bold block">NPR {cartItem.menuItem.price * cartItem.quantity}</span>
                        <div className="flex gap-1 items-center justify-end mt-1">
                          <button 
                            onClick={() => {
                              const updated = [...cart];
                              updated[idx].quantity = Math.max(1, updated[idx].quantity - 1);
                              setCart(updated);
                            }}
                            className="px-1 py-0.5 bg-swiss-gray text-swiss-dark font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-bold px-1">{cartItem.quantity}</span>
                          <button 
                            onClick={() => {
                              const updated = [...cart];
                              updated[idx].quantity += 1;
                              setCart(updated);
                            }}
                            className="px-1 py-0.5 bg-swiss-gray text-swiss-dark font-bold cursor-pointer"
                          >
                            +
                          </button>
                          <button 
                            onClick={() => handleRemoveFromCart(cartItem.menuItem.id)}
                            className="p-1 text-rose-600 hover:bg-rose-50 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {cart.length === 0 && (
                    <p className="text-swiss-dark/50 text-center py-10 font-sans">
                      Your dining bag is currently empty. Scan menu items to add.
                    </p>
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="border-t border-swiss-dark pt-4 mt-auto">
                    <div className="flex justify-between font-bold text-sm mb-3">
                      <span>Subtotal Amount:</span>
                      <span className="text-terracotta">NPR {cart.reduce((sum, c) => sum + (c.menuItem.price * c.quantity), 0)}</span>
                    </div>

                    {/* TRANSACTION DETAILS */}
                    <div className="space-y-3 mb-4">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-swiss-dark/60 mb-1">
                          Kitchen Chef Cooking Note
                        </label>
                        <input 
                          type="text" 
                          value={customerOrderNotes}
                          onChange={(e) => setCustomerOrderNotes(e.target.value)}
                          placeholder="e.g. Allergy info or seasoning requests..."
                          className="w-full bg-swiss-light border border-swiss-dark p-2 text-xs focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-swiss-dark/60 mb-1">
                          Secure Local Payment Gateways
                        </label>
                        <select 
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value as any)}
                          className="w-full bg-white border border-swiss-dark p-2 text-xs"
                        >
                          <option value="eSewa">eSewa Mobile Wallet</option>
                          <option value="Khalti">Khalti digital</option>
                          <option value="Fonepay">Fonepay Quick Merchant</option>
                          <option value="Stripe">Stripe International Credit</option>
                          <option value="Cash">Cash on checkout</option>
                        </select>
                      </div>
                    </div>

                    <button 
                      onClick={handleCheckoutCart}
                      className="w-full bg-terracotta hover:bg-swiss-dark text-white py-3 font-bold uppercase cursor-pointer text-xs tracking-wider border-none"
                    >
                      Submit Order to Kitchen
                    </button>
                  </div>
                )}
              </>
            ) : guestRightTab === "orders" ? (
              <>
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-swiss-gray">
                  <h3 className="text-sm font-bold uppercase tracking-tight flex items-center gap-2">
                    <FileText className="w-4 h-4 text-terracotta" />
                    Table orders ledger
                  </h3>
                  <span className="text-[10px] font-mono bg-swiss-dark text-white px-1.5 py-0.5">
                    Table {activeGuestTable?.number}
                  </span>
                </div>

                <div className="space-y-4 max-h-[450px] overflow-y-auto mb-4 pr-1">
                  {hotelOrders
                    .filter(o => o.tableNumber === activeGuestTable?.number)
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((order) => {
                      const unpaid = order.paymentStatus === "Pending";
                      return (
                        <div key={order.id} className="p-3 border border-swiss-dark bg-swiss-light space-y-2 font-mono text-[11px]">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-swiss-dark">#{order.id.slice(-6)}</span>
                            <span className="text-[9px] text-swiss-dark/50">
                              {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          {/* Items List */}
                          <div className="space-y-1 text-swiss-dark/80 text-[10px]">
                            {order.items.map((it, i) => (
                              <div key={i} className="flex justify-between">
                                <span>{it.quantity}x {it.name}</span>
                                <span>NPR {it.price * it.quantity}</span>
                              </div>
                            ))}
                          </div>

                          {/* Order note if exists */}
                          {order.customerNotes && (
                            <p className="text-[9px] text-swiss-dark/60 bg-white p-1 border border-swiss-gray/50 italic leading-snug">
                              Note: {order.customerNotes}
                            </p>
                          )}

                          {/* Bottom metrics and statuses */}
                          <div className="flex justify-between items-center pt-2 border-t border-swiss-gray/30 text-[10px]">
                            <div>
                              <span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase border ${
                                order.status === "Completed" || order.status === "Served"
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                  : order.status === "Cancelled"
                                  ? "bg-rose-50 text-rose-800 border-rose-300"
                                  : "bg-amber-50 text-amber-800 border-amber-300 animate-pulse"
                              }`}>
                                {order.status}
                              </span>
                            </div>
                            <span className="font-bold">NPR {order.totalAmount}</span>
                          </div>

                          {/* Payment details */}
                          <div className="flex justify-between items-center text-[9px] text-swiss-dark/60 pt-1">
                            <span>Payment Gateway</span>
                            <span className={`font-bold uppercase ${unpaid ? "text-terracotta" : "text-emerald-700"}`}>
                              {order.paymentMethod || "Cash"} • {order.paymentStatus}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {hotelOrders.filter(o => o.tableNumber === activeGuestTable?.number).length === 0 && (
                    <div className="py-12 text-center text-swiss-dark/50 bg-swiss-light border border-dashed border-swiss-dark/30 italic">
                      No orders have been registered from Table {activeGuestTable?.number} yet. Place your first order on the Bag tab!
                    </div>
                  )}
                </div>

                {/* Cumulative table metrics at the bottom */}
                {hotelOrders.filter(o => o.tableNumber === activeGuestTable?.number).length > 0 && (
                  <div className="border-t-2 border-swiss-dark pt-3 mt-4 space-y-1.5 bg-sand-light p-3 border">
                    <div className="flex justify-between font-bold text-[11px] text-swiss-dark/70 font-mono">
                      <span>Total Table Orders Placed:</span>
                      <span>{hotelOrders.filter(o => o.tableNumber === activeGuestTable?.number).length}</span>
                    </div>
                    <div className="flex justify-between font-bold text-[11px] text-swiss-dark/70 font-mono">
                      <span>Total Unpaid Amount:</span>
                      <span className="text-terracotta">
                        NPR {hotelOrders
                          .filter(o => o.tableNumber === activeGuestTable?.number && o.paymentStatus === "Pending")
                          .reduce((sum, o) => sum + o.totalAmount, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-xs border-t border-swiss-dark/20 pt-1.5 font-mono">
                      <span>Cumulative Table Bill:</span>
                      <span className="text-terracotta text-sm">
                        NPR {hotelOrders
                          .filter(o => o.tableNumber === activeGuestTable?.number)
                          .reduce((sum, o) => sum + o.totalAmount, 0)}
                      </span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-swiss-gray">
                  <h3 className="text-sm font-bold uppercase tracking-tight flex items-center gap-2 font-mono">
                    <FileText className="w-4 h-4 text-terracotta" />
                    My Order History
                  </h3>
                  <span className="text-[10px] font-mono bg-terracotta text-white px-1.5 py-0.5">
                    This Session Only
                  </span>
                </div>

                <p className="text-[10px] text-swiss-dark/70 mb-3 leading-relaxed font-sans">
                  These past choices are limited strictly to orders placed by your current table scan session.
                </p>

                <div className="space-y-4 max-h-[450px] overflow-y-auto mb-4 pr-1">
                  {hotelOrders
                    .filter(o => o.tableId === activeGuestTableId)
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((order) => {
                      const unpaid = order.paymentStatus === "Pending";
                      return (
                        <div key={order.id} className="p-3 border border-swiss-dark bg-swiss-light space-y-2 font-mono text-[11px]">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-swiss-dark">#{order.id.slice(-6)}</span>
                            <span className="text-[9px] text-swiss-dark/50">
                              {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          {/* Items List */}
                          <div className="space-y-1 text-swiss-dark/80 text-[10px]">
                            {order.items.map((it, i) => (
                              <div key={i} className="flex justify-between">
                                <span>{it.quantity}x {it.name}</span>
                                <span>NPR {it.price * it.quantity}</span>
                              </div>
                            ))}
                          </div>

                          {/* Order note if exists */}
                          {order.customerNotes && (
                            <p className="text-[9px] text-swiss-dark/60 bg-white p-1 border border-swiss-gray/50 italic leading-snug">
                              Note: {order.customerNotes}
                            </p>
                          )}

                          {/* Bottom metrics and statuses */}
                          <div className="flex justify-between items-center pt-2 border-t border-swiss-gray/30 text-[10px]">
                            <div>
                              <span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase border ${
                                order.status === "Completed" || order.status === "Served"
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                  : order.status === "Cancelled"
                                  ? "bg-rose-50 text-rose-800 border-rose-300"
                                  : "bg-amber-50 text-amber-800 border-amber-300 animate-pulse"
                              }`}>
                                {order.status}
                              </span>
                            </div>
                            <span className="font-bold">NPR {order.totalAmount}</span>
                          </div>

                          {/* Payment details */}
                          <div className="flex justify-between items-center text-[9px] text-swiss-dark/60 pt-1">
                            <span>Payment Gateway</span>
                            <span className={`font-bold uppercase ${unpaid ? "text-terracotta" : "text-emerald-700"}`}>
                              {order.paymentMethod || "Cash"} • {order.paymentStatus}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {hotelOrders.filter(o => o.tableId === activeGuestTableId).length === 0 && (
                    <div className="py-12 text-center text-swiss-dark/50 bg-swiss-light border border-dashed border-swiss-dark/30 italic">
                      No orders have been placed by your table scan yet. Place an order on the Bag tab!
                    </div>
                  )}
                </div>

                {/* Cumulative scan metrics at the bottom */}
                {hotelOrders.filter(o => o.tableId === activeGuestTableId).length > 0 && (
                  <div className="border-t-2 border-swiss-dark pt-3 mt-4 space-y-1.5 bg-sand-light p-3 border">
                    <div className="flex justify-between font-bold text-[11px] text-swiss-dark/70 font-mono">
                      <span>My Session Orders:</span>
                      <span>{hotelOrders.filter(o => o.tableId === activeGuestTableId).length}</span>
                    </div>
                    <div className="flex justify-between font-bold text-[11px] text-swiss-dark/70 font-mono">
                      <span>My Cumulative Bill:</span>
                      <span className="text-terracotta">
                        NPR {hotelOrders
                          .filter(o => o.tableId === activeGuestTableId)
                          .reduce((sum, o) => sum + o.totalAmount, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-xs border-t border-swiss-dark/20 pt-1.5 font-mono">
                      <span>Status Verification:</span>
                      <span className="text-emerald-700 uppercase text-[10px]">
                        {hotelOrders.filter(o => o.tableId === activeGuestTableId && o.status !== "Completed" && o.status !== "Served" && o.status !== "Cancelled").length > 0 
                          ? "Kitchen Preparing" 
                          : "All Served / Completed"}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
