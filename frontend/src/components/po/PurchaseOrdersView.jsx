import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { CreatePOModal } from './CreatePOModal';
import { Truck, Check, Plus, PackageCheck } from 'lucide-react';

export const PurchaseOrdersView = () => {
  const { purchaseOrders, receivePO } = useStore();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="space-y-5 animate-fadeIn">
      
      {/* Top Bar */}
      <div className="bg-[#0E131F]/90 backdrop-blur-xl p-5 rounded-3xl border border-slate-800/80 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-base text-white flex items-center gap-2.5">
            Supplier Purchase Orders (PO)
            <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              Procurement & GRN
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Manage wholesale replenishment from authorized FMCG distributors with instant Goods Receipt Note (GRN).
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all btn-press self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create Purchase Order</span>
        </button>
      </div>

      {/* PO Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {purchaseOrders.map((po) => {
          const isReceived = po.status === 'RECEIVED';

          return (
            <div
              key={po.id}
              className="bg-[#0E131F]/90 backdrop-blur-xl p-5 rounded-3xl border border-slate-800/80 hover:border-slate-700/80 shadow-xl transition-all space-y-4 flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/25 font-bold">
                    #{po.id}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-mono font-bold tracking-wider rounded-full inline-flex items-center gap-1.5 ${
                      isReceived
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isReceived ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                    {isReceived ? 'RECEIVED' : 'IN TRANSIT'}
                  </span>
                </div>

                <h4 className="font-bold text-base text-white group-hover:text-cyan-400 transition-colors">
                  {po.vendor}
                </h4>
                <div className="text-xs text-slate-300 mt-2 bg-[#080B11]/70 p-3 rounded-2xl border border-slate-800/60 leading-relaxed font-sans">
                  {po.items}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs font-mono border-t border-slate-800/80 pt-3 mb-3">
                  <span className="text-slate-400">
                    Amount: <strong className="text-white text-sm font-mono">₹{po.amount.toLocaleString('en-IN')}</strong>
                  </span>
                  <span className="text-slate-400 text-[11px] bg-slate-900/60 px-2.5 py-0.5 rounded-full border border-slate-800">
                    {po.eta}
                  </span>
                </div>

                {isReceived ? (
                  <div className="w-full py-2.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20 flex items-center justify-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>Stock Inward Completed</span>
                  </div>
                ) : (
                  <button
                    onClick={() => receivePO(po.id)}
                    className="w-full py-2.5 rounded-full bg-slate-800/90 hover:bg-slate-700 text-xs text-white font-semibold border border-slate-700/80 flex items-center justify-center gap-2 btn-press transition-all shadow-md"
                  >
                    <PackageCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Mark Goods Received (GRN)</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Purchase Order Modal (GAP-09) */}
      {isCreateOpen && <CreatePOModal onClose={() => setIsCreateOpen(false)} />}

    </div>
  );
};