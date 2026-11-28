import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { OrderCard } from './OrderCard';
import { GroceryListDetailModal } from './GroceryListDetailModal';
import { RefreshCw, Radio, FileText, Trash2 } from 'lucide-react';

export const OrdersView = () => {
  const { inwardOrders, checkIncomingOrders, clearAllInwardOrders, showToast } = useStore();
  const [filter, setFilter] = useState('ALL');
  const [selectedOrderForInspect, setSelectedOrderForInspect] = useState(null);

  const handleRefresh = () => {
    checkIncomingOrders();
    showToast('Checked incoming queue', 'info');
  };

  const filteredOrders = inwardOrders.filter((ord) => {
    if (filter === 'DELIVERY') return ord.fulfillmentMode === 'delivery';
    if (filter === 'PICKUP') return ord.fulfillmentMode === 'pickup';
    if (filter === 'PENDING') return ord.status === 'PENDING_REVIEW' || ord.status === 'PACKING';
    if (filter === 'COMPLETED') return ord.status === 'COMPLETED';
    return true;
  });

  const countAll = inwardOrders.length;
  const countDeliv = inwardOrders.filter((o) => o.fulfillmentMode === 'delivery').length;
  const countPickup = inwardOrders.filter((o) => o.fulfillmentMode === 'pickup').length;

  return (
    <div className="space-y-5 animate-fadeIn">
      
      {/* Top Banner with Grocery List indicator */}
      <div className="bg-[#0E131F]/90 backdrop-blur-xl p-5 rounded-3xl border border-slate-800/80 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-extrabold text-base sm:text-lg text-white tracking-tight">
              Customer Inward Orders Hub
            </h2>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 font-bold">
              <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
              LIVE TELEMETRY
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Customer lists land directly here. Click <strong className="text-amber-300">"View Grocery List & Parchi"</strong> to inspect handwritten notes or convert items to a POS bill.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          {inwardOrders.length > 0 && (
            <button
              onClick={clearAllInwardOrders}
              className="px-3.5 py-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-all btn-press"
              title="Clear all orders in queue"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Clear Orders</span>
            </button>
          )}

          <button
            onClick={handleRefresh}
            className="px-4 py-2 rounded-full bg-[#141A28] border border-slate-700/80 hover:border-slate-600 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all btn-press shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
            <span>Check Incoming</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs Bar (Mobbin-style pills) */}
      <div className="flex items-center gap-1.5 border-b border-slate-800/80 pb-3 text-xs overflow-x-auto scrollbar-none">
        {[
          { id: 'ALL', label: `All Orders (${countAll})` },
          { id: 'DELIVERY', label: `Home Delivery (${countDeliv})` },
          { id: 'PICKUP', label: `In-Store Pickup (${countPickup})` },
          { id: 'PENDING', label: 'Needs Packing' },
          { id: 'COMPLETED', label: 'Completed' }
        ].map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-full font-bold transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-white text-slate-950 shadow-md font-black scale-[1.02]'
                  : 'bg-[#141A28] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Orders Feed Cards */}
      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <OrderCard
            key={order.orderId}
            order={order}
            onInspect={(ord) => setSelectedOrderForInspect(ord)}
          />
        ))}

        {filteredOrders.length === 0 && (
          <div className="p-16 text-center text-slate-500 bg-[#0E131F]/60 rounded-3xl border border-dashed border-slate-800/80 space-y-2">
            <div className="font-extrabold text-white text-sm">No Inward Orders in Queue</div>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              When customers place an online order or upload a handwritten grocery parchi from the GharSe Customer Portal, it will appear here in real time.
            </p>
          </div>
        )}
      </div>

      {/* Dedicated Grocery List & Parchi Packing Workbench Modal */}
      {selectedOrderForInspect && (
        <GroceryListDetailModal
          order={selectedOrderForInspect}
          onClose={() => setSelectedOrderForInspect(null)}
        />
      )}

    </div>
  );
};