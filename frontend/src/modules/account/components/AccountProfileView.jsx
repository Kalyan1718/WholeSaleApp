import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
import { LogOut, Phone, Mail, FileText, Building2 } from 'lucide-react';

export default function AccountProfileView() {
  const { currentUser, logout, isSupplier } = useAuth();
  const navigate = useNavigate();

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

  const gstin = currentUser.gstNumber || currentUser.gstin;
  const accountCode = isSupplier
    ? (currentUser.supplierCode || `SUPP-${currentUser.id}`)
    : (currentUser.customerCode || `CUST-${currentUser.id}`);

  return (
    <div className="max-w-3xl mx-auto my-4 animate-fadeIn">
      {/* Business Profile Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-700 to-emerald-500 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-emerald-700/20 shrink-0">
              {currentUser.name ? currentUser.name[0] : (isSupplier ? 'S' : 'B')}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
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
            </div>
          </div>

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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-slate-500 block">Account Code</span>
              <span className="font-mono font-bold text-slate-900 truncate block">{accountCode}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-slate-500 block">Registered Mobile</span>
              <span className="font-mono font-bold text-slate-900 truncate block">{currentUser.mobile || '—'}</span>
            </div>
          </div>

          {currentUser.email && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-slate-500 block">Email Address</span>
                <span className="font-semibold text-slate-900 truncate block">{currentUser.email}</span>
              </div>
            </div>
          )}

          {gstin && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-slate-500 block">GSTIN</span>
                <span className="font-mono font-bold text-slate-900 truncate block">{gstin}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
