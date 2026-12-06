import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, 
  Sparkles, 
  ShoppingBag, 
  User, 
  LogIn
} from 'lucide-react';
import { useCart } from '../../modules/cart/context/CartContext';
import { useAuth } from '../../modules/auth/context/AuthContext';

export default function Header({ searchQuery, onSearchChange }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItemsCount, subtotal, setIsCartOpen } = useCart();
  const { currentUser } = useAuth();

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery) {
      navigate(`/category?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  // If on Login or Register page: Show clean, minimal brand header without top bar, search, cart, catalog, or auth links
  if (isAuthPage) {
    return (
      <header className="sticky top-0 z-40 bg-white border-b border-emerald-100 shadow-2xs py-3 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-center sm:justify-start">
          {/* Logo & Brand */}
          <Link to="/login" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-700 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-emerald-700/20 group-hover:scale-105 transition-transform">
              <span className="text-xl font-black tracking-tight">H</span>
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                  HARINI<span className="text-emerald-600 font-black">WHOLESALE</span>
                </span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                  B2B
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-none">
                Direct Farm & Mill Bulk Supply
              </p>
            </div>
          </Link>
        </div>
      </header>
    );
  }

  // Full Header for authenticated store pages
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-emerald-100 shadow-xs w-full max-w-full">
      {/* ================= MOBILE VIEW (< sm): Logo -> Search -> Account & Cart ================= */}
      <div className="sm:hidden px-3 pt-2.5 pb-2 space-y-2 w-full max-w-full overflow-hidden">
        {/* 1. Mobile Logo */}
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-700 to-emerald-500 flex items-center justify-center text-white shadow-xs">
              <span className="text-base font-black tracking-tight">H</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                HARINI<span className="text-emerald-600 font-black">WHOLESALE</span>
              </span>
              <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                B2B
              </span>
            </div>
          </Link>
        </div>

        {/* 2. Mobile Search Bar (Below Logo) */}
        <div className="w-full">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchQuery || ''}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                placeholder="Search rice, dal, oil, pulses, veggies..."
                className="w-full pl-8 pr-8 py-1.5 bg-slate-50/90 hover:bg-white border-2 border-slate-300 hover:border-emerald-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 rounded-full text-xs text-slate-800 placeholder-slate-400 transition-all shadow-xs"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <button
                type="button"
                title="Wholesale Search"
                className="absolute right-2 p-0.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-full transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

        {/* 3. Mobile Account User Name & Cart Button (Below Search) */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
          {/* Account User Name */}
          {currentUser ? (
            <Link
              to="/account"
              className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100/90 hover:bg-emerald-50 rounded-lg text-slate-800 text-xs font-semibold max-w-[65%] truncate transition-colors"
              title={currentUser.name}
            >
              <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 ring-1 ring-emerald-300/60">
                {currentUser.name ? currentUser.name[0] : <User className="w-3 h-3" />}
              </div>
              <span className="truncate">{currentUser.name}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold shadow-xs"
            >
              <LogIn className="w-3 h-3" />
              <span>Sign In</span>
            </Link>
          )}

          {/* Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-bold text-xs shadow-xs active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{totalItemsCount > 0 ? `₹${Math.round(subtotal).toLocaleString('en-IN')}` : 'Cart'}</span>
            {totalItemsCount > 0 && (
              <span className="bg-white text-emerald-800 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center ml-0.5">
                {totalItemsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ================= DESKTOP VIEW (sm:): Single Centered Row ================= */}
      <div className="hidden sm:block max-w-7xl mx-auto px-4 sm:px-6 py-2.5">
        <div className="flex items-center justify-between gap-4">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-700 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-emerald-700/20 group-hover:scale-105 transition-transform">
              <span className="text-xl font-black tracking-tight">H</span>
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                  HARINI<span className="text-emerald-600 font-black">WHOLESALE</span>
                </span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                  B2B
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-none">
                Direct Farm & Mill Bulk Supply
              </p>
            </div>
          </Link>

          {/* Search Bar (Centered & Proportional) */}
          <div className="flex-1 flex justify-center px-2 sm:px-4">
            <div className="w-full max-w-[390px]">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={searchQuery || ''}
                    onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                    placeholder="Search for rice, dal, oil, pulses..."
                    className="w-full pl-8 pr-8 py-1.5 sm:py-2 bg-slate-50/90 hover:bg-white border-2 border-slate-300 hover:border-emerald-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 rounded-full text-xs text-slate-800 placeholder-slate-400 transition-all shadow-xs"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                  <button
                    type="button"
                    title="Wholesale Search"
                    className="absolute right-2.5 p-0.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-full transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* User Account Link */}
            {currentUser ? (
              <Link
                to="/account"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-emerald-700 transition-colors text-xs font-semibold"
                title={currentUser.name}
              >
                <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs ring-1 ring-emerald-300/60">
                  {currentUser.name ? currentUser.name[0] : <User className="w-3.5 h-3.5" />}
                </div>
                <span className="hidden xl:inline max-w-[150px] lg:max-w-[180px] truncate">
                  {currentUser.name}
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            )}

            {/* Desktop Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden md:inline">
                {totalItemsCount > 0 ? `₹${Math.round(subtotal).toLocaleString('en-IN')}` : 'Cart'}
              </span>
              {totalItemsCount > 0 && (
                <span className="bg-white text-emerald-800 text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                  {totalItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
