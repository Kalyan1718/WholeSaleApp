import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Truck,
  LogOut,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../modules/auth/context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export default function DeliveryDashboardPage() {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [rejectingOrderId, setRejectingOrderId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busyOrderId, setBusyOrderId] = useState(null);

  const partnerId = currentUser?.id;

  const loadOrders = useCallback(async () => {
    if (!partnerId) return;
    setLoading(true);
    try {
      const list = await api.getDeliveryPartnerOrders(partnerId);
      setOrders(list || []);
    } catch (err) {
      console.warn('Failed to load delivery partner orders:', err);
    } finally {
      setLoading(false);
    }
  }, [partnerId]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleAccept = async (orderId) => {
    setBusyOrderId(orderId);
    try {
      await api.acceptDeliveryOrder(partnerId, orderId);
      showToast('Order accepted');
      await loadOrders();
    } catch (err) {
      showToast(err.message || 'Failed to accept order');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleReject = async (orderId) => {
    setBusyOrderId(orderId);
    try {
      await api.rejectDeliveryOrder(partnerId, orderId, rejectReason);
      showToast('Order rejected');
      setRejectingOrderId(null);
      setRejectReason('');
      await loadOrders();
    } catch (err) {
      showToast(err.message || 'Failed to reject order');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setBusyOrderId(orderId);
    try {
      await api.updateDeliveryOrderStatus(partnerId, orderId, newStatus);
      showToast(`Order marked ${newStatus}`);
      await loadOrders();
    } catch (err) {
      showToast(err.message || 'Failed to update order status');
    } finally {
      setBusyOrderId(null);
    }
  };

  const pendingAcceptanceCount = orders.filter(
    (o) => (o.deliveryAssignmentStatus || '').toLowerCase() === 'assigned'
  ).length;
  const acceptedCount = orders.filter(
    (o) =>
      (o.deliveryAssignmentStatus || '').toLowerCase() === 'accepted' &&
      (o.status || '').toLowerCase() === 'accepted'
  ).length;
  const inTransitCount = orders.filter(
    (o) =>
      (o.deliveryAssignmentStatus || '').toLowerCase() === 'accepted' &&
      (o.status || '').toLowerCase() === 'in transit'
  ).length;
  const deliveredCount = orders.filter(
    (o) => (o.status || '').toLowerCase() === 'delivered'
  ).length;
  const rejectedCount = orders.filter(
    (o) => (o.deliveryAssignmentStatus || '').toLowerCase() === 'rejected'
  ).length;

  const filteredOrders = orders.filter((o) => {
    const assign = (o.deliveryAssignmentStatus || '').toLowerCase();
    const st = (o.status || '').toLowerCase();
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Pending Acceptance') {
      return assign === 'assigned';
    }
    if (activeFilter === 'Rejected') {
      return assign === 'rejected';
    }
    return assign !== 'rejected' && st === activeFilter.toLowerCase();
  });

  const statCards = [
    {
      label: 'All Orders',
      value: loading ? '...' : orders.length,
      filter: 'All',
      icon: Package,
      bg: 'bg-slate-100 text-slate-700'
    },
    {
      label: 'Pending Acceptance',
      value: loading ? '...' : pendingAcceptanceCount,
      filter: 'Pending Acceptance',
      icon: Clock,
      bg: 'bg-amber-50 text-amber-700'
    },
    {
      label: 'Accepted',
      value: loading ? '...' : acceptedCount,
      filter: 'Accepted',
      icon: Package,
      bg: 'bg-indigo-50 text-indigo-700'
    },
    {
      label: 'In Transit',
      value: loading ? '...' : inTransitCount,
      filter: 'In Transit',
      icon: Truck,
      bg: 'bg-blue-50 text-blue-700'
    },
    {
      label: 'Delivered Orders',
      value: loading ? '...' : deliveredCount,
      filter: 'Delivered',
      icon: CheckCircle2,
      bg: 'bg-emerald-50 text-emerald-700'
    },
    {
      label: 'Rejected Orders',
      value: loading ? '...' : rejectedCount,
      filter: 'Rejected',
      icon: XCircle,
      bg: 'bg-red-50 text-red-700'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 pb-20 space-y-4">
      {/* Top Delivery Partner Bar */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-700 text-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5 min-w-0">
          <img
            src="/images/app_logo.jpg"
            alt="HMART"
            className="w-12 h-12 rounded-2xl object-contain bg-white p-1 shadow-xs shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-black tracking-tight truncate">
                {currentUser?.name || 'Delivery Partner'}
              </h1>
              <span className="bg-orange-500/25 text-orange-100 text-[10px] font-bold px-2 py-0.5 rounded-full border border-orange-400/40 uppercase">
                {currentUser?.partnerCode || 'Fleet Active'}
              </span>
            </div>
            <p className="text-xs text-emerald-100 mt-0.5 line-clamp-1">
              {currentUser?.vehicleType || 'Vehicle'}
              {currentUser?.vehicleNumber ? ` • ${currentUser.vehicleNumber}` : ''}
              {currentUser?.city ? ` • ${currentUser.city}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadOrders}
            className="px-3 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/delivery/login');
            }}
            className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-orange-500/20 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Clickable Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          const isSelected = activeFilter === card.filter;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setActiveFilter(card.filter)}
              className={`text-left bg-white rounded-2xl p-4 border shadow-xs hover:shadow-md transition-all cursor-pointer ${
                isSelected
                  ? 'border-blue-500 ring-2 ring-blue-500/20'
                  : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${card.bg}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-xl font-black text-slate-900">{card.value}</div>
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Assigned Delivery Orders</h2>
            <p className="text-xs text-slate-500">
              Accept assignments and update live delivery status for customers and admins
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 font-semibold animate-pulse">
            Loading assigned orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <Package className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
            <p className="text-xs font-bold text-slate-600">
              No orders in &quot;{activeFilter}&quot;
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((o) => {
              const assignStatus = (o.deliveryAssignmentStatus || 'Assigned').toLowerCase();
              const statusLower = (o.status || '').toLowerCase();
              const isBusy = busyOrderId === o.orderId;
              const isDelivered = statusLower === 'delivered';

              const displayStatus =
                assignStatus === 'rejected'
                  ? 'Rejected'
                  : assignStatus === 'assigned'
                  ? 'Pending Acceptance'
                  : o.status || 'Accepted';

              const statusBadgeClass =
                assignStatus === 'rejected'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : isDelivered
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : statusLower === 'in transit' || statusLower === 'out for delivery'
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : statusLower === 'accepted'
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200';

              return (
                <div
                  key={o.orderId}
                  className="p-4 rounded-2xl border border-slate-200/80 hover:border-slate-300 transition-all bg-slate-50/40"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-black text-slate-900 text-sm">{o.id}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadgeClass}`}>
                          {displayStatus}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-slate-800">
                        Customer: {o.customerName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {o.itemsCount} units ({o.items?.map((i) => `${i.name} ×${i.qty}`).join(', ')}) •{' '}
                        <span className="font-bold text-slate-800">
                          ₹{Number(o.totalAmount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      {o.deliveryRejectionReason && (
                        <div className="text-[11px] text-red-600 flex items-center gap-1 font-medium">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Reason: {o.deliveryRejectionReason}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Controls */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {assignStatus === 'assigned' && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAccept(o.orderId)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                          >
                            Accept Order
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setRejectingOrderId(o.orderId)}
                            className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {assignStatus === 'accepted' && !isDelivered && (
                        <select
                          disabled={isBusy}
                          value={
                            ['Accepted', 'In Transit', 'Out for Delivery', 'Delivered'].includes(o.status)
                              ? o.status
                              : 'Accepted'
                          }
                          onChange={(e) => handleStatusChange(o.orderId, e.target.value)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold border border-blue-300 bg-blue-50 text-blue-800 cursor-pointer disabled:opacity-50"
                        >
                          <option value="Accepted">Accepted</option>
                          <option value="In Transit">In Transit</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      )}
                    </div>
                  </div>

                  {/* Inline Reject Reason Box */}
                  {rejectingOrderId === o.orderId && (
                    <div className="mt-3 pt-3 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Optional reason for rejecting..."
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleReject(o.orderId)}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Confirm Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingOrderId(null);
                            setRejectReason('');
                          }}
                          className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
