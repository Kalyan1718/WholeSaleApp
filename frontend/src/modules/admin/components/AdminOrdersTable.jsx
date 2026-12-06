import React, { useState, useEffect } from 'react';
import { api } from '../../../services/api';
import { Package, Truck, CheckCircle2, Clock } from 'lucide-react';

export default function AdminOrdersTable() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadOrders() {
      try {
        const list = await api.getAllOrders();
        if (isMounted) setOrders(list || []);
      } catch (err) {
        console.warn('Failed to load admin orders from API:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadOrders();
    return () => { isMounted = false; };
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      setOrders(prev => prev.map(o => {
        if (o.id === orderId || o.orderId === orderId) {
          return { ...o, status: newStatus };
        }
        return o;
      }));
    } catch (err) {
      console.warn('Failed to update order status via API:', err);
    }
  };

  const filteredOrders = filterStatus === 'All'
    ? orders
    : orders.filter(o => (o.status || '').toLowerCase() === filterStatus.toLowerCase());

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs my-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Wholesale Sales & Delivery Orders
          </h3>
          <p className="text-xs text-slate-500">
            Live commercial dispatch queue & GST invoicing status
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar text-xs">
          {['All', 'Pending', 'Processing', 'Confirmed', 'Out for Delivery', 'Delivered'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                filterStatus === status
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400 font-semibold animate-pulse">
          Loading wholesale orders from API...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Package className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
          <p className="text-xs font-bold text-slate-600">No orders matching &quot;{filterStatus}&quot;</p>
        </div>
      ) : (
        <div className="overflow-x-auto thin-scrollbar">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Order ID & Date</th>
                <th className="py-2.5 px-3">B2B Customer</th>
                <th className="py-2.5 px-3">Invoice & Payment</th>
                <th className="py-2.5 px-3">Items</th>
                <th className="py-2.5 px-3">Order Total</th>
                <th className="py-2.5 px-3">Status Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((o) => (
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
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o.orderId || o.id, e.target.value)}
                      className={`p-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        o.status === 'Delivered'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : o.status === 'Out for Delivery'
                          ? 'bg-blue-50 text-blue-800 border-blue-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Confirmed">Confirmed</option>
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
    </div>
  );
}
