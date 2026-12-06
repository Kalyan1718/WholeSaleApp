import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './modules/auth/context/AuthContext';
import { CartProvider } from './modules/cart/context/CartContext';
import { WishlistProvider } from './modules/wishlist/context/WishlistContext';

import Header from './components/common/Header';
import BottomNav from './components/common/BottomNav';
import CartDrawer from './modules/cart/components/CartDrawer';
import TierPriceModal from './modules/catalog/components/TierPriceModal';

import HomePage from './pages/HomePage';
import CategoryCatalogPage from './pages/CategoryCatalogPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import WishlistPage from './pages/WishlistPage';
import AccountPage from './pages/AccountPage';

// Protected Route Wrapper: Requires user to be logged in, else forces Login Page
function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppContent() {
  const { currentUser } = useAuth();
  const location = useLocation();
  const [selectedProductForTiers, setSelectedProductForTiers] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const isCategoryPage = location.pathname.startsWith('/category');

  return (
    <div className={`w-full max-w-full bg-slate-50 flex flex-col font-sans antialiased text-slate-900 selection:bg-emerald-500 selection:text-white ${
      isCategoryPage ? 'h-dvh max-h-dvh overflow-hidden' : 'min-h-screen overflow-x-hidden'
    }`}>
      {/* Universal Top Header (Always clean, no admin switch) */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Routed Page Content */}
      <main className={`flex-1 ${isCategoryPage ? 'flex flex-col min-h-0 overflow-hidden' : ''}`}>
        <Routes>
          {/* Initial route: If logged in -> HomePage, else -> LoginPage */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <HomePage onOpenTiers={setSelectedProductForTiers} />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/category" 
            element={
              <ProtectedRoute>
                <CategoryCatalogPage onOpenTiers={setSelectedProductForTiers} />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/category/:categoryId" 
            element={
              <ProtectedRoute>
                <CategoryCatalogPage onOpenTiers={setSelectedProductForTiers} />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/checkout" 
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/wishlist" 
            element={
              <ProtectedRoute>
                <WishlistPage onOpenTiers={setSelectedProductForTiers} />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/account" 
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            } 
          />

          {/* Authentication Routes (Public) */}
          <Route 
            path="/login" 
            element={currentUser ? <Navigate to="/" replace /> : <LoginPage />} 
          />

          <Route 
            path="/register" 
            element={currentUser ? <Navigate to="/" replace /> : <RegisterPage />} 
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to={currentUser ? "/" : "/login"} replace />} />
        </Routes>
      </main>

      {/* Wholesale Slide-out Cart Drawer (Only for authenticated buyers) */}
      {currentUser && <CartDrawer />}

      {/* Tiered Bulk Price Breakdown Modal */}
      {selectedProductForTiers && (
        <TierPriceModal
          product={selectedProductForTiers}
          onClose={() => setSelectedProductForTiers(null)}
        />
      )}

      {/* Mobile-first Bottom Navigation Bar (Only for logged-in users) */}
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <AppContent />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}
