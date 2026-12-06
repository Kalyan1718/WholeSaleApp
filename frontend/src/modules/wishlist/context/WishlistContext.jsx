import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../../../services/api';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useState(() => {
    const saved = localStorage.getItem('wholesale_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlistProducts, setWishlistProducts] = useState([]);

  useEffect(() => {
    localStorage.setItem('wholesale_wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  // Load wishlist products from backend API
  useEffect(() => {
    let isMounted = true;
    async function loadWishlistItems() {
      if (wishlistIds.length === 0) {
        setWishlistProducts([]);
        return;
      }
      try {
        const allProducts = await api.getProducts();
        if (isMounted && allProducts) {
          const matched = allProducts.filter(p => wishlistIds.includes(p.id));
          setWishlistProducts(matched);
        }
      } catch (err) {
        console.warn('Failed to load wishlist products from API:', err);
      }
    }

    loadWishlistItems();
    return () => { isMounted = false; };
  }, [wishlistIds]);

  const toggleWishlist = (productId) => {
    setWishlistIds(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const isInWishlist = (productId) => {
    return wishlistIds.includes(productId);
  };

  return (
    <WishlistContext.Provider value={{
      wishlistIds,
      wishlistProducts,
      toggleWishlist,
      isInWishlist
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider');
  return context;
}
