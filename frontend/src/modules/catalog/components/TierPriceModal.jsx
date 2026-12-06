import React from 'react';
import { X, TrendingDown, Check, ShoppingBag } from 'lucide-react';
import { useCart } from '../../cart/context/CartContext';

export default function TierPriceModal({ product, onClose }) {
  const { addToCart, getItemQuantity } = useCart();
  if (!product) return null;

  const currentQty = getItemQuantity(product.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
        
        {/* Header */}
        <div className="p-4 bg-emerald-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700/80 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight">Wholesale Tier Pricing</h3>
              <p className="text-[11px] text-emerald-200">Volume bulk discounts for {product.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-emerald-700/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Product Quick Summary */}
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
          <img
            src={product.image}
            alt={product.name}
            className="w-12 h-12 rounded-lg object-cover border border-slate-200"
          />
          <div>
            <div className="font-bold text-sm text-slate-800">{product.name}</div>
            <div className="text-xs text-slate-500">Standard Pack: {product.unit}</div>
            <div className="text-xs font-semibold text-emerald-700">
              Currently in cart: {currentQty} units
            </div>
          </div>
        </div>

        {/* Tiers Table */}
        <div className="p-4">
          <p className="text-xs text-slate-500 mb-3">
            Prices adjust automatically in your cart as you increase quantities:
          </p>

          <div className="space-y-2">
            {product.tiers?.map((tier, idx) => {
              const isApplied = currentQty >= tier.minQty && (tier.maxQty ? currentQty <= tier.maxQty : true);
              const savingsPerUnit = Math.max(0, product.price - tier.price);

              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                    isApplied
                      ? 'bg-emerald-50/80 border-emerald-500 ring-1 ring-emerald-500'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {tier.minQty}{tier.maxQty && tier.maxQty < 9999 ? ` - ${tier.maxQty}` : '+'} units
                      </span>
                      {isApplied && (
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" /> Active Tier
                        </span>
                      )}
                    </div>
                    {savingsPerUnit > 0 && (
                      <span className="text-[11px] font-semibold text-emerald-600">
                        Save ₹{savingsPerUnit.toFixed(2)}/unit
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right w-20 shrink-0">
                      <span className="text-sm font-black text-slate-900 tabular-nums">
                        ₹{tier.price.toFixed(2)}
                      </span>
                      <span className="text-[10px] font-normal text-slate-400 block -mt-0.5">
                        /{product.unitName || 'kg'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product, tier.minQty);
                        onClose();
                      }}
                      className="w-20 h-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95 shrink-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                      <span className="tabular-nums">Set {tier.minQty}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold cursor-pointer transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
