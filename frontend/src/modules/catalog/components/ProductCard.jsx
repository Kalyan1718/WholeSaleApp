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
    const availableQty =
      v?.availableQty != null
        ? Number(v.availableQty)
        : (!v && product.availableQty != null ? Number(product.availableQty) : null);
    const isOutOfStock = availableQty !== null && !Number.isNaN(availableQty) && availableQty <= 0;

    return {
      idx,
      variantId,
      price,
      mrp,
      unit,
      unitName,
      perUnit,
      availableQty,
      isOutOfStock,
      tiers,
      highlightTier,
      productPayload: {
        ...product,
        variantId,
        price,
        mrp,
        unit,
        unitName,
        availableQty,
        tiers,
        highlightTier
      }
    };
  };

  const variantList = (product.variants && product.variants.length > 0)
    ? product.variants.map((v, idx) => buildVariantData(v, idx))
    : [buildVariantData(null, 0)];

  const firstAvailableIdx = variantList.findIndex((v) => !v.isOutOfStock);
  const allVariantsOutOfStock = variantList.length > 0 && firstAvailableIdx === -1;
  const availableVariantCount = variantList.filter((v) => !v.isOutOfStock).length;
  const canSwitchVariants = availableVariantCount > 1;
  const isWholeCardOutOfStock = allVariantsOutOfStock;

  const resolvedSelectedIdx =
    variantList[selectedVariantIdx] && !variantList[selectedVariantIdx].isOutOfStock
      ? selectedVariantIdx
      : (firstAvailableIdx !== -1 ? firstAvailableIdx : 0);

  const activeData = variantList[resolvedSelectedIdx] || variantList[0];
  // On Home page cards, display the lowest-priced available variant (or lowest overall if all are out of stock)
  const homeCandidates = !allVariantsOutOfStock
    ? variantList.filter((v) => !v.isOutOfStock)
    : variantList;
  const homeDisplayData = homeCandidates.length > 1
    ? homeCandidates.reduce((best, curr) => (curr.price < best.price ? curr : best), homeCandidates[0])
    : (homeCandidates[0] || activeData);
  const isWishlisted = isInWishlist(product.id);
  const activeQty = getItemQuantity(product.id, activeData.variantId);
  const totalCardQty = variantList.reduce(
    (sum, vData) => sum + getItemQuantity(product.id, vData.variantId),
    0
  );

  const handleSelectVariant = (vData) => {
    if (vData.isOutOfStock || !canSwitchVariants) return;
    setSelectedVariantIdx(vData.idx);
  };

  const handleIncrement = () => {
    if (isWholeCardOutOfStock || activeData.isOutOfStock) return;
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
    if (targetVariant.idx !== resolvedSelectedIdx && !targetVariant.isOutOfStock) {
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
        className={`rounded-2xl p-3 sm:p-4 border shadow-xs transition-all relative ${
          isWholeCardOutOfStock
            ? 'bg-slate-50/90 opacity-75 select-none'
            : 'bg-white hover:shadow-md'
        } ${
          isHighlighted
            ? 'border-orange-400 ring-2 ring-orange-400/70 shadow-md'
            : 'border-slate-200/80'
        }`}
      >
        <div className="flex gap-3 sm:gap-4 items-start">
          {/* Left Details + Variants (Top to Bottom) */}
          <div className="flex-1 min-w-0 pr-1">
            <h3 className={`text-sm sm:text-base font-bold leading-snug truncate ${
              isWholeCardOutOfStock ? 'text-slate-500' : 'text-slate-900'
            }`}>
              {product.name}
            </h3>

            {/* Price section for currently focused variant */}
            <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
              <span className={`text-base sm:text-lg font-black ${
                isWholeCardOutOfStock ? 'text-slate-500' : 'text-slate-900'
              }`}>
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
            {!isWholeCardOutOfStock && activeData.highlightTier && (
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
                const isFocused = !vData.isOutOfStock && vData.idx === resolvedSelectedIdx;

                if (vData.isOutOfStock) {
                  return (
                    <div
                      key={vData.variantId || vData.idx}
                      className="inline-flex items-center gap-1.5 max-w-full flex-wrap"
                    >
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        title={`${vData.unit} — Out of stock`}
                        className="variant-badge-btn inline-flex items-center justify-center min-h-[28px] max-w-full px-3 py-1 rounded-full text-xs font-bold border bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed select-none"
                      >
                        <span className="truncate line-through">{vData.unit}</span>
                      </button>
                      {!isWholeCardOutOfStock && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-red-50 text-red-600 border border-red-200 text-[10px] font-bold leading-none whitespace-nowrap">
                          Out of stock
                        </span>
                      )}
                    </div>
                  );
                }

                if (!canSwitchVariants) {
                  return (
                    <span
                      key={vData.variantId || vData.idx}
                      title={`${vData.unit} — ₹${vData.price.toFixed(2)}${isInCart ? ` (${vQty} in cart)` : ''}`}
                      className="variant-badge-btn inline-flex items-center justify-center min-h-[28px] max-w-full px-3 py-1 rounded-full text-xs font-bold border bg-primary-500 text-white border-primary-600 shadow-xs cursor-default select-none"
                    >
                      <span className="truncate">{vData.unit}</span>
                      {isInCart && (
                        <span className="ml-1 font-black shrink-0 text-orange-300">
                          ×{vQty}
                        </span>
                      )}
                    </span>
                  );
                }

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
                className={`w-full h-full object-cover rounded-lg transition-transform ${
                  isWholeCardOutOfStock ? 'grayscale opacity-60' : 'hover:scale-105'
                }`}
                loading="lazy"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=80';
                }}
              />

              {isWholeCardOutOfStock && (
                <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center p-1 pointer-events-none">
                  <span className="px-1.5 py-0.5 rounded bg-red-600/95 text-white text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-center leading-tight shadow-xs">
                    Out of Stock
                  </span>
                </div>
              )}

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
            {(!isWholeCardOutOfStock || totalCardQty > 0) && (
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
                  disabled={isWholeCardOutOfStock || activeData.isOutOfStock}
                  aria-label="Increase quantity"
                  className="w-7 h-7 flex items-center justify-center bg-orange-500 hover:bg-orange-600 text-white active:scale-95 transition-colors cursor-pointer disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed disabled:hover:bg-slate-300"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ================= COMPACT GRID CARD (Home Page Horizontal Sections) =================
  const canClickHomeCard = Boolean(onCardClick) && !isWholeCardOutOfStock;
  return (
    <div
      onClick={canClickHomeCard ? onCardClick : undefined}
      role={canClickHomeCard ? 'button' : undefined}
      tabIndex={canClickHomeCard ? 0 : undefined}
      aria-disabled={isWholeCardOutOfStock || undefined}
      onKeyDown={(e) => {
        if (canClickHomeCard && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onCardClick();
        }
      }}
      className={`w-44 sm:w-52 md:w-56 shrink-0 rounded-2xl p-2.5 sm:p-3 border shadow-xs transition-all flex flex-col justify-between relative group ${
        isWholeCardOutOfStock
          ? 'bg-slate-50/90 border-slate-200/90 opacity-75 cursor-not-allowed select-none'
          : 'bg-white border-slate-200/80 hover:shadow-md hover:border-emerald-300 cursor-pointer'
      }`}
    >
      <div>
        {/* Image Container */}
        <div className="relative w-full h-28 sm:h-32 rounded-xl bg-white p-1.5 overflow-hidden mb-2 border border-slate-100 flex items-center justify-center">
          <img
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-contain transition-transform ${
              isWholeCardOutOfStock ? 'grayscale opacity-60' : 'group-hover:scale-105'
            }`}
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=80';
            }}
          />

          {/* Whole-Card Out of Stock Overlay (Single variant OOS or all variants OOS) */}
          {isWholeCardOutOfStock && (
            <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center p-2 pointer-events-none">
              <span className="px-2.5 py-1 rounded-md bg-red-600/95 text-white text-[10px] sm:text-xs font-extrabold uppercase tracking-wider shadow-sm">
                Out of Stock
              </span>
            </div>
          )}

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

          {/* Multi-variant Indicator (shows only available in-stock options count) */}
          {!isWholeCardOutOfStock && availableVariantCount > 1 && (
            <span className="absolute bottom-1.5 left-1.5 inline-flex items-center px-2 py-0.5 rounded-full bg-orange-500/95 text-white text-[9px] font-bold shadow-xs backdrop-blur-xs">
              {availableVariantCount} options
            </span>
          )}
        </div>

        {/* Product Information (Price Details & Bulk Offer Badge Only) */}
        <div className="space-y-1">
          <h4 className={`text-xs font-bold line-clamp-1 leading-snug ${
            isWholeCardOutOfStock ? 'text-slate-500' : 'text-slate-800'
          }`} title={product.name}>
            {product.name}
          </h4>

          <div className="flex items-baseline flex-wrap gap-x-1.5">
            <span className={`text-xs sm:text-sm font-extrabold ${
              isWholeCardOutOfStock ? 'text-slate-500' : 'text-slate-900'
            }`}>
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

          {!isWholeCardOutOfStock && homeDisplayData.highlightTier && (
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
