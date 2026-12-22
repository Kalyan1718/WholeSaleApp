import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../../../services/api';
import { useAuth } from '../../auth/context/AuthContext';

const CartContext = createContext(null);

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80';

export function CartProvider({ children }) {
  const { currentUser, isCustomer } = useAuth();
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('wholesale_cart');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const inFlightMutationsRef = useRef(0);
  const lastMutationAtRef = useRef(0);

  useEffect(() => {
    localStorage.setItem('wholesale_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const syncCartFromBackend = useCallback(async ({ force = false } = {}) => {
    if (!currentUser?.id || !isCustomer) return;
    if (!force && (inFlightMutationsRef.current > 0 || Date.now() - lastMutationAtRef.current < 1500)) {
      return;
    }

    const summary = await api.getCart(currentUser.id);
    if (!summary || !Array.isArray(summary.items)) return;

    // Re-check after async fetch so stale responses never clobber a newer local click
    if (!force && (inFlightMutationsRef.current > 0 || Date.now() - lastMutationAtRef.current < 1500)) {
      return;
    }

    setCartItems(prev => {
      const next = summary.items.map(dto => {
        const existing = prev.find(item => item.variantId === dto.productVariantId);
        const unitPrice = Number(dto.unitPrice) || existing?.activeUnitPrice || 0;
        return {
          id: dto.productId || existing?.id || dto.productVariantId,
          variantId: dto.productVariantId,
          name: dto.productName || existing?.name || dto.variantName || 'Product',
          unit: dto.variantName || existing?.unit || 'unit',
          image: existing?.image || DEFAULT_IMAGE,
          qty: Number(dto.quantity) || 1,
          basePrice: existing?.basePrice ?? unitPrice,
          activeUnitPrice: unitPrice,
          mrp: existing?.mrp ?? (dto.mrp != null ? Number(dto.mrp) : 0),
          tiers: existing?.tiers || []
        };
      });

      const unchanged =
        prev.length === next.length &&
        prev.every((item, idx) =>
          item.variantId === next[idx].variantId &&
          item.qty === next[idx].qty &&
          item.activeUnitPrice === next[idx].activeUnitPrice
        );
      return unchanged ? prev : next;
    });
  }, [currentUser?.id, isCustomer]);

  const trackMutation = useCallback((promise) => {
    inFlightMutationsRef.current += 1;
    lastMutationAtRef.current = Date.now();
    Promise.resolve(promise).finally(() => {
      inFlightMutationsRef.current = Math.max(0, inFlightMutationsRef.current - 1);
      lastMutationAtRef.current = Date.now();
    });
  }, []);

  // Sync cart from backend on mount/login, window focus, and tab visibility
  useEffect(() => {
    if (!currentUser?.id || !isCustomer) return;

    syncCartFromBackend({ force: true });

    const handleFocus = () => { syncCartFromBackend(); };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncCartFromBackend();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [currentUser?.id, isCustomer, syncCartFromBackend]);

  // Also refresh cart from backend whenever the user opens the Cart Drawer
  useEffect(() => {
    if (isCartOpen) {
      syncCartFromBackend();
    }
  }, [isCartOpen, syncCartFromBackend]);

  const addToCart = (product, quantity = 1) => {
    const variantId = product.variantId || (product.variants && product.variants[0]?.id) || product.id;

    setCartItems(prev => {
      const existing = prev.find(item =>
        variantId ? item.variantId === variantId : item.id === product.id
      );
      if (existing) {
        const newQty = existing.qty + quantity;
        const activeUnitPrice = api.calculatePrice(product, newQty);
        return prev.map(item =>
          (variantId ? item.variantId === variantId : item.id === product.id)
            ? { ...item, qty: newQty, activeUnitPrice }
            : item
        );
      } else {
        const activeUnitPrice = api.calculatePrice(product, quantity);
        return [
          ...prev,
          {
            id: product.id,
            variantId,
            name: product.name,
            unit: product.unit,
            image: product.image,
            qty: quantity,
            basePrice: product.price,
            activeUnitPrice,
            mrp: product.mrp != null ? Number(product.mrp) : 0,
            tiers: product.tiers || []
          }
        ];
      }
    });

    if (currentUser?.id && isCustomer && variantId) {
      trackMutation(api.addToCartApi(currentUser.id, variantId, quantity));
    }
  };

  const updateQuantity = (productId, newQty, productRef = null) => {
    const targetVariantId = productRef?.variantId;
    const matchItem = (item) =>
      targetVariantId
        ? item.variantId === targetVariantId
        : (item.variantId === productId || item.id === productId);

    if (newQty <= 0) {
      const targetItem = cartItems.find(matchItem);
      removeFromCart(targetVariantId || targetItem?.variantId || productId);
      return;
    }

    const targetItem = cartItems.find(matchItem);
    const variantId = targetVariantId || targetItem?.variantId || productId;

    setCartItems(prev => {
      return prev.map(item => {
        if (matchItem(item)) {
          const tiers = productRef?.tiers || item.tiers;
          const activeUnitPrice = api.calculatePrice({ price: item.basePrice, tiers }, newQty);
          return { ...item, qty: newQty, activeUnitPrice };
        }
        return item;
      });
    });

    if (currentUser?.id && isCustomer && variantId) {
      trackMutation(api.updateCartItemApi(currentUser.id, variantId, newQty));
    }
  };

  const removeFromCart = (productId) => {
    const targetItem = cartItems.find(item => item.variantId === productId || item.id === productId);
    const variantId = targetItem?.variantId || productId;

    setCartItems(prev => prev.filter(item => item.variantId !== productId && item.id !== productId));

    if (currentUser?.id && isCustomer && variantId) {
      trackMutation(api.removeCartItemApi(currentUser.id, variantId));
    }
  };

  const clearCart = () => {
    setCartItems([]);
    if (currentUser?.id && isCustomer) {
      trackMutation(api.clearCartApi(currentUser.id));
    }
  };

  const getItemQuantity = (productId, variantId = null) => {
    const found = variantId
      ? cartItems.find(item => item.variantId === variantId)
      : cartItems.find(item => item.id === productId);
    return found ? found.qty : 0;
  };

  // Calculations
  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const totalUniqueItems = cartItems.length;

  const subtotal = cartItems.reduce((acc, item) => {
    return acc + (item.activeUnitPrice * item.qty);
  }, 0);

  const baseStandardTotal = cartItems.reduce((acc, item) => {
    return acc + (item.basePrice * item.qty);
  }, 0);

  const totalMrp = cartItems.reduce((acc, item) => {
    const effectiveMrp = item.mrp > 0 ? item.mrp : item.activeUnitPrice;
    return acc + (effectiveMrp * item.qty);
  }, 0);

  // Wholesale bulk tier savings
  const wholesaleTierSavings = Math.max(0, baseStandardTotal - subtotal);
  // Total retail vs wholesale savings (only when real MRP > unit price)
  const totalRetailSavings = cartItems.reduce((acc, item) => {
    if (item.mrp > item.activeUnitPrice) {
      return acc + ((item.mrp - item.activeUnitPrice) * item.qty);
    }
    return acc;
  }, 0);

  // Delivery Freight: Free for orders over ₹2,000, else ₹150 commercial freight
  const minOrderForFreeDelivery = 2000;
  const isFreeDelivery = subtotal >= minOrderForFreeDelivery;
  const deliveryFee = subtotal === 0 || isFreeDelivery ? 0 : 150;

  // No GST applied
  const gstAmount = 0;
  const grandTotal = subtotal + deliveryFee;

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
      totalItemsCount,
      totalUniqueItems,
      subtotal,
      totalMrp,
      wholesaleTierSavings,
      totalRetailSavings,
      minOrderForFreeDelivery,
      isFreeDelivery,
      deliveryFee,
      gstAmount,
      grandTotal,
      isCartOpen,
      setIsCartOpen
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
