import React from "react";
import { Bell } from "lucide-react";
import { OrderHistory } from "./OrderHistory";
import { Table, Order, ServiceCall } from "../types";

interface WaiterCashierPanelProps {
  activeRole: string;
  loggedInHotelId: string | null;
  currentHotelId: string;
  serviceCalls: ServiceCall[];
  handleResolveServiceCall: (id: string) => void;
  tableFilterStatus: string;
  setTableFilterStatus: (status: string) => void;
  hotelTables: Table[];
  hotelOrders: Order[];
  handleUpdateOrderStatus: (id: string, status: any) => void;
  handleUpdateOrderPayment: (id: string, status: any, method: any) => void;
  setReservingTable: (table: Table | null) => void;
  reservingTable: Table | null;
  reservationName: string;
  setReservationName: (name: string) => void;
  reservationTime: string;
  setReservationTime: (time: string) => void;
  handleConfirmReservation: (tableId: string, name: string, time: string) => void;
  getLastUsedPaymentMethod: () => string;
  triggerNotification: (msg: string) => void;
  fetchData: () => Promise<void>;
}

export function WaiterCashierPanel({
  activeRole,
  loggedInHotelId,
  currentHotelId,
  serviceCalls,
  handleResolveServiceCall,
  tableFilterStatus,
  setTableFilterStatus,
  hotelTables,
  hotelOrders,
  handleUpdateOrderStatus,
  handleUpdateOrderPayment,
  setReservingTable,
  reservingTable,
  reservationName,
  setReservationName,
  reservationTime,
  setReservationTime,
  handleConfirmReservation,
  getLastUsedPaymentMethod,
  triggerNotification,
  fetchData,
}: WaiterCashierPanelProps) {
  if (activeRole !== "WaiterCashier" || loggedInHotelId === null) return null;

  return (
    <div className="space-y-8 animate-fadeIn" id="waiter-cashier-panel">
      <div className="border-b-2 border-swiss-dark pb-2 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black uppercase swiss-header text-terracotta">Dining Room & Billing Operations</h2>
          <p className="text-sm font-mono text-swiss-dark/70">Resolve table calls, manage order delivery, checkout clients, split bills, and execute daily closing.</p>
        </div>
      </div>

      {/* ACTIVE SERVICE CALL ALERTS */}
      <div className="bg-white border-2 border-swiss-dark p-6">
        <h3 className="text-lg font-bold uppercase tracking-tight mb-4 pb-2 border-b border-swiss-dark flex items-center gap-2">
          <Bell className="w-5 h-5 text-terracotta animate-pulse" />
          Incoming Guest Dining Room Alerts
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          {serviceCalls.filter(sc => sc.hotelId === currentHotelId && sc.status === "Pending").map(sc => (
            <div key={sc.id} className="border border-swiss-dark p-4 bg-sand-light flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-sm bg-swiss-dark text-white px-2 py-0.5">Table {sc.tableNumber}</span>
                  <span className="text-[10px] text-swiss-dark/60">{new Date(sc.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm font-bold text-terracotta uppercase">{sc.type}</p>
              </div>
              <button 
                onClick={() => handleResolveServiceCall(sc.id)}
                className="mt-3 w-full bg-swiss-dark hover:bg-terracotta text-white py-1.5 font-bold uppercase text-[10px] cursor-pointer"
              >
                Resolve Alert
              </button>
            </div>
          ))}

          {serviceCalls.filter(sc => sc.hotelId === currentHotelId && sc.status === "Pending").length === 0 && (
            <div className="col-span-full py-6 text-center bg-swiss-light text-swiss-dark/60 font-mono">
              No pending guest alerts from tables.
            </div>
          )}
        </div>
      </div>

      {/* TABLES & BILLING MANAGERS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* TABLES MAP AND BILL STATES */}
        <div className="lg:col-span-2 bg-white border-2 border-swiss-dark p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 pb-2 border-b border-swiss-dark">
            <h3 className="text-lg font-bold uppercase tracking-tight">
              Table Floor Map
            </h3>
            <div className="flex items-center gap-2 font-mono text-xs w-full sm:w-auto">
              <span className="text-[10px] font-black uppercase text-swiss-dark/60 whitespace-nowrap">Filter Seating:</span>
              <select
                value={tableFilterStatus}
                onChange={(e) => setTableFilterStatus(e.target.value)}
                className="bg-swiss-light border border-swiss-dark px-2.5 py-1 text-[11px] font-bold focus:outline-none focus:border-terracotta cursor-pointer w-full sm:w-auto font-mono"
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Occupied">Occupied</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs text-center">
            {hotelTables
              .filter(t => tableFilterStatus === "All" || 
                           (tableFilterStatus === "Available" && t.status === "Vacant") || 
                           t.status === tableFilterStatus)
              .map(t => {
                const activeTableOrders = hotelOrders.filter(o => o.tableId === t.id && o.status !== "Completed" && o.status !== "Cancelled");
                const activeOrder = activeTableOrders[0];

                return (
                  <div key={t.id} className={`border border-swiss-dark p-4 flex flex-col justify-between ${
                    t.status === "Occupied" ? "bg-amber-50" : t.status === "Reserved" ? "bg-neutral-100" : "bg-white"
                  }`}>
                    <div>
                      <span className="font-bold text-sm block">Table {t.number}</span>
                      <span className="text-[10px] text-swiss-dark/60">Seats: {t.seatingCapacity}</span>
                      <span className={`block font-bold text-[10px] mt-1 uppercase ${
                        t.status === "Occupied" ? "text-amber-800" : "text-swiss-dark/60"
                      }`}>
                        {t.status === "Vacant" ? "Available" : t.status}
                      </span>
                      {t.status === "Reserved" && t.reservedName && (
                        <div className="text-[9px] text-swiss-dark/60 mt-1.5 border-t border-dashed border-swiss-dark/20 pt-1.5">
                          <span className="block font-bold">Guest: {t.reservedName}</span>
                          {t.reservedTime && <span className="block font-semibold">Time: {t.reservedTime}</span>}
                        </div>
                      )}
                    </div>

                    {activeOrder && (
                      <div className="border-t border-swiss-gray mt-2 pt-2 text-[10px]">
                        <span className="font-bold block text-terracotta">Order Total:</span>
                        <span className="font-bold block">NPR {activeOrder.totalAmount}</span>
                        <span className="text-[9px] block text-swiss-dark/60 uppercase">{activeOrder.status}</span>
                      </div>
                    )}

                    {t.status === "Occupied" && activeOrder && (
                      <div className="mt-3 space-y-1">
                        <button 
                          onClick={() => handleUpdateOrderStatus(activeOrder.id, "Completed")}
                          className="w-full bg-emerald-600 text-white hover:bg-emerald-700 py-1 uppercase text-[9px] cursor-pointer"
                        >
                          Complete Table
                        </button>
                        <button 
                          onClick={() => handleUpdateOrderPayment(activeOrder.id, "Paid", "Cash")}
                          className="w-full bg-swiss-dark text-white py-1 uppercase text-[9px] cursor-pointer"
                        >
                          Collect Cash
                        </button>
                      </div>
                    )}

                    {t.status === "Vacant" && (
                      <button
                        onClick={() => setReservingTable(t)}
                        className="mt-3 w-full bg-swiss-dark hover:bg-terracotta text-white py-1 uppercase text-[9px] font-bold cursor-pointer transition-colors"
                      >
                        Reserve
                      </button>
                    )}

                    {t.status === "Reserved" && (
                      <button
                        onClick={async () => {
                          try {
                            const response = await fetch(`/api/tables/${t.id}`, {
                              method: "PUT",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                status: "Vacant",
                                reservedName: "",
                                reservedTime: ""
                              })
                            });
                            if (response.ok) {
                              triggerNotification(`Reservation cleared for Table ${t.number}.`);
                              await fetchData();
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className="mt-3 w-full bg-rose-600 hover:bg-rose-700 text-white py-1 uppercase text-[9px] font-bold cursor-pointer transition-colors"
                      >
                        Clear Res
                      </button>
                    )}
                  </div>
                );
              })}

            {hotelTables.filter(t => tableFilterStatus === "All" || 
                                     (tableFilterStatus === "Available" && t.status === "Vacant") || 
                                     t.status === tableFilterStatus).length === 0 && (
              <div className="col-span-full py-12 text-center bg-swiss-light text-swiss-dark/60 font-mono italic">
                No tables match the selected seating filter status.
              </div>
            )}
          </div>
        </div>

        {/* ACTIVE ORDERS AND BILLING LIST */}
        <div className="bg-white border-2 border-swiss-dark p-6">
          <h3 className="text-lg font-bold uppercase tracking-tight mb-4 pb-2 border-b border-swiss-dark">
            Pending Billing Transactions
          </h3>

          <div className="space-y-4 font-mono text-xs max-h-96 overflow-y-auto pr-1">
            {hotelOrders.filter(o => o.paymentStatus === "Pending").map(o => (
              <div key={o.id} className="border border-swiss-dark p-3 bg-swiss-light">
                <div className="flex justify-between items-center pb-2 border-b border-swiss-gray">
                  <span className="font-bold text-terracotta">Bill #{o.id}</span>
                  <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 font-bold">UNPAID</span>
                </div>
                
                <div className="my-2 space-y-1">
                  <div className="flex justify-between">
                    <span>Table {o.tableNumber} Total:</span>
                    <span className="font-bold font-mono">NPR {o.totalAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className="font-bold uppercase text-[10px]">{o.status}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1 pt-2 border-t border-swiss-gray">
                  <button 
                    onClick={() => handleUpdateOrderPayment(o.id, "Paid", "eSewa")}
                    className="px-1 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[9px] font-bold uppercase cursor-pointer transition-colors text-center"
                  >
                    eSewa/Khalti
                  </button>
                  <button 
                    onClick={() => handleUpdateOrderPayment(o.id, "Paid", "Cash")}
                    className="px-1 py-1.5 bg-swiss-dark hover:bg-terracotta text-white text-[9px] font-bold uppercase cursor-pointer transition-colors text-center"
                  >
                    Cash Paid
                  </button>
                </div>
                <button
                  onClick={() => {
                    const lastMethod = getLastUsedPaymentMethod();
                    handleUpdateOrderPayment(o.id, "Paid", lastMethod);
                    triggerNotification(`Quick paid Bill #${o.id} using last active method: ${lastMethod}`);
                  }}
                  className="mt-1.5 w-full bg-amber-500 hover:bg-amber-600 text-swiss-dark text-[9px] font-bold uppercase py-1.5 tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer border border-amber-600"
                >
                  ⚡ Quick Pay ({getLastUsedPaymentMethod()})
                </button>
              </div>
            ))}

            {hotelOrders.filter(o => o.paymentStatus === "Pending").length === 0 && (
              <p className="text-xs text-swiss-dark/60 text-center py-6 font-sans">
                All table order transactions successfully paid.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* HISTORICAL ORDER TRACKING AUDIT LEDGER */}
      <OrderHistory orders={hotelOrders} />

      {/* RESERVATION MODAL */}
      {reservingTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-mono text-xs">
          <div className="bg-white border-4 border-swiss-dark p-6 max-w-sm w-full space-y-4 shadow-2xl relative animate-fadeIn">
            <div className="flex justify-between items-center border-b-2 border-swiss-dark pb-2">
              <h4 className="font-bold text-sm uppercase text-swiss-dark">
                Reserve Table {reservingTable.number}
              </h4>
              <button
                onClick={() => setReservingTable(null)}
                className="text-swiss-dark hover:text-rose-600 font-bold uppercase text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold mb-1 uppercase text-[10px]">Guest Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Roshan Bhandari"
                  value={reservationName}
                  onChange={(e) => setReservationName(e.target.value)}
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1 uppercase text-[10px]">Reservation Time</label>
                <input
                  type="time"
                  required
                  value={reservationTime}
                  onChange={(e) => setReservationTime(e.target.value)}
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-swiss-dark">
              <button
                onClick={() => setReservingTable(null)}
                className="bg-swiss-light hover:bg-neutral-200 text-swiss-dark p-2 uppercase font-bold text-center border border-swiss-dark cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!reservationName) {
                    triggerNotification("Please enter guest name.");
                    return;
                  }
                  if (!reservationTime) {
                    triggerNotification("Please select a reservation time.");
                    return;
                  }
                  handleConfirmReservation(reservingTable.id, reservationName, reservationTime);
                }}
                className="bg-swiss-dark hover:bg-terracotta text-white p-2 uppercase font-bold text-center cursor-pointer transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
