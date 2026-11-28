import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Search, Zap, Plus, PackageOpen, Sparkles } from 'lucide-react';

export const ProductGrid = () => {
  const { products, categories: backendCategories, addToCart, showToast, isLoadingProducts } = useStore();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');

  // Dynamically derive categories from backend
  const productCats = Array.from(new Set(products.map((p) => p.cat).filter(Boolean)));
  const categories = [
    'ALL',
    ...Array.from(new Set([...(backendCategories || []), ...productCats]))
  ];

  const filteredProducts = products.filter((p) => {
    const matchCat = activeCategory === 'ALL' || p.cat === activeCategory;
    const query = search.toLowerCase();
    const matchQuery =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.barcode.includes(query) ||
      p.brand.toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  const simulateBarcodeScan = () => {
    const randomProd = products[Math.floor(Math.random() * products.length)];
    if (randomProd) {
      addToCart(randomProd.id);
      showToast(`⚡ Scanned: ${randomProd.name} (Barcode: ${randomProd.barcode})`, 'info');
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Search Bar + Barcode Gun Button + Category Filter */}
      <div className="p-4 rounded-3xl bg-[#0E131F]/90 backdrop-blur-xl border border-slate-800/80 shadow-xl space-y-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          
          {/* Search Input with KBD badge */}
          <div className="relative flex-1 group">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 group-focus-within:text-emerald-400 transition-colors" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product by name, barcode or brand (e.g. Atta, Oil)..."
              className="w-full pl-10 pr-14 py-2.5 rounded-full bg-[#080B11] border border-slate-800 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 font-medium transition"
            />
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <kbd className="hidden sm:inline-block text-[10px] font-mono font-bold text-slate-500 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded shadow">
                /
              </kbd>
            </div>
          </div>

          {/* Simulate Barcode Gun Trigger */}
          <button
            onClick={simulateBarcodeScan}
            className="px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-500/15 to-orange-500/15 hover:from-amber-500/25 hover:to-orange-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-center gap-2 transition-all btn-press shrink-0 shadow-sm"
            title="Simulate Barcode Scanner Beep"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Scan Barcode Gun</span>
          </button>
        </div>

        {/* Category Pills (Mobbin / Linear style) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full font-bold transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-slate-950 shadow-md font-black scale-[1.02]'
                    : 'bg-[#141A28] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                {cat === 'ALL' ? 'All Items' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[580px] overflow-y-auto pr-1">
        {filteredProducts.map((p) => {
          const isLow = p.stock <= 10;
          const isOut = p.stock === 0;

          return (
            <div
              key={p.id}
              onClick={() => addToCart(p.id)}
              className={`p-3.5 rounded-2xl bg-[#0E131F]/90 backdrop-blur-md border ${
                isOut
                  ? 'border-rose-500/30 bg-rose-500/5 opacity-70'
                  : isLow
                  ? 'border-amber-500/30 hover:border-amber-400/50'
                  : 'border-slate-800/80 hover:border-emerald-500/50'
              } hover:shadow-glow-sm hover:-translate-y-0.5 transition-all duration-150 cursor-pointer flex flex-col justify-between btn-press group`}
            >
              <div>
                <div className="flex justify-between items-start gap-1 mb-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-bold">
                    {p.brand}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      isOut
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : isLow
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}
                  >
                    {isOut ? 'Out of stock' : `${p.stock} left`}
                  </span>
                </div>
                <h4 className="font-bold text-xs sm:text-sm text-white leading-snug group-hover:text-emerald-400 transition-colors line-clamp-2">
                  {p.name}
                </h4>
                <div className="text-[11px] text-slate-400 mt-1 font-mono">{p.pack}</div>
              </div>

              <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-800/70">
                <div>
                  <span className="font-mono text-xs text-slate-400 line-through mr-1 opacity-70">
                    ₹{Math.round(p.price * 1.15)}
                  </span>
                  <span className="font-black font-mono text-sm sm:text-base text-emerald-400">
                    ₹{p.price}
                  </span>
                </div>
                <button
                  type="button"
                  className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-black flex items-center justify-center text-xs group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all shadow-sm"
                  title="Add to Bill"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {filteredProducts.length === 0 && (
          <div className="col-span-full py-16 text-center rounded-3xl bg-[#0E131F]/50 border border-dashed border-slate-800/80 p-8 space-y-2">
            <PackageOpen className="w-10 h-10 text-slate-600 mx-auto" />
            <div className="text-white font-bold text-sm">No grocery products found</div>
            <p className="text-slate-400 text-xs max-w-sm mx-auto">
              {isLoadingProducts
                ? 'Connecting to Spring Boot backend...'
                : 'Try adjusting your search terms or category filter to discover catalog items.'}
            </p>
          </div>
        )}
      </div>

    </div>
  );
};