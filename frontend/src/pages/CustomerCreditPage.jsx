import React, { useState, useEffect, useCallback } from 'react';
import { CreditCard, RefreshCw, Factory, MapPin, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../modules/auth/context/AuthContext';
import { api } from '../services/api';

export default function CustomerCreditPage() {
  const { currentUser, isSupplier } = useAuth();
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCreditBalance = useCallback(async () => {
    if (!currentUser?.id || isSupplier) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const ledgerBalance = await api.getCustomerBalance(currentUser.id);
      if (ledgerBalance) setBalance(ledgerBalance);
    } catch (err) {
      console.warn('Failed to load customer credit balance:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id, isSupplier]);

  useEffect(() => {
    loadCreditBalance();
  }, [loadCreditBalance]);

  if (isSupplier) {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 pb-24 animate-fadeIn">
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Factory className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-900">
                Supplier Facility &amp; Dispatch Yard
              </h1>
              <p className="text-xs text-slate-500">
                Wholesale Supplier Code:{' '}
                <span className="font-mono font-bold text-emerald-800">
                  {currentUser?.supplierCode || `SUPP-${currentUser?.id}`}
                </span>
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900 block">Processing Unit Address:</span>
                <span className="text-slate-600">
                  {currentUser?.address || 'Industrial Development Area'}, {currentUser?.city || 'Visakhapatnam'} - {currentUser?.pincode || '530026'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1 text-emerald-800 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Primary Procurement Partner of Harini Foods</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const creditLimit = balance?.creditLimit != null
    ? Number(balance.creditLimit)
    : (currentUser?.creditLimit ? Number(currentUser.creditLimit) : 0);
  const outstanding = balance?.outstandingBalance != null
    ? Math.max(0, Number(balance.outstandingBalance))
    : (currentUser?.outstandingBalance ? Math.max(0, Number(currentUser.outstandingBalance)) : 0);
  const availableCredit = balance?.availableCredit != null
    ? Math.max(0, Number(balance.availableCredit))
    : Math.max(0, creditLimit - outstanding);
  const creditUsagePercent = creditLimit > 0
    ? Math.max(0, Math.min(100, (outstanding / creditLimit) * 100))
    : 0;
  const rawCreditDays = balance?.creditDays ?? currentUser?.creditDays ?? 0;
  const hasCreditLine = creditLimit > 0;
  const creditDays = hasCreditLine ? (rawCreditDays || 15) : 0;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 pb-24 animate-fadeIn">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-900">
                Wholesale Credit Line
              </h1>
              <p className="text-xs text-slate-500">
                {hasCreditLine
                  ? `${creditDays} Days Net payment terms powered by Harini Foods`
                  : 'Cash / COD terms — contact admin to enable wholesale credit'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
              hasCreditLine
                ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                : 'text-slate-600 bg-slate-100 border-slate-200'
            }`}>
              {hasCreditLine ? `${creditDays} Days Net` : 'Credit Inactive'}
            </span>
            <button
              type="button"
              onClick={loadCreditBalance}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="text-xs text-slate-500">Approved Credit Limit</span>
            <div className="text-xl font-black text-slate-900 mt-1">
              ₹{creditLimit.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200">
            <span className="text-xs text-amber-800">Current Outstanding (Due)</span>
            <div className="text-xl font-black text-amber-900 mt-1">
              ₹{outstanding.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-200">
            <span className="text-xs text-emerald-800">Available to Order</span>
            <div className="text-xl font-black text-emerald-950 mt-1">
              ₹{availableCredit.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Credit Limit Usage Bar */}
        <div className="mt-3">
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>Credit Utilization: {creditUsagePercent.toFixed(1)}%</span>
            <span>Limit: ₹{creditLimit.toLocaleString('en-IN')}</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                creditUsagePercent > 90
                  ? 'bg-red-500'
                  : creditUsagePercent > 75
                  ? 'bg-amber-500'
                  : 'bg-emerald-600'
              }`}
              style={{ width: `${creditUsagePercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
