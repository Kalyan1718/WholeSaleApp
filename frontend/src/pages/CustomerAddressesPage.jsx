import React, { useState, useEffect } from 'react';
import { MapPin, Building2, Phone, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../modules/auth/context/AuthContext';

export function getCustomerAddressStorageKey(userId) {
  return `wholesale_addresses_${userId || 'guest'}`;
}

export function resolveCustomerAddresses(currentUser) {
  const baseAddresses = [];

  if (currentUser?.addresses && currentUser.addresses.length > 0) {
    currentUser.addresses.forEach((addr, idx) => {
      baseAddresses.push({
        id: addr.id || idx + 1,
        label: addr.addressType ? `${addr.addressType} Location` : 'Registered Address',
        name: currentUser.name || 'Wholesale Client',
        contactPerson: currentUser.contactPerson || currentUser.name || 'Authorized Receiver',
        phone: currentUser.mobile || '',
        addressLine: [addr.addressLine1, addr.addressLine2].filter(Boolean).join(', '),
        city: addr.city || '',
        state: addr.state || '',
        pincode: addr.pincode || '',
        isDefault: Boolean(addr.isDefault || idx === 0),
        isSavedFromApi: true
      });
    });
  } else if (currentUser?.address || currentUser?.addressLine1 || currentUser?.deliveryAddress) {
    const del = currentUser.deliveryAddress || {};
    baseAddresses.push({
      id: 1,
      label: 'Primary Delivery Location',
      name: currentUser.name || 'Wholesale Client',
      contactPerson: currentUser.contactPerson || currentUser.name || 'Authorized Receiver',
      phone: currentUser.mobile || '',
      addressLine: currentUser.address || currentUser.addressLine1 || del.addressLine1 || 'Main Yard',
      city: currentUser.city || del.city || 'Visakhapatnam',
      state: currentUser.state || del.state || 'Andhra Pradesh',
      pincode: currentUser.pincode || del.pincode || '530001',
      isDefault: true,
      isSavedFromApi: true
    });
  }

  try {
    const stored = localStorage.getItem(getCustomerAddressStorageKey(currentUser?.id));
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (_e) {
    // ignore
  }

  return baseAddresses;
}

export default function CustomerAddressesPage() {
  const { currentUser } = useAuth();
  const [addresses, setAddresses] = useState(() => resolveCustomerAddresses(currentUser));
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState(currentUser?.city || 'Visakhapatnam');
  const [newState, setNewState] = useState(currentUser?.state || 'Andhra Pradesh');
  const [newPin, setNewPin] = useState('');

  useEffect(() => {
    setAddresses(resolveCustomerAddresses(currentUser));
  }, [currentUser]);

  const persistAddresses = (nextList) => {
    setAddresses(nextList);
    try {
      localStorage.setItem(getCustomerAddressStorageKey(currentUser?.id), JSON.stringify(nextList));
    } catch (_e) {
      // ignore
    }
  };

  const handleAddNew = (e) => {
    e.preventDefault();
    if (!newAddress.trim()) return;
    const newEntry = {
      id: Date.now(),
      label: newLabel.trim() || 'Branch Warehouse',
      name: currentUser?.name || 'Wholesale Client',
      contactPerson: currentUser?.contactPerson || currentUser?.name || 'Store Manager',
      phone: currentUser?.mobile || '',
      addressLine: newAddress.trim(),
      city: newCity.trim() || 'Visakhapatnam',
      state: newState.trim() || 'Andhra Pradesh',
      pincode: newPin.trim() || '530001',
      isDefault: addresses.length === 0
    };
    persistAddresses([...addresses, newEntry]);
    setShowAddForm(false);
    setNewLabel('');
    setNewAddress('');
    setNewPin('');
  };

  const handleSetDefault = (id) => {
    const next = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    persistAddresses(next);
  };

  const handleRemove = (id) => {
    const remaining = addresses.filter((a) => a.id !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    persistAddresses(remaining);
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 pb-24 animate-fadeIn">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-900">
                Delivery &amp; Unloading Addresses
              </h1>
              <p className="text-xs text-slate-500">
                Manage your store, kitchen, or warehouse unloading locations for faster checkout
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Location</span>
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddNew} className="mb-5 p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
            <div className="font-bold text-slate-800">Add New Delivery / Unloading Location</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Outlet / Branch Name (e.g. Main Kitchen)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                placeholder="Pincode (e.g. 530001)"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                placeholder="City"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                placeholder="State"
                value={newState}
                onChange={(e) => setNewState(e.target.value)}
                className="p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <textarea
              required
              placeholder="Door No, Street, Landmark for truck driver"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-emerald-500"
              rows="2"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3.5 py-1.5 text-slate-600 hover:text-slate-900 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold cursor-pointer"
              >
                Save Address
              </button>
            </div>
          </form>
        )}

        {addresses.length === 0 ? (
          <div className="p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
            <MapPin className="w-9 h-9 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-700">No delivery addresses saved yet</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Click &quot;Add Location&quot; above to add your unloading yard or store address.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-4 rounded-2xl border transition-all relative ${
                  addr.isDefault
                    ? 'border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500/30'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-black uppercase text-emerald-800 tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                    {addr.label}
                  </span>
                  {addr.isDefault && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-3 h-3" />
                      Default
                    </span>
                  )}
                </div>

                <div className="mt-2.5 text-xs text-slate-700 font-medium leading-relaxed">
                  <p className="font-bold text-slate-900">{addr.name}</p>
                  <p>{addr.addressLine}</p>
                  <p>
                    {[addr.city, addr.state].filter(Boolean).join(', ')}
                    {addr.pincode ? ` - ${addr.pincode}` : ''}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Phone className="w-3 h-3 text-emerald-600" />
                    <span>{addr.contactPerson} ({addr.phone})</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(addr.id)}
                        className="text-emerald-700 hover:underline font-bold cursor-pointer"
                      >
                        Set Default
                      </button>
                    )}
                    {!addr.isSavedFromApi && (
                      <button
                        type="button"
                        onClick={() => handleRemove(addr.id)}
                        className="text-red-600 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 cursor-pointer"
                        title="Remove address"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
