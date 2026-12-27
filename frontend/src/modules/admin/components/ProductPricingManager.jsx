import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../../services/api';
import { Plus, Edit2, Check, Sparkles, Package, Upload, Download, AlertCircle, CheckCircle2, X } from 'lucide-react';
import Pagination from '../../../components/common/Pagination';

export default function ProductPricingManager({
  products: propProducts,
  loadingProducts: propLoading,
  inventory = [],
  onInventoryUpdated,
  onProductsUpdated
} = {}) {
  const usesExternalProducts = propProducts !== undefined;
  const [localProducts, setLocalProducts] = useState([]);
  const [localInventory, setLocalInventory] = useState([]);
  const [localLoading, setLocalLoading] = useState(!usesExternalProducts);
  const [priceOverrides, setPriceOverrides] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Excel import state
  const fileInputRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState('');

  // New product state
  const [newName, setNewName] = useState('');
  const [newUnit, setNewUnit] = useState('25 kg Bag');
  const [newPrice, setNewPrice] = useState('');

  const rawProducts = usesExternalProducts ? (propProducts || []) : localProducts;
  const variantRows = rawProducts.flatMap((p) => {
    const variants = Array.isArray(p.variants) && p.variants.length > 0 ? p.variants : [null];
    return variants.map((v, idx) => {
      const variantId = v?.id ?? p.variantId ?? p.id;
      const rowKey = `${p.id}-${variantId ?? idx}`;
      const basePrice = v?.basePrice != null ? Number(v.basePrice) : Number(p.price || 0);
      const price = priceOverrides[rowKey] != null ? priceOverrides[rowKey] : basePrice;
      const unit = v
        ? (v.variantName || (v.packSize ? `${v.packSize} ${v.unitSymbol || v.unitName || p.unitName || 'kg'}`.trim() : p.unit))
        : p.unit;
      const sku = v?.sku || p.sku || `SKU-${p.id}`;

      const rawTiers = Array.isArray(v?.tiers) && v.tiers.length > 0 ? v.tiers : (variants.length === 1 ? (p.tiers || []) : []);
      let highlightTier = null;
      if (rawTiers.length > 1) {
        const tier1 = rawTiers[1];
        const minQ = Number(tier1.minQty ?? tier1.minQuantity);
        const tierP = Number(tier1.price != null ? tier1.price : (tier1.tierPrice != null ? tier1.tierPrice : basePrice));
        if (!Number.isNaN(minQ) && !Number.isNaN(tierP)) {
          highlightTier = `${minQ}+ units @ ₹${tierP.toFixed(2)}`;
        }
      } else if (variants.length === 1) {
        highlightTier = p.highlightTier || null;
      }

      return {
        rowKey,
        id: p.id,
        variantId,
        name: p.name,
        image: p.image,
        sku,
        unit,
        price,
        highlightTier
      };
    });
  });
  const loading = usesExternalProducts ? Boolean(propLoading) : localLoading;
  const totalPages = Math.max(1, Math.ceil(variantRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = variantRows.slice((safePage - 1) * pageSize, safePage * pageSize);
  const effectiveInventory = inventory.length > 0 ? inventory : localInventory;

  const inventoryByVariantId = effectiveInventory.reduce((acc, item) => {
    const vid = item.productVariantId;
    if (vid == null) return acc;
    const avail = Number(item.availableQty ?? item.quantityAvailable ?? 0);
    const reorder = Number(item.reorderLevel) || 50;
    const existing = acc.get(vid);
    if (existing) {
      acc.set(vid, {
        availableQty: existing.availableQty + avail,
        warehouseId: existing.warehouseId,
        reorderLevel: existing.reorderLevel
      });
    } else {
      acc.set(vid, {
        availableQty: avail,
        warehouseId: item.warehouseId || 1,
        reorderLevel: reorder
      });
    }
    return acc;
  }, new Map());

  const getRowInventory = (row) => {
    const vid = row.variantId;
    const entry = vid != null ? inventoryByVariantId.get(vid) : null;
    return {
      variantId: vid || row.id,
      availableQty: entry ? entry.availableQty : 0,
      warehouseId: entry ? entry.warehouseId : 1,
      reorderLevel: entry ? entry.reorderLevel : 50
    };
  };

  const loadProducts = async () => {
    if (usesExternalProducts) {
      if (onProductsUpdated) {
        await onProductsUpdated();
      }
      return;
    }
    try {
      const [prods, inv] = await Promise.all([
        api.getProducts(),
        inventory.length === 0 ? api.getInventory() : Promise.resolve(null)
      ]);
      setLocalProducts(prods || []);
      if (inv) {
        setLocalInventory(inv || []);
      }
    } catch (err) {
      console.warn('Failed to load products from API:', err);
    } finally {
      setLocalLoading(false);
    }
  };

  useEffect(() => {
    if (usesExternalProducts) return;
    loadProducts();
  }, [usesExternalProducts]);

  const startEdit = (row) => {
    const inv = getRowInventory(row);
    setEditingId(row.rowKey);
    setEditPrice(row.price);
    setEditStock(String(inv.availableQty));
  };

  const saveEdit = async (rowKey) => {
    const row = variantRows.find((r) => r.rowKey === rowKey);
    if (row && editStock !== '') {
      const targetQty = parseFloat(editStock);
      const inv = getRowInventory(row);
      if (!Number.isNaN(targetQty) && targetQty >= 0) {
        const adjustment = targetQty - inv.availableQty;
        if (adjustment !== 0) {
          try {
            await api.adjustInventory({
              productVariantId: inv.variantId,
              warehouseId: inv.warehouseId,
              adjustment
            });
            if (onInventoryUpdated) {
              await onInventoryUpdated();
            } else {
              const refreshedInv = await api.getInventory();
              setLocalInventory(refreshedInv || []);
            }
            if (onProductsUpdated) {
              await onProductsUpdated();
            }
          } catch (e) {
            console.warn('Inventory adjustment via API failed:', e);
          }
        }
      }
    }

    const parsedPrice = parseFloat(editPrice);
    if (!Number.isNaN(parsedPrice)) {
      setPriceOverrides(prev => ({ ...prev, [rowKey]: parsedPrice }));
    }
    setEditingId(null);
  };

  const handleAddNewProduct = async (e) => {
    e.preventDefault();
    if (!newName || !newPrice) return;

    try {
      await api.createProduct({
        name: newName,
        productCode: `PRD-${Date.now().toString().slice(-6)}`,
        description: `Wholesale ${newName}`,
        categoryId: 10,
        brandId: 4,
        hsnCode: '0713',
        gstRate: 5.0,
        primaryImageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80',
        variants: [
          {
            variantName: `${newName} ${newUnit}`,
            sku: `SKU-${Date.now().toString().slice(-4)}`,
            packSize: 25.0,
            unitId: 6,
            mrp: parseFloat(newPrice) * 1.15,
            basePrice: parseFloat(newPrice),
            tiers: [
              { minQuantity: 1, maxQuantity: 3, tierPrice: parseFloat(newPrice) },
              { minQuantity: 4, maxQuantity: 9999, tierPrice: parseFloat(newPrice) * 0.95 }
            ]
          }
        ]
      });
      await loadProducts();
    } catch (err) {
      console.warn('Create product API failed:', err);
      // Reload from API
      await loadProducts();
    }

    setShowAddModal(false);
    setNewName('');
    setNewPrice('');
  };

  const handleExcelFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImporting(true);
    setImportError('');
    setImportResult(null);
    try {
      const result = await api.importProductsExcel(file);
      setImportResult(result);
      await Promise.all([
        loadProducts(),
        onInventoryUpdated ? onInventoryUpdated() : Promise.resolve()
      ]);
    } catch (err) {
      setImportError(err.message || 'Failed to upload Excel file');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden max-h-[calc(100dvh-84px)]">
      {/* Fixed Card Header (Title, Action Buttons & Import Status) */}
      <div className="p-4 sm:p-5 pb-3 border-b border-slate-100 shrink-0 bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Catalog & Tiered Wholesale Pricing
          </h3>
          <p className="text-xs text-slate-500">
            Configure live mandi rates, bulk volume discount tiers, and warehouse inventory
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleExcelFileChange}
            className="hidden"
          />

          <a
            href={api.getPriceListTemplateUrl()}
            download="Harini_Foods_Price_List.xlsx"
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Download Harini Foods Price List Excel"
          >
            <Download className="w-4 h-4" />
            <span>Price List Excel</span>
          </a>

          <button
            type="button"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{importing ? 'Uploading Excel...' : 'Upload Excel (.xlsx)'}</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Wholesale Staple</span>
          </button>
        </div>
      </div>

      {/* Excel Import Feedback Banner */}
      {importError && (
        <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="font-semibold">{importError}</span>
          </div>
          <button
            type="button"
            onClick={() => setImportError('')}
            className="text-red-400 hover:text-red-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {importResult && (
        <div className="mt-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Excel Imported: {importResult.rowsProcessed} rows processed — {importResult.productsCreated} products created, {importResult.productsUpdated} updated, {importResult.variantsCreated} variants created, {importResult.variantsUpdated} updated.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setImportResult(null)}
              className="text-emerald-500 hover:text-emerald-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {importResult.errors && importResult.errors.length > 0 && (
            <ul className="list-disc list-inside text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2 space-y-0.5 max-h-32 overflow-y-auto">
              {importResult.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      </div>

      {/* Scrollable Products Table with Sticky Column Header */}
      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400 font-semibold animate-pulse">
          Loading catalog from API...
        </div>
      ) : variantRows.length === 0 ? (
        <div className="m-4 sm:m-5 p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Package className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
          <p className="text-xs font-bold text-slate-600">No products found in backend database</p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-auto thin-scrollbar px-4 sm:px-5 pb-4">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50 shadow-[0_1px_0_0_#e2e8f0]">
              <tr className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3 bg-slate-50">Item Details</th>
                <th className="py-2.5 px-3 bg-slate-50">Pack Unit</th>
                <th className="py-2.5 px-3 bg-slate-50">Base Price</th>
                <th className="py-2.5 px-3 bg-slate-50">Tier Discount Rules</th>
                <th className="py-2.5 px-3 bg-slate-50">Warehouse Stock</th>
                <th className="py-2.5 px-3 bg-slate-50 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedRows.map((row) => {
                const isEditing = editingId === row.rowKey;
                const inv = getRowInventory(row);
                return (
                  <tr key={row.rowKey} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={row.image}
                          alt={row.name}
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900 line-clamp-1">{row.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{row.sku}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-600 font-medium">
                      {row.unit}
                    </td>

                    <td className="py-3 px-3">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-20 p-1 border border-emerald-500 rounded bg-emerald-50/50 font-bold text-xs"
                        />
                      ) : (
                        <span className="font-black text-slate-900">
                          ₹{row.price.toFixed(2)}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      {row.highlightTier ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {row.highlightTier}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">—</span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          className="w-16 p-1 border border-emerald-500 rounded bg-emerald-50/50 font-bold text-xs"
                        />
                      ) : (
                        <span className={`font-semibold ${
                          inv.availableQty < inv.reorderLevel ? 'text-amber-600' : 'text-slate-700'
                        }`}>
                          {inv.availableQty} units
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right">
                      {isEditing ? (
                        <button
                          onClick={() => saveEdit(row.rowKey)}
                          className="p-1 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                          title="Save Changes"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => startEdit(row)}
                          className="p-1 rounded-md text-slate-400 hover:text-emerald-700 hover:bg-slate-100 cursor-pointer"
                          title="Edit Price/Stock"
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

      {!loading && variantRows.length > 0 && (
        <Pagination
          totalItems={variantRows.length}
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

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Add New Wholesale Product</h3>
            <form onSubmit={handleAddNewProduct} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Product Name</label>
                <input
                  type="text"
                  placeholder="e.g. Masoor Dal Whole"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Pack Size / Unit</label>
                  <input
                    type="text"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Base Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="125.00"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-slate-600 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
