import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Phone, ArrowRight, ShieldCheck, ShoppingCart, Factory, UserCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../../../services/api';

export default function CustomerLoginForm() {
  const location = useLocation();
  const prefill = location.state || {};

  const [activeTab, setActiveTab] = useState(prefill.role === 'SUPPLIER' ? 'SUPPLIER' : 'CUSTOMER');
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(prefill.message || '');

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError('');
    setSuccessMsg('');
    setMobile('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (activeTab === 'CUSTOMER') {
        const customer = await api.loginCustomer(mobile);
        loginUser(customer);
        navigate('/');
      } else {
        const supplier = await api.loginSupplier(mobile);
        loginUser(supplier);
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your mobile number or sign up.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xl max-w-md w-full mx-auto animate-fadeIn">
      {/* Brand Header */}
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-700 to-emerald-500 flex items-center justify-center text-white mx-auto mb-3 shadow-md shadow-emerald-700/20">
          <span className="text-2xl font-black">H</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Harini Wholesale B2B
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Direct Farm & Mill Bulk Supply Marketplace
        </p>
      </div>

      {/* Role Selection Tabs: Buyer or Seller */}
      <div className="flex bg-slate-100 rounded-2xl p-1 mb-5 text-xs font-bold">
        <button
          type="button"
          onClick={() => handleTabChange('CUSTOMER')}
          className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'CUSTOMER'
              ? 'bg-emerald-600 text-white shadow-xs font-black'
              : 'text-slate-600 hover:text-slate-900 font-semibold'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Buyer</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('SUPPLIER')}
          className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'SUPPLIER'
              ? 'bg-emerald-600 text-white shadow-xs font-black'
              : 'text-slate-600 hover:text-slate-900 font-semibold'
          }`}
        >
          <Factory className="w-4 h-4" />
          <span>Seller</span>
        </button>
      </div>

      {/* Dynamic subtitle banner */}
      <div className="mb-4 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-900 font-medium text-center">
        {activeTab === 'CUSTOMER' ? (
          <span>Login to buy fresh wholesale staples, vegetables & mill grains</span>
        ) : (
          <span>Login to supply wholesale goods, view purchase orders & shipments</span>
        )}
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold">
          {successMsg}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Registered {activeTab === 'CUSTOMER' ? 'Buyer' : 'Seller'} Mobile Number *
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-3 text-xs font-bold text-slate-500">
              +91
            </span>
            <input
              type="tel"
              maxLength="10"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="Enter 10-digit mobile number"
              className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              required
            />
            <Phone className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-sm shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
        >
          <span>
            {loading ? 'Verifying Record...' : `Sign In as ${activeTab === 'CUSTOMER' ? 'Buyer' : 'Seller'}`}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* Sign Up Link */}
      <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
        New {activeTab === 'CUSTOMER' ? 'Buyer' : 'Seller'}?{' '}
        <Link 
          to="/register" 
          state={{ defaultRole: activeTab }}
          className="font-black text-emerald-700 hover:underline"
        >
          Sign Up / Onboard here
        </Link>
      </div>
    </div>
  );
}
