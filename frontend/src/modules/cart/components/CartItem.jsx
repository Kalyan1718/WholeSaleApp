import React from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();

  const itemTotal = item.activeUnitPrice * item.qty;
  const standardTotal = item.basePrice * item.qty;
  const itemSavings = Math.max(0, standardTotal - itemTotal);

  return (
    <div className="flex gap-3 py-3 border-b border-slate-100 last:border-b-0">
      {/* Thumbnail */}
      <img
        src={item.image}
        alt={item.name}
        className="w-16 h-16 rounded-xl object-cover bg-slate-50 border border-slate-200 shrink-0"
      />

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-1">
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-1">
              {item.name}
            </h4>
            <span className="text-[11px] text-slate-500 font-medium">
              Pack: {item.unit}
            </span>
          </div>

          <button
            onClick={() => removeFromCart(item.variantId || item.id)}
            className="text-slate-400 hover:text-red-500 p-1 rounded-md transition-colors cursor-pointer"
            title="Remove item"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Pricing line */}
        <div className="mt-1 flex items-baseline gap-2 flex-wrap">
          <span className="text-sm font-black text-slate-900">
            ₹{item.activeUnitPrice.toFixed(2)}
          </span>
          {item.activeUnitPrice < item.basePrice && (
            <span className="text-xs text-slate-400 line-through">
              ₹{item.basePrice.toFixed(2)}
            </span>
          )}
          {item.mrp > 0 && item.mrp > item.activeUnitPrice && (
            <span className="text-[11px] text-slate-400 line-through">
              MRP ₹{item.mrp.toFixed(2)}
            </span>
          )}
          {itemSavings > 0 && (
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">
              Saved ₹{itemSavings.toFixed(1)}
            </span>
          )}
        </div>

        {/* Quantity Controls & Line Total */}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
            <button
              onClick={() => updateQuantity(item.variantId || item.id, item.qty - 1)}
              className="w-6 h-6 rounded-md bg-white text-slate-700 flex items-center justify-center shadow-xs hover:bg-slate-50 cursor-pointer font-bold"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-8 text-center text-xs font-black text-slate-900">
              {item.qty}
            </span>
            <button
              onClick={() => updateQuantity(item.variantId || item.id, item.qty + 1)}
              className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center shadow-xs hover:bg-emerald-700 cursor-pointer font-bold"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <span className="text-xs sm:text-sm font-extrabold text-slate-900">
            ₹{itemTotal.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
