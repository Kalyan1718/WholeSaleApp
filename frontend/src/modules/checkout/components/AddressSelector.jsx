import React, { useState } from 'react';
import { MapPin, Building2, Phone, CheckCircle2, Plus } from 'lucide-react';
import { useAuth } from '../../auth/context/AuthContext';

export default function AddressSelector({ selectedAddressId, onSelectAddress }) {
  const { currentUser } = useAuth();

  // Resolve customer addresses dynamically from customer profile returned by API
  const getInitialAddresses = () => {
    if (currentUser?.addresses && currentUser.addresses.length > 0) {
      return currentUser.addresses.map((addr, idx) => ({
        id: addr.id || idx + 1,
        label: addr.addressType ? `${addr.addressType} Location` : 'Registered Address',
        name: currentUser.name || 'Wholesale Client',
        contactPerson: currentUser.contactPerson || currentUser.name || 'Authorized Receiver',
        phone: currentUser.mobile || '',
        addressLine: [addr.addressLine1, addr.addressLine2].filter(Boolean).join(', '),
        city: addr.city || '',
        state: addr.state || '',
        pincode: addr.pincode || '',
        isDefault: addr.isDefault || idx === 0
      }));
    }

    if (currentUser?.address || currentUser?.addressLine1 || currentUser?.deliveryAddress) {
      const del = currentUser.deliveryAddress || {};
      return [
        {
          id: 1,
          label: 'Primary Delivery Location',
          name: currentUser.name || 'Wholesale Client',
          contactPerson: currentUser.contactPerson || currentUser.name || 'Authorized Receiver',
          phone: currentUser.mobile || '',
          addressLine: currentUser.address || currentUser.addressLine1 || del.addressLine1 || 'Main Yard',
          city: currentUser.city || del.city || 'Visakhapatnam',
          state: currentUser.state || del.state || 'Andhra Pradesh',
          pincode: currentUser.pincode || del.pincode || '530001',
          isDefault: true
        }
      ];
    }

    return [];
  };

  const [addresses, setAddresses] = useState(getInitialAddresses);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newPin, setNewPin] = useState('');

  const handleAddNew = (e) => {
    e.preventDefault();
    if (!newAddress) return;
    const newEntry = {
      id: Date.now(),
      label: newLabel || 'Branch Warehouse',
      name: currentUser?.name || 'Wholesale Client',
      contactPerson: currentUser?.contactPerson || currentUser?.name || 'Store Manager',
      phone: currentUser?.mobile || '',
      addressLine: newAddress,
      city: currentUser?.city || 'Visakhapatnam',
      state: currentUser?.state || 'Andhra Pradesh',
      pincode: newPin || '530001',
      isDefault: addresses.length === 0
    };
    setAddresses([...addresses, newEntry]);
    onSelectAddress(newEntry.id);
    setShowAddForm(false);
    setNewLabel('');
    setNewAddress('');
    setNewPin('');
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
            1
          </div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Delivery & Unloading Location
          </h3>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Location</span>
        </button>
      </div>

      {/* Address Cards */}
      {addresses.length === 0 ? (
        <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
          No delivery address registered yet. Click &quot;Add Location&quot; to specify your unloading yard.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {addresses.map((addr) => {
            const isSelected = selectedAddressId === addr.id;
            return (
              <div
                key={addr.id}
                onClick={() => onSelectAddress(addr.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-500'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-black uppercase text-emerald-800 tracking-wider flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                    {addr.label}
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                </div>

                <div className="mt-2 text-xs text-slate-700 font-medium leading-relaxed">
                  <p className="font-bold text-slate-900">{addr.name}</p>
                  <p>{addr.addressLine}</p>
                  <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Phone className="w-3 h-3 text-emerald-600" />
                  <span>Contact: {addr.contactPerson} ({addr.phone})</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Add Form inline */}
      {showAddForm && (
        <form onSubmit={handleAddNew} className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 animate-fadeIn text-xs">
          <div className="font-bold text-slate-800">Add New Outlet Address:</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Outlet / Branch Name (e.g. Main Kitchen)"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="p-2 border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="text"
              placeholder="Pincode (e.g. 530001)"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              className="p-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>
          <textarea
            placeholder="Door No, Street, Landmark for truck driver"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            className="w-full p-2 border border-slate-200 rounded-lg bg-white"
            rows="2"
          />
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1 text-slate-600 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg font-bold cursor-pointer hover:bg-emerald-700"
            >
              Save Address
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
