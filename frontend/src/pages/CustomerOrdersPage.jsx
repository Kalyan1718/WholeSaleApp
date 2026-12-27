import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Package, Truck, RefreshCw } from 'lucide-react';
import { useAuth } from '../modules/auth/context/AuthContext';
import { api } from '../services/api';
import Pagination from '../components/common/Pagination';

function getOrderStatusBadgeClass(status = '') {
  const s = status.toLowerCase();
  if (s === 'delivered') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  if (s === 'in transit' || s === 'out for delivery') return 'bg-blue-100 text-blue-800 border-blue-200';
  if (s === 'accepted' || s === 'confirmed') return 'bg-indigo-100 text-indigo-800 border-indigo-200';
  return 'bg-amber-100 text-amber-800 border-amber-200';
}

export default function CustomerOrdersPage() {
  const { currentUser, isSupplier } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const loadOrders = useCallback(async () => {
    if (!currentUser?.id) {
      setLoadingOrders(false);
      return;
    }
    setLoadingOrders(true);
    try {
      const list = isSupplier
        ? await api.getSupplierPurchaseOrders(currentUser.id)
        : await api.getCustomerOrders(currentUser.id);
      setOrders(list || []);
    } catch (err) {
      console.warn('Failed to load orders from API:', err);
    } finally {
      setLoadingOrders(false);
    }
  }, [currentUser?.id, isSupplier]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const totalPages = Math.max(1, Math.ceil(orders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = orders.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 pb-24 animate-fadeIn">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-base sm:text-lg font-black text-slate-900">
              {isSupplier ? 'Procurement Purchase Orders' : 'Past Orders & Invoices'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Track live wholesale order status, delivery partner updates, and GST invoices
            </p>
          </div>
          <button
            type="button"
            onClick={loadOrders}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {loadingOrders ? (
          <div className="p-8 text-center text-xs text-slate-400 font-semibold animate-pulse">
            Loading order records from API...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-600">No wholesale orders recorded yet</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Your confirmed wholesale orders and GST tax invoices will appear here.
            </p>
            {!isSupplier && (
              <button
                onClick={() => navigate('/category')}
                className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
              >
                Browse Wholesale Staples
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {paginatedOrders.map((order) => (
              <div
                key={order.id}
                className="p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-slate-900">{order.id}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getOrderStatusBadgeClass(order.status)}`}>
                      {order.status}
                    </span>
                    {order.deliveryPartnerName && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        <Truck className="w-3 h-3 text-slate-500" />
                        <span>{order.deliveryPartnerName}</span>
                      </span>
                    )}
                  </div>
                  <div className="text-slate-500">
                    Date: {order.orderDate} • Delivery Window: {order.deliveryDate}
                  </div>
                  <div className="font-mono text-emerald-800">
                    Tax Invoice: {order.gstInvoiceNo} ({order.paymentStatus})
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4">
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">{order.itemsCount} units</span>
                    <span className="text-base font-black text-slate-900">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:text-emerald-700 rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Invoice</span>
                  </button>
                </div>
              </div>
            ))}

            <Pagination
              totalItems={orders.length}
              currentPage={safePage}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
              className="px-0 sm:px-0 pb-0 mt-4"
            />
          </div>
        )}
      </div>
    </div>
  );
}
