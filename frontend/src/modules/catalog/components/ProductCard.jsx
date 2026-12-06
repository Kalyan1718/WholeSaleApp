import React, { useState } from 'react';
import { Heart, Plus, Minus, ChevronDown, Sparkles } from 'lucide-react';
import { useCart } from '../../cart/context/CartContext';
import { useWishlist } from '../../wishlist/context/WishlistContext';

export default function ProductCard({ product, layout = 'list', onOpenTiers }) {
  const { getItemQuantity, addToCart, updateQuantity } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [showQtyDropdown, setShowQtyDropdown] = useState(false);
  const [dropdownPlacement, setDropdownPlacement] = useState('down'); // 'down' | 'up'
  const buttonRef = React.useRef(null);

  const qty = getItemQuantity(product.id);
  const isWishlisted = isInWishlist(product.id);

  // Smart placement: Opens down if sufficient space exists, else flips up
  const toggleQtyDropdown = () => {
    if (!showQtyDropdown && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      // If less than 210px available below button (considering mobile bottom nav), flip upwards!
      if (spaceBelow < 210) {
        setDropdownPlacement('up');
      } else {
        setDropdownPlacement('down');
      }
    }
    setShowQtyDropdown(prev => !prev);
  };

  // ================= LIST LAYOUT (Category Page - Matches Ref Image 1) =================
  if (layout === 'list') {
    return (
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-xs hover:shadow-md transition-all relative">
        <div className="flex gap-3 sm:gap-4 items-start">
          {/* Left Details */}
          <div className="flex-1 min-w-0 pr-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug truncate">
              {product.name}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {product.unit}
            </p>

            {/* Price section */}
            <div className="mt-2.5 flex items-baseline gap-2 flex-wrap">
              <span className="text-base sm:text-lg font-black text-slate-900">
                ₹{product.price.toFixed(2)}
                <span className="text-xs font-semibold text-slate-500">/{product.unitName || 'kg'}</span>
              </span>
              {product.priceNote && (
                <span className="text-xs text-slate-400">
                  {product.priceNote}
                </span>
              )}
            </div>

            {/* Wholesale Tier Highlight Banner (Clickable to see all tiers modal) */}
            {product.highlightTier && (
              <button
                type="button"
                onClick={() => onOpenTiers && onOpenTiers(product)}
                className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-200 transition-colors cursor-pointer text-left"
              >
                <Sparkles className="w-3 h-3 text-emerald-600 shrink-0" />
                <span>{product.highlightTier}</span>
                <ChevronDown className="w-3 h-3 text-emerald-600 shrink-0" />
              </button>
            )}
          </div>

          {/* Right Product Image Container */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-emerald-50/40 shrink-0 border border-slate-100 p-1 flex items-center justify-center">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover rounded-lg hover:scale-105 transition-transform"
              loading="lazy"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=80';
              }}
            />

            {/* Wishlist Heart Button - Aligned cleanly inside image top-right corner */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              className={`absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center transition-all z-10 shadow-xs cursor-pointer ${
                isWishlisted 
                  ? 'text-red-500' 
                  : 'text-slate-400 hover:text-red-500 hover:bg-white'
              }`}
              title={isWishlisted ? 'Remove from My List' : 'Save to My List'}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current text-red-500' : ''}`} />
            </button>
          </div>
        </div>

        {/* Bottom ADD / Stepper Row (Matches Reference Image 1 "ADD v") */}
        <div className="mt-3 pt-2 border-t border-slate-100 relative">
          {qty === 0 ? (
            <div className="relative">
              <button
                ref={buttonRef}
                type="button"
                onClick={toggleQtyDropdown}
                className="w-full py-2 px-4 rounded-xl border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50 active:bg-emerald-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              >
                <span>ADD</span>
                <ChevronDown className={`w-4 h-4 text-emerald-600 transition-transform ${
                  showQtyDropdown 
                    ? (dropdownPlacement === 'up' ? 'rotate-180' : 'rotate-180') 
                    : ''
                }`} />
              </button>

              {/* Unit / Set Options Dropdown (Smart Placement: down or up) */}
              {showQtyDropdown && (
                <>
                  {/* Invisible backdrop to dismiss on click outside */}
                  <div 
                    className="fixed inset-0 z-30" 
                    onClick={() => setShowQtyDropdown(false)} 
                  />

                  <div className={`absolute left-0 right-0 ${
                    dropdownPlacement === 'up' 
                      ? 'bottom-full mb-1.5' 
                      : 'top-full mt-1.5'
                  } bg-white border border-slate-200 rounded-xl shadow-2xl p-2 z-40 animate-fadeIn space-y-1.5`}>
                    <div className="text-[10px] font-bold text-slate-400 px-2 uppercase tracking-wider">
                      Select Pack / Set Quantity
                    </div>

                    {/* Single Unit Option */}
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product, 1);
                        setShowQtyDropdown(false);
                      }}
                      className="w-full px-3 py-2 rounded-lg hover:bg-slate-50 text-left flex items-center justify-between text-xs cursor-pointer transition-colors border border-slate-100"
                    >
                      <div>
                        <span className="font-bold text-slate-800 block">1 Unit ({product.unit})</span>
                        <span className="text-[10px] text-slate-500">Standard pack</span>
                      </div>
                      <span className="font-black text-slate-900">₹{product.price.toFixed(2)}</span>
                    </button>

                    {/* Tier Multi-Sets (e.g. Set of 4, Set of 10) */}
                    {product.tiers?.filter(t => t.minQty > 1).map((t, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          addToCart(product, t.minQty);
                          setShowQtyDropdown(false);
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-emerald-50/70 hover:bg-emerald-100 text-left flex items-center justify-between text-xs cursor-pointer transition-colors border border-emerald-200/80"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-emerald-950">Set of {t.minQty} units</span>
                            <span className="bg-emerald-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">
                              Tier Price
                            </span>
                          </div>
                          <span className="text-[10px] text-emerald-700">Add {t.minQty} units together</span>
                        </div>
                        <div className="text-right">
                          <span className="font-black text-emerald-800 block">₹{t.price.toFixed(2)}/unit</span>
                          <span className="text-[10px] font-semibold text-emerald-600">Total: ₹{(t.price * t.minQty).toFixed(2)}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-300 rounded-xl px-2 py-1.5">
              <button
                type="button"
                onClick={() => updateQuantity(product.id, qty - 1, product)}
                className="w-8 h-8 rounded-lg bg-white text-emerald-700 flex items-center justify-center shadow-xs hover:bg-emerald-100 transition-colors cursor-pointer font-bold"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              
              <div className="text-center">
                <span className="text-xs font-black text-emerald-950">
                  {qty} in cart
                </span>
                <span className="block text-[10px] text-emerald-700 font-semibold">
                  (₹{(product.price * qty).toFixed(2)})
                </span>
              </div>

              <button
                type="button"
                onClick={() => updateQuantity(product.id, qty + 1, product)}
                className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer font-bold"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ================= COMPACT GRID CARD (Home Page Horizontal Sections) =================
  return (
    <div className="w-36 sm:w-44 md:w-48 shrink-0 bg-white rounded-2xl p-2.5 sm:p-3 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group">
      {/* Image Container */}
      <div className="relative w-full h-28 sm:h-32 rounded-xl bg-emerald-50/40 overflow-hidden mb-2 border border-slate-100">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=80';
          }}
        />

        {/* Wishlist Heart Button - Aligned cleanly inside image top-right corner */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center transition-all z-10 shadow-xs cursor-pointer ${
            isWishlisted 
              ? 'text-red-500' 
              : 'text-slate-400 hover:text-red-500 hover:bg-white'
          }`}
          title={isWishlisted ? 'Remove from My List' : 'Save to My List'}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current text-red-500' : ''}`} />
        </button>

        {/* Action Button: Transform from '+' to wide '- count +' stepper when qty > 0 */}
        {qty === 0 ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product, 1);
            }}
            className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer z-10"
            title="Add to cart"
          >
            <Plus className="w-4 h-4" />
          </button>
        ) : (
          <div 
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-1.5 right-1.5 flex items-center bg-emerald-600 text-white rounded-lg shadow-md px-1 py-0.5 gap-1.5 text-xs font-bold ring-1 ring-white z-10"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                updateQuantity(product.id, qty - 1, product);
              }}
              className="w-5 h-5 rounded hover:bg-emerald-700 active:bg-emerald-800 flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <span className="min-w-[14px] text-center font-black text-xs select-none">
              {qty}
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                updateQuantity(product.id, qty + 1, product);
              }}
              className="w-5 h-5 rounded hover:bg-emerald-700 active:bg-emerald-800 flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="space-y-1">
        <h4 className="text-xs font-bold text-slate-800 line-clamp-1 leading-snug">
          {product.name}
        </h4>
        <p className="text-[11px] text-slate-500">
          {product.unit}
        </p>

        <div className="pt-0.5">
          <span className="text-xs sm:text-sm font-extrabold text-slate-900">
            ₹{product.price.toFixed(2)}
          </span>
          <span className="text-[10px] text-slate-400 ml-0.5">
            /{product.unitName || 'kg'}
          </span>
        </div>

        {product.highlightTier && (
          <button
            type="button"
            onClick={() => onOpenTiers && onOpenTiers(product)}
            className="block w-full text-left text-[9px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded truncate transition-colors cursor-pointer"
          >
            {product.highlightTier}
          </button>
        )}
      </div>
    </div>
  );
}
