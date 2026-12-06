import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Initial state is null so user must log in first!
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('wholesale_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return null; }
    }
    return null;
  });

  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('wholesale_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('wholesale_user');
    }
  }, [currentUser]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loginUser = (userData) => {
    setCurrentUser(userData);
    showToast(`Welcome back, ${userData.name}!`);
  };

  const logout = () => {
    localStorage.removeItem('wholesale_user');
    setCurrentUser(null);
    showToast('Logged out successfully');
  };

  const isCustomer = currentUser?.role === 'CUSTOMER';
  const isSupplier = currentUser?.role === 'SUPPLIER';
  const isAdmin = currentUser?.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{
      currentUser,
      isCustomer,
      isSupplier,
      isAdmin,
      loginUser,
      logout,
      toastMessage,
      showToast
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
