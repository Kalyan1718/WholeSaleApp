import React, { useState, useEffect } from 'react';
import { api } from '../../../services/api';
import { Package, Truck, CheckCircle2, Clock } from 'lucide-react';
import Pagination from '../../../components/common/Pagination';

export default function AdminOrdersTable({
  orders: propOrders,
  deliveryPartners = [],
  loading: propLoading,
  onOrderUpdated
}) {
  const [internalOrders, setInternalOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [internalLoading, setInternalLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const usesExternalData = propOrders !== undefined;

  useEffect(() => {
    if (usesExternalData) return;

    let isMounted = true;
    async function loadOrders() {
      try {
        const list = await api.getAllOrders();
        if (isMounted) setInternalOrders(list || []);
      } catch (err) {
        console.warn('Failed to load admin orders from API:', err);
      } finally {
        if (isMounted) setInternalLoading(false);
      }
    }
    loadOrders();
    return () => { isMounted = false; };
  }, [usesExternalData]);

  const orders = usesExternalData ? (propOrders || []) : internalOrders;
  const loading = usesExternalData ? Boolean(propLoading) : internalLoading;

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      if (usesExternalData) {
        if (onOrderUpdated) await onOrderUpdated();
      } else {
        setInternalOrders(prev => prev.map(o => {
          if (o.id === orderId || o.orderId === orderId) {
            return { ...o, status: newStatus };
          }
          return o;
        }));
      }
    } catch (err) {
      console.warn('Failed to update order status via API:', err);
    }
  };

  const assignDeliveryPartner = async (orderId, partnerId) => {
    try {
      await api.assignDeliveryPartner(orderId, partnerId ? Number(partnerId) : null);
      if (usesExternalData && onOrderUpdated) {
        await onOrderUpdated();
      }
    } catch (err) {
      console.warn('Failed to assign delivery partner:', err);
    }
  };

  const filteredOrders = filterStatus === 'All'
    ? orders
    : orders.filter(o => (o.status || '').toLowerCase() === filterStatus.toLowerCase());

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = filteredOrders.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden max-h-[calc(100dvh-84px)]">
      <div className="p-4 sm:p-5 pb-3 border-b border-slate-100 shrink-0 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Wholesale Sales & Delivery Orders
          </h3>
          <p className="text-xs text-slate-500">
            Live commercial dispatch queue & GST invoicing status
          </p>
        </div>

        {/* Status Filter Dropdown */}
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="admin-order-status-filter" className="font-semibold text-slate-500 whitespace-nowrap">
            Filter Status:
          </label>
          <select
            id="admin-order-status-filter"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer"
          >
            {['All', 'Pending', 'Processing', 'Confirmed', 'Accepted', 'In Transit', 'Out for Delivery', 'Delivered'].map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400 font-semibold animate-pulse">
          Loading wholesale orders from API...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="m-4 sm:m-5 p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Package className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
          <p className="text-xs font-bold text-slate-600">No orders matching &quot;{filterStatus}&quot;</p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-auto thin-scrollbar px-4 sm:px-5 pb-4">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50 shadow-[0_1px_0_0_#e2e8f0]">
              <tr className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3 bg-slate-50">Order ID & Date</th>
                <th className="py-2.5 px-3 bg-slate-50">B2B Customer</th>
                <th className="py-2.5 px-3 bg-slate-50">Invoice & Payment</th>
                <th className="py-2.5 px-3 bg-slate-50">Items</th>
                <th className="py-2.5 px-3 bg-slate-50">Order Total</th>
                <th className="py-2.5 px-3 bg-slate-50">Delivery Partner</th>
                <th className="py-2.5 px-3 bg-slate-50">Status Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedOrders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-mono font-bold text-slate-900">{o.id}</div>
                    <div className="text-[10px] text-slate-400">{o.orderDate}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-800">{o.customerName}</div>
                    <div className="text-[10px] text-slate-500">Scheduled: {o.deliveryDate}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-mono text-emerald-800 font-bold">{o.gstInvoiceNo}</div>
                    <div className="text-[10px] text-slate-500">{o.paymentStatus}</div>
                  </td>

                  <td className="py-3 px-3 text-slate-700">
                    <span className="font-semibold">{o.itemsCount} units</span>
                    <div className="text-[10px] text-slate-400 line-clamp-1">
                      {o.items?.map(i => i.name).join(', ')}
                    </div>
                  </td>

                  <td className="py-3 px-3 font-black text-slate-900 text-sm">
                    ₹{o.totalAmount.toLocaleString('en-IN')}
                  </td>

                  <td className="py-3 px-3">
                    <select
                      value={o.deliveryPartnerId || ''}
                      onChange={(e) => assignDeliveryPartner(o.orderId || o.id, e.target.value)}
                      className="p-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-800 cursor-pointer max-w-[160px]"
                    >
                      <option value="">Unassigned</option>
                      {deliveryPartners.map((dp) => (
                        <option key={dp.id} value={dp.id}>
                          {dp.name}{dp.vehicleNumber ? ` (${dp.vehicleNumber})` : ''}
                        </option>
                      ))}
                    </select>
                    {o.deliveryAssignmentStatus && (
                      <div className={`mt-1 text-[10px] font-bold ${
                        o.deliveryAssignmentStatus === 'Accepted'
                          ? 'text-emerald-700'
                          : o.deliveryAssignmentStatus === 'Rejected'
                          ? 'text-red-600'
                          : 'text-amber-700'
                      }`}>
                        {o.deliveryAssignmentStatus}
                        {o.deliveryRejectionReason ? `: ${o.deliveryRejectionReason}` : ''}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o.orderId || o.id, e.target.value)}
                      className={`p-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        o.status === 'Delivered'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : o.status === 'In Transit' || o.status === 'Out for Delivery'
                          ? 'bg-blue-50 text-blue-800 border-blue-300'
                          : o.status === 'Accepted'
                          ? 'bg-indigo-50 text-indigo-800 border-indigo-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Accepted">Accepted</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && filteredOrders.length > 0 && (
        <Pagination
          totalItems={filteredOrders.length}
          currentPage={safePage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      )}
    </div>
  );
}
