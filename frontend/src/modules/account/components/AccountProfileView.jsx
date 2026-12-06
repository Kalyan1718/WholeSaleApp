import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
import { api } from '../../../services/api';
import { FileText, CreditCard, MapPin, LogOut, Factory, CheckCircle2, Package } from 'lucide-react';

export default function AccountProfileView() {
  const { currentUser, logout, isSupplier } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [balance, setBalance] = useState(null);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadAccountData() {
      if (!currentUser?.id) {
        setLoadingOrders(false);
        return;
      }
      try {
        if (isSupplier) {
          const poList = await api.getSupplierPurchaseOrders(currentUser.id);
          if (isMounted) setOrders(poList || []);
        } else {
          const [orderList, ledgerBalance] = await Promise.all([
            api.getCustomerOrders(currentUser.id),
            api.getCustomerBalance(currentUser.id)
          ]);
          if (isMounted) {
            setOrders(orderList || []);
            if (ledgerBalance) setBalance(ledgerBalance);
          }
        }
      } catch (err) {
        console.warn('Failed to load account data from API:', err);
      } finally {
        if (isMounted) setLoadingOrders(false);
      }
    }

    loadAccountData();
    return () => { isMounted = false; };
  }, [currentUser, isSupplier]);

  const handleLogoutClick = () => {
    logout();
    navigate('/login');
  };

  if (!currentUser) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 max-w-md mx-auto my-6">
        <p className="text-sm font-bold text-slate-700">You are not logged in</p>
        <button
          onClick={() => navigate('/login')}
          className="mt-3 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          Go to Login
        </button>
      </div>
    );
  }

  // Credit details directly from API ledger balance or customer profile
  const creditLimit = balance?.creditLimit != null 
    ? Number(balance.creditLimit) 
    : (currentUser?.creditLimit ? Number(currentUser.creditLimit) : 0);
  const outstanding = balance?.outstandingBalance != null 
    ? Number(balance.outstandingBalance) 
    : (currentUser?.outstandingBalance ? Number(currentUser.outstandingBalance) : 0);
  const availableCredit = balance?.availableCredit != null
    ? Number(balance.availableCredit)
    : Math.max(0, creditLimit - outstanding);
  const creditUsagePercent = creditLimit > 0 ? Math.min(100, (outstanding / creditLimit) * 100) : 0;
  const creditDays = balance?.creditDays || currentUser?.creditDays || 15;

  return (
    <div className="space-y-4 max-w-4xl mx-auto my-4 animate-fadeIn">
      {/* Business Header Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-700 to-emerald-500 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-emerald-700/20">
              {currentUser.name ? currentUser.name[0] : (isSupplier ? 'S' : 'B')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  {currentUser.name}
                </h2>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  {isSupplier ? 'Registered Supplier' : 'Verified Buyer'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {currentUser.businessType || (isSupplier ? 'Primary Agro Supplier' : 'Wholesale Buyer')} • Contact: {currentUser.contactPerson || 'Authorized Representative'}
              </p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600 font-mono">
                <span>Phone: <strong>{currentUser.mobile}</strong></span>
                {(currentUser.gstNumber || currentUser.gstin) && (
                  <>
                    <span>•</span>
                    <span>GSTIN: <strong>{currentUser.gstNumber || currentUser.gstin}</strong></span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Clean Logout Button */}
          <div className="w-full sm:w-auto flex justify-end">
            <button
              onClick={handleLogoutClick}
              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-95"
            >
              <LogOut className="w-4 h-4 text-red-600" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* If Buyer: Show Credit Ledger */}
      {!isSupplier ? (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Wholesale Credit Line & Ledger
                </h3>
                <p className="text-xs text-slate-500">
                  {creditDays} Days Net payment terms powered by Harini Foods
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              {creditDays} Days Net
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-3">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500">Approved Credit Limit</span>
              <div className="text-lg font-black text-slate-900 mt-0.5">
                ₹{creditLimit.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200">
              <span className="text-xs text-amber-800">Current Outstanding (Due)</span>
              <div className="text-lg font-black text-amber-900 mt-0.5">
                ₹{outstanding.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
              <span className="text-xs text-emerald-800">Available to Order</span>
              <div className="text-lg font-black text-emerald-950 mt-0.5">
                ₹{availableCredit.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* Credit Limit Usage Bar */}
          <div className="mt-2">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Credit Utilization: {creditUsagePercent.toFixed(1)}%</span>
              <span>Limit: ₹{creditLimit.toLocaleString('en-IN')}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: `${creditUsagePercent}%` }}
              />
            </div>
          </div>
        </div>
      ) : (
        /* If Supplier: Show Supplier Profile & Supply Summary */
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Factory className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Supplier Facility & Dispatch Yard
              </h3>
              <p className="text-xs text-slate-500">
                Wholesale Supplier Code: <span className="font-mono font-bold text-emerald-800">{currentUser.supplierCode || `SUPP-${currentUser.id}`}</span>
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900 block">Processing Unit Address:</span>
                <span className="text-slate-600">{currentUser.address || 'Industrial Development Area'}, {currentUser.city || 'Visakhapatnam'} - {currentUser.pincode || '530026'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1 text-emerald-800 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Primary Procurement Partner of Harini Foods</span>
            </div>
          </div>
        </div>
      )}

      {/* Orders & Invoices List */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
        <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-3">
          {isSupplier ? 'Procurement Purchase Orders' : 'Past Wholesale Orders & GST Tax Invoices'}
        </h3>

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
            {orders.map((order) => (
              <div
                key={order.id}
                className="p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{order.id}</span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {order.status}
                    </span>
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
          </div>
        )}
      </div>
    </div>
  );
}
