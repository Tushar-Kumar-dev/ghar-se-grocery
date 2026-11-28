import React from 'react';
import { ProductGrid } from './ProductGrid';
import { CartTray } from './CartTray';
import { Receipt, Barcode, ShieldCheck, Zap } from 'lucide-react';

export const PosView = () => {
  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-3xl bg-[#0E131F]/90 backdrop-blur-xl border border-slate-800/80 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-slate-950 font-black shadow-md shadow-emerald-500/20">
            <Receipt className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-sm sm:text-base text-white tracking-tight">
                POS Retail Billing Terminal
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
                HIGH SPEED
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live barcode scanning, GST auto-calculation, and 80mm thermal receipt printing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono self-end sm:self-auto">
          <div className="px-3 py-1.5 rounded-full bg-[#080B11] border border-slate-800 text-slate-300 flex items-center gap-1.5">
            <Barcode className="w-3.5 h-3.5 text-amber-400" />
            <span>Scanner Ready</span>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" />
            <span>Hotkeys: F2 / F8</span>
          </div>
        </div>
      </div>

      {/* POS Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 columns: Products catalog & scanner */}
        <div className="lg:col-span-7">
          <ProductGrid />
        </div>

        {/* Right 5 columns: Active invoice cart */}
        <div className="lg:col-span-5 sticky top-20">
          <CartTray />
        </div>
      </div>
    </div>
  );
};