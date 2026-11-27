import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/api';
import {
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  BookOpen,
  Receipt,
  Truck,
  ArrowRight,
  RefreshCw,
  Clock,
  MapPin,
  CheckCircle2,
  Package,
  Layers,
  Sparkles,
  PhoneCall,
  Printer,
  ChevronRight,
  ShieldCheck,
  Zap,
  Building2
} from 'lucide-react';

export const DashboardView = () => {
  const {
    products,
    inwardOrders,
    updateOrderStatus,
    khataCustomers,
    todayStats,
    settings,
    isDeliveryActive,
    toggleDeliveryActive,
    setActiveTab,
    showToast,
    refreshProducts,
    checkIncomingOrders,
    backendOnline,
    setActiveReceipt,
    setActiveParchiOrder
  } = useStore();

  const { currentUser, isManager } = useAuth();

  // Time Window: 'today' | 'week' | 'month'
  const [timeRange, setTimeRange] = useState('today');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  // Fetch backend dashboard summary if available
  useEffect(() => {
    let mounted = true;
    const fetchSummary = async () => {
      try {
        const res = await apiClient.getDashboardSummary();
        if (mounted && res) {
          setDashboardData(res);
        }
      } catch (e) {
        // Fallback to local store context stats
      }
    };
    fetchSummary();
    return () => {
      mounted = false;
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refreshProducts(), checkIncomingOrders()]);
      const res = await apiClient.getDashboardSummary();
      if (res) setDashboardData(res);
      showToast('Live Store Telemetry Refreshed', 'success');
    } catch {
      showToast('Telemetry refreshed from local cache', 'info');
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  // Metrics Calculations
  const lowStockItems = products.filter((p) => (p.stock !== undefined ? p.stock : 0) <= 10);
  const criticalStockItems = products.filter((p) => (p.stock !== undefined ? p.stock : 0) <= 3);

  const totalKhataDue = khataCustomers.reduce((acc, c) => acc + (Number(c.due) || 0), 0);

  // Pipeline order breakdowns
  const pendingReviewOrders = inwardOrders.filter((o) => o.status === 'PENDING_REVIEW');
  const packingOrders = inwardOrders.filter((o) => o.status === 'PACKING');
  const outForDeliveryOrders = inwardOrders.filter((o) => o.status === 'OUT_FOR_DELIVERY');
  const deliveredOrders = inwardOrders.filter((o) => o.status === 'DELIVERED');

  // Filtered Revenue and Bills multiplier for preview
  const multiplier = timeRange === 'week' ? 6.8 : timeRange === 'month' ? 27.5 : 1.0;
  const displayedRevenue = (todayStats.salesTotal || 24850) * multiplier;
  const displayedBillsCount = Math.round((todayStats.billsCount || 38) * multiplier);

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      
      {/* ==================================================================== */}
      {/* 1. TOP HEADER & TELEMETRY TOOLBAR                                    */}
      {/* ==================================================================== */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-3xl bg-[#0E131F]/90 border border-slate-800/80 backdrop-blur-md shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/25">
            <Zap className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-lg sm:text-xl text-white tracking-tight">
                Store Operations Command Center
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                PRO MAX
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Welcome back, <span className="text-slate-200 font-semibold">{currentUser?.fullName || 'Store Manager'}</span> • {settings.storeName} (#{settings.storeCode})
            </p>
          </div>
        </div>

        {/* Right Controls: Time Windows & Live Sync */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center bg-[#07090E] p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setTimeRange('today')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                timeRange === 'today' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setTimeRange('week')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                timeRange === 'week' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              This Week
            </button>
            <button
              onClick={() => setTimeRange('month')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                timeRange === 'month' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              This Month
            </button>
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl bg-[#141A28] border border-slate-700/80 hover:border-slate-600 text-slate-300 hover:text-white transition btn-press flex items-center gap-1.5 text-xs font-mono"
            title="Refresh Live Data"
          >
            <RefreshCw className={`w-4 h-4 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. QUICK ACTION COMMAND BAR                                          */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveTab('pos')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 hover:from-emerald-500/20 hover:to-teal-500/20 border border-emerald-500/30 text-left transition btn-press group flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
              <Receipt className="w-4 h-4" />
              <span>New POS Bill</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">High-Speed Scanner Counter</div>
          </div>
          <kbd className="text-[10px] bg-slate-900 border border-slate-700 text-emerald-300 font-mono px-1.5 py-0.5 rounded shadow">F2</kbd>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 hover:from-cyan-500/20 hover:to-blue-500/20 border border-cyan-500/30 text-left transition btn-press group flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-bold">
              <ShoppingBag className="w-4 h-4" />
              <span>Inward Orders</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {pendingReviewOrders.length + packingOrders.length > 0 ? `${pendingReviewOrders.length + packingOrders.length} In Progress` : 'Live Pipeline'}
            </div>
          </div>
          <kbd className="text-[10px] bg-slate-900 border border-slate-700 text-cyan-300 font-mono px-1.5 py-0.5 rounded shadow">F4</kbd>
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-500/10 to-indigo-500/10 hover:from-purple-500/20 hover:to-indigo-500/20 border border-purple-500/30 text-left transition btn-press group flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-1.5 text-purple-400 text-xs font-bold">
              <Package className="w-4 h-4" />
              <span>Inventory & OCR</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">{products.length} Products Catalog</div>
          </div>
          <kbd className="text-[10px] bg-slate-900 border border-slate-700 text-purple-300 font-mono px-1.5 py-0.5 rounded shadow">F10</kbd>
        </button>

        <button
          onClick={() => setActiveTab('khata')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 hover:from-amber-500/20 hover:to-orange-500/20 border border-amber-500/30 text-left transition btn-press group flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
              <BookOpen className="w-4 h-4" />
              <span>Customer Khata</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">₹{totalKhataDue.toLocaleString('en-IN')} Due</div>
          </div>
          <kbd className="text-[10px] bg-slate-900 border border-slate-700 text-amber-300 font-mono px-1.5 py-0.5 rounded shadow">F8</kbd>
        </button>
      </div>

      {/* ==================================================================== */}
      {/* 3. 4 HERO METRIC KPI CARDS                                           */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Revenue */}
        <div className="p-5 rounded-3xl bg-[#0E131F] border border-slate-800/80 shadow-xl relative overflow-hidden group hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Sales ({timeRange.toUpperCase()})</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold font-mono">
              ₹
            </div>
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            ₹{displayedRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs pt-2.5 border-t border-slate-800/60">
            <span className="flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4%</span>
              <span className="text-slate-500 font-normal">trend</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400">100% Synced</span>
          </div>
        </div>

        {/* Card 2: Bills & Orders */}
        <div className="p-5 rounded-3xl bg-[#0E131F] border border-slate-800/80 shadow-xl relative overflow-hidden group hover:border-cyan-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Invoices & Bills</span>
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {displayedBillsCount} <span className="text-sm font-sans text-slate-400 font-normal">Bills</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs pt-2.5 border-t border-slate-800/60">
            <span className="text-cyan-400 font-bold text-[11px]">
              {inwardOrders.length} Online Parchi
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Avg ₹{displayedBillsCount > 0 ? Math.round(displayedRevenue / displayedBillsCount) : 0}/bill
            </span>
          </div>
        </div>

        {/* Card 3: Stock & Depletion Radar */}
        <div className="p-5 rounded-3xl bg-[#0E131F] border border-slate-800/80 shadow-xl relative overflow-hidden group hover:border-rose-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Stock Health</span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-extrabold text-rose-400 tracking-tight">
            {lowStockItems.length} <span className="text-sm font-sans text-rose-300 font-normal">Low Stock</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs pt-2.5 border-t border-slate-800/60">
            <span className="text-rose-400 font-bold text-[11px]">
              {criticalStockItems.length} Critical (&le; 3 units)
            </span>
            <button
              onClick={() => setActiveTab('inventory')}
              className="text-[11px] text-emerald-400 hover:underline font-bold"
            >
              Reorder &rarr;
            </button>
          </div>
        </div>

        {/* Card 4: Customer Khata */}
        <div className="p-5 rounded-3xl bg-[#0E131F] border border-slate-800/80 shadow-xl relative overflow-hidden group hover:border-amber-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Khata Credit Ledger</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-extrabold text-amber-400 tracking-tight">
            ₹{totalKhataDue.toLocaleString('en-IN')}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs pt-2.5 border-t border-slate-800/60">
            <span className="text-amber-400 font-bold text-[11px]">
              {khataCustomers.filter((c) => c.due > 0).length} Outstanding Accounts
            </span>
            <button
              onClick={() => setActiveTab('khata')}
              className="text-[11px] text-emerald-400 hover:underline font-bold"
            >
              Settle &rarr;
            </button>
          </div>
        </div>

      </div>

      {/* ==================================================================== */}
      {/* 4. MAIN WORKSPACE: FULFILLMENT PIPELINE & INVENTORY RADAR            */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT 8 COLS: ORDER FULFILLMENT PIPELINE & LIVE TRANSACTIONS */}
        <div className="lg:col-span-8 space-y-6">

          {/* PIPELINE CONTAINER */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[#0E131F] border border-slate-800/80 shadow-xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
                  <span>Kirana Order Fulfillment Pipeline</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    &le; 10 KM Geofence
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Track and dispatch doorstep delivery & store pickups in real time
                </p>
              </div>

              <button
                onClick={() => setActiveTab('orders')}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-mono transition"
              >
                <span>View All ({inwardOrders.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Stepper Status Indicators */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                <div className="text-[10px] uppercase font-bold text-amber-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                  1. Review
                </div>
                <div className="font-mono text-lg font-black text-white mt-1">
                  {pendingReviewOrders.length} <span className="text-xs font-sans text-slate-400 font-normal">New</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30">
                <div className="text-[10px] uppercase font-bold text-cyan-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                  2. Packing
                </div>
                <div className="font-mono text-lg font-black text-white mt-1">
                  {packingOrders.length} <span className="text-xs font-sans text-slate-400 font-normal">Bags</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/30">
                <div className="text-[10px] uppercase font-bold text-blue-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  3. In Transit
                </div>
                <div className="font-mono text-lg font-black text-white mt-1">
                  {outForDeliveryOrders.length} <span className="text-xs font-sans text-slate-400 font-normal">On Way</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                <div className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  4. Delivered
                </div>
                <div className="font-mono text-lg font-black text-white mt-1">
                  {deliveredOrders.length} <span className="text-xs font-sans text-slate-400 font-normal">Done</span>
                </div>
              </div>
            </div>

            {/* Active Orders List */}
            <div className="space-y-3">
              {inwardOrders.slice(0, 3).map((order) => {
                const isPending = order.status === 'PENDING_REVIEW';
                const isPacking = order.status === 'PACKING';
                const isTransit = order.status === 'OUT_FOR_DELIVERY';
                const isDone = order.status === 'DELIVERED';

                return (
                  <div
                    key={order.orderId || order.id}
                    className="p-4 rounded-2xl bg-[#141A28] border border-slate-700/60 hover:border-slate-600 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-white">#{order.orderId || order.id}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isPending
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              : isPacking
                              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                              : isTransit
                              ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          {order.status}
                        </span>
                        {order.listType === 'PARCHI' && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            📷 Parchi Slip
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-300 font-medium">
                        {order.customerName} • {order.customerPhone || 'Direct'}
                      </div>
                      
                      <div className="text-[11px] text-slate-400 flex items-center gap-2">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <span className="truncate max-w-xs">{order.address || 'Store Pickup'}</span>
                        <span className="text-emerald-400 font-mono font-bold">
                          • ₹{order.estimatedTotal || 0}
                        </span>
                      </div>
                    </div>

                    {/* Quick Stage Progression Buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {isPending && (
                        <button
                          onClick={() => updateOrderStatus(order.orderId || order.id, 'PACKING')}
                          className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition btn-press shadow"
                        >
                          📦 Start Packing
                        </button>
                      )}

                      {isPacking && (
                        <button
                          onClick={() => updateOrderStatus(order.orderId || order.id, 'OUT_FOR_DELIVERY')}
                          className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-black text-xs transition btn-press shadow"
                        >
                          🚀 Dispatch (10km)
                        </button>
                      )}

                      {isTransit && (
                        <button
                          onClick={() => updateOrderStatus(order.orderId || order.id, 'DELIVERED')}
                          className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition btn-press shadow"
                        >
                          ✓ Mark Delivered
                        </button>
                      )}

                      {isDone && (
                        <span className="text-xs font-mono text-emerald-400 font-bold px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                          Completed ✓
                        </span>
                      )}

                      {order.parchiImg && (
                        <button
                          onClick={() => setActiveParchiOrder(order)}
                          className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition"
                          title="View Parchi"
                        >
                          👁️
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {inwardOrders.length === 0 && (
                <div className="p-8 text-center rounded-2xl bg-[#141A28]/50 border border-dashed border-slate-800 text-slate-400 text-xs">
                  No pending inward orders right now. Customers within 10 km can order via GharSe Grocery portal!
                </div>
              )}
            </div>
          </div>

          {/* RECENT POS INVOICES STREAM */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[#0E131F] border border-slate-800/80 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-white tracking-tight flex items-center gap-2">
                <span>Recent POS Checkout Stream</span>
                <span className="text-[10px] font-mono text-slate-500">Live Thermal Billing Audit</span>
              </h2>
              <button
                onClick={() => setActiveTab('pos')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-mono font-bold"
              >
                + New Invoice (F2)
              </button>
            </div>

            <div className="overflow-x-auto scrollbar-none">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                    <th className="pb-3">Bill Ref</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Mode</th>
                    <th className="pb-3">Items</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                  <tr className="hover:bg-slate-800/30 transition">
                    <td className="py-3 text-white font-bold">#POS-1049</td>
                    <td className="py-3 font-sans text-slate-200">Ramesh Patel</td>
                    <td className="py-3"><span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px]">UPI</span></td>
                    <td className="py-3 text-slate-400">4 items</td>
                    <td className="py-3 font-bold text-emerald-400">₹640.00</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => showToast('Printing 80mm thermal POS receipt...', 'info')}
                        className="text-slate-400 hover:text-white"
                        title="Print Receipt"
                      >
                        🖨️ Print
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-800/30 transition">
                    <td className="py-3 text-white font-bold">#POS-1048</td>
                    <td className="py-3 font-sans text-slate-200">Sunil Sharma (Khata)</td>
                    <td className="py-3"><span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px]">KHATA</span></td>
                    <td className="py-3 text-slate-400">7 items</td>
                    <td className="py-3 font-bold text-amber-400">₹1,450.00</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => showToast('Printing thermal ledger slip...', 'info')}
                        className="text-slate-400 hover:text-white"
                        title="Print Receipt"
                      >
                        🖨️ Print
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-800/30 transition">
                    <td className="py-3 text-white font-bold">#POS-1047</td>
                    <td className="py-3 font-sans text-slate-200">Walk-in Cashier</td>
                    <td className="py-3"><span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px]">CASH</span></td>
                    <td className="py-3 text-slate-400">2 items</td>
                    <td className="py-3 font-bold text-emerald-400">₹185.00</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => showToast('Printing receipt...', 'info')}
                        className="text-slate-400 hover:text-white"
                        title="Print Receipt"
                      >
                        🖨️ Print
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* RIGHT 4 COLS: INVENTORY RADAR & 10 KM DELIVERY TELEMETRY */}
        <div className="lg:col-span-4 space-y-6">

          {/* CRITICAL REORDER RADAR */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[#0E131F] border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <span>Critical Reorder Radar</span>
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping"></span>
              </h2>
              <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                {lowStockItems.length} LOW
              </span>
            </div>

            <div className="space-y-2.5">
              {lowStockItems.slice(0, 4).map((p) => {
                const stock = p.stock !== undefined ? p.stock : 0;
                const isCritical = stock <= 3;
                return (
                  <div
                    key={p.id}
                    className="p-3 rounded-2xl bg-[#141A28] border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white text-xs">{p.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {p.brand || 'Grocery'} • {p.pack || '1 pc'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-mono font-black text-xs ${isCritical ? 'text-rose-400' : 'text-amber-400'}`}>
                        {stock} Left
                      </div>
                      <div className="text-[9px] text-slate-500 font-mono">Reorder: 15</div>
                    </div>
                  </div>
                );
              })}

              {lowStockItems.length === 0 && (
                <div className="p-4 text-center text-xs text-slate-400 font-medium">
                  ✓ All products have adequate shelf stock.
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('po')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs transition btn-press shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5"
            >
              <span>⚡ Generate Purchase Order (F9)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* HYPERLOCAL 10 KM DELIVERY STATUS WIDGET */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[#0E131F] border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>Hyperlocal 10 KM Telemetry</span>
              </h2>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                  isDeliveryActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                }`}
              >
                {isDeliveryActive ? 'DELIVERY ON' : 'PAUSED'}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Store GPS Coordinates:</span>
                <span className="font-mono text-white text-[11px]">
                  {settings.storeLatitude || 28.5921}° N, {settings.storeLongitude || 77.0460}° E
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Strict Geofence Radius:</span>
                <span className="font-mono text-emerald-400 font-bold">
                  {settings.maxRadiusKm || 4.5} KM (Max 10.0 KM)
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Delivery Fee:</span>
                <span className="font-mono text-white">₹{settings.deliveryFee || 30.0}</span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Min Order Requirement:</span>
                <span className="font-mono text-white">₹{settings.minOrderValue || 499.0}</span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Target Delivery SLA:</span>
                <span className="font-mono text-white">{settings.avgSlaMins || 35} Mins</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">Toggle Store Policy:</span>
              <button
                onClick={toggleDeliveryActive}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition btn-press ${
                  isDeliveryActive
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                    : 'bg-emerald-500 text-slate-950 font-black shadow-md'
                }`}
              >
                {isDeliveryActive ? 'Pause Delivery' : 'Activate Delivery'}
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
