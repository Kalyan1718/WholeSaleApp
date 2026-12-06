import React, { useState } from 'react';
import { FileCheck, ShieldCheck, CheckCircle, Edit3 } from 'lucide-react';
import { useAuth } from '../../auth/context/AuthContext';

export default function GstInvoiceCard({ onGstDetailsChange }) {
  const { currentUser } = useAuth();
  const [gstin, setGstin] = useState(currentUser?.gstNumber || currentUser?.gstin || '');
  const [businessName, setBusinessName] = useState(currentUser?.name || 'Wholesale Buyer');
  const [isEditing, setIsEditing] = useState(false);
  const [sendWhatsApp, setSendWhatsApp] = useState(true);

  const handleSave = () => {
    setIsEditing(false);
    onGstDetailsChange && onGstDetailsChange({ gstin, businessName });
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
            2
          </div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            GST Tax Invoice & Input Tax Credit (ITC)
          </h3>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>{isEditing ? 'Cancel' : 'Edit GST'}</span>
        </button>
      </div>

      {!isEditing ? (
        <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/60 flex items-start justify-between">
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900">{businessName}</span>
              {gstin && (
                <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                  <CheckCircle className="w-2.5 h-2.5" /> Verified GST
                </span>
              )}
            </div>
            <div className="text-slate-600 font-mono">
              GSTIN: <span className="font-bold text-slate-900">{gstin || 'Unregistered / B2C Bill'}</span>
            </div>
            <div className="text-[11px] text-emerald-800 font-medium">
              {gstin ? '✓ Eligible for 5% to 18% GST Input Credit on this order' : 'Commercial bill generated without tax input credit'}
            </div>
          </div>

          <FileCheck className="w-8 h-8 text-emerald-600 shrink-0 opacity-80" />
        </div>
      ) : (
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs animate-fadeIn">
          <div>
            <label className="block text-slate-600 font-medium mb-1">Registered Business Name:</label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-slate-600 font-medium mb-1">GSTIN Number (15 Characters):</label>
            <input
              type="text"
              value={gstin}
              onChange={(e) => setGstin(e.target.value.toUpperCase())}
              placeholder="e.g. 37AAAAA0000A1Z5"
              className="w-full p-2 border border-slate-200 rounded-lg bg-white font-mono uppercase"
            />
          </div>
          <div className="flex justify-end pt-1">
            <button
              onClick={handleSave}
              className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg font-bold cursor-pointer hover:bg-emerald-700"
            >
              Update GST
            </button>
          </div>
        </div>
      )}

      {/* WhatsApp Invoice Copy Toggle */}
      <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
        <input
          type="checkbox"
          id="whatsapp-inv"
          checked={sendWhatsApp}
          onChange={(e) => setSendWhatsApp(e.target.checked)}
          className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
        />
        <label htmlFor="whatsapp-inv" className="cursor-pointer">
          Send instant PDF Tax Invoice & Transporter LR copy to registered WhatsApp
        </label>
      </div>
    </div>
  );
}
