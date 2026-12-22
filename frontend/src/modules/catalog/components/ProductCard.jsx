import React, { useState } from 'react';
import { Heart, ChevronDown, Sparkles, ShoppingBag } from 'lucide-react';
import { useCart } from '../../cart/context/CartContext';
import { useWishlist } from '../../wishlist/context/WishlistContext';
import { useToast } from '../../../context/ToastContext';

export default function ProductCard({ product, layout = 'list', onOpenTiers }) {
  const { getItemQuantity, addToCart, removeFromCart, setIsCartOpen } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const buildVariantData = (v, idx) => {
    const price = v?.basePrice != null ? Number(v.basePrice) : Number(product.price || 0);
    const mrp = v?.mrp != null ? Number(v.mrp) : Number(product.mrp || 0);
    const unitName = v?.unitName || product.unitName || 'kg';
    const unit = v
      ? (v.variantName || (v.packSize ? `${v.packSize} ${v.unitSymbol || unitName}`.trim() : product.unit))
      : product.unit;
    const variantId = v?.id || product.variantId || product.id;
    const tiers = (v?.tiers && v.tiers.length > 0)
      ? v.tiers.map(t => {
          const tierP = Number(t.price != null ? t.price : (t.tierPrice != null ? t.tierPrice : price));
          const minQ = Number(t.minQty ?? t.minQuantity);
          const maxQ = (t.maxQty ?? t.maxQuantity) != null ? Number(t.maxQty ?? t.maxQuantity) : null;
          return {
            minQty: minQ,
            maxQty: maxQ,
            price: tierP,
            savingsText: `Save ₹${Math.max(0, price - tierP).toFixed(2)}/unit`
          };
        })
      : (product.tiers || []);
    const highlightTier = tiers.length > 1
      ? `${tiers[1].minQty}+ units @ ₹${tiers[1].price.toFixed(2)}`
      : null;
    const perUnit =
      v?.pricePerUnit != null
        ? { rate: Number(v.pricePerUnit), label: v.pricePerUnitLabel || 'unit' }
        : null;

    return {
      idx,
      variantId,
      price,
      mrp,
      unit,
      unitName,
      perUnit,
      tiers,
      highlightTier,
      productPayload: {
        ...product,
        variantId,
        price,
        mrp,
        unit,
        unitName,
        tiers,
        highlightTier
      }
    };
  };

  const variantList = (product.variants && product.variants.length > 0)
    ? product.variants.map((v, idx) => buildVariantData(v, idx))
    : [buildVariantData(null, 0)];

  const activeData = variantList[selectedVariantIdx] || variantList[0];
  const isWishlisted = isInWishlist(product.id);

  // Total items across all variants of this product currently in the cart
  const totalCardQty = variantList.reduce(
    (sum, vData) => sum + getItemQuantity(product.id, vData.variantId),
    0
  );

  // Tap unfocused variant once to preview its price; tap focused variant to add 1 to cart; tap in-cart variant to remove
  const handleSelectVariant = (vData) => {
    const currentQty = getItemQuantity(product.id, vData.variantId);
    const isAlreadyFocused = vData.idx === selectedVariantIdx;
    setSelectedVariantIdx(vData.idx);

    if (currentQty > 0) {
      removeFromCart(vData.variantId);
      showToast('Item removed from cart', 'error');
      return;
    }

    if (isAlreadyFocused) {
      addToCart(vData.productPayload, 1);
      showToast('Item added to cart', 'success');
    }
  };

  // ================= LIST LAYOUT (Category & Wishlist Pages) =================
  if (layout === 'list') {
    return (
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-xs hover:shadow-md transition-all relative">
        <div className="flex gap-3 sm:gap-4 items-start">
          {/* Left Details */}
          <div className="flex-1 min-w-0 pr-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug truncate">
              {product.name}
            </h3>

            {/* Price section for currently focused variant */}
            <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
              <span className="text-base sm:text-lg font-black text-slate-900">
                ₹{activeData.price.toFixed(2)}
              </span>
              {activeData.perUnit && (
                <span className="text-xs font-semibold text-slate-500">
                  ₹{activeData.perUnit.rate.toFixed(2)}/{activeData.perUnit.label}
                </span>
              )}
              {activeData.mrp > 0 && activeData.mrp > activeData.price && (
                <span className="text-xs text-slate-400 line-through">
                  MRP ₹{activeData.mrp.toFixed(2)}
                </span>
              )}
              {product.priceNote && (
                <span className="text-xs text-slate-400">
                  {product.priceNote}
                </span>
              )}
            </div>

            {/* Wholesale Tier Highlight Banner (Clickable to see all tiers modal) */}
            {activeData.highlightTier && (
              <button
                type="button"
                onClick={() => onOpenTiers && onOpenTiers(activeData.productPayload)}
                className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-200 transition-colors cursor-pointer text-left"
              >
                <Sparkles className="w-3 h-3 text-emerald-600 shrink-0" />
                <span>{activeData.highlightTier}</span>
                <ChevronDown className="w-3 h-3 text-emerald-600 shrink-0" />
              </button>
            )}
          </div>

          {/* Right Product Image Container */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-emerald-50/40 shrink-0 border border-slate-100 p-1 flex items-center justify-center">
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

            {/* Wishlist Heart Button */}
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

        {/* Circular / Elliptical Variant Unit Selection Options */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select unit variant">
            {variantList.map((vData) => {
              const vQty = getItemQuantity(product.id, vData.variantId);
              const isInCart = vQty > 0;
              const isFocused = vData.idx === selectedVariantIdx;
              return (
                <button
                  key={vData.variantId || vData.idx}
                  type="button"
                  onClick={() => handleSelectVariant(vData)}
                  title={`${vData.unit} — ₹${vData.price.toFixed(2)}${isInCart ? ' (Tap to remove from cart)' : isFocused ? ' (Tap again to add 1 to cart)' : ' (Tap to preview price)'}`}
                  className={`inline-flex items-center justify-center min-h-[28px] px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                    isInCart
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : isFocused
                      ? 'bg-emerald-100 text-emerald-950 border-emerald-500 shadow-2xs'
                      : 'bg-white text-emerald-900 border-emerald-300 hover:bg-emerald-50 hover:border-emerald-500'
                  }`}
                >
                  <span className="whitespace-nowrap">{vData.unit}</span>
                </button>
              );
            })}
          </div>

          {totalCardQty > 0 && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold border border-emerald-200 transition-colors cursor-pointer shrink-0"
              title="Open cart to adjust quantity"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>In Cart ({totalCardQty}) · Edit qty</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // ================= COMPACT GRID CARD (Home Page Horizontal Sections) =================
  return (
    <div className="w-44 sm:w-52 md:w-56 shrink-0 bg-white rounded-2xl p-2.5 sm:p-3 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group">
      <div>
        {/* Image Container */}
        <div className="relative w-full h-24 sm:h-28 rounded-xl bg-emerald-50/40 overflow-hidden mb-2 border border-slate-100">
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

          {/* Wishlist Heart Button */}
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

          {/* Compact In-Cart Pill Badge on image when added */}
          {totalCardQty > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsCartOpen(true);
              }}
              className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600/95 hover:bg-emerald-700 text-white text-[10px] font-bold shadow-xs cursor-pointer transition-colors"
              title="Open cart to adjust quantity"
            >
              <ShoppingBag className="w-2.5 h-2.5" />
              <span>{totalCardQty} in cart</span>
            </button>
          )}
        </div>

        {/* Product Information */}
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-800 line-clamp-1 leading-snug" title={product.name}>
            {product.name}
          </h4>

          <div className="flex items-baseline flex-wrap gap-x-1.5">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900">
              ₹{activeData.price.toFixed(2)}
            </span>
            {activeData.perUnit && (
              <span className="text-[10px] font-semibold text-slate-500">
                ₹{activeData.perUnit.rate.toFixed(2)}/{activeData.perUnit.label}
              </span>
            )}
            {activeData.mrp > 0 && activeData.mrp > activeData.price && (
              <span className="text-[10px] text-slate-400 line-through">
                MRP ₹{activeData.mrp.toFixed(2)}
              </span>
            )}
          </div>

          {activeData.highlightTier && (
            <button
              type="button"
              onClick={() => onOpenTiers && onOpenTiers(activeData.productPayload)}
              className="block w-full text-left text-[9px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded truncate transition-colors cursor-pointer"
            >
              {activeData.highlightTier}
            </button>
          )}
        </div>
      </div>

      {/* Circular / Elliptical Variant Selection Pills */}
      <div className="mt-2.5 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Select unit variant">
          {variantList.map((vData) => {
            const vQty = getItemQuantity(product.id, vData.variantId);
            const isInCart = vQty > 0;
            const isFocused = vData.idx === selectedVariantIdx;
            return (
              <button
                key={vData.variantId || vData.idx}
                type="button"
                onClick={() => handleSelectVariant(vData)}
                title={`${vData.unit} — ₹${vData.price.toFixed(2)}${isInCart ? ' (Tap to remove from cart)' : isFocused ? ' (Tap again to add 1 to cart)' : ' (Tap to preview price)'}`}
                className={`inline-flex items-center justify-center min-h-[24px] px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer active:scale-95 max-w-full ${
                  isInCart
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : isFocused
                    ? 'bg-emerald-100 text-emerald-950 border-emerald-500 shadow-2xs'
                    : 'bg-white text-emerald-900 border-emerald-300 hover:bg-emerald-50 hover:border-emerald-500'
                }`}
              >
                <span className="truncate">{vData.unit}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
