import React from "react";
import { Clock } from "lucide-react";
import { Order, Employee, MenuItem } from "../types";

interface KitchenPanelProps {
  activeRole: string;
  loggedInHotelId: string | null;
  hotelOrders: Order[];
  currentHotelId: string;
  currentBranchId: string;
  employees: Employee[];
  menuItems: MenuItem[];
  getOrderRemainingTime: (o: Order) => { formatted: string; isExceeded: boolean };
  getOrderPrepTimeMinutes: (o: Order) => number;
  handleAssignOrderStaff: (orderId: string, empId: string, empName: string) => void;
  handleUpdateOrderStatus: (id: string, status: any) => void;
  triggerNotification: (msg: string) => void;
  fetchData: () => Promise<void>;
}

export function KitchenPanel({
  activeRole,
  loggedInHotelId,
  hotelOrders,
  currentHotelId,
  currentBranchId,
  employees,
  menuItems,
  getOrderRemainingTime,
  getOrderPrepTimeMinutes,
  handleAssignOrderStaff,
  handleUpdateOrderStatus,
  triggerNotification,
  fetchData,
}: KitchenPanelProps) {
  if (activeRole !== "Kitchen" || loggedInHotelId === null) return null;

  return (
    <div className="space-y-8 animate-fadeIn" id="kitchen-panel">
      <div className="border-b-2 border-swiss-dark pb-2 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black uppercase swiss-header text-terracotta">Kitchen Display System (KDS)</h2>
          <p className="text-sm font-mono text-swiss-dark/70">Real-time incoming orders, preparation statuses, and quick table creation access.</p>
        </div>
        <div className="text-xs font-mono bg-swiss-gray px-3 py-1 border border-swiss-dark">
          Active Orders: <span className="font-bold text-swiss-dark">{hotelOrders.filter(o => o.status !== "Completed" && o.status !== "Cancelled").length}</span>
        </div>
      </div>

      {/* QUICK ADD NEW QR TABLE & QR GENERATOR FOR KITCHEN STAFF */}
      <div className="bg-sand-light border-2 border-swiss-dark p-4 font-mono text-xs">
        <span className="font-bold text-terracotta uppercase block mb-2">Kitchen Rapid QR / Table Setup</span>
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block font-bold mb-1">New Table Number</label>
            <input 
              type="text" 
              placeholder="e.g. T-15"
              id="kitchen-table-num"
              className="bg-white border border-swiss-dark p-2 text-xs focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">Seating Size</label>
            <input 
              type="number" 
              placeholder="4"
              id="kitchen-table-cap"
              className="bg-white border border-swiss-dark p-2 text-xs focus:outline-none w-20"
            />
          </div>
          <button 
            onClick={async () => {
              const numEl = document.getElementById("kitchen-table-num") as HTMLInputElement;
              const capEl = document.getElementById("kitchen-table-cap") as HTMLInputElement;
              if (!numEl?.value) return;
              
              try {
                const response = await fetch("/api/tables", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    hotelId: currentHotelId,
                    branchId: currentBranchId,
                    number: numEl.value,
                    seatingCapacity: Number(capEl?.value) || 4
                  })
                });
                if (response.ok) {
                  triggerNotification(`Kitchen staff registered new table ${numEl.value} successfully.`);
                  numEl.value = "";
                  if (capEl) capEl.value = "";
                  await fetchData();
                }
              } catch (err) {
                console.error(err);
              }
            }}
            className="bg-swiss-dark hover:bg-terracotta text-white font-bold p-2 uppercase cursor-pointer"
          >
            Provision Dynamic QR
          </button>
          <span className="text-[10px] text-swiss-dark/70 max-w-xs self-center">
            New table added directly generates a unique target identifier for immediate dining room service.
          </span>
        </div>
      </div>

      {/* INCOMING KITCHEN BOARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {hotelOrders.filter(o => o.status !== "Completed" && o.status !== "Cancelled").map(o => {
          const timerInfo = getOrderRemainingTime(o);
          const prepLimit = getOrderPrepTimeMinutes(o);
          const borderClass = timerInfo.isExceeded 
            ? "border-rose-600 border-4 bg-rose-50/15" 
            : "border-2 border-swiss-dark bg-white";

          return (
            <div key={o.id} className={`${borderClass} flex flex-col font-mono text-xs transition-all duration-300`}>
              
              {/* HEADER */}
              <div className={`${timerInfo.isExceeded ? "bg-rose-800 text-white" : "bg-swiss-dark text-white"} p-3 flex justify-between items-center`}>
                <div>
                  <span className="text-sand font-bold block text-sm">Order #{o.id}</span>
                  <span className="text-[10px] text-swiss-gray">Table: {o.tableNumber} | Branch: {o.branchId}</span>
                </div>
                <span className={`${timerInfo.isExceeded ? "bg-white text-rose-800" : "bg-terracotta text-white"} px-2 py-0.5 text-[10px] uppercase font-bold`}>
                  {o.status}
                </span>
              </div>

              {/* COUNTDOWN TIMER HUD */}
              <div className="bg-swiss-light px-3 py-2 border-b border-swiss-dark flex justify-between items-center text-[10px] font-bold">
                <div className="flex items-center gap-1.5">
                  <Clock className={`w-3.5 h-3.5 ${timerInfo.isExceeded ? "text-rose-600 animate-pulse" : "text-swiss-dark/70"}`} />
                  <span className={timerInfo.isExceeded ? "text-rose-700" : "text-swiss-dark/70"}>
                    {timerInfo.isExceeded ? "LIMIT EXCEEDED" : "TIME REMAINING"} ({prepLimit}M LIMIT)
                  </span>
                </div>
                <span className={`px-2 py-0.5 text-[11px] font-black border ${
                  timerInfo.isExceeded 
                    ? "bg-rose-100 text-rose-800 border-rose-600 animate-pulse" 
                    : "bg-swiss-dark text-white border-swiss-dark"
                }`}>
                  {timerInfo.formatted}
                </span>
              </div>

              {/* STAFF ASSIGNMENT HUD ROW */}
              <div className="px-3 py-2 border-b border-swiss-dark bg-white text-[10px] font-mono flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold uppercase text-swiss-dark/60">Assigned:</span>
                  <span className={`px-1.5 py-0.5 font-bold border ${
                    o.assignedStaffName 
                      ? "bg-sand-light text-swiss-dark border-swiss-dark/30" 
                      : "bg-rose-50 text-rose-800 border-rose-200 animate-pulse"
                  }`}>
                    {o.assignedStaffName ? `🧑‍🍳 ${o.assignedStaffName}` : "⚠️ UNASSIGNED"}
                  </span>
                </div>
                <select
                  value={o.assignedStaffId || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val) {
                      const matchedEmp = employees.find(emp => emp.id === val);
                      if (matchedEmp) {
                        handleAssignOrderStaff(o.id, matchedEmp.id, matchedEmp.name);
                      }
                    } else {
                      handleAssignOrderStaff(o.id, "", "");
                    }
                  }}
                  className="bg-swiss-light border border-swiss-dark text-[9px] p-0.5 focus:outline-none cursor-pointer font-mono"
                >
                  <option value="">-- Assign --</option>
                  {employees
                    .filter(emp => emp.hotelId === currentHotelId && emp.attendance === "Present" && (emp.role === "Kitchen Staff" || emp.role === "Waiter"))
                    .map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.role})
                      </option>
                    ))}
                </select>
              </div>

              {/* ITEMS */}
              <div className="p-4 flex-1 space-y-3">
                {o.items.map((item, idx) => (
                  <div key={idx} className="pb-2 border-b border-swiss-gray flex justify-between items-start">
                    <div>
                      <div className="font-bold text-sm text-swiss-dark">{item.quantity}x {item.name}</div>
                      {item.notes && (
                        <div className="text-[10px] text-terracotta bg-amber-50 p-1 border-l-2 border-terracotta mt-1">
                          Notes: {item.notes}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {o.customerNotes && (
                  <div className="bg-swiss-light p-2 border border-swiss-dark text-[10px] mt-2">
                    <span className="font-bold block uppercase text-swiss-dark">Guest Request Note:</span>
                    {o.customerNotes}
                  </div>
                )}
              </div>

              {/* FOOTER CONTROLS */}
              <div className="bg-swiss-light p-3 border-t border-swiss-dark grid grid-cols-3 gap-1">
                <button 
                  onClick={() => handleUpdateOrderStatus(o.id, "Accepted")}
                  className="px-2 py-1.5 bg-neutral-200 hover:bg-neutral-300 font-bold uppercase text-[9px] cursor-pointer"
                >
                  Accept
                </button>
                <button 
                  onClick={() => handleUpdateOrderStatus(o.id, "Preparing")}
                  className="px-2 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold uppercase text-[9px] cursor-pointer"
                >
                  Prepare
                </button>
                <button 
                  onClick={() => handleUpdateOrderStatus(o.id, "Ready")}
                  className="px-2 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold uppercase text-[9px] cursor-pointer"
                >
                  Ready
                </button>
              </div>
            </div>
          )})}

        {hotelOrders.filter(o => o.status !== "Completed" && o.status !== "Cancelled").length === 0 && (
          <div className="col-span-full py-16 text-center border-2 border-dashed border-swiss-dark/30 bg-swiss-light font-mono text-swiss-dark/60">
            No orders currently in the active kitchen queue.
          </div>
        )}
      </div>
    </div>
  );
}
