import React, { useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Receipt, Inbox, Package, BookOpen, Truck, Settings } from 'lucide-react';

export const Navbar = () => {
  const { activeTab, setActiveTab, inwardOrders, products, khataCustomers, todayStats } = useStore();
  const { isManager, isCashier } = useAuth();

  const pendingOrdersCount = inwardOrders.filter(
    (o) => o.status === 'PENDING_REVIEW' || o.status === 'PACKING'
  ).length;

  const lowStockCount = products.filter((p) => p.stock <= 10).length;

  const totalKhataDue = khataCustomers.reduce((sum, c) => sum + c.due, 0);

  const allTabs = [
    // Executive Dashboard (Manager Only)
    { id: 'dashboard', label: 'Dashboard', shortcut: 'F1', icon: LayoutDashboard, managerOnly: true },
    { id: 'pos', label: 'POS Billing Counter', shortcut: 'F2', icon: Receipt, managerOnly: false },
    {
      id: 'orders',
      label: 'Inward Online Orders',
      shortcut: 'F4',
      icon: Inbox,
      badge: pendingOrdersCount > 0 ? `${pendingOrdersCount} NEW` : null,
      badgeColor: 'bg-amber-500 text-slate-950 animate-pulse',
      managerOnly: false
    },
    {
      id: 'inventory',
      label: 'Inventory & Stock',
      shortcut: 'F10',
      icon: Package,
      badge: lowStockCount > 0 ? `${lowStockCount} Low` : null,
      badgeColor: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
      managerOnly: false
    },
    {
      id: 'khata',
      label: 'Customer Khata',
      shortcut: 'F8',
      icon: BookOpen,
      badge: `₹${totalKhataDue.toLocaleString('en-IN')}`,
      badgeColor: 'text-amber-400 font-mono',
      managerOnly: false
    },
    // Manager Only Tabs (Hidden completely for Cashier!)
    { id: 'po', label: 'Purchase Orders', shortcut: 'F9', icon: Truck, managerOnly: true },
    { id: 'settings', label: 'Store & Delivery Config', icon: Settings, managerOnly: true }
  ];

  // Cashier ko unauthorized tabs MAAT DIKHAO (Strict hiding!)
  const visibleTabs = allTabs.filter((tab) => !tab.managerOnly || isManager);

  // If activeTab is unauthorized for cashier, redirect to pos immediately
  useEffect(() => {
    if (isCashier && (activeTab === 'po' || activeTab === 'settings' || activeTab === 'dashboard')) {
      setActiveTab('pos');
    }
  }, [isCashier, activeTab, setActiveTab]);

  return (
    <nav className="bg-[#0A0D14]/95 backdrop-blur-xl border-b border-slate-800/60 px-4 sm:px-6 flex items-center justify-between overflow-x-auto scrollbar-none py-2">
      
      {/* Nav Tabs List - Mobbin-Style Rounded Pill Navigation */}
      <div className="flex items-center gap-2 min-w-max">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold tracking-tight transition-all duration-150 ease-out flex items-center gap-2 relative cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-950 shadow-lg shadow-white/10 ring-2 ring-white/20 font-black scale-[1.02]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70 hover:border-slate-700/80 border border-transparent'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              {tab.shortcut && (
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-md ${
                  isActive ? 'bg-slate-200 text-slate-800 font-bold' : 'bg-slate-800/80 text-slate-500'
                }`}>
                  {tab.shortcut}
                </span>
              )}
              {tab.badge && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  isActive ? 'bg-slate-900 text-white' : tab.badgeColor
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Today Sales KPI Bar - Minimalist Mobbin Mono Stat */}
      <div className="hidden xl:flex items-center gap-3 text-xs font-mono pl-4 border-l border-slate-800/80">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-slate-300">
          <span className="text-[10px] uppercase text-slate-500 font-bold">BILLS</span>
          <span className="text-white font-black">{todayStats.billsCount}</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
          <span className="text-[10px] uppercase text-emerald-500/80 font-bold">TODAY SALES</span>
          <span className="font-black">₹{todayStats.salesTotal.toLocaleString('en-IN')}</span>
        </div>
      </div>

    </nav>
  );
};