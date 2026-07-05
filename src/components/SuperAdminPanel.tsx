import React from "react";
import { RefreshCw, Trash2, Info, X, AlertTriangle } from "lucide-react";
import { Hotel, Table, MenuItem } from "../types";

interface SuperAdminPanelProps {
  hotels: Hotel[];
  tables: Table[];
  menuItems: MenuItem[];
  newHotelForm: any;
  setNewHotelForm: any;
  customizerHotelId: string;
  setCustomizerHotelId: any;
  customizerName: string;
  setCustomizerName: any;
  customizerTagline: string;
  setCustomizerTagline: any;
  customizerPrimary: string;
  setCustomizerPrimary: any;
  customizerSecondary: string;
  setCustomizerSecondary: any;
  customizerFont: string;
  setCustomizerFont: any;
  customizerUsername: string;
  setCustomizerUsername: any;
  customizerPassword: string;
  setCustomizerPassword: any;
  superAdminSelectedHotelId: string;
  setSuperAdminSelectedHotelId: any;
  superAdminMenuForm: any;
  setSuperAdminMenuForm: any;
  handleOnboardHotel: (e: React.FormEvent) => void;
  handleSaveCustomBranding: (e: React.FormEvent) => void;
  handleSuperAdminAddMenuItem: (e: React.FormEvent) => void;
  handleDeleteMenuItem: (id: string, name: string) => void;
  fetchData: () => void;
}

