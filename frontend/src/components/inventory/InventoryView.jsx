import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { StockAdjustModal } from './StockAdjustModal';
import { AddProductModal } from './AddProductModal';
import { EditProductModal } from './EditProductModal';
import { ParchiStockParserModal } from './ParchiStockParserModal';
import {
  Package,
  AlertCircle,
  TrendingUp,
  Search,
  Plus,
  PackagePlus,
  Trash2,
  Barcode,
  FileSpreadsheet,
  Edit3,
  RotateCcw
} from 'lucide-react';

export const InventoryView = () => {
  const { products, deleteProduct, refreshProducts, isLoadingProducts } = useStore();
  const { isManager } = useAuth();

  const [search, setSearch] = useState('');
  const [filterStock, setFilterStock] = useState('ALL'); // ALL | LOW | OUT
  const [selectedProductForAdjust, setSelectedProductForAdjust] = useState(null);
  const [selectedProductForEdit, setSelectedProductForEdit] = useState(null);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isParchiModalOpen, setIsParchiModalOpen] = useState(false);

  const totalProducts = products.length;
  const totalValuation = products.reduce((sum, p) => sum + p.cost * p.stock, 0);
  const lowStockItems = products.filter((p) => p.stock <= 10);
  const outOfStockItems = products.filter((p) => p.stock === 0);

  const filteredProducts = products.filter((p) => {
    const query = search.toLowerCase();
    const matchQuery =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.barcode?.includes(query) ||
      p.brand?.toLowerCase().includes(query) ||
      p.cat?.toLowerCase().includes(query);

    if (filterStock === 'LOW') return matchQuery && p.stock <= 10 && p.stock > 0;
    if (filterStock === 'OUT') return matchQuery && p.stock === 0;
    return matchQuery;
  });

  return (
    <div className="space-y-5 animate-fadeIn">
      
      {/* 4 Inventory Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#0E131F]/90 backdrop-blur-xl p-4 sm:p-5 rounded-3xl border border-slate-800/80 shadow-xl hover:border-slate-700/80 transition-all">
          <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">Total Catalog SKUs</div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-1.5">{totalProducts}</div>
          <div className="text-[11px] text-emerald-400 mt-1 font-medium">Active Store Items</div>
        </div>

        <div className="bg-[#0E131F]/90 backdrop-blur-xl p-4 sm:p-5 rounded-3xl border border-slate-800/80 shadow-xl hover:border-slate-700/80 transition-all">
          <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">Inventory Valuation</div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono mt-1.5">
            ₹{totalValuation.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">Wholesale cost basis</div>
        </div>

        <div className="bg-[#0E131F]/90 backdrop-blur-xl p-4 sm:p-5 rounded-3xl border border-rose-500/30 bg-rose-500/5 shadow-xl hover:border-rose-500/50 transition-all">
          <div className="text-[11px] font-mono uppercase text-rose-300 font-bold">Low Stock Alerts</div>
          <div className="text-2xl sm:text-3xl font-black text-rose-400 font-mono mt-1.5">
            {lowStockItems.length} Items
          </div>
          <div className="text-[11px] text-rose-300 mt-1 font-mono">Threshold &le; 10 units</div>
        </div>

        <div className="bg-[#0E131F]/90 backdrop-blur-xl p-4 sm:p-5 rounded-3xl border border-slate-800/80 shadow-xl hover:border-slate-700/80 transition-all">
          <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">Daily Units Sold</div>
          <div className="text-2xl sm:text-3xl font-black text-cyan-400 font-mono mt-1.5">86 Units</div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">Across retail registers</div>
        </div>
      </div>

      {/* Inventory Catalog Table */}
      <div className="bg-[#0E131F]/90 backdrop-blur-xl rounded-3xl border border-slate-800/80 overflow-hidden shadow-2xl">
        
        <div className="p-4 sm:p-5 border-b border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base text-white flex items-center gap-2.5">
              Live Stock Catalog & Inventory Control
              {isManager && (
                <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  Manager Access
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Real-time synchronization with POS register & wholesale inward receipts.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Filter Search */}
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search catalog or barcode..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-[#080B11] border border-slate-700/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/20 transition-all"
              />
            </div>

            {/* Refresh / Sync with Spring Boot Backend */}
            <button
              onClick={() => refreshProducts()}
              disabled={isLoadingProducts}
              className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/80 flex items-center justify-center transition-all btn-press shrink-0"
              title="Refresh products & stock directly from Spring Boot backend"
            >
              <RotateCcw className={`w-3.5 h-3.5 text-cyan-400 ${isLoadingProducts ? 'animate-spin' : ''}`} />
            </button>

            {/* Quick Stock Inward */}
            <button
              onClick={() => setSelectedProductForAdjust(products[0])}
              className="px-3.5 py-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 text-xs font-semibold flex items-center gap-1.5 transition-all btn-press shrink-0"
              title="Record incoming wholesale stock"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Stock Inward</span>
            </button>

            {/* SCAN HANDWRITTEN SLIP / PARCHI INWARD (STORE MANAGER FEATURE) */}
            {isManager && (
              <button
                onClick={() => setIsParchiModalOpen(true)}
                className="px-4 py-2 rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-semibold text-xs flex items-center gap-2 transition-all btn-press shrink-0"
                title="Upload photo of handwritten paper list / wholesale bill to parse items and update stock quantities"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-400" />
                <span>Scan Slip (OCR)</span>
              </button>
            )}

            {/* ADD NEW PRODUCT BUTTON (STORE MANAGER & ADMIN FEATURE) */}
            {isManager && (
              <button
                onClick={() => setIsAddProductOpen(true)}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all btn-press flex items-center gap-1.5 shrink-0"
              >
                <PackagePlus className="w-4 h-4" />
                <span>+ Add Product</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="px-5 py-3 border-b border-slate-800/80 bg-[#080B11]/60 flex items-center gap-2 flex-wrap text-xs">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mr-1">Filter:</span>
          <button
            onClick={() => setFilterStock('ALL')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              filterStock === 'ALL'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/40 border border-transparent hover:border-slate-800'
            }`}
          >
            All Items ({totalProducts})
          </button>
          <button
            onClick={() => setFilterStock('LOW')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              filterStock === 'LOW'
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/40 border border-transparent hover:border-slate-800'
            }`}
          >
            Low Stock ({lowStockItems.length})
          </button>
          <button
            onClick={() => setFilterStock('OUT')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              filterStock === 'OUT'
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/40 border border-transparent hover:border-slate-800'
            }`}
          >
            Out of Stock ({outOfStockItems.length})
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800/80 bg-[#080B11]/90 sticky top-0 backdrop-blur-md">
              <tr>
                <th className="py-3.5 pl-5">Product Name & Brand</th>
                <th className="py-3.5">Barcode / SKU</th>
                <th className="py-3.5">Category</th>
                <th className="py-3.5 text-right">Cost Price</th>
                <th className="py-3.5 text-right">Selling (MRP)</th>
                <th className="py-3.5 text-center">Current Stock</th>
                <th className="py-3.5 text-center">Status</th>
                <th className="py-3.5 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredProducts.map((p) => {
                const isLow = p.stock <= 10 && p.stock > 0;
                const isOut = p.stock === 0;

                return (
                  <tr key={p.id} className="hover:bg-white/[0.03] transition-colors duration-150">
                    <td className="py-3.5 pl-5">
                      <div className="font-semibold text-white text-sm">{p.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Brand: <span className="text-slate-300">{p.brand}</span> • Pack: <span className="text-slate-300">{p.pack}</span>
                      </div>
                    </td>
                    <td className="py-3.5 font-mono text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Barcode className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-mono text-xs">{p.barcode}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{p.sku || `SKU-${p.id}`}</div>
                    </td>
                    <td className="py-3.5 text-slate-300">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-[10px] font-mono text-slate-300">
                        {p.cat}
                      </span>
                    </td>
                    <td className="py-3.5 text-right font-mono text-slate-400">₹{p.cost}</td>
                    <td className="py-3.5 text-right font-mono font-bold text-white text-sm">₹{p.price}</td>
                    <td
                      className={`py-3.5 text-center font-mono font-bold ${
                        isOut ? 'text-rose-500' : isLow ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      {p.stock} <span className="text-[10px] font-normal text-slate-500">units</span>
                    </td>
                    <td className="py-3.5 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider inline-flex items-center gap-1 ${
                          isOut
                            ? 'bg-rose-500/15 text-rose-400 border border-rose-500/40'
                            : isLow
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/40'
                            : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/40'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isOut ? 'bg-rose-400' : isLow ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                        {isOut ? 'OUT OF STOCK' : isLow ? 'LOW STOCK' : 'IN STOCK'}
                      </span>
                    </td>
                    <td className="py-3.5 pr-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedProductForAdjust(p)}
                          className="px-3 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-medium text-xs border border-slate-700/70 transition-all btn-press"
                          title="Adjust stock quantity"
                        >
                          + Stock
                        </button>

                        {isManager && (
                          <>
                            <button
                              onClick={() => setSelectedProductForEdit(p)}
                              className="w-7 h-7 rounded-full flex items-center justify-center border border-slate-800 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all"
                              title="Edit product details & prices"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteProduct(p.id)}
                              className="w-7 h-7 rounded-full flex items-center justify-center border border-slate-800 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                              title="Remove product from catalog"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-500 text-xs">
                    <Package className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-60" />
                    No products matched your search. Click "Add New Product" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Add New Product Modal */}
      {isAddProductOpen && (
        <AddProductModal onClose={() => setIsAddProductOpen(false)} />
      )}

      {/* Handwritten Paper Slip / Parchi Stock Parser Modal */}
      {isParchiModalOpen && (
        <ParchiStockParserModal onClose={() => setIsParchiModalOpen(false)} />
      )}

      {/* Edit Product Modal (GAP-06) */}
      {selectedProductForEdit && (
        <EditProductModal
          product={selectedProductForEdit}
          onClose={() => setSelectedProductForEdit(null)}
        />
      )}

      {/* Stock Adjust Modal */}
      {selectedProductForAdjust && (
        <StockAdjustModal
          product={selectedProductForAdjust}
          onClose={() => setSelectedProductForAdjust(null)}
        />
      )}

    </div>
  );
};
