import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function CategoryGrid({ categories = [] }) {
  const navigate = useNavigate();

  if (!categories || categories.length === 0) {
    return (
      <section className="my-4 bg-white rounded-2xl p-3 sm:p-5 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-3.5">
          <div className="h-4 w-40 bg-slate-200 animate-pulse rounded" />
          <div className="h-4 w-16 bg-slate-200 animate-pulse rounded" />
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2.5 sm:gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex flex-col items-center p-1 space-y-2">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-100 animate-pulse" />
              <div className="w-12 h-2.5 bg-slate-200 animate-pulse rounded" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="my-4 bg-white rounded-2xl p-3 sm:p-5 border border-slate-200/80 shadow-xs">
      {/* Section Title */}
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
            Shop by Categories
          </h2>
          <p className="text-xs text-slate-500">
            Select a department to view wholesale price lists
          </p>
        </div>

        <button
          onClick={() => navigate(categories[0]?.id ? `/category/${categories[0].id}` : '/category')}
          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5 cursor-pointer"
        >
          <span>View All</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Grid: 4 columns on mobile, 6 on tablet, 8 on desktop */}
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2.5 sm:gap-4">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => navigate(`/category/${cat.id}`)}
            className="flex flex-col items-center group cursor-pointer text-center p-1 rounded-xl hover:bg-slate-50 transition-colors"
          >
            {/* Category Image Box */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-50/50 p-1.5 flex items-center justify-center border border-emerald-100/80 group-hover:border-emerald-400 group-hover:scale-105 transition-all shadow-xs overflow-hidden mb-1.5">
              {cat.image ? (
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover rounded-xl"
                  loading="lazy"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextSibling) e.target.nextSibling.style.display = 'inline';
                  }}
                />
              ) : null}
              <span className="text-2xl" style={{ display: cat.image ? 'none' : 'inline' }}>
                {cat.icon || '📦'}
              </span>
            </div>

            {/* Category Name */}
            <span className="text-[11px] sm:text-xs font-bold text-slate-800 group-hover:text-emerald-800 leading-tight line-clamp-2">
              {cat.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
