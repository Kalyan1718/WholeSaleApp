import React, { useState, useEffect } from 'react';
import { api } from '../../../services/api';
import { Plus, Edit2, Check, Sparkles, Package } from 'lucide-react';

export default function ProductPricingManager() {
  const [productsList, setProductsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New product state
  const [newName, setNewName] = useState('');
  const [newUnit, setNewUnit] = useState('25 kg Bag');
  const [newPrice, setNewPrice] = useState('');

  const loadProducts = async () => {
    try {
      const prods = await api.getProducts();
      setProductsList(prods || []);
    } catch (err) {
      console.warn('Failed to load products from API:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const startEdit = (product) => {
    setEditingId(product.id);
    setEditPrice(product.price);
    setEditStock(product.stockCount || 500);
  };

  const saveEdit = async (id) => {
    const product = productsList.find(p => p.id === id);
    if (product && editStock !== '') {
      try {
        await api.adjustInventory({
          productVariantId: product.variantId || product.id,
          warehouseId: 1,
          adjustment: parseInt(editStock, 10) - (product.stockCount || 0)
        });
      } catch (e) {
        console.warn('Inventory adjustment via API failed:', e);
      }
    }

    setProductsList(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          price: parseFloat(editPrice) || p.price,
          stockCount: parseInt(editStock, 10) || p.stockCount
        };
      }
      return p;
    }));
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

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs my-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Catalog & Tiered Wholesale Pricing
          </h3>
          <p className="text-xs text-slate-500">
            Configure live mandi rates, bulk volume discount tiers, and warehouse inventory
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Wholesale Staple</span>
        </button>
      </div>

      {/* Products Table */}
      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400 font-semibold animate-pulse">
          Loading catalog from API...
        </div>
      ) : productsList.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Package className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
          <p className="text-xs font-bold text-slate-600">No products found in backend database</p>
        </div>
      ) : (
        <div className="overflow-x-auto thin-scrollbar">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Item Details</th>
                <th className="py-2.5 px-3">Pack Unit</th>
                <th className="py-2.5 px-3">Base Price</th>
                <th className="py-2.5 px-3">Tier Discount Rules</th>
                <th className="py-2.5 px-3">Warehouse Stock</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {productsList.map((p) => {
                const isEditing = editingId === p.id;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900 line-clamp-1">{p.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{p.sku || `SKU-${p.id}`}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-600 font-medium">
                      {p.unit}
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
                          ₹{p.price.toFixed(2)}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      {p.highlightTier ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {p.highlightTier}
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
                          (p.stockCount || 500) < 200 ? 'text-amber-600' : 'text-slate-700'
                        }`}>
                          {p.stockCount || 500} units
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right">
                      {isEditing ? (
                        <button
                          onClick={() => saveEdit(p.id)}
                          className="p-1 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                          title="Save Changes"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => startEdit(p)}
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
