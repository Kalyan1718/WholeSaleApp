import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Printer, Truck, X } from 'lucide-react';

export default function OrderReceiptModal({ orderData, onClose }) {
  const navigate = useNavigate();

  if (!orderData) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200"
      >
        
        {/* Success Banner */}
        <div className="relative bg-gradient-to-r from-emerald-700 to-teal-700 text-white p-6 text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order receipt"
            className="absolute top-3 right-3 p-1.5 rounded-full text-emerald-100 hover:text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center mx-auto mb-3 shadow-inner">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-black">Wholesale Order Confirmed!</h2>
          <p className="text-xs text-emerald-100 mt-1">
            Order Reference: <span className="font-mono font-bold text-white">{orderData.id}</span>
          </p>
        </div>

        {/* Invoice Summary Box */}
        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto thin-scrollbar">
          {/* Dispatch Notice */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-xs">
            <Truck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <div className="font-bold text-emerald-900">
                Scheduled for Next-Day Morning Dispatch
              </div>
              <div className="text-emerald-700 text-[11px]">
                Estimated delivery window: Tomorrow, 6:00 AM - 10:00 AM
              </div>
            </div>
          </div>

          {/* Quick Details Table */}
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 text-xs space-y-2">
            <div className="flex justify-between pb-1.5 border-b border-slate-200 font-medium">
              <span className="text-slate-500">B2B Customer:</span>
              <span className="font-bold text-slate-800">{orderData.customerName}</span>
            </div>
            <div className="flex justify-between pb-1.5 border-b border-slate-200 font-medium">
              <span className="text-slate-500">Invoice Number:</span>
              <span className="font-mono font-bold text-emerald-800">{orderData.gstInvoiceNo}</span>
            </div>
            <div className="flex justify-between pb-1.5 border-b border-slate-200 font-medium">
              <span className="text-slate-500">Payment Term:</span>
              <span className="font-bold text-slate-800">{orderData.paymentStatus}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">Total Units:</span>
              <span className="font-bold text-slate-800">{orderData.itemsCount} units ({orderData.items?.length || 0} items)</span>
            </div>
          </div>

          {/* Ordered Items Preview */}
          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Item Breakdown
            </h4>
            <div className="space-y-1.5">
              {orderData.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-xs py-1 border-b border-slate-100 last:border-b-0">
                  <span className="text-slate-700">{item.name} × {item.qty}</span>
                  <span className="font-bold text-slate-900">₹{(item.unitPrice * item.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Grand Total Bar */}
          <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
            <span className="text-xs font-bold text-slate-600">Total Bill:</span>
            <span className="text-lg font-black text-slate-900">
              ₹{orderData.totalAmount.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => window.print()}
            className="flex-1 py-2 px-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Print Tax Invoice</span>
          </button>

          <button
            onClick={() => {
              onClose();
              navigate('/account');
            }}
            className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
          >
            <span>View Order History</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
