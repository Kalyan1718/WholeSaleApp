import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import ProductCard from '../../catalog/components/ProductCard';

export default function DealSection({ category, products, onOpenTiers }) {
  const navigate = useNavigate();

  if (!products || products.length === 0) return null;

  return (
    <section className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-xs">
      {/* Category Header with Chevron (Matches Reference Image 2: Category Name with > arrow) */}
      <div 
        onClick={() => navigate(`/category/${category.id}`)}
        className="flex items-center justify-between cursor-pointer group mb-3 px-1"
      >
        <div className="flex items-center gap-2">
          <h2 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
            {category.name}
          </h2>
          <span className="text-xs text-slate-400 font-medium">
            ({products.length} items)
          </span>
        </div>

        <div className="w-7 h-7 rounded-full bg-slate-100 group-hover:bg-emerald-100 text-slate-600 group-hover:text-emerald-800 flex items-center justify-center transition-all">
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>

      {/* Horizontal Carousel of Product Cards (Matches Reference Image 2) */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 pt-1 px-1">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            layout="grid"
            onOpenTiers={onOpenTiers}
            onCardClick={() => navigate(`/category/${category.id}?productId=${product.id}`)}
          />
        ))}
      </div>
    </section>
  );
}
