import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShoppingCart, Users, Warehouse, Package, UserPlus } from 'lucide-react';
import { useAuth } from '../modules/auth/context/AuthContext';
import { api } from '../services/api';
import BrandTitle from '../components/common/BrandTitle';
import AdminStats from '../modules/admin/components/AdminStats';
import ProductPricingManager from '../modules/admin/components/ProductPricingManager';
import AdminOrdersTable from '../modules/admin/components/AdminOrdersTable';
import AdminCustomersTable from '../modules/admin/components/AdminCustomersTable';
import AdminInventoryTable from '../modules/admin/components/AdminInventoryTable';
import AdminPartnersManager from '../modules/admin/components/AdminPartnersManager';

const TABS = [
  { id: 'catalog', label: 'Catalog & Pricing', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'inventory', label: 'Inventory', icon: Warehouse },
  { id: 'partners', label: 'Partners & Onboarding', icon: UserPlus }
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { logout, currentUser } = useAuth();

  const [activeSection, setActiveSection] = useState('catalog');
  const [inventoryInitialFilter, setInventoryInitialFilter] = useState('All');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      const [productsRes, ordersRes, customersRes, inventoryRes, partnersRes, suppliersRes] = await Promise.all([
        api.getProducts(),
        api.getAllOrders(),
        api.getAllCustomers(),
        api.getInventory(),
        api.getAllDeliveryPartners(),
        api.getAllSuppliers()
      ]);
      setProducts(productsRes || []);
      setOrders(ordersRes || []);
      setCustomers(customersRes || []);
      setInventory(inventoryRes || []);
      setDeliveryPartners(partnersRes || []);
      setSuppliers(suppliersRes || []);
    } catch (err) {
      console.warn('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshInventory = useCallback(async () => {
    try {
      const inventoryRes = await api.getInventory();
      setInventory(inventoryRes || []);
    } catch (err) {
      console.warn('Failed to refresh inventory:', err);
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const productsRes = await api.getProducts();
      setProducts(productsRes || []);
    } catch (err) {
      console.warn('Failed to refresh products:', err);
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const ordersRes = await api.getAllOrders();
      setOrders(ordersRes || []);
    } catch (err) {
      console.warn('Failed to refresh orders:', err);
    }
  }, []);

  const refreshPartners = useCallback(async () => {
    try {
      const [customersRes, partnersRes, suppliersRes] = await Promise.all([
        api.getAllCustomers(),
        api.getAllDeliveryPartners(),
        api.getAllSuppliers()
      ]);
      setCustomers(customersRes || []);
      setDeliveryPartners(partnersRes || []);
      setSuppliers(suppliersRes || []);
    } catch (err) {
      console.warn('Failed to refresh partners:', err);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleSelectSection = (section, statKey) => {
    if (section === 'inventory') {
      setInventoryInitialFilter(statKey === 'inventory' ? 'Low Stock' : 'All');
    }
    setActiveSection(section);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 pb-4 space-y-3">
      {/* Top Admin Bar */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-600 text-white rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg shadow-emerald-700/20">
        <div className="flex items-center gap-3.5 min-w-0">
          <img
            src="/images/app_logo.jpg"
            alt="HMART"
            className="w-12 h-12 rounded-2xl object-contain bg-white p-1 shadow-xs shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="flex items-center gap-2 tracking-tight truncate">
                <BrandTitle size="md" inverted />
                <span className="text-base sm:text-lg font-bold text-white/95">Admin</span>
              </h1>
              <span className="bg-orange-500/25 text-orange-100 text-[10px] font-bold px-2 py-0.5 rounded-full border border-orange-400/40 uppercase">
                Hub Active
              </span>
            </div>
            <p className="text-xs text-emerald-100 mt-0.5 line-clamp-1">
              Central Mandi Operations • Branch: Visakhapatnam Central Distribution Yard
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {currentUser?.name && (
            <span className="hidden sm:inline-block text-xs text-emerald-50 font-semibold px-2">
              {currentUser.name}
            </span>
          )}
          <button
            onClick={() => {
              logout();
              navigate('/admin/login');
            }}
            className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* 1. Clickable Performance Metrics */}
      <AdminStats
        orders={orders}
        customers={customers}
        inventory={inventory}
        loading={loading}
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
      />

      {/* Section Navigation Tabs (Sticks cleanly at top when scrolled; table card below fits remaining viewport so zero overlap) */}
      <div className="sticky top-0 z-30 bg-slate-50 py-2 -mx-1 px-1">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectSection(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Content */}
      <div>
        {activeSection === 'catalog' && (
          <ProductPricingManager
            products={products}
            loadingProducts={loading}
            inventory={inventory}
            onInventoryUpdated={refreshInventory}
            onProductsUpdated={refreshProducts}
          />
        )}

        {activeSection === 'orders' && (
          <AdminOrdersTable
            orders={orders}
            deliveryPartners={deliveryPartners}
            loading={loading}
            onOrderUpdated={refreshOrders}
          />
        )}

        {activeSection === 'customers' && (
          <AdminCustomersTable
            customers={customers}
            loading={loading}
          />
        )}

        {activeSection === 'inventory' && (
          <AdminInventoryTable
            key={inventoryInitialFilter}
            inventory={inventory}
            loading={loading}
            initialFilter={inventoryInitialFilter}
            onInventoryUpdated={refreshInventory}
          />
        )}

        {activeSection === 'partners' && (
          <AdminPartnersManager
            deliveryPartners={deliveryPartners}
            suppliers={suppliers}
            loading={loading}
            onRefresh={refreshPartners}
          />
        )}
      </div>
    </div>
  );
}
