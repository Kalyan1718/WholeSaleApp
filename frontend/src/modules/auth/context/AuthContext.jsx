import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useToast } from '../../../context/ToastContext';

const AuthContext = createContext(null);

export const PORTAL_STORAGE_KEYS = {
  ADMIN: 'wholesale_admin_user',
  DELIVERY: 'wholesale_delivery_user',
  CUSTOMER: 'wholesale_customer_user'
};

function getPortalFromPathname(pathname = '') {
  if (pathname.startsWith('/admin')) return 'ADMIN';
  if (pathname.startsWith('/delivery')) return 'DELIVERY';
  return 'CUSTOMER';
}

function getPortalFromRole(role = '') {
  const normalized = String(role).toUpperCase();
  if (normalized === 'ADMIN' || normalized === 'ADMINISTRATOR') return 'ADMIN';
  if (normalized === 'DELIVERY_PARTNER') return 'DELIVERY';
  return 'CUSTOMER';
}

function readStoredUser(key) {
  const saved = localStorage.getItem(key);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch (_e) {
    return null;
  }
}

function loadInitialPortalUsers() {
  let adminUser = readStoredUser(PORTAL_STORAGE_KEYS.ADMIN);
  let deliveryUser = readStoredUser(PORTAL_STORAGE_KEYS.DELIVERY);
  let customerUser = readStoredUser(PORTAL_STORAGE_KEYS.CUSTOMER);

  // Migrate legacy single-key session into the matching portal key once
  const legacyUser = readStoredUser('wholesale_user');
  if (legacyUser) {
    const legacyPortal = getPortalFromRole(legacyUser.role || legacyUser.userType);
    if (legacyPortal === 'ADMIN' && !adminUser) {
      adminUser = legacyUser;
      localStorage.setItem(PORTAL_STORAGE_KEYS.ADMIN, JSON.stringify(legacyUser));
    } else if (legacyPortal === 'DELIVERY' && !deliveryUser) {
      deliveryUser = legacyUser;
      localStorage.setItem(PORTAL_STORAGE_KEYS.DELIVERY, JSON.stringify(legacyUser));
    } else if (legacyPortal === 'CUSTOMER' && !customerUser) {
      customerUser = legacyUser;
      localStorage.setItem(PORTAL_STORAGE_KEYS.CUSTOMER, JSON.stringify(legacyUser));
    }
    localStorage.removeItem('wholesale_user');
  }

  return {
    ADMIN: adminUser,
    DELIVERY: deliveryUser,
    CUSTOMER: customerUser
  };
}

export function AuthProvider({ children }) {
  const location = useLocation();
  const activePortal = getPortalFromPathname(location.pathname);

  const [portalUsers, setPortalUsers] = useState(loadInitialPortalUsers);
  const { showToast } = useToast();

  // Keep portals synchronized across browser tabs without clobbering other portals
  useEffect(() => {
    const handleStorage = (event) => {
      if (
        event.key === PORTAL_STORAGE_KEYS.ADMIN ||
        event.key === PORTAL_STORAGE_KEYS.DELIVERY ||
        event.key === PORTAL_STORAGE_KEYS.CUSTOMER
      ) {
        setPortalUsers({
          ADMIN: readStoredUser(PORTAL_STORAGE_KEYS.ADMIN),
          DELIVERY: readStoredUser(PORTAL_STORAGE_KEYS.DELIVERY),
          CUSTOMER: readStoredUser(PORTAL_STORAGE_KEYS.CUSTOMER)
        });
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const loginUser = useCallback((userData) => {
    const portal = getPortalFromRole(userData?.role || userData?.userType);
    const storageKey = PORTAL_STORAGE_KEYS[portal];
    localStorage.setItem(storageKey, JSON.stringify(userData));
    setPortalUsers((prev) => ({
      ...prev,
      [portal]: userData
    }));
    showToast(`Welcome back, ${userData.name}!`);
  }, [showToast]);

  const logout = useCallback((portalOverride) => {
    const targetPortal = portalOverride || activePortal;
    const storageKey = PORTAL_STORAGE_KEYS[targetPortal];
    if (storageKey) {
      localStorage.removeItem(storageKey);
    }
    setPortalUsers((prev) => ({
      ...prev,
      [targetPortal]: null
    }));
    showToast('Logged out successfully');
  }, [activePortal, showToast]);

  const currentUser = portalUsers[activePortal] || null;
  const isCustomer = currentUser?.role === 'CUSTOMER';
  const isSupplier = currentUser?.role === 'SUPPLIER';
  const isAdmin = currentUser?.role === 'ADMIN';
  const isDeliveryPartner = currentUser?.role === 'DELIVERY_PARTNER';

  return (
    <AuthContext.Provider value={{
      currentUser,
      activePortal,
      adminUser: portalUsers.ADMIN,
      deliveryUser: portalUsers.DELIVERY,
      customerUser: portalUsers.CUSTOMER,
      isCustomer,
      isSupplier,
      isAdmin,
      isDeliveryPartner,
      loginUser,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
