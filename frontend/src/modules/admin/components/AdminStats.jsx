import React, { useState, useEffect } from 'react';
import { api } from '../../../services/api';
import { IndianRupee, ShoppingCart, Users, AlertTriangle, TrendingUp } from 'lucide-react';

export default function AdminStats() {
  const [statsData, setStatsData] = useState({
    totalGmv: 0,
    activeOrdersCount: 0,
    outForDeliveryCount: 0,
    customersCount: 0,
    lowInventoryCount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadStats() {
      try {
        const [orders, customers, inventory] = await Promise.all([
          api.getAllOrders(),
          api.getAllCustomers(),
          api.getInventory()
        ]);

        if (isMounted) {
          const totalGmv = (orders || []).reduce((acc, o) => acc + (Number(o.totalAmount) || 0), 0);
          const activeOrders = (orders || []).filter(o => (o.status || '').toLowerCase() !== 'delivered');
          const outForDelivery = (orders || []).filter(o => (o.status || '').toLowerCase() === 'out for delivery');
          const lowStock = (inventory || []).filter(i => (Number(i.quantityAvailable) || 0) < 50);

          setStatsData({
            totalGmv,
            activeOrdersCount: activeOrders.length,
            outForDeliveryCount: outForDelivery.length,
            customersCount: (customers || []).length,
            lowInventoryCount: lowStock.length
          });
        }
      } catch (err) {
        console.warn('Failed to calculate admin stats from API:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadStats();
    return () => { isMounted = false; };
  }, []);

  const stats = [
    {
      title: "Total Wholesale GMV",
      value: loading ? "..." : `₹${statsData.totalGmv.toLocaleString('en-IN')}`,
      change: "Live order ledger sum",
      isPositive: true,
      icon: IndianRupee,
      bg: "bg-emerald-50 text-emerald-700"
    },
    {
      title: "Active Orders",
      value: loading ? "..." : `${statsData.activeOrdersCount} Orders`,
      change: `${statsData.outForDeliveryCount} in transit`,
      isPositive: true,
      icon: ShoppingCart,
      bg: "bg-blue-50 text-blue-700"
    },
    {
      title: "Verified B2B Buyers",
      value: loading ? "..." : `${statsData.customersCount} Outlets`,
      change: "Registered buyer accounts",
      isPositive: true,
      icon: Users,
      bg: "bg-purple-50 text-purple-700"
    },
    {
      title: "Low Inventory Alerts",
      value: loading ? "..." : `${statsData.lowInventoryCount} Items`,
      change: "Stock under threshold",
      isPositive: statsData.lowInventoryCount === 0,
      icon: AlertTriangle,
      bg: "bg-amber-50 text-amber-700"
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 my-4">
      {stats.map((s, idx) => {
        const Icon = s.icon;
        return (
          <div
            key={idx}
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow"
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
          </div>
        );
      })}
    </div>
  );
}
