import React, { useState, useEffect } from 'react';
import { api } from '../../../services/api';
import { IndianRupee, ShoppingCart, Users, AlertTriangle, TrendingUp } from 'lucide-react';

export default function AdminStats({
  orders: propOrders,
  customers: propCustomers,
  inventory: propInventory,
  loading: propLoading,
  activeSection,
  onSelectSection
}) {
  const [internalData, setInternalData] = useState({
    orders: [],
    customers: [],
    inventory: []
  });
  const [internalLoading, setInternalLoading] = useState(true);

  const usesExternalData =
    propOrders !== undefined || propCustomers !== undefined || propInventory !== undefined;

  useEffect(() => {
    if (usesExternalData) return;

    let isMounted = true;
    async function loadStats() {
      try {
        const [orders, customers, inventory] = await Promise.all([
          api.getAllOrders(),
          api.getAllCustomers(),
          api.getInventory()
        ]);
        if (isMounted) {
          setInternalData({
            orders: orders || [],
            customers: customers || [],
            inventory: inventory || []
          });
        }
      } catch (err) {
        console.warn('Failed to calculate admin stats from API:', err);
      } finally {
        if (isMounted) setInternalLoading(false);
      }
    }

    loadStats();
    return () => { isMounted = false; };
  }, [usesExternalData]);

  const orders = usesExternalData ? (propOrders || []) : internalData.orders;
  const customers = usesExternalData ? (propCustomers || []) : internalData.customers;
  const inventory = usesExternalData ? (propInventory || []) : internalData.inventory;
  const loading = usesExternalData ? Boolean(propLoading) : internalLoading;

  const totalGmv = orders.reduce((acc, o) => acc + (Number(o.totalAmount) || 0), 0);
  const activeOrders = orders.filter((o) => (o.status || '').toLowerCase() !== 'delivered');
  const outForDelivery = orders.filter((o) => {
    const s = (o.status || '').toLowerCase();
    return s === 'in transit' || s === 'out for delivery';
  });
  const lowStock = inventory.filter((i) => {
    const avail = Number(i.availableQty ?? i.quantityAvailable ?? 0);
    const threshold = Number(i.reorderLevel) || 50;
    return avail < threshold;
  });

  const stats = [
    {
      key: 'gmv',
      section: 'orders',
      title: "Total Wholesale GMV",
      value: loading ? "..." : `₹${totalGmv.toLocaleString('en-IN')}`,
      change: "View all orders",
      icon: IndianRupee,
      bg: "bg-emerald-50 text-emerald-700"
    },
    {
      key: 'orders',
      section: 'orders',
      title: "Active Orders",
      value: loading ? "..." : `${activeOrders.length} Orders`,
      change: `${outForDelivery.length} in transit`,
      icon: ShoppingCart,
      bg: "bg-blue-50 text-blue-700"
    },
    {
      key: 'customers',
      section: 'customers',
      title: "Verified B2B Buyers",
      value: loading ? "..." : `${customers.length} Outlets`,
      change: "View registered buyers",
      icon: Users,
      bg: "bg-purple-50 text-purple-700"
    },
    {
      key: 'inventory',
      section: 'inventory',
      title: "Low Inventory Alerts",
      value: loading ? "..." : `${lowStock.length} Items`,
      change: "View warehouse stock",
      icon: AlertTriangle,
      bg: "bg-amber-50 text-amber-700"
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 my-4">
      {stats.map((s) => {
        const Icon = s.icon;
        const isSelected = activeSection === s.section && (s.key !== 'gmv' || activeSection === 'orders');
        return (
          <button
            key={s.key}
            type="button"
            onClick={() => onSelectSection && onSelectSection(s.section, s.key)}
            className={`text-left bg-white rounded-2xl p-4 border shadow-xs hover:shadow-md transition-all cursor-pointer ${
              isSelected
                ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                : 'border-slate-200/80 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">{s.title}</span>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${s.bg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="text-lg sm:text-xl font-black text-slate-900">
              {s.value}
            </div>

            <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <TrendingUp className="w-3 h-3 text-emerald-600" />
              <span>{s.change}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
