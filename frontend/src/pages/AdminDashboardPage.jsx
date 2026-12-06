import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, ArrowLeft, ShieldCheck, Download, RefreshCw } from 'lucide-react';
import { useAuth } from '../modules/auth/context/AuthContext';
import AdminStats from '../modules/admin/components/AdminStats';
import ProductPricingManager from '../modules/admin/components/ProductPricingManager';
import AdminOrdersTable from '../modules/admin/components/AdminOrdersTable';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { loginAsCustomer, currentUser } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 pb-24 space-y-4">
      {/* Top Admin Bar */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-md shadow-emerald-600/30 shrink-0">
            <Store className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-black tracking-tight truncate">
                Harini Foods Wholesale Admin
              </h1>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30 uppercase">
                Hub Active
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
              Central Mandi Operations • Branch: Visakhapatnam Central Distribution Yard
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              loginAsCustomer();
              navigate('/');
            }}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Switch to B2B Buyer Store</span>
          </button>
        </div>
      </div>

      {/* 1. Performance Metrics */}
      <AdminStats />

      {/* 2. Catalog & Tier Pricing Management */}
      <ProductPricingManager />

      {/* 3. Orders & Commercial Dispatch Queue */}
      <AdminOrdersTable />
    </div>
  );
}
