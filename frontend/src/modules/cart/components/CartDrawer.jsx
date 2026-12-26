import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, ArrowRight, ArrowLeft, Truck, Sparkles, ShieldCheck, Menu } from 'lucide-react';
import { useCart } from '../context/CartContext';
import CartItem from './CartItem';
import BrandTitle from '../../../components/common/BrandTitle';

export default function CartDrawer() {
  const { 
    cartItems, 
    isCartOpen, 
    setIsCartOpen, 
    subtotal, 
    totalMrp,
    wholesaleTierSavings, 
    totalRetailSavings,
    minOrderForFreeDelivery, 
    isFreeDelivery, 
    deliveryFee, 
    grandTotal,
    totalItemsCount 
  } = useCart();

  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const freeDeliveryShortfall = Math.max(0, minOrderForFreeDelivery - subtotal);
  const freeDeliveryProgress = Math.min(100, (subtotal / minOrderForFreeDelivery) * 100);

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      {/* Backdrop overlay */}
      <div 
        className="absolute inset-0" 
        onClick={() => setIsCartOpen(false)} 
      />

      {/* Drawer content */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-slideLeft">
        
        {/* Top Brand Bar with Menu Icon, HMART Logo & Title */}
        <div className="px-3 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new Event('hmart:open-mobile-menu'));
              }}
              aria-label="Open navigation menu"
              className="sm:hidden p-2 -ml-1 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-emerald-700 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                navigate('/');
              }}
              className="flex items-center gap-2 cursor-pointer min-w-0"
            >
              <img
                src="/images/app_logo.jpg"
                alt="HMART"
                className="w-8 h-8 rounded-lg object-contain bg-white border border-slate-200/80 p-0.5 shadow-2xs shrink-0"
              />
              <BrandTitle size="sm" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="p-1.5 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Header with Back Button before Cart Symbol */}
        <div className="px-3 py-3 bg-emerald-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              aria-label="Back from cart"
              className="p-1.5 rounded-full text-emerald-100 hover:text-white hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <ShoppingBag className="w-5 h-5 text-orange-400 shrink-0" />
            <div>
              <h2 className="text-sm font-black tracking-tight">Wholesale Cart</h2>
              <p className="text-[11px] text-emerald-200">
                {totalItemsCount} total units ({cartItems.length} products)
              </p>
            </div>
          </div>
        </div>

        {/* Free Wholesale Freight Progress Bar */}
        <div className="p-3 bg-emerald-50 border-b border-emerald-100 shrink-0">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-900 mb-1">
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-600" />
              {isFreeDelivery ? 'Free Delivery Unlocked!' : `Add ₹${freeDeliveryShortfall.toFixed(0)} more for FREE Delivery`}
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">
              {Math.round(freeDeliveryProgress)}%
            </span>
          </div>

          <div className="w-full h-2 bg-emerald-200/60 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${freeDeliveryProgress}%` }}
            />
          </div>
        </div>

        {/* Wholesale Tier Savings Banner */}
        {wholesaleTierSavings > 0 && (
          <div className="mx-4 mt-3 p-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center gap-2 text-xs font-bold shadow-xs shrink-0">
            <Sparkles className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>
              Bulk Tier Discount Applied: Saved ₹{wholesaleTierSavings.toFixed(2)} on this order!
            </span>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto thin-scrollbar p-4 space-y-1">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-3 text-slate-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-slate-700">Your Cart is Empty</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
                Browse our fresh wholesale catalog and add bulk staples to your order.
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/');
                }}
                className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                Explore Wholesale Catalog
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <CartItem key={item.variantId || item.id} item={item} />
            ))
          )}
        </div>

        {/* Footer Billing Breakdown */}
        {cartItems.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 shrink-0 space-y-2">
            <div className="space-y-1.5 text-xs text-slate-600">
              {totalMrp > subtotal && (
                <div className="flex justify-between text-slate-500">
                  <span>Total MRP:</span>
                  <span className="line-through">₹{totalMrp.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Wholesale Subtotal:</span>
                <span className="font-bold text-slate-800">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charges:</span>
                <span className={`font-bold ${isFreeDelivery ? 'text-emerald-700' : 'text-slate-800'}`}>
                  {isFreeDelivery ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              {totalRetailSavings > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50/80 p-1.5 rounded-lg border border-emerald-100">
                  <span>Saved:</span>
                  <span>- ₹{totalRetailSavings.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-baseline justify-between">
              <div>
                <span className="text-xs text-slate-500">Payable Amount</span>
                <div className="text-lg font-black text-slate-900">
                  ₹{grandTotal.toFixed(2)}
                </div>
              </div>

              <button
                onClick={handleCheckoutClick}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-sm flex items-center gap-1.5 shadow-md shadow-emerald-700/20 active:scale-95 transition-all cursor-pointer"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Official B2B Wholesale Invoice issued upon order dispatch</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
