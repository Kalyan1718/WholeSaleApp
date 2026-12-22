import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Heart, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../../modules/cart/context/CartContext';
import { useWishlist } from '../../modules/wishlist/context/WishlistContext';
import { useAuth } from '../../modules/auth/context/AuthContext';

export default function BottomNav() {
  const { totalItemsCount, setIsCartOpen } = useCart();
  const { wishlistIds } = useWishlist();
  const { currentUser } = useAuth();
  const location = useLocation();

  // If user is not logged in, or on auth/admin/delivery pages, hide bottom nav
  if (
    !currentUser ||
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/delivery')
  ) {
    return null;
  }

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg px-2 py-1.5 safe-area-bottom">
      <div className="flex items-center justify-around">
        
        {/* HOME */}
        <NavLink
          to="/"
          className={({ isActive }) => `
            flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors cursor-pointer
            ${isActive && location.pathname === '/' 
              ? 'text-emerald-700 font-bold' 
              : 'text-slate-500 hover:text-emerald-600 font-medium'}
          `}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight uppercase">Home</span>
        </NavLink>

        {/* MY LIST (Matches Reference Image 2) */}
        <NavLink
          to="/wishlist"
          className={({ isActive }) => `
            relative flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors cursor-pointer
            ${isActive 
              ? 'text-emerald-700 font-bold' 
              : 'text-slate-500 hover:text-emerald-600 font-medium'}
          `}
        >
          <Heart className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight uppercase">My List</span>
          {wishlistIds.length > 0 && (
            <span className="absolute top-0 right-3 w-2 h-2 rounded-full bg-emerald-600 ring-2 ring-white" />
          )}
        </NavLink>

        {/* CART (Matches Reference Image 2) */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center py-1 px-3 rounded-lg text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 mb-0.5" />
            {totalItemsCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-emerald-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                {totalItemsCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium tracking-tight uppercase">Cart</span>
        </button>

        {/* ACCOUNT (Matches Reference Image 2) */}
        <NavLink
          to="/account"
          className={({ isActive }) => `
            flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors cursor-pointer
            ${isActive 
              ? 'text-emerald-700 font-bold' 
              : 'text-slate-500 hover:text-emerald-600 font-medium'}
          `}
        >
          <User className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight uppercase">Account</span>
        </NavLink>

      </div>
    </nav>
  );
}
