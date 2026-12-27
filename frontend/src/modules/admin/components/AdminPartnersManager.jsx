import React, { useState } from 'react';
import { Truck, Factory, ShoppingBag, Plus, Phone, MapPin, Car, X } from 'lucide-react';
import { api } from '../../../services/api';
import Pagination from '../../../components/common/Pagination';

export default function AdminPartnersManager({
  deliveryPartners = [],
  suppliers = [],
  loading = false,
  onRefresh
}) {
  const [subTab, setSubTab] = useState('delivery'); // 'delivery' | 'suppliers'
  const [modalType, setModalType] = useState(null); // 'delivery' | 'supplier' | 'customer' | null
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Shared / dynamic form state
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
    city: '',
    gstNumber: '',
    contactPerson: '',
    vehicleType: 'Mini Truck',
    vehicleNumber: '',
    licenseNumber: ''
  });

  const openModal = (type) => {
    setError('');
    setForm({
      name: '',
      mobile: '',
      email: '',
      password: '',
      city: '',
      gstNumber: '',
      contactPerson: '',
      vehicleType: 'Mini Truck',
      vehicleNumber: '',
      licenseNumber: ''
    });
    setModalType(type);
  };

  const updateField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (modalType === 'delivery') {
        await api.registerDeliveryPartner({
          name: form.name,
          mobile: form.mobile,
          email: form.email,
          password: form.password,
          vehicleType: form.vehicleType,
          vehicleNumber: form.vehicleNumber,
          licenseNumber: form.licenseNumber,
          city: form.city
        });
        setSubTab('delivery');
      } else if (modalType === 'supplier') {
        await api.createSupplier({
          name: form.name,
          mobile: form.mobile,
          email: form.email,
          contactPerson: form.contactPerson || form.name,
          gstNumber: form.gstNumber,
          city: form.city,
          status: 'Active'
        });
        setSubTab('suppliers');
      } else if (modalType === 'customer') {
        await api.createCustomer({
          name: form.name,
          mobile: form.mobile,
          email: form.email,
          gstNumber: form.gstNumber,
          status: 'Active'
        });
      }
      if (onRefresh) await onRefresh();
      setModalType(null);
    } catch (err) {
      setError(err.message || 'Failed to save record');
    } finally {
      setSubmitting(false);
    }
  };

  const activeList = subTab === 'delivery' ? deliveryPartners : suppliers;
  const totalPages = Math.max(1, Math.ceil(activeList.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDeliveryPartners = deliveryPartners.slice((safePage - 1) * pageSize, safePage * pageSize);
  const paginatedSuppliers = suppliers.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col overflow-hidden gap-4 max-h-[calc(100dvh-84px)]">
      {/* Header + Add Buttons */}
      <div className="shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Partners &amp; Onboarding
          </h3>
          <p className="text-xs text-slate-500">
            Manage delivery fleet, wholesale sellers, and onboard new buyers
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openModal('customer')}
            className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add Buyer</span>
          </button>
          <button
            type="button"
            onClick={() => openModal('supplier')}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <Factory className="w-3.5 h-3.5" />
            <span>Add Seller</span>
          </button>
          <button
            type="button"
            onClick={() => openModal('delivery')}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <Truck className="w-3.5 h-3.5" />
            <span>Add Delivery Partner</span>
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 text-xs border-b border-slate-100 pb-3">
        <button
          type="button"
          onClick={() => {
            setSubTab('delivery');
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer ${
            subTab === 'delivery'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Delivery Partners ({deliveryPartners.length})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('suppliers');
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer ${
            subTab === 'suppliers'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Factory className="w-3.5 h-3.5" />
          <span>Sellers / Suppliers ({suppliers.length})</span>
        </button>
      </div>

      {/* Lists */}
      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400 font-semibold animate-pulse">
          Loading partners...
        </div>
      ) : subTab === 'delivery' ? (
        deliveryPartners.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <Truck className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
            <p className="text-xs font-bold text-slate-600">No delivery partners registered yet</p>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-auto thin-scrollbar">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-50 shadow-[0_1px_0_0_#e2e8f0]">
                <tr className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3 bg-slate-50">Partner</th>
                  <th className="py-2.5 px-3 bg-slate-50">Contact</th>
                  <th className="py-2.5 px-3 bg-slate-50">Vehicle &amp; License</th>
                  <th className="py-2.5 px-3 bg-slate-50">City</th>
                  <th className="py-2.5 px-3 bg-slate-50">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedDeliveryPartners.map((dp) => (
                  <tr key={dp.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{dp.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{dp.partnerCode || `DP-${dp.id}`}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1 font-semibold text-slate-700">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{dp.mobile}</span>
                      </div>
                      {dp.email && <div className="text-[10px] text-slate-400">{dp.email}</div>}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1 font-semibold text-slate-800">
                        <Car className="w-3 h-3 text-slate-400" />
                        <span>{dp.vehicleType || 'Vehicle'} {dp.vehicleNumber ? `• ${dp.vehicleNumber}` : ''}</span>
                      </div>
                      {dp.licenseNumber && <div className="text-[10px] text-slate-400 font-mono">{dp.licenseNumber}</div>}
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {dp.city || '—'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {dp.status || 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : suppliers.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Factory className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
          <p className="text-xs font-bold text-slate-600">No sellers registered yet</p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-auto thin-scrollbar">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50 shadow-[0_1px_0_0_#e2e8f0]">
              <tr className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3 bg-slate-50">Seller / Mill</th>
                <th className="py-2.5 px-3 bg-slate-50">Contact</th>
                <th className="py-2.5 px-3 bg-slate-50">GST Number</th>
                <th className="py-2.5 px-3 bg-slate-50">City</th>
                <th className="py-2.5 px-3 bg-slate-50">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSuppliers.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{s.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{s.supplierCode || `SUP-${s.id}`}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-700">{s.mobile || '—'}</div>
                    {s.contactPerson && <div className="text-[10px] text-slate-400">{s.contactPerson}</div>}
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-700">{s.gstNumber || '—'}</td>
                  <td className="py-3 px-3 text-slate-600">{s.city || '—'}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {s.status || 'Active'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && activeList.length > 0 && (
        <Pagination
          totalItems={activeList.length}
          currentPage={safePage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          className="-mx-4 sm:-mx-5 -mb-4 sm:-mb-5"
        />
      )}

      {/* Add Partner / User Modal */}
      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {modalType === 'delivery'
                  ? 'Add Delivery Partner'
                  : modalType === 'supplier'
                  ? 'Add Seller (Supplier)'
                  : 'Add Buyer (Customer)'}
              </h3>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mb-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder={modalType === 'delivery' ? 'Partner Full Name' : 'Business / Outlet Name'}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile *</label>
                  <input
                    type="tel"
                    required
                    value={form.mobile}
                    onChange={(e) => updateField('mobile', e.target.value)}
                    placeholder="9876543210"
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="email@example.com"
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {modalType === 'delivery' ? (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Password *</label>
                      <input
                        type="password"
                        required
                        value={form.password}
                        onChange={(e) => updateField('password', e.target.value)}
                        placeholder="Login password"
                        className="w-full p-2 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">City</label>
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => updateField('city', e.target.value)}
                        placeholder="Visakhapatnam"
                        className="w-full p-2 border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Vehicle Type</label>
                      <select
                        value={form.vehicleType}
                        onChange={(e) => updateField('vehicleType', e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="Mini Truck">Mini Truck</option>
                        <option value="Tempo">Tempo</option>
                        <option value="Cargo Van">Cargo Van</option>
                        <option value="Two Wheeler">Two Wheeler</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Vehicle Number</label>
                      <input
                        type="text"
                        value={form.vehicleNumber}
                        onChange={(e) => updateField('vehicleNumber', e.target.value)}
                        placeholder="AP31AB1234"
                        className="w-full p-2 border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">GST Number</label>
                    <input
                      type="text"
                      value={form.gstNumber}
                      onChange={(e) => updateField('gstNumber', e.target.value)}
                      placeholder="37AAAAA0000A1Z5"
                      className="w-full p-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      {modalType === 'supplier' ? 'Contact Person' : 'City'}
                    </label>
                    <input
                      type="text"
                      value={modalType === 'supplier' ? form.contactPerson : form.city}
                      onChange={(e) =>
                        updateField(modalType === 'supplier' ? 'contactPerson' : 'city', e.target.value)
                      }
                      placeholder={modalType === 'supplier' ? 'Manager Name' : 'Visakhapatnam'}
                      className="w-full p-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-3 py-1.5 text-slate-600 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
