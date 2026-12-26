import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, 
  ShoppingBag, 
  User, 
  LogIn,
  LogOut,
  X,
  Menu,
  Home,
  LayoutGrid,
  Package,
  CreditCard,
  MapPin
} from 'lucide-react';
import { useCart } from '../../modules/cart/context/CartContext';
import { useAuth } from '../../modules/auth/context/AuthContext';
import { api } from '../../services/api';
import BrandTitle from './BrandTitle';

export default function Header({ searchQuery, onSearchChange }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItemsCount, subtotal, isCartOpen, setIsCartOpen } = useCart();
  const { currentUser, isSupplier, logout } = useAuth();

  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileSearchRef = useRef(null);
  const desktopSearchRef = useRef(null);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  // Close mobile side nav whenever route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Allow other overlays (e.g., CartDrawer) to open the mobile navigation drawer
  useEffect(() => {
    const handleOpenMenu = () => setIsMobileMenuOpen(true);
    window.addEventListener('hmart:open-mobile-menu', handleOpenMenu);
    return () => window.removeEventListener('hmart:open-mobile-menu', handleOpenMenu);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      const inMobile = mobileSearchRef.current && mobileSearchRef.current.contains(e.target);
      const inDesktop = desktopSearchRef.current && desktopSearchRef.current.contains(e.target);
      if (!inMobile && !inDesktop) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced product search (350ms) - shows matching products in dropdown without routing
  useEffect(() => {
    if (isAuthPage || !currentUser) return;

    const trimmed = (searchQuery || '').trim();
    if (!trimmed) {
      setSearchResults([]);
      setIsSearching(false);
      setIsDropdownOpen(false);
      return;
    }

    let isActive = true;

    const timer = setTimeout(async () => {
      if (!isActive) return;
      setIsSearching(true);
      try {
        const results = await api.getProducts(null, trimmed);
        if (isActive) {
          setSearchResults(results || []);
          setIsDropdownOpen(true);
        }
      } catch (_err) {
        if (isActive) {
          setSearchResults([]);
          setIsDropdownOpen(true);
        }
      } finally {
        if (isActive) setIsSearching(false);
      }
    }, 350);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [searchQuery, isAuthPage, currentUser]);

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    const trimmed = (searchQuery || '').trim();
    if (!trimmed) {
      setIsDropdownOpen(false);
      return;
    }
    setIsDropdownOpen(true);
    setIsSearching(true);
    try {
      const results = await api.getProducts(null, trimmed);
      setSearchResults(results || []);
    } finally {
      setIsSearching(false);
    }
  };

  const renderSearchDropdown = () => {
    if (!isDropdownOpen || !(searchQuery || '').trim()) return null;

    return (
      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 max-h-80 overflow-y-auto thin-scrollbar">
        {searchResults.length === 0 ? (
          <div className="p-3 text-center text-xs text-slate-500">
            No products found for "<span className="font-semibold text-slate-700">{searchQuery.trim()}</span>"
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {searchResults.map((product) => (
              <div
                key={product.id}
                onClick={() => {
                  setIsDropdownOpen(false);
                  onSearchChange && onSearchChange('');
                  if (product.parentCategoryId) {
                    navigate(`/category/${product.parentCategoryId}?sub=${product.categoryId}`);
                  } else if (product.categoryId) {
                    navigate(`/category/${product.categoryId}`);
                  } else {
                    navigate('/category');
                  }
                }}
                className="px-3.5 py-2 text-xs text-slate-800 hover:bg-slate-50 cursor-pointer truncate"
              >
                {product.name}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // If on Login or Register page: Show clean, minimal brand header without top bar, search, cart, catalog, or auth links
  if (isAuthPage) {
    return (
      <header className="sticky top-0 z-40 bg-white border-b border-emerald-100 shadow-2xs py-3 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-center sm:justify-start">
          {/* Logo & Brand */}
          <Link to="/login" className="flex items-center gap-2.5 group">
            <img
              src="/images/app_logo.jpg"
              alt="HMART"
              className="w-10 h-10 rounded-xl object-contain bg-white border border-slate-200/80 p-0.5 shadow-xs group-hover:scale-105 transition-transform"
            />
            <BrandTitle size="md" />
          </Link>
        </div>
      </header>
    );
  }

  // Full Header for authenticated store pages
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-emerald-100 shadow-xs w-full max-w-full">
      {/* ================= MOBILE VIEW (< sm): Logo -> Search -> Account & Cart ================= */}
      <div className="sm:hidden px-3 pt-2.5 pb-2 space-y-2 w-full max-w-full relative">
        {/* 1. Mobile Hamburger Menu + Logo */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {currentUser && (
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 -ml-1 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-emerald-700 active:scale-95 transition-all cursor-pointer shrink-0"
                aria-label="Open navigation menu"
                title="Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <Link to="/" className="flex items-center gap-2 group min-w-0">
              <img
                src="/images/app_logo.jpg"
                alt="HMART"
                className="w-8 h-8 rounded-lg object-contain bg-white border border-slate-200/80 p-0.5 shadow-2xs shrink-0"
              />
              <BrandTitle size="sm" />
            </Link>
          </div>
        </div>

        {/* 2. Mobile Search Bar (Below Logo) */}
        <div ref={mobileSearchRef} className="w-full relative">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchQuery || ''}
                onFocus={() => (searchQuery || '').trim() && setIsDropdownOpen(true)}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                placeholder="Search rice, dal, oil, pulses, veggies..."
                className="w-full pl-8 pr-8 py-1.5 bg-slate-50/90 hover:bg-white border-2 border-slate-300 hover:border-emerald-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 rounded-full text-xs text-slate-800 placeholder-slate-400 transition-all shadow-xs"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange && onSearchChange('');
                    setIsDropdownOpen(false);
                  }}
                  title="Clear search"
                  className="absolute right-2 p-0.5 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>
          {renderSearchDropdown()}
        </div>

        {/* 3. Mobile Account User Name & Cart Button (Below Search) */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
          {/* Account User Name */}
          {currentUser ? (
            <Link
              to="/account"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold max-w-[65%] truncate transition-colors ${
                location.pathname === '/account'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100/90 hover:bg-emerald-50 text-slate-800'
              }`}
              title={currentUser.name}
            >
              <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ring-1 ${
                location.pathname === '/account'
                  ? 'bg-white/20 text-white ring-white/40'
                  : 'bg-emerald-100 text-emerald-800 ring-emerald-300/60'
              }`}>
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
            className="flex items-center gap-1.5 px-3 py-1 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-bold text-xs shadow-xs active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{totalItemsCount > 0 ? `₹${Math.round(subtotal).toLocaleString('en-IN')}` : 'Cart'}</span>
            {totalItemsCount > 0 && (
              <span className="bg-white text-orange-600 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center ml-0.5">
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
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src="/images/app_logo.jpg"
              alt="HMART"
              className="w-10 h-10 rounded-xl object-contain bg-white border border-slate-200/80 p-0.5 shadow-xs group-hover:scale-105 transition-transform"
            />
            <BrandTitle size="md" />
          </Link>

          {/* Search Bar (Centered & Proportional) */}
          <div className="flex-1 flex justify-center px-2 sm:px-4">
            <div ref={desktopSearchRef} className="w-full max-w-[390px] relative">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={searchQuery || ''}
                    onFocus={() => (searchQuery || '').trim() && setIsDropdownOpen(true)}
                    onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                    placeholder="Search for rice, dal, oil, pulses..."
                    className="w-full pl-8 pr-8 py-1.5 sm:py-2 bg-slate-50/90 hover:bg-white border-2 border-slate-300 hover:border-emerald-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 rounded-full text-xs text-slate-800 placeholder-slate-400 transition-all shadow-xs"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        onSearchChange && onSearchChange('');
                        setIsDropdownOpen(false);
                      }}
                      title="Clear search"
                      className="absolute right-2.5 p-0.5 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </form>
              {renderSearchDropdown()}
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* User Account Link */}
            {currentUser ? (
              <Link
                to="/account"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-colors text-xs font-semibold ${
                  location.pathname === '/account'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-700'
                }`}
                title={currentUser.name}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ring-1 ${
                  location.pathname === '/account'
                    ? 'bg-white/20 text-white ring-white/40'
                    : 'bg-emerald-100 text-emerald-800 ring-emerald-300/60'
                }`}>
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
              className="relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-bold text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden md:inline">
                {totalItemsCount > 0 ? `₹${Math.round(subtotal).toLocaleString('en-IN')}` : 'Cart'}
              </span>
              {totalItemsCount > 0 && (
                <span className="bg-white text-orange-600 text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                  {totalItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ================= CUSTOMER SUB-NAVIGATION BAR (Tablet / Laptop / Desktop only) ================= */}
      {currentUser && (
        <nav className="hidden sm:block border-t border-slate-100 bg-slate-50/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1.5">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-emerald-700'
                }`
              }
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </NavLink>

            <NavLink
              to="/category"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                  isActive || location.pathname.startsWith('/category')
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-emerald-700'
                }`
              }
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Catalog</span>
            </NavLink>

            <NavLink
              to="/orders"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-emerald-700'
                }`
              }
            >
              <Package className="w-3.5 h-3.5" />
              <span>Orders</span>
            </NavLink>

            {!isSupplier && (
              <NavLink
                to="/credit"
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white hover:text-emerald-700'
                  }`
                }
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Credit</span>
              </NavLink>
            )}

            <NavLink
              to="/addresses"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-emerald-700'
                }`
              }
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Addresses</span>
            </NavLink>
          </div>
        </nav>
      )}

      {/* ================= MOBILE SIDE NAVIGATION DRAWER (< sm only, portaled above CartDrawer) ================= */}
      {currentUser && isMobileMenuOpen && createPortal(
        <div className="sm:hidden fixed inset-0 z-[60] flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Slide-out Side Drawer */}
          <aside className="relative z-10 w-72 max-w-[82vw] h-full bg-white shadow-2xl flex flex-col">
            {/* Drawer Brand Header */}
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <Link
                to="/"
                onClick={() => {
                  setIsCartOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2"
              >
                <img
                  src="/images/app_logo.jpg"
                  alt="HMART"
                  className="w-8 h-8 rounded-lg object-contain bg-white border border-slate-200/80 p-0.5 shadow-2xs"
                />
                <BrandTitle size="sm" />
              </Link>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Info Strip */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center justify-center shrink-0 ring-1 ring-emerald-300/60">
                {currentUser.name ? currentUser.name[0] : <User className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {isSupplier ? 'Wholesale Supplier' : 'Wholesale Buyer'}
                </p>
              </div>
            </div>

            {/* Side Nav Links */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              <NavLink
                to="/"
                end
                onClick={() => {
                  setIsCartOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                className={({ isActive }) =>
                  `w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-3 transition-all ${
                    isActive && !isCartOpen
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-700'
                  }`
                }
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>Home</span>
              </NavLink>

              <NavLink
                to="/category"
                onClick={() => {
                  setIsCartOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                className={({ isActive }) =>
                  `w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-3 transition-all ${
                    (isActive || location.pathname.startsWith('/category')) && !isCartOpen
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-700'
                  }`
                }
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span>Catalog</span>
              </NavLink>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsCartOpen(true);
                }}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  isCartOpen
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-700'
                }`}
              >
                <span className="flex items-center gap-3">
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>Cart</span>
                </span>
                {totalItemsCount > 0 && (
                  <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                    isCartOpen
                      ? 'bg-white text-orange-600'
                      : 'bg-orange-500 text-white'
                  }`}>
                    {totalItemsCount}
                  </span>
                )}
              </button>

              <NavLink
                to="/orders"
                onClick={() => {
                  setIsCartOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                className={({ isActive }) =>
                  `w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-3 transition-all ${
                    isActive && !isCartOpen
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-700'
                  }`
                }
              >
                <Package className="w-4 h-4 shrink-0" />
                <span>Orders</span>
              </NavLink>

              {!isSupplier && (
                <NavLink
                  to="/credit"
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsMobileMenuOpen(false);
                  }}
                  className={({ isActive }) =>
                    `w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-3 transition-all ${
                      isActive && !isCartOpen
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-700'
                    }`
                  }
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Credit</span>
                </NavLink>
              )}

              <NavLink
                to="/addresses"
                onClick={() => {
                  setIsCartOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                className={({ isActive }) =>
                  `w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-3 transition-all ${
                    isActive && !isCartOpen
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-700'
                  }`
                }
              >
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Addresses</span>
              </NavLink>
            </nav>

            {/* Mobile-only Sign Out Footer */}
            <div className="p-3 pb-[72px] border-t border-slate-100 bg-white">
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  setIsMobileMenuOpen(false);
                  logout();
                  navigate('/login');
                }}
                className="w-full py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-xs active:scale-95 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>,
        document.body
      )}
    </header>
  );
}
