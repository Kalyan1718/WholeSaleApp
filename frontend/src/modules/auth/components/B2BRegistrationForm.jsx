import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Factory, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { api } from '../../../services/api';

export default function B2BRegistrationForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialRole = location.state?.defaultRole === 'SUPPLIER' ? 'SUPPLIER' : 'CUSTOMER';

  const [role, setRole] = useState(initialRole);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Customer (Buyer) Fields
  const [customerData, setCustomerData] = useState({
    name: '',
    contactPerson: '',
    mobile: '',
    email: '',
    gstNumber: '',
    panNumber: '',
    addressLine1: '',
    city: '',
    state: '',
    pincode: '',
    creditLimit: '',
    creditDays: ''
  });

  // Supplier (Seller) Fields
  const [supplierData, setSupplierData] = useState({
    name: '',
    contactPerson: '',
    mobile: '',
    email: '',
    gstNumber: '',
    panNumber: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (role === 'CUSTOMER') {
        if (!customerData.name || !customerData.mobile) {
          throw new Error('Business name and mobile number are required.');
        }
        await api.createCustomer({
          ...customerData,
          creditLimit: customerData.creditLimit ? parseFloat(customerData.creditLimit) : 0,
          creditDays: customerData.creditDays ? parseInt(customerData.creditDays) : 0
        });
        navigate('/login', {
          state: {
            role: 'CUSTOMER',
            message: `Buyer account for "${customerData.name}" created successfully! Please sign in with your mobile.`
          }
        });
      } else {
        if (!supplierData.name || !supplierData.mobile) {
          throw new Error('Supplier name and mobile number are required.');
        }
        await api.createSupplier(supplierData);
        navigate('/login', {
          state: {
            role: 'SUPPLIER',
            message: `Seller account for "${supplierData.name}" onboarded successfully! Please sign in with your mobile.`
          }
        });
      }
    } catch (err) {
      setError(err.message || 'Onboarding failed. Please check the details entered.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xl max-w-2xl w-full mx-auto my-4 animate-fadeIn">
      {/* Header */}
      <div className="text-center mb-6">
        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          {role === 'CUSTOMER' ? 'Buyer Onboarding' : 'Seller Onboarding'}
        </span>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {role === 'CUSTOMER' ? 'Create Buyer Account' : 'Create Seller Account'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {role === 'CUSTOMER'
            ? 'Register in Harini Foods system to access direct wholesale pricing & bulk ordering'
            : 'Register your mill or facility to supply wholesale commodities & receive orders'}
        </p>
      </div>

      {/* Role Picker: Buyer vs Seller */}
      <div className="flex bg-slate-100 rounded-2xl p-1 mb-6 text-xs font-bold">
        <button
          type="button"
          onClick={() => { setRole('CUSTOMER'); setError(''); }}
          className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            role === 'CUSTOMER'
              ? 'bg-emerald-600 text-white shadow-xs font-black'
              : 'text-slate-600 hover:text-slate-900 font-semibold'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Buyer</span>
        </button>

        <button
          type="button"
          onClick={() => { setRole('SUPPLIER'); setError(''); }}
          className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            role === 'SUPPLIER'
              ? 'bg-emerald-600 text-white shadow-xs font-black'
              : 'text-slate-600 hover:text-slate-900 font-semibold'
          }`}
        >
          <Factory className="w-4 h-4" />
          <span>Seller</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Dynamic Form based on Role */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {role === 'CUSTOMER' ? (
          // ================= BUYER (CUSTOMER) FORM =================
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business / Restaurant Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Annapurna Grand Kitchen"
                  value={customerData.name}
                  onChange={(e) => setCustomerData({ ...customerData, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Person *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Suresh Kumar"
                  value={customerData.contactPerson}
                  onChange={(e) => setCustomerData({ ...customerData, contactPerson: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Number (Used for Login) *
                </label>
                <input
                  type="tel"
                  maxLength="10"
                  placeholder="9876543210"
                  value={customerData.mobile}
                  onChange={(e) => setCustomerData({ ...customerData, mobile: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business Email
                </label>
                <input
                  type="email"
                  placeholder="orders@business.com"
                  value={customerData.email}
                  onChange={(e) => setCustomerData({ ...customerData, email: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  GSTIN Number (Optional)
                </label>
                <input
                  type="text"
                  maxLength="15"
                  placeholder="37AABCL8888L1Z9"
                  value={customerData.gstNumber}
                  onChange={(e) => setCustomerData({ ...customerData, gstNumber: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  PAN Number
                </label>
                <input
                  type="text"
                  maxLength="10"
                  placeholder="AABCL8888L"
                  value={customerData.panNumber}
                  onChange={(e) => setCustomerData({ ...customerData, panNumber: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Store / Unloading Address *
              </label>
              <input
                type="text"
                placeholder="Shop No, Main Commercial Road"
                value={customerData.addressLine1}
                onChange={(e) => setCustomerData({ ...customerData, addressLine1: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  placeholder="e.g. Visakhapatnam"
                  value={customerData.city}
                  onChange={(e) => setCustomerData({ ...customerData, city: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
                <input
                  type="text"
                  placeholder="e.g. 530016"
                  value={customerData.pincode}
                  onChange={(e) => setCustomerData({ ...customerData, pincode: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </>
        ) : (
          // ================= SELLER (SUPPLIER) FORM =================
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mill / Supplier Entity Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Annapurna Agro Processing Mills"
                  value={supplierData.name}
                  onChange={(e) => setSupplierData({ ...supplierData, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Person *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Venkat Rao"
                  value={supplierData.contactPerson}
                  onChange={(e) => setSupplierData({ ...supplierData, contactPerson: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Supplier Mobile Number (Used for Login) *
                </label>
                <input
                  type="tel"
                  maxLength="10"
                  placeholder="9876543201"
                  value={supplierData.mobile}
                  onChange={(e) => setSupplierData({ ...supplierData, mobile: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="supplies@agromills.com"
                  value={supplierData.email}
                  onChange={(e) => setSupplierData({ ...supplierData, email: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  GST Number
                </label>
                <input
                  type="text"
                  maxLength="15"
                  placeholder="37AAAPA5555A1Z7"
                  value={supplierData.gstNumber}
                  onChange={(e) => setSupplierData({ ...supplierData, gstNumber: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company PAN Number
                </label>
                <input
                  type="text"
                  maxLength="10"
                  placeholder="AAAPA5555A"
                  value={supplierData.panNumber}
                  onChange={(e) => setSupplierData({ ...supplierData, panNumber: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mill / Factory Yard Address *
              </label>
              <input
                type="text"
                placeholder="Plot / Industrial Area Address"
                value={supplierData.address}
                onChange={(e) => setSupplierData({ ...supplierData, address: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  placeholder="e.g. Visakhapatnam"
                  value={supplierData.city}
                  onChange={(e) => setSupplierData({ ...supplierData, city: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  placeholder="e.g. Andhra Pradesh"
                  value={supplierData.state}
                  onChange={(e) => setSupplierData({ ...supplierData, state: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
                <input
                  type="text"
                  placeholder="e.g. 530026"
                  value={supplierData.pincode}
                  onChange={(e) => setSupplierData({ ...supplierData, pincode: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-sm shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer mt-4"
        >
          <span>
            {loading 
              ? 'Registering Account...' 
              : `Create ${role === 'CUSTOMER' ? 'Buyer' : 'Seller'} Account`}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-5 text-center text-xs text-slate-500">
        Already registered?{' '}
        <Link to="/login" className="font-bold text-emerald-700 hover:underline">
          Sign In here
        </Link>
      </div>
    </div>
  );
}
