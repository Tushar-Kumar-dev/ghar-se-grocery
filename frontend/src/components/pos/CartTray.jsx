import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  ShoppingCart,
  Trash2,
  Printer,
  AlertTriangle,
  ArrowDownToLine,
  PauseCircle,
  PlayCircle,
  Clock,
  X
} from 'lucide-react';

export const CartTray = () => {
  const {
    cart,
    addToCart,
    changeCartQty,
    removeFromCart,
    clearCart,
    selectedCustomer,
    setSelectedCustomer,
    discount,
    setDiscount,
    paymentMode,
    setPaymentMode,
    getCartTotals,
    completeInvoice,
    heldBills,
    parkCurrentBill,
    resumeBill,
    discardHeldBill,
    khataCustomers,
    inwardOrders,
    setActiveTab,
    showToast
  } = useStore();

  const [showHeldModal, setShowHeldModal] = useState(false);

  const { subtotal, gst, grandTotal } = getCartTotals();

  const selectedCustObj = khataCustomers.find((c) => c.id === parseInt(selectedCustomer));

  // Find latest pending online order with grocery list
  const latestPendingOrder = inwardOrders.find(
    (o) => o.status === 'PENDING_REVIEW' || o.status === 'PACKING'
  );

  const importOnlineOrderItems = () => {
    if (!latestPendingOrder) return;
    // Add default products
    [1, 2, 3, 4].forEach((id) => addToCart(id));
    showToast(`Loaded grocery list items from ${latestPendingOrder.customerName} (#${latestPendingOrder.orderId}) into POS invoice!`, 'success');
  };

  return (
    <div className="bg-[#0E131F]/90 backdrop-blur-xl rounded-3xl border border-slate-800/80 p-5 flex flex-col justify-between shadow-2xl space-y-4">
      
      <div>
        {/* Invoice Cart Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white tracking-tight">Active Invoice Cart</span>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-slate-900 text-emerald-400 border border-emerald-500/30 font-bold">
                #INV-LIVE
              </span>
              {heldBills.length > 0 && (
                <button
                  onClick={() => setShowHeldModal(true)}
                  className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono text-[10px] font-bold flex items-center gap-1 hover:bg-amber-500/25 transition-all animate-pulse"
                  title="View and resume parked bills"
                >
                  <Clock className="w-3 h-3 text-amber-400" />
                  <span>{heldBills.length} Held</span>
                </button>
              )}
            </div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">
              {new Date().toLocaleDateString('en-IN')} • POS Terminal #1
            </div>
          </div>

          {/* Customer Selection Dropdown */}
          <div className="w-48">
            <select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              className="w-full text-xs bg-[#080B11] border border-slate-700/80 hover:border-slate-600 text-slate-200 rounded-full px-3 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 font-medium transition cursor-pointer"
            >
              <option value="walkin">Walk-in Cash Customer</option>
              {khataCustomers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (Khata: ₹{c.due})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Import from Online Inward Order Pill if available */}
        {latestPendingOrder && cart.length === 0 && (
          <div className="mt-3 p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 text-xs text-cyan-300 flex items-center justify-between">
            <span className="truncate mr-2">
              📥 Inward List: <strong>{latestPendingOrder.customerName}</strong> (#{latestPendingOrder.orderId})
            </span>
            <button
              onClick={importOnlineOrderItems}
              className="px-3 py-1 rounded-full bg-cyan-500 text-slate-950 font-black text-xs hover:bg-cyan-400 transition-all btn-press shrink-0 flex items-center gap-1 shadow-sm"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span>Import to Bill</span>
            </button>
          </div>
        )}

        {/* Khata Balance Warning if Customer Selected */}
        {selectedCustObj && selectedCustObj.due > 0 && (
          <div className="mt-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Previous Khata Due: <strong>₹{selectedCustObj.due.toLocaleString('en-IN')}</strong>
              </span>
            </span>
            <button
              onClick={() => setActiveTab('khata')}
              className="underline text-amber-400 hover:text-white font-bold"
            >
              View Khata &rarr;
            </button>
          </div>
        )}

        {/* Cart Items Table */}
        <div className="mt-3.5 overflow-y-auto max-h-[290px] border border-slate-800/80 rounded-2xl bg-[#080B11]/80 backdrop-blur-sm">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] font-mono uppercase text-slate-400 border-b border-slate-800/80 bg-[#0E131F]/90 sticky top-0 z-10 backdrop-blur-md">
              <tr>
                <th className="py-2.5 pl-3.5">Item Description</th>
                <th className="py-2.5 text-center">Qty</th>
                <th className="py-2.5 text-right">Rate</th>
                <th className="py-2.5 text-right pr-3.5">Amount</th>
                <th className="py-2.5 pr-2.5 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {cart.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-2.5 pl-3.5 font-semibold text-slate-200">
                    <div className="truncate max-w-[130px] sm:max-w-[160px]">{item.name}</div>
                  </td>
                  <td className="py-2.5 text-center">
                    <div className="inline-flex items-center gap-1 bg-[#141A28] border border-slate-700/80 rounded-full px-1.5 py-0.5">
                      <button
                        onClick={() => changeCartQty(item.id, -1)}
                        className="text-slate-400 hover:text-white px-1 text-xs font-black transition-colors"
                      >
                        -
                      </button>
                      <span className="font-mono font-black text-white text-[11px] w-5 text-center">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => changeCartQty(item.id, 1)}
                        className="text-slate-400 hover:text-white px-1 text-xs font-black transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 text-right font-mono text-slate-300">₹{item.price}</td>
                  <td className="py-2.5 text-right pr-3.5 font-mono font-bold text-emerald-400">
                    ₹{item.price * item.qty}
                  </td>
                  <td className="py-2.5 pr-2.5 text-center">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="w-5 h-5 rounded-full hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 font-bold inline-flex items-center justify-center transition-colors"
                      title="Remove Item"
                    >
                      &times;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {cart.length === 0 && (
            <div className="py-14 text-center text-slate-500 text-xs space-y-1.5">
              <ShoppingCart className="w-8 h-8 mx-auto opacity-20 text-slate-400" />
              <div className="text-slate-400 font-medium">Cart is currently empty</div>
              <p className="text-[11px] text-slate-600 max-w-xs mx-auto">
                Click products on the left or scan a barcode to begin billing.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bill Calculations & Payment Modes */}
      <div className="pt-3.5 border-t border-slate-800/80 space-y-3.5">
        
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-400 font-medium">
            <span>Subtotal:</span>
            <span className="font-mono text-white font-semibold">₹{subtotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-between text-slate-400 font-medium">
            <span className="flex items-center gap-1">
              GST Break-up <span className="text-[10px] font-mono text-slate-500">(CGST 2.5% + SGST 2.5%)</span>:
            </span>
            <span className="font-mono text-white font-semibold">₹{gst.toFixed(2)}</span>
          </div>

          <div className="flex justify-between items-center text-slate-400">
            <span>Special Bill Discount (₹):</span>
            <input
              type="number"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              min="0"
              className="w-24 bg-[#080B11] border border-slate-700/80 rounded-full px-3 py-1 text-right font-mono text-emerald-400 text-xs focus:outline-none focus:border-emerald-500 font-bold"
            />
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-slate-800/80">
            <span className="text-xs font-black text-white uppercase tracking-wider">Grand Total:</span>
            <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-400 tracking-tight">
              ₹{grandTotal.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Payment Modes Grid (Mobbin pill buttons) */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {[
            { id: 'CASH', label: '💵 Cash' },
            { id: 'UPI', label: '📱 UPI' },
            { id: 'KHATA', label: '📒 Khata' }
          ].map((mode) => {
            const isSelected = paymentMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => setPaymentMode(mode.id)}
                className={`py-2 rounded-full text-xs font-bold transition-all text-center btn-press ${
                  isSelected
                    ? 'bg-white text-slate-950 font-black shadow-md scale-[1.02]'
                    : 'bg-[#141A28] border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        {/* Enforce Customer Selection for Khata Payments */}
        {paymentMode === 'KHATA' && selectedCustomer === 'walkin' && (
          <div className="p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>Khata Warning:</strong> Walk-in customer par credit allow nahi hai. Dropdown se customer select karein.
            </span>
          </div>
        )}

        {/* Action Buttons with Hold/Park */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={clearCart}
            disabled={cart.length === 0}
            className="p-3 rounded-full border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-bold transition-all btn-press disabled:opacity-40"
            title="Clear Invoice"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => parkCurrentBill()}
            disabled={cart.length === 0}
            className="px-4 py-3 rounded-full border border-amber-500/30 text-amber-400 hover:bg-amber-500/10 text-xs font-bold transition-all btn-press disabled:opacity-40 flex items-center gap-1.5"
            title="Hold/Park this cart to serve next shopper"
          >
            <PauseCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Hold Bill</span>
          </button>

          <button
            onClick={completeInvoice}
            disabled={cart.length === 0 || (paymentMode === 'KHATA' && selectedCustomer === 'walkin')}
            className="flex-1 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all btn-press disabled:opacity-40"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>Settle & Print Receipt</span>
          </button>
        </div>

      </div>

      {/* MODAL: PARKED / HELD BILLS DRAWER */}
      {showHeldModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0E131F] border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setShowHeldModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-800">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white">Parked / Held Bills ({heldBills.length})</h3>
                <p className="text-xs text-slate-400">Bills paused while shoppers step away. Resume any bill with 1-click.</p>
              </div>
            </div>

            <div className="space-y-3">
              {heldBills.map((bill) => (
                <div
                  key={bill.id}
                  className="p-4 rounded-2xl bg-[#080B11] border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-amber-500/40 transition"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/15 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                        #{bill.id}
                      </span>
                      <span className="text-xs font-bold text-white">{bill.customerName}</span>
                      <span className="text-[10px] font-mono text-slate-500">• {bill.time}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1.5 line-clamp-1">
                      {bill.cart.length} items: {bill.cart.map((i) => `${i.name} (x${i.qty})`).join(', ')}
                    </div>
                    <div className="text-xs font-mono font-bold text-emerald-400 mt-1">
                      Total: ₹{bill.totals.grandTotal.toLocaleString('en-IN')} ({bill.paymentMode})
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => {
                        resumeBill(bill.id);
                        setShowHeldModal(false);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-emerald-500 text-slate-950 font-black text-xs flex items-center gap-1.5 hover:bg-emerald-400 transition-all btn-press shadow"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </button>
                    <button
                      onClick={() => discardHeldBill(bill.id)}
                      className="p-2 rounded-full border border-slate-800 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      title="Discard held bill"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {heldBills.length === 0 && (
                <div className="py-8 text-center text-slate-500 text-xs">
                  No parked bills at this time. Click "Hold Bill" on the counter to park a bill.
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-800 mt-4 flex justify-end">
              <button
                onClick={() => setShowHeldModal(false)}
                className="px-4 py-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};