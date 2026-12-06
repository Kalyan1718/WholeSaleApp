import React, { useState, useEffect } from 'react';
import { CreditCard, QrCode, Building, Banknote, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../auth/context/AuthContext';
import { useCart } from '../../cart/context/CartContext';
import { api } from '../../../services/api';

export default function PaymentOptions({ selectedMethod, onSelectMethod }) {
  const { currentUser } = useAuth();
  const { grandTotal } = useCart();
  const [balance, setBalance] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchLedgerBalance() {
      if (!currentUser?.id) return;
      try {
        const bal = await api.getCustomerBalance(currentUser.id);
        if (isMounted && bal) setBalance(bal);
      } catch (e) {
        // ignore
      }
    }
    fetchLedgerBalance();
    return () => { isMounted = false; };
  }, [currentUser?.id]);

  const creditLimit = balance?.creditLimit != null
    ? Number(balance.creditLimit)
    : (currentUser?.creditLimit ? Number(currentUser.creditLimit) : 0);
  const outstanding = balance?.outstandingBalance != null
    ? Number(balance.outstandingBalance)
    : (currentUser?.outstandingBalance ? Number(currentUser.outstandingBalance) : 0);
  const availableCredit = balance?.availableCredit != null
    ? Number(balance.availableCredit)
    : Math.max(0, creditLimit - outstanding);

  const isCreditSufficient = availableCredit >= grandTotal && availableCredit > 0;

  const paymentModes = [
    {
      id: 'credit',
      title: 'B2B Wholesale Credit Line (Pay Later in 15 Days)',
      badge: 'POPULAR FOR RESTAURANTS',
      icon: CreditCard,
      description: creditLimit > 0
        ? `Available limit: ₹${availableCredit.toLocaleString('en-IN')} (Approved limit ₹${creditLimit.toLocaleString('en-IN')})`
        : 'Credit line inactive or pending verification',
      disabled: !isCreditSufficient,
      note: !isCreditSufficient ? 'Order exceeds available credit limit' : 'Instant dispatch without upfront payment'
    },
    {
      id: 'upi',
      title: 'Instant UPI / QR Code',
      badge: 'ZERO FEE',
      icon: QrCode,
      description: 'Pay via Google Pay, PhonePe, Paytm or scan dynamic wholesale QR',
      disabled: false
    },
    {
      id: 'netbanking',
      title: 'RTGS / NEFT / Corporate NetBanking',
      badge: 'FOR LARGE SACKS',
      icon: Building,
      description: 'Harini Foods HDFC Current A/c No: 50200088991122 (IFSC: HDFC0001234)',
      disabled: false
    },
    {
      id: 'cod',
      title: 'Cash on Unloading (COD)',
      badge: 'VERIFIED TRUCK UNLOAD',
      icon: Banknote,
      description: 'Pay directly to delivery driver upon sack weight verification',
      disabled: false
    }
  ];

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
          3
        </div>
        <h3 className="text-sm sm:text-base font-bold text-slate-900">
          Wholesale Payment Method
        </h3>
      </div>

      <div className="space-y-3">
        {paymentModes.map((mode) => {
          const Icon = mode.icon;
          const isSelected = selectedMethod === mode.id;

          return (
            <div
              key={mode.id}
              onClick={() => !mode.disabled && onSelectMethod(mode.id)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                mode.disabled
                  ? 'opacity-60 bg-slate-50 cursor-not-allowed border-slate-200'
                  : isSelected
                  ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-500 shadow-xs'
                  : 'border-slate-200 hover:border-emerald-300 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-slate-900">
                        {mode.title}
                      </span>
                      {mode.badge && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          {mode.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {mode.description}
                    </p>
                    {mode.note && (
                      <span className={`text-[11px] font-semibold block mt-1 ${
                        mode.disabled ? 'text-amber-700' : 'text-emerald-700'
                      }`}>
                        • {mode.note}
                      </span>
                    )}
                  </div>
                </div>

                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 ${
                  isSelected ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300'
                }`}>
                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
