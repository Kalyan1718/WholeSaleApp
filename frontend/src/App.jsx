import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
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
import CustomerOrdersPage from './pages/CustomerOrdersPage';
import CustomerCreditPage from './pages/CustomerCreditPage';
import CustomerAddressesPage from './pages/CustomerAddressesPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import DeliveryLoginPage from './pages/DeliveryLoginPage';
import DeliveryRegisterPage from './pages/DeliveryRegisterPage';
import DeliveryDashboardPage from './pages/DeliveryDashboardPage';

// Protected Route Wrapper: Requires customer/supplier to be logged in, else forces Customer Login Page
function ProtectedRoute({ children }) {
  const { currentUser, isCustomer, isSupplier } = useAuth();
  if (!currentUser || (!isCustomer && !isSupplier)) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// Admin Route Wrapper: Requires authenticated ADMIN user, else stays in Admin portal login
function AdminRoute({ children }) {
  const { currentUser, isAdmin } = useAuth();
  if (!currentUser || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

// Delivery Partner Route Wrapper: Requires authenticated DELIVERY_PARTNER user, else stays in Delivery portal login
function DeliveryRoute({ children }) {
  const { currentUser, isDeliveryPartner } = useAuth();
  if (!currentUser || !isDeliveryPartner) {
    return <Navigate to="/delivery/login" replace />;
  }
  return children;
}

function AppContent() {
  const { currentUser, isAdmin, isDeliveryPartner } = useAuth();
  const location = useLocation();
  const [selectedProductForTiers, setSelectedProductForTiers] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isDeliveryRoute = location.pathname.startsWith('/delivery');
  const isPortalRoute = isAdminRoute || isDeliveryRoute;
  const isCategoryPage = location.pathname.startsWith('/category');

  return (
    <div className={`w-full max-w-full bg-slate-50 flex flex-col font-sans antialiased text-slate-900 selection:bg-emerald-500 selection:text-white ${
      isCategoryPage ? 'h-dvh max-h-dvh overflow-hidden' : 'min-h-screen overflow-x-clip'
    }`}>
      {/* Universal Top Header (Hidden on Admin & Delivery portal routes) */}
      {!isPortalRoute && (
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      )}

      {/* Main Routed Page Content */}
      <main className={`flex-1 ${isCategoryPage ? 'flex flex-col min-h-0 overflow-hidden pb-[57px] sm:pb-0' : ''}`}>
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

          <Route 
            path="/orders" 
            element={
              <ProtectedRoute>
                <CustomerOrdersPage />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/credit" 
            element={
              <ProtectedRoute>
                <CustomerCreditPage />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/addresses" 
            element={
              <ProtectedRoute>
                <CustomerAddressesPage />
              </ProtectedRoute>
            } 
          />

          {/* Authentication Routes (Public) */}
          <Route 
            path="/login" 
            element={currentUser && (currentUser.role === 'CUSTOMER' || currentUser.role === 'SUPPLIER') ? <Navigate to="/" replace /> : <LoginPage />} 
          />

          <Route 
            path="/register" 
            element={currentUser && (currentUser.role === 'CUSTOMER' || currentUser.role === 'SUPPLIER') ? <Navigate to="/" replace /> : <RegisterPage />} 
          />

          {/* Admin Portal Routes */}
          <Route
            path="/admin/login"
            element={currentUser && isAdmin ? <Navigate to="/admin" replace /> : <AdminLoginPage />}
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />

          {/* Delivery Partner Portal Routes */}
          <Route
            path="/delivery/login"
            element={currentUser && isDeliveryPartner ? <Navigate to="/delivery" replace /> : <DeliveryLoginPage />}
          />

          <Route
            path="/delivery/register"
            element={currentUser && isDeliveryPartner ? <Navigate to="/delivery" replace /> : <DeliveryRegisterPage />}
          />

          <Route
            path="/delivery"
            element={
              <DeliveryRoute>
                <DeliveryDashboardPage />
              </DeliveryRoute>
            }
          />

          {/* Fallback */}
          <Route
            path="*"
            element={
              isAdminRoute
                ? <Navigate to={currentUser && isAdmin ? "/admin" : "/admin/login"} replace />
                : isDeliveryRoute
                ? <Navigate to={currentUser && isDeliveryPartner ? "/delivery" : "/delivery/login"} replace />
                : <Navigate to={currentUser ? "/" : "/login"} replace />
            }
          />
        </Routes>
      </main>

      {/* Wholesale Slide-out Cart Drawer (Only for authenticated non-portal buyers) */}
      {currentUser && !isPortalRoute && <CartDrawer />}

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
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <AppContent />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}
