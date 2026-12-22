import React, { useState, useEffect } from 'react';
import HeroBanner from '../modules/home/components/HeroBanner';
import CategoryGrid from '../modules/home/components/CategoryGrid';
import DealSection from '../modules/home/components/DealSection';
import { api } from '../services/api';
import { Package } from 'lucide-react';

export default function HomePage({ onOpenTiers }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Categories & Products purely from Backend API
  useEffect(() => {
    let isMounted = true;
    async function loadHomeData() {
      try {
        const [catList, prodList] = await Promise.all([
          api.getCategories(),
          api.getProducts()
        ]);
        if (isMounted) {
          setCategories(catList || []);
          setProducts(prodList || []);
        }
      } catch (err) {
        console.warn('Error loading home data from API:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadHomeData();
    return () => { isMounted = false; };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-2 pb-[73px] sm:pb-4 space-y-4">
      {/* 1. Hero Promotional Banner Carousel (Dynamic from API) */}
      <HeroBanner />

      {/* 2. "Shop by Categories" Grid (Dynamic from API) */}
      <CategoryGrid categories={categories} />

      {/* 3. Deal Sections: Render horizontal product cards for each category from API */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
              <div className="h-5 w-48 bg-slate-200 animate-pulse rounded" />
              <div className="flex gap-3 overflow-hidden">
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="w-40 h-52 bg-slate-100 animate-pulse rounded-2xl shrink-0" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-slate-200/80 text-center">
          <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-700">No categories found</h3>
          <p className="text-xs text-slate-400 mt-1">Please ensure the backend API is running to load wholesale inventory.</p>
        </div>
      ) : (
        categories.map((cat) => {
          const subIds = new Set([cat.id, ...(cat.subcategories || []).map(s => s.id)]);
          const catProducts = products.filter(p => 
            subIds.has(p.categoryId) || 
            (p.parentCategoryId != null && subIds.has(p.parentCategoryId))
          );
          if (catProducts.length === 0) return null;

          return (
            <DealSection
              key={cat.id}
              category={cat}
              products={catProducts}
              onOpenTiers={onOpenTiers}
            />
          );
        })
      )}
    </div>
  );
}
