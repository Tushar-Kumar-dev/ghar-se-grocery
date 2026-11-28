import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { ReceivePaymentModal } from './ReceivePaymentModal';
import { AddCustomerModal } from './AddCustomerModal';
import { BookOpen, IndianRupee, MessageCircle, AlertCircle, Plus, UserPlus } from 'lucide-react';

export const KhataView = () => {
  const { khataCustomers, showToast } = useStore();
  const [selectedCustForPay, setSelectedCustForPay] = useState(null);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);

  const totalOutstanding = khataCustomers.reduce((sum, c) => sum + c.due, 0);
  const overdueCount = khataCustomers.filter((c) => c.due > 1000).length;

  const handleSendReminder = (customer) => {
    showToast(
      `📲 WhatsApp payment reminder generated for ${customer.name} (Due: ₹${customer.due})`,
      'info'
    );
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      
      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0E131F]/90 backdrop-blur-xl p-5 rounded-3xl border border-amber-500/30 bg-amber-500/5 shadow-xl hover:border-amber-500/50 transition-all">
          <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold">TOTAL KHATA OUTSTANDING (UDHAAR)</div>
          <div className="text-3xl font-black font-mono text-amber-400 mt-1.5">
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-400 mt-1.5">
            Across <span className="text-slate-200 font-semibold">{khataCustomers.length}</span> registered family accounts
          </div>
        </div>

        <div className="bg-[#0E131F]/90 backdrop-blur-xl p-5 rounded-3xl border border-slate-800/80 shadow-xl hover:border-slate-700/80 transition-all">
          <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold">COLLECTED THIS MONTH</div>
          <div className="text-3xl font-black font-mono text-emerald-400 mt-1.5">₹74,100</div>
          <div className="text-xs text-slate-400 mt-1.5">Direct UPI & Cash settlements</div>
        </div>

        <div className="bg-[#0E131F]/90 backdrop-blur-xl p-5 rounded-3xl border border-slate-800/80 shadow-xl hover:border-slate-700/80 transition-all">
          <div className="text-[11px] font-mono uppercase tracking-wider text-blue-400 font-bold">HIGH OUTSTANDING ACCOUNTS</div>
          <div className="text-3xl font-black font-mono text-white mt-1.5">
            {overdueCount} Accounts
          </div>
          <div className="text-xs text-slate-400 mt-1.5">Balance &gt; ₹1,000 pending</div>
        </div>
      </div>

      {/* Customer Khata Table */}
      <div className="bg-[#0E131F]/90 backdrop-blur-xl rounded-3xl border border-slate-800/80 overflow-hidden shadow-2xl">
        
        <div className="p-5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              Customer Credit Accounts (Bahi Khata)
              <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                Digital Ledger
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Digital ledger with instant payment recording & WhatsApp payment reminders.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsAddCustomerOpen(true)}
              className="px-4 py-2 rounded-full border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-semibold text-xs flex items-center gap-1.5 btn-press transition-all"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Add Customer</span>
            </button>

            <button
              onClick={() => setSelectedCustForPay(khataCustomers[0])}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all btn-press"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record Payment</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800/80 bg-[#080B11]/90 sticky top-0 backdrop-blur-md">
              <tr>
                <th className="py-3.5 pl-5">Customer Name</th>
                <th className="py-3.5">Phone Number</th>
                <th className="py-3.5">Address / Locality</th>
                <th className="py-3.5 text-right">Current Outstanding</th>
                <th className="py-3.5 text-center">Credit Limit</th>
                <th className="py-3.5 text-center">Last Payment</th>
                <th className="py-3.5 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {khataCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.03] transition-colors duration-150">
                  <td className="py-3.5 pl-5">
                    <div className="font-semibold text-white text-sm">{c.name}</div>
                  </td>
                  <td className="py-3.5 font-mono text-slate-300 text-xs">{c.phone}</td>
                  <td className="py-3.5 text-slate-400 text-xs">{c.address}</td>
                  <td
                    className={`py-3.5 text-right font-mono font-bold text-sm ${
                      c.due > 0 ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    ₹{c.due.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 text-center font-mono text-slate-400 text-xs">
                    ₹{c.limit.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 text-center font-mono text-slate-400 text-xs">{c.lastPay}</td>
                  <td className="py-3.5 pr-5 text-right space-x-2">
                    {c.due > 0 ? (
                      <>
                        <button
                          onClick={() => setSelectedCustForPay(c)}
                          className="px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 font-semibold text-xs border border-emerald-500/30 transition-all btn-press"
                        >
                          + Receive ₹
                        </button>
                        <button
                          onClick={() => handleSendReminder(c)}
                          className="px-3 py-1.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700/80 transition-all btn-press"
                          title="Send WhatsApp Reminder"
                        >
                          📲 Remind
                        </button>
                      </>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-[10px] font-mono font-bold tracking-wider inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        ALL CLEAR
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Receive Payment Modal */}
      {selectedCustForPay && (
        <ReceivePaymentModal
          customer={selectedCustForPay}
          onClose={() => setSelectedCustForPay(null)}
        />
      )}

      {/* Add New Khata Customer Modal (GAP-10) */}
      {isAddCustomerOpen && (
        <AddCustomerModal onClose={() => setIsAddCustomerOpen(false)} />
      )}

    </div>
  );
};