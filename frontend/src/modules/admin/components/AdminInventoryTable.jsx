import React, { useState } from 'react';
import { Warehouse, AlertTriangle, CheckCircle2, Search, Edit2, Check, X } from 'lucide-react';
import { api } from '../../../services/api';
import Pagination from '../../../components/common/Pagination';

export default function AdminInventoryTable({
  inventory = [],
  loading = false,
  initialFilter = 'All',
  onInventoryUpdated
}) {
  const [filter, setFilter] = useState(initialFilter);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [newQty, setNewQty] = useState('');
  const [saving, setSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const isLowStock = (item) => {
    const avail = Number(item.availableQty ?? item.quantityAvailable ?? 0);
    const threshold = Number(item.reorderLevel) || 50;
    return avail < threshold;
  };

  const filtered = inventory.filter((item) => {
    if (filter === 'Low Stock' && !isLowStock(item)) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.variantName || '').toLowerCase().includes(q) ||
      (item.sku || '').toLowerCase().includes(q) ||
      (item.warehouseName || '').toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedInventory = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const startEdit = (item) => {
    setEditingId(item.id);
    setNewQty(String(Number(item.availableQty ?? item.quantityAvailable ?? 0)));
  };

  const saveEdit = async (item) => {
    const targetQty = parseFloat(newQty);
    if (Number.isNaN(targetQty) || targetQty < 0) return;

    const currentQty = Number(item.availableQty ?? item.quantityAvailable ?? 0);
    const adjustment = targetQty - currentQty;

    setSaving(true);
    try {
      await api.adjustInventory({
        productVariantId: item.productVariantId,
        warehouseId: item.warehouseId || 1,
        adjustment
      });
      if (onInventoryUpdated) {
        await onInventoryUpdated();
      }
      setEditingId(null);
    } catch (err) {
      console.warn('Inventory adjustment failed:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden max-h-[calc(100dvh-84px)]">
      <div className="p-4 sm:p-5 pb-3 border-b border-slate-100 shrink-0 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Warehouse Inventory &amp; Stock Alerts
          </h3>
          <p className="text-xs text-slate-500">
            Live stock levels, reserved quantities, and reorder thresholds
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="flex gap-1.5 text-xs">
            {['All', 'Low Stock'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setFilter(tab);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  filter === tab
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:w-52">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search SKU or item..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400 font-semibold animate-pulse">
          Loading warehouse inventory from API...
        </div>
      ) : filtered.length === 0 ? (
        <div className="m-4 sm:m-5 p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Warehouse className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
          <p className="text-xs font-bold text-slate-600">
            {filter === 'Low Stock' ? 'No low-stock items right now' : 'No inventory records found'}
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-auto thin-scrollbar px-4 sm:px-5 pb-4">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50 shadow-[0_1px_0_0_#e2e8f0]">
              <tr className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3 bg-slate-50">Variant &amp; SKU</th>
                <th className="py-2.5 px-3 bg-slate-50">Warehouse</th>
                <th className="py-2.5 px-3 bg-slate-50">Available Qty</th>
                <th className="py-2.5 px-3 bg-slate-50">Reserved</th>
                <th className="py-2.5 px-3 bg-slate-50">Reorder Level</th>
                <th className="py-2.5 px-3 bg-slate-50">Status</th>
                <th className="py-2.5 px-3 bg-slate-50 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedInventory.map((item) => {
                const avail = Number(item.availableQty ?? item.quantityAvailable ?? 0);
                const reserved = Number(item.reservedQty || 0);
                const reorder = Number(item.reorderLevel) || 50;
                const low = isLowStock(item);
                const isEditing = editingId === item.id;

                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">
                        {item.variantName || `Variant #${item.productVariantId}`}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {item.sku || `VAR-${item.productVariantId}`}
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-600 font-medium">
                      {item.warehouseName || `Warehouse #${item.warehouseId || 1}`}
                    </td>

                    <td className="py-3 px-3">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          value={newQty}
                          onChange={(e) => setNewQty(e.target.value)}
                          className="w-20 p-1 border border-emerald-500 rounded bg-emerald-50/50 font-bold text-xs"
                        />
                      ) : (
                        <span className={`font-black ${low ? 'text-amber-700' : 'text-slate-900'}`}>
                          {avail} units
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-slate-600">
                      {reserved} units
                    </td>

                    <td className="py-3 px-3 text-slate-500">
                      {reorder} units
                    </td>

                    <td className="py-3 px-3">
                      {low ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                          <AlertTriangle className="w-3 h-3" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          Healthy
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => saveEdit(item)}
                            className="p-1 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                            title="Save Stock"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="p-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="p-1 rounded-md text-slate-400 hover:text-emerald-700 hover:bg-slate-100 cursor-pointer"
                          title="Adjust Stock"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <Pagination
          totalItems={filtered.length}
          currentPage={safePage}
          pageSize={pageSize}
          onPageChange={(page) => {
            setEditingId(null);
            setCurrentPage(page);
          }}
          onPageSizeChange={(size) => {
            setEditingId(null);
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      )}
    </div>
  );
}
