import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../../cart/context/CartContext';
import ProductCard from '../../catalog/components/ProductCard';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function WishlistView({ onOpenTiers }) {
  const { wishlistProducts } = useWishlist();
  const { addToCart } = useCart();

  const handleAddAllToCart = () => {
    wishlistProducts.forEach((p) => {
      addToCart(p, 1);
    });
  };

  return (
    <div className="max-w-4xl mx-auto my-4 space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              My List (Frequent Wholesale Re-orders)
            </h2>
            <p className="text-xs text-slate-500">
              {wishlistProducts.length} saved staples for quick restaurant replenishment
            </p>
          </div>
        </div>

        {wishlistProducts.length > 0 && (
          <button
            onClick={handleAddAllToCart}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-700/20 active:scale-95 transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add All {wishlistProducts.length} to Cart</span>
          </button>
        )}
      </div>

      {/* Products List / Grid */}
      {wishlistProducts.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center text-slate-400">
          <Heart className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-700">No staples saved in your list</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
            Tap the heart icon on any staple in the catalog to add it to your daily wholesale re-order list.
          </p>
          <Link
            to="/category"
            className="inline-block mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors"
          >
            Browse Wholesale Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {wishlistProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              layout="list"
              onOpenTiers={onOpenTiers}
            />
          ))}
        </div>
      )}
    </div>
  );
}
