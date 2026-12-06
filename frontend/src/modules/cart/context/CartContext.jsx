import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../../../services/api';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('wholesale_cart');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('wholesale_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        const newQty = existing.qty + quantity;
        const activeUnitPrice = api.calculatePrice(product, newQty);
        return prev.map(item =>
          item.id === product.id
            ? { ...item, qty: newQty, activeUnitPrice }
            : item
        );
      } else {
        const activeUnitPrice = api.calculatePrice(product, quantity);
        return [
          ...prev,
          {
            id: product.id,
            variantId: product.variantId || (product.variants && product.variants[0]?.id) || product.id,
            name: product.name,
            unit: product.unit,
            image: product.image,
            qty: quantity,
            basePrice: product.price,
            activeUnitPrice,
            mrp: product.mrp || product.price * 1.15,
            tiers: product.tiers || []
          }
        ];
      }
    });
  };

  const updateQuantity = (productId, newQty, productRef = null) => {
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prev => {
      return prev.map(item => {
        if (item.id === productId) {
          const tiers = productRef?.tiers || item.tiers;
          const activeUnitPrice = api.calculatePrice({ price: item.basePrice, tiers }, newQty);
          return { ...item, qty: newQty, activeUnitPrice };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getItemQuantity = (productId) => {
    const found = cartItems.find(item => item.id === productId);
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
    return acc + (item.mrp * item.qty);
  }, 0);

  // Wholesale bulk tier savings
  const wholesaleTierSavings = Math.max(0, baseStandardTotal - subtotal);
  // Total retail vs wholesale savings
  const totalRetailSavings = Math.max(0, totalMrp - subtotal);

  // Delivery Freight: Free for orders over ₹2,000, else ₹150 commercial freight
  const minOrderForFreeDelivery = 2000;
  const isFreeDelivery = subtotal >= minOrderForFreeDelivery;
  const deliveryFee = subtotal === 0 || isFreeDelivery ? 0 : 150;

  // GST Calculation (Food Staples avg 5% GST on processed / branded goods)
  const gstRate = 0.05;
  const gstAmount = subtotal * gstRate;
  const grandTotal = subtotal + gstAmount + deliveryFee;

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