export function SuperAdminPanel({
  hotels,
  tables,
  menuItems,
  newHotelForm,
  setNewHotelForm,
  customizerHotelId,
  setCustomizerHotelId,
  customizerName,
  setCustomizerName,
  customizerTagline,
  setCustomizerTagline,
  customizerPrimary,
  setCustomizerPrimary,
  customizerSecondary,
  setCustomizerSecondary,
  customizerFont,
  setCustomizerFont,
  customizerUsername,
  setCustomizerUsername,
  customizerPassword,
  setCustomizerPassword,
  superAdminSelectedHotelId,
  setSuperAdminSelectedHotelId,
  superAdminMenuForm,
  setSuperAdminMenuForm,
  handleOnboardHotel,
  handleSaveCustomBranding,
  handleSuperAdminAddMenuItem,
  handleDeleteMenuItem,
  fetchData,
}: SuperAdminPanelProps) {
  const passwordVal = newHotelForm.password || "";
  const hasMinLength = passwordVal.length >= 8;
  const hasCapital = /[A-Z]/.test(passwordVal);
  const hasNumber = /[0-9]/.test(passwordVal);
  const hasSpecial = /[^A-Za-z0-9]/.test(passwordVal);
  const isPasswordValid = hasMinLength && hasCapital && hasNumber && hasSpecial;

  const editPasswordVal = customizerPassword || "";
  const editHasMinLength = editPasswordVal.length >= 8;
  const editHasCapital = /[A-Z]/.test(editPasswordVal);
  const editHasNumber = /[0-9]/.test(editPasswordVal);
  const editHasSpecial = /[^A-Za-z0-9]/.test(editPasswordVal);
  const isEditPasswordValid = !editPasswordVal || (editHasMinLength && editHasCapital && editHasNumber && editHasSpecial);

  return (
    <div className="space-y-8 animate-fadeIn" id="super-admin-panel">
      <div className="border-b-2 border-swiss-dark pb-2">
        <h2 className="text-2xl font-black uppercase swiss-header text-terracotta">Super Admin Control Engine</h2>
        <p className="text-sm font-mono text-swiss-dark/70">Platform governance, subscription billing, and hotel onboarding automation.</p>
      </div>

      {/* BOARDING ENGINE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border-2 border-swiss-dark p-6">
          <h3 className="text-lg font-bold uppercase tracking-tight mb-4 pb-2 border-b border-swiss-dark">Onboard New Subscriber</h3>
          
          <form onSubmit={handleOnboardHotel} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block font-bold mb-1 uppercase">Hotel / Restaurant Name</label>
              <input 
                type="text" 
                required
                value={newHotelForm.name}
                onChange={(e) => setNewHotelForm({ ...newHotelForm, name: e.target.value })}
                placeholder="e.g. Kathmandu Heritage Inn"
                className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 uppercase">Slogan / Tagline</label>
              <input 
                type="text" 
                value={newHotelForm.tagline}
                onChange={(e) => setNewHotelForm({ ...newHotelForm, tagline: e.target.value })}
                placeholder="e.g. Authentic hospitality experience"
                className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 uppercase">Subscription Plan Level</label>
              <select 
                value={newHotelForm.plan}
                onChange={(e) => setNewHotelForm({ ...newHotelForm, plan: e.target.value as any })}
                className="w-full bg-white border border-swiss-dark p-2"
              >
                <option value="Basic">Basic Plan (QR Ordering, Billing, Reports)</option>
                <option value="Professional">Professional Plan (Basic + Kitchen Display + Inventory + AI)</option>
                <option value="Enterprise">Enterprise Plan (All Features + Multi Branch + CRM + Rooms)</option>
              </select>
              <p className="text-[10px] text-swiss-dark/60 mt-1">
                Enabling higher subscription tier automatically activates associated system controllers.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold mb-1 uppercase">Login Username</label>
                <input 
                  type="text" 
                  required
                  value={newHotelForm.username}
                  onChange={(e) => setNewHotelForm({ ...newHotelForm, username: e.target.value })}
                  placeholder="e.g. durbar_inn"
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 uppercase">Login Password</label>
                <input 
                  type="text" 
                  required
                  value={newHotelForm.password}
                  onChange={(e) => setNewHotelForm({ ...newHotelForm, password: e.target.value })}
                  placeholder="e.g. Pass@word123"
                  className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta font-bold"
                />
                
                {/* Real-time Checklist */}
                <div className="mt-2 space-y-1 text-[10px] font-mono text-swiss-dark bg-neutral-50 border border-swiss-dark/20 p-2.5">
                  <p className="font-bold uppercase text-[9px] mb-1.5 text-swiss-dark/70">Security Checklist:</p>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                    <div className="flex items-center gap-1">
                      <span className={hasMinLength ? "text-emerald-700 font-bold" : "text-rose-700 font-bold"}>
                        {hasMinLength ? "✓" : "✗"}
                      </span>
                      <span className={hasMinLength ? "text-emerald-800" : "text-swiss-dark/50"}>8+ Characters</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={hasCapital ? "text-emerald-700 font-bold" : "text-rose-700 font-bold"}>
                        {hasCapital ? "✓" : "✗"}
                      </span>
                      <span className={hasCapital ? "text-emerald-800" : "text-swiss-dark/50"}>Capital Letter</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={hasNumber ? "text-emerald-700 font-bold" : "text-rose-700 font-bold"}>
                        {hasNumber ? "✓" : "✗"}
                      </span>
                      <span className={hasNumber ? "text-emerald-800" : "text-swiss-dark/50"}>Numeric Digit</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={hasSpecial ? "text-emerald-700 font-bold" : "text-rose-700 font-bold"}>
                        {hasSpecial ? "✓" : "✗"}
                      </span>
                      <span className={hasSpecial ? "text-emerald-800" : "text-swiss-dark/50"}>Special Symbol</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold mb-1 uppercase">Primary Theme</label>
                <input 
                  type="color" 
                  value={newHotelForm.primaryColor}
                  onChange={(e) => setNewHotelForm({ ...newHotelForm, primaryColor: e.target.value })}
                  className="w-full h-8 bg-transparent cursor-pointer border border-swiss-dark"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 uppercase">Secondary Theme</label>
                <input 
                  type="color" 
                  value={newHotelForm.secondaryColor}
                  onChange={(e) => setNewHotelForm({ ...newHotelForm, secondaryColor: e.target.value })}
                  className="w-full h-8 bg-transparent cursor-pointer border border-swiss-dark"
                />
              </div>
            </div>

            {passwordVal && !isPasswordValid && (
              <div className="bg-rose-50 border border-rose-600 text-rose-800 p-2.5 font-bold text-[10px] uppercase leading-tight">
                ⚠️ Password does not satisfy all required enterprise criteria (Length, capital, number, symbol).
              </div>
            )}

            <button 
              type="submit"
              disabled={passwordVal ? !isPasswordValid : false}
              className={`w-full p-3 font-bold uppercase transition-all tracking-wider font-sans text-xs border-2 border-swiss-dark ${
                passwordVal && !isPasswordValid 
                  ? "bg-neutral-100 text-neutral-400 cursor-not-allowed border-neutral-300" 
                  : "bg-terracotta hover:bg-swiss-dark text-white cursor-pointer"
              }`}
            >
              Automate Onboarding Provision
            </button>
          </form>
        </div>

        {/* ACTIVE SUBSCRIBERS TABLE */}
        <div className="lg:col-span-2 bg-white border-2 border-swiss-dark p-6">
          <h3 className="text-lg font-bold uppercase tracking-tight mb-4 pb-2 border-b border-swiss-dark">Active Client Tenancy List</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full font-mono text-xs text-left border-collapse">
              <thead>
                <tr className="bg-swiss-gray border-b border-swiss-dark">
                  <th className="p-3">Tenant Details</th>
                  <th className="p-3">Plan Level</th>
                  <th className="p-3">Data Status</th>
                  <th className="p-3">Branches</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {hotels.map(h => (
                  <tr key={h.id} className="border-b border-swiss-gray hover:bg-swiss-light">
                    <td className="p-3 font-sans">
                      <div className="font-bold text-swiss-dark text-sm">{h.name}</div>
                      <div className="text-xs text-swiss-dark/60 font-mono">{h.tagline}</div>
                      <div className="text-[10px] text-terracotta font-mono mt-1">Tenant ID: {h.id}</div>
                      <div className="text-[10px] font-mono mt-1.5 p-1 bg-neutral-100 border border-neutral-200 inline-block">
                        <span className="font-bold text-swiss-dark">User:</span> <span className="text-blue-700 font-semibold">{h.username || "N/A"}</span>
                        <span className="mx-2 text-neutral-300">|</span>
                        <span className="font-bold text-swiss-dark">Pass:</span> <span className="text-blue-700 font-semibold">{h.password || "N/A"}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                        h.plan === "Enterprise" ? "bg-amber-100 text-amber-800" : h.plan === "Professional" ? "bg-blue-100 text-blue-800" : "bg-neutral-100 text-neutral-800"
                      }`}>
                        {h.plan}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex items-center gap-1 font-bold ${h.status === "Active" ? "text-emerald-600" : "text-rose-600"}`}>
                        <span className={`w-2 h-2 rounded-full ${h.status === "Active" ? "bg-emerald-600" : "bg-rose-600"}`}></span>
                        {h.status}
                      </span>
                    </td>
                    <td className="p-3 text-swiss-dark/70">
                      {h.branches.length} Branch(es)
                    </td>
                    <td className="p-3 text-right space-x-1">
                      {h.status === "Active" ? (
                        <button 
                          onClick={async () => {
                            await fetch(`/api/hotels/${h.id}`, {
                              method: "PUT",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ status: "Suspended" })
                            });
                            fetchData();
                          }}
                          className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold uppercase tracking-wider cursor-pointer text-[10px]"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button 
                          onClick={async () => {
                            await fetch(`/api/hotels/${h.id}`, {
                              method: "PUT",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ status: "Active" })
                            });
                            fetchData();
                          }}
                          className="px-2 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold uppercase tracking-wider cursor-pointer text-[10px]"
                        >
                          Activate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SYSTEM ANALYTICS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono">
        <div className="bg-swiss-gray p-4 border border-swiss-dark">
          <span className="text-xs uppercase text-swiss-dark/60 block">Total SaaS Revenue</span>
          <span className="text-2xl font-bold text-swiss-dark">NPR {hotels.length * 12500}/mo</span>
          <span className="text-[10px] block mt-1 text-emerald-600 font-bold">100% On-Time Billing</span>
        </div>
        <div className="bg-swiss-gray p-4 border border-swiss-dark">
          <span className="text-xs uppercase text-swiss-dark/60 block">Global Active Nodes</span>
          <span className="text-2xl font-bold text-swiss-dark">{hotels.reduce((acc, h) => acc + h.branches.length, 0)} Branches</span>
          <span className="text-[10px] block mt-1 text-swiss-dark/60">Distributed Multi-Region</span>
        </div>
        <div className="bg-swiss-gray p-4 border border-swiss-dark">
          <span className="text-xs uppercase text-swiss-dark/60 block">Server Health Status</span>
          <span className="text-2xl font-bold text-swiss-dark">99.98%</span>
          <span className="text-[10px] block mt-1 text-emerald-600 font-bold">Active API Gateways</span>
        </div>
        <div className="bg-swiss-gray p-4 border border-swiss-dark">
          <span className="text-xs uppercase text-swiss-dark/60 block">Global Active Tables</span>
          <span className="text-2xl font-bold text-swiss-dark">{tables.length} Connected QR</span>
          <span className="text-[10px] block mt-1 text-swiss-dark/60">Autonomous QR Provisioning</span>
        </div>
      </div>

      {/* TENANT BRAND CUSTOMIZATION & COLOR SYSTEM HUB */}
      <div className="bg-white border-2 border-swiss-dark p-6 space-y-6">
        <div>
          <h3 className="text-lg font-bold uppercase tracking-tight">Tenant Brand Customization Control</h3>
          <p className="text-xs text-swiss-dark/70 font-mono">Assign and persist custom primaryColor, secondaryColor, and corporate typography font settings for individual hotel properties.</p>
        </div>

        <form onSubmit={handleSaveCustomBranding} className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono text-xs">
          {/* LEFT COLUMN: TENANT & DETAILS */}
          <div className="space-y-4">
            <div>
              <label className="block font-bold mb-1 uppercase text-terracotta">Select Client Tenant</label>
              <select
                value={customizerHotelId || (hotels.length ? hotels[0].id : "")}
                onChange={(e) => setCustomizerHotelId(e.target.value)}
                className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark font-bold cursor-pointer font-mono mb-2"
              >
                <option value="">-- Choose Hotel Tenant --</option>
                {hotels.map(h => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.id})
                  </option>
                ))}
              </select>

              {/* Lock status banner & Unlock action button */}
              {(() => {
                const targetId = customizerHotelId || (hotels.length ? hotels[0].id : "");
                const selectedHotel = hotels.find(h => h.id === targetId);
                if (selectedHotel && selectedHotel.isLocked) {
                  return (
                    <div className="bg-rose-50 border border-rose-400 p-2.5 flex items-center justify-between gap-2 mt-2 animate-fadeIn rounded-sm">
                      <div>
                        <p className="font-bold text-rose-800 uppercase text-[9px] flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          Account Locked
                        </p>
                        <p className="text-[8px] text-rose-700 font-sans mt-0.5">
                          Too many failed attempts ({selectedHotel.loginAttempts || 6}/6).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const response = await fetch(`/api/hotels/${selectedHotel.id}/unlock`, {
                              method: "POST",
                              headers: {
                                "Authorization": `Bearer ${localStorage.getItem("hospitality_auth_token")}`,
                                "Content-Type": "application/json"
                              }
                            });
                            if (response.ok) {
                              fetchData();
                            } else {
                              const errData = await response.json().catch(() => ({}));
                              alert(errData.error || "Failed to unlock client.");
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className="bg-rose-700 hover:bg-rose-800 text-white font-bold px-2.5 py-1.5 uppercase text-[9px] transition-colors border-none cursor-pointer rounded-sm"
                      >
                        Unlock
                      </button>
                    </div>
                  );
                }
                return null;
              })()}
            </div>

            <div>
              <label className="block font-bold mb-1 uppercase">Corporate Brand Name</label>
              <input
                type="text"
                required
                value={customizerName}
                onChange={(e) => setCustomizerName(e.target.value)}
                placeholder="e.g. Kathmandu Heritage Inn"
                className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 uppercase">Slogan / Brand Subtitle</label>
              <input
                type="text"
                value={customizerTagline}
                onChange={(e) => setCustomizerTagline(e.target.value)}
                placeholder="e.g. Traditional Nepali Fine Gastronomy"
                className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 uppercase text-terracotta">Update Login Username</label>
              <input
                type="text"
                required
                value={customizerUsername}
                onChange={(e) => setCustomizerUsername(e.target.value)}
                placeholder="e.g. kathmandu_heritage"
                className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta font-bold"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 uppercase text-terracotta">Update Password (Blank to Keep)</label>
              <input
                type="password"
                value={customizerPassword}
                onChange={(e) => setCustomizerPassword(e.target.value)}
                placeholder="Type new strong password..."
                className="w-full bg-swiss-light border border-swiss-dark p-2 text-swiss-dark focus:outline-none focus:border-terracotta font-bold"
              />
            </div>

            {customizerPassword && (
              <div className="bg-swiss-light p-2.5 border border-swiss-dark text-[9px] font-sans space-y-1">
                <span className="font-bold text-[8px] uppercase block mb-1 text-swiss-dark/70">Password Security Check:</span>
                <div className="flex items-center gap-1.5">
                  <span className={editHasMinLength ? "text-emerald-700 font-bold" : "text-neutral-400"}>
                    {editHasMinLength ? "✓" : "○"} 8+ Characters
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={editHasCapital ? "text-emerald-700 font-bold" : "text-neutral-400"}>
                    {editHasCapital ? "✓" : "○"} Capital Letter (A-Z)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={editHasNumber ? "text-emerald-700 font-bold" : "text-neutral-400"}>
                    {editHasNumber ? "✓" : "○"} Number (0-9)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={editHasSpecial ? "text-emerald-700 font-bold" : "text-neutral-400"}>
                    {editHasSpecial ? "✓" : "○"} Special Character (!@#$ etc.)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* MIDDLE COLUMN: STYLE CONFIGURATION */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1 uppercase">Primary Brand Accent</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={customizerPrimary}
                    onChange={(e) => setCustomizerPrimary(e.target.value)}
                    className="w-12 h-9 bg-transparent cursor-pointer border border-swiss-dark"
                  />
                  <input
                    type="text"
                    value={customizerPrimary}
                    onChange={(e) => setCustomizerPrimary(e.target.value)}
                    className="w-full bg-swiss-light border border-swiss-dark p-2 text-center uppercase text-[10px] font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 uppercase">Secondary Highlight</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={customizerSecondary}
                    onChange={(e) => setCustomizerSecondary(e.target.value)}
                    className="w-12 h-9 bg-transparent cursor-pointer border border-swiss-dark"
                  />
                  <input
                    type="text"
                    value={customizerSecondary}
                    onChange={(e) => setCustomizerSecondary(e.target.value)}
                    className="w-full bg-swiss-light border border-swiss-dark p-2 text-center uppercase text-[10px] font-bold"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1 uppercase text-terracotta">Selected Typography Suite</label>
              <select
                value={customizerFont}
                onChange={(e) => setCustomizerFont(e.target.value)}
                className="w-full bg-white border border-swiss-dark p-2 font-mono text-[11px]"
              >
                <option value="Inter">Inter (Swiss Minimalist Sans-Serif)</option>
                <option value="Space Grotesk">Space Grotesk (Tech Modernist)</option>
                <option value="Outfit">Outfit (Clean Geometric Sans)</option>
                <option value="Playfair Display">Playfair Display (High-End Serif)</option>
                <option value="Instrument Serif">Instrument Serif (Elegant Fine Dining Classic)</option>
                <option value="JetBrains Mono">JetBrains Mono (Technical Brutalist)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={editPasswordVal ? !isEditPasswordValid : false}
              className={`w-full p-2.5 font-bold uppercase transition-all tracking-wider border-none mt-2 text-xs font-sans rounded-sm ${
                editPasswordVal && !isEditPasswordValid
                  ? "bg-neutral-100 text-neutral-400 cursor-not-allowed border-neutral-300"
                  : "bg-swiss-dark hover:bg-terracotta text-white hover:text-white cursor-pointer"
              }`}
            >
              Persist Brand & Credentials
            </button>
          </div>

          {/* RIGHT COLUMN: BRAND PREVIEW */}
          <div className="border border-swiss-dark p-4 bg-swiss-light flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase text-swiss-dark/50 block mb-2">Live Corporate Identity Preview</span>
              
              <div 
                className="border border-swiss-dark p-4 bg-white shadow-sm space-y-3"
                style={{ fontFamily: `${customizerFont}, sans-serif` }}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm" style={{ color: customizerPrimary }}>
                      {customizerName || "Brand Name"}
                    </h4>
                    <p className="text-[9px] text-swiss-dark/60 italic font-mono">
                      {customizerTagline || "Brand Slogan Tagline"}
                    </p>
                  </div>
                  <span 
                    className="text-[8px] font-bold px-1.5 py-0.5 uppercase font-mono"
                    style={{ backgroundColor: customizerSecondary, color: "#1E1A17" }}
                  >
                    Enterprise
                  </span>
                </div>

                <div className="border-t border-dashed border-swiss-gray pt-2 flex gap-2">
                  <button 
                    type="button"
                    className="text-[9px] font-bold uppercase px-2 py-1 text-white cursor-pointer font-mono"
                    style={{ backgroundColor: customizerPrimary }}
                  >
                    Action One
                  </button>
                  <button 
                    type="button"
                    className="text-[9px] font-bold uppercase px-2 py-1 border text-swiss-dark cursor-pointer font-mono"
                    style={{ borderColor: customizerPrimary }}
                  >
                    Action Two
                  </button>
                </div>
              </div>
            </div>

            <div className="text-[9px] text-swiss-dark/50 mt-4 leading-relaxed font-sans">
              Applying settings immediately updates this tenant's client views (Guest menus, QR orders, and staff dashboards) to match their corporate color theme and typeface selection.
            </div>
          </div>
        </form>
      </div>

      {/* PLATFORM MENU GOVERNANCE HUB */}
      <div className="bg-white border-2 border-swiss-dark p-6 space-y-6">
        <div className="border-b border-swiss-dark pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h3 className="text-lg font-bold uppercase tracking-tight">Platform Menu Catalogue Governance</h3>
            <p className="text-xs text-swiss-dark/70 font-mono">Select a hotel client to manage, add, or remove items from their menu catalogue.</p>
          </div>
          <div className="font-mono text-xs w-full sm:w-auto">
            <label className="block font-bold mb-1 uppercase text-terracotta">Select Hotel Client</label>
            <select
              value={superAdminSelectedHotelId || (hotels.length ? hotels[0].id : "")}
              onChange={(e) => setSuperAdminSelectedHotelId(e.target.value)}
              className="bg-swiss-light border border-swiss-dark p-2 text-swiss-dark font-bold w-full sm:w-64 cursor-pointer font-mono"
            >
              {hotels.map(h => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.id})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* FORM AND LISTING GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono">
          {/* Add Dish Form */}
          <div className="border border-swiss-dark p-4 bg-swiss-light/30">
            <h4 className="text-sm font-bold uppercase tracking-tight mb-4 pb-1 border-b border-swiss-dark text-swiss-dark">
              Add New Dish for Tenant
            </h4>
            <form onSubmit={handleSuperAdminAddMenuItem} className="space-y-3 font-mono text-[11px]">
              <div>
                <label className="block font-bold mb-0.5 uppercase">Dish Name</label>
                <input 
                  type="text" 
                  required
                  value={superAdminMenuForm.name}
                  onChange={(e) => setSuperAdminMenuForm({ ...superAdminMenuForm, name: e.target.value })}
                  placeholder="e.g. Kathmandu Thali Set"
                  className="w-full bg-white border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-0.5 uppercase">Category</label>
                <select 
                  value={superAdminMenuForm.category}
                  onChange={(e) => setSuperAdminMenuForm({ ...superAdminMenuForm, category: e.target.value })}
                  className="w-full bg-white border border-swiss-dark p-2"
                >
                  <option value="Momo & Dumplings">Momo & Dumplings</option>
                  <option value="Traditional Meals">Traditional Meals</option>
                  <option value="Starters">Starters</option>
                  <option value="Beverages">Beverages</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-0.5 uppercase">Price (NPR)</label>
                <input 
                  type="number" 
                  required
                  value={superAdminMenuForm.price}
                  onChange={(e) => setSuperAdminMenuForm({ ...superAdminMenuForm, price: Number(e.target.value) })}
                  placeholder="e.g. 450"
                  className="w-full bg-white border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-0.5 uppercase">Prep Time</label>
                <input 
                  type="text" 
                  value={superAdminMenuForm.prepTime}
                  onChange={(e) => setSuperAdminMenuForm({ ...superAdminMenuForm, prepTime: e.target.value })}
                  placeholder="e.g. 20 min"
                  className="w-full bg-white border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-0.5 uppercase">Description</label>
                <textarea 
                  value={superAdminMenuForm.description}
                  onChange={(e) => setSuperAdminMenuForm({ ...superAdminMenuForm, description: e.target.value })}
                  placeholder="Full flavor profile..."
                  className="w-full bg-white border border-swiss-dark p-2 text-swiss-dark focus:outline-none h-16 resize-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-0.5 uppercase">Ingredients (comma sep)</label>
                <input 
                  type="text" 
                  value={superAdminMenuForm.ingredients}
                  onChange={(e) => setSuperAdminMenuForm({ ...superAdminMenuForm, ingredients: e.target.value })}
                  placeholder="Rice, Lentils, Ghee"
                  className="w-full bg-white border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-0.5 uppercase">Allergens (comma sep)</label>
                <input 
                  type="text" 
                  value={superAdminMenuForm.allergens}
                  onChange={(e) => setSuperAdminMenuForm({ ...superAdminMenuForm, allergens: e.target.value })}
                  placeholder="Dairy"
                  className="w-full bg-white border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-0.5 uppercase">Dish Image URL</label>
                <input 
                  type="text" 
                  value={superAdminMenuForm.image || ""}
                  onChange={(e) => setSuperAdminMenuForm({ ...superAdminMenuForm, image: e.target.value })}
                  placeholder="e.g. https://images.unsplash.com/photo-..."
                  className="w-full bg-white border border-swiss-dark p-2 text-swiss-dark focus:outline-none"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-terracotta hover:bg-swiss-dark text-white p-2.5 font-bold uppercase transition-all tracking-wider cursor-pointer border-none text-[10px] font-sans"
              >
                Provision Dish
              </button>
            </form>
          </div>

          {/* Catalogue List */}
          <div className="lg:col-span-2 border border-swiss-dark p-4 bg-swiss-light">
            <h4 className="text-sm font-bold uppercase tracking-tight mb-4 pb-1 border-b border-swiss-dark">
              Live Catalogue: {hotels.find(h => h.id === (superAdminSelectedHotelId || (hotels.length ? hotels[0].id : "")))?.name || "Selected Tenant"}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto pr-1">
              {menuItems.filter(m => m.hotelId === (superAdminSelectedHotelId || (hotels.length ? hotels[0].id : ""))).map(item => (
                <div key={item.id} className="bg-white border border-swiss-dark p-3 font-mono text-[11px] flex flex-col justify-between hover:shadow-sm">
                  <div>
                    <div className="flex justify-between items-start gap-1">
                      <span className="font-bold text-swiss-dark leading-tight">{item.name}</span>
                      <span className="text-[10px] text-terracotta font-bold whitespace-nowrap shrink-0 font-mono">
                        NPR {item.price}
                      </span>
                    </div>
                    <span className="text-[9px] bg-swiss-gray text-swiss-dark px-1 py-0.25 uppercase font-bold tracking-wider inline-block mt-0.5 font-mono">
                      {item.category}
                    </span>
                    {item.description && (
                      <p className="text-swiss-dark/70 text-[10px] mt-1 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                    <div className="text-[9px] text-swiss-dark/50 mt-1.5 flex gap-2 font-mono">
                      <span>⏱️ {item.prepTime}</span>
                      <span>• ID: {item.id}</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-1.5 border-t border-swiss-gray flex justify-end">
                    <button
                      onClick={() => handleDeleteMenuItem(item.id, item.name)}
                      className="bg-rose-50 hover:bg-rose-800 hover:text-white text-rose-800 font-bold uppercase text-[9px] px-2 py-1 flex items-center gap-1 transition-colors border border-rose-800 cursor-pointer font-mono"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                      Remove Dish
                    </button>
                  </div>
                </div>
              ))}
              {menuItems.filter(m => m.hotelId === (superAdminSelectedHotelId || (hotels.length ? hotels[0].id : ""))).length === 0 && (
                <div className="col-span-full border border-dashed border-swiss-dark p-6 text-center text-swiss-dark/50 font-mono">
                  No dishes configured for this hotel client yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
