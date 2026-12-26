import React, { useState } from 'react';
import { Heart, ChevronDown, Sparkles, Minus, Plus } from 'lucide-react';
import { useCart } from '../../cart/context/CartContext';
import { useWishlist } from '../../wishlist/context/WishlistContext';
import { useToast } from '../../../context/ToastContext';

export default function ProductCard({
  product,
  layout = 'list',
  onOpenTiers,
  onCardClick,
  id,
  isHighlighted = false
}) {
  const { getItemQuantity, addToCart, updateQuantity, removeFromCart } = useCart();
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
  // On Home page cards, display the variant with the lowest product price
  const homeDisplayData = variantList.length > 1
    ? variantList.reduce((best, curr) => (curr.price < best.price ? curr : best), variantList[0])
    : activeData;
  const isWishlisted = isInWishlist(product.id);
  const activeQty = getItemQuantity(product.id, activeData.variantId);
  const totalCardQty = variantList.reduce(
    (sum, vData) => sum + getItemQuantity(product.id, vData.variantId),
    0
  );

  const handleSelectVariant = (vData) => {
    setSelectedVariantIdx(vData.idx);
  };

  const handleIncrement = () => {
    if (activeQty === 0) {
      addToCart(activeData.productPayload, 1);
      showToast('Item added to cart', 'success');
    } else {
      updateQuantity(product.id, activeQty + 1, activeData.productPayload);
    }
  };

  const handleDecrement = () => {
    if (totalCardQty <= 0) return;
    const targetVariant = activeQty > 0
      ? activeData
      : variantList.find((vData) => getItemQuantity(product.id, vData.variantId) > 0);
    if (!targetVariant) return;

    const targetQty = getItemQuantity(product.id, targetVariant.variantId);
    if (targetVariant.idx !== selectedVariantIdx) {
      setSelectedVariantIdx(targetVariant.idx);
    }

    if (targetQty <= 1) {
      removeFromCart(targetVariant.variantId);
      showToast('Item removed from cart', 'error');
    } else {
      updateQuantity(product.id, targetQty - 1, targetVariant.productPayload);
    }
  };

  // ================= LIST LAYOUT (Category & Wishlist Pages) =================
  if (layout === 'list') {
    return (
      <div
        id={id}
        className={`bg-white rounded-2xl p-3 sm:p-4 border shadow-xs hover:shadow-md transition-all relative ${
          isHighlighted
            ? 'border-orange-400 ring-2 ring-orange-400/70 shadow-md'
            : 'border-slate-200/80'
        }`}
      >
        <div className="flex gap-3 sm:gap-4 items-start">
          {/* Left Details + Variants (Top to Bottom) */}
          <div className="flex-1 min-w-0 pr-1">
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
                className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-50 hover:bg-orange-100 text-orange-800 text-[11px] font-bold border border-orange-200 transition-colors cursor-pointer text-left"
              >
                <Sparkles className="w-3 h-3 text-orange-500 shrink-0" />
                <span>{activeData.highlightTier}</span>
                <ChevronDown className="w-3 h-3 text-orange-600 shrink-0" />
              </button>
            )}

            {/* Variant Selection Badges (Top to Bottom) */}
            <div className="mt-2.5 flex flex-col items-start gap-1.5" role="group" aria-label="Select unit variant">
              {variantList.map((vData) => {
                const vQty = getItemQuantity(product.id, vData.variantId);
                const isInCart = vQty > 0;
                const isFocused = vData.idx === selectedVariantIdx;
                return (
                  <button
                    key={vData.variantId || vData.idx}
                    type="button"
                    onClick={() => handleSelectVariant(vData)}
                    title={`${vData.unit} — ₹${vData.price.toFixed(2)}${isInCart ? ` (${vQty} in cart)` : ''}`}
                    className={`variant-badge-btn inline-flex items-center justify-center min-h-[28px] max-w-full px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                      isFocused
                        ? 'bg-primary-500 text-white border-primary-600 ring-2 ring-primary-300 shadow-xs'
                        : 'bg-primary-50/70 text-primary-800 border-primary-200 hover:bg-primary-100 hover:border-primary-400'
                    }`}
                  >
                    <span className="truncate">{vData.unit}</span>
                    {isInCart && (
                      <span className={`ml-1 font-black shrink-0 ${isFocused ? 'text-orange-300' : 'text-orange-500'}`}>
                        ×{vQty}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Product Image + Always-Below Quantity Stepper (- count +) */}
          <div className="shrink-0 flex flex-col items-center gap-2">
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

            {/* Quantity Stepper (- total count +) Always Below Image */}
            <div
              className="inline-flex items-center rounded-full border border-orange-300 bg-orange-50/70 overflow-hidden shrink-0 shadow-2xs"
              role="group"
              aria-label={`Quantity for ${product.name}`}
            >
              <button
                type="button"
                onClick={handleDecrement}
                disabled={totalCardQty <= 0}
                aria-label="Decrease quantity"
                className="w-7 h-7 flex items-center justify-center text-orange-700 hover:bg-orange-100 active:scale-95 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[24px] px-1 text-center text-xs font-black text-slate-900 select-none">
                {totalCardQty}
              </span>
              <button
                type="button"
                onClick={handleIncrement}
                aria-label="Increase quantity"
                className="w-7 h-7 flex items-center justify-center bg-orange-500 hover:bg-orange-600 text-white active:scale-95 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= COMPACT GRID CARD (Home Page Horizontal Sections) =================
  return (
    <div
      onClick={onCardClick}
      role={onCardClick ? 'button' : undefined}
      tabIndex={onCardClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onCardClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onCardClick();
        }
      }}
      className="w-44 sm:w-52 md:w-56 shrink-0 bg-white rounded-2xl p-2.5 sm:p-3 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between relative group cursor-pointer"
    >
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

          {/* Multi-variant Indicator */}
          {variantList.length > 1 && (
            <span className="absolute bottom-1.5 left-1.5 inline-flex items-center px-2 py-0.5 rounded-full bg-orange-500/95 text-white text-[9px] font-bold shadow-xs backdrop-blur-xs">
              {variantList.length} options
            </span>
          )}
        </div>

        {/* Product Information (Price Details & Bulk Offer Badge Only) */}
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-800 line-clamp-1 leading-snug" title={product.name}>
            {product.name}
          </h4>

          <div className="flex items-baseline flex-wrap gap-x-1.5">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900">
              ₹{homeDisplayData.price.toFixed(2)}
            </span>
            {homeDisplayData.perUnit && (
              <span className="text-[10px] font-semibold text-slate-500">
                ₹{homeDisplayData.perUnit.rate.toFixed(2)}/{homeDisplayData.perUnit.label}
              </span>
            )}
            {homeDisplayData.mrp > 0 && homeDisplayData.mrp > homeDisplayData.price && (
              <span className="text-[10px] text-slate-400 line-through">
                MRP ₹{homeDisplayData.mrp.toFixed(2)}
              </span>
            )}
          </div>

          {homeDisplayData.highlightTier && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenTiers && onOpenTiers(homeDisplayData.productPayload);
              }}
              className="block w-full text-left text-[9px] font-bold text-orange-800 bg-orange-50 hover:bg-orange-100 border border-orange-200/80 px-1.5 py-0.5 rounded truncate transition-colors cursor-pointer"
            >
              {homeDisplayData.highlightTier}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
