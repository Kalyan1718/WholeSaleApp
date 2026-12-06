import React, { useRef, useEffect } from 'react';

export default function CategoryRail({ categories, selectedCategoryId, onSelectCategory }) {
  const activeItemRef = useRef(null);

  // Smoothly scroll active category into view inside the rail when selected
  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedCategoryId]);

  return (
    <aside className="w-20 sm:w-28 md:w-36 shrink-0 bg-slate-50 border-r border-slate-200 overflow-y-auto thin-scrollbar overscroll-contain h-full pb-24 sm:pb-8">
      <div className="py-1.5 space-y-1">
        {categories.map((cat) => {
          const isSelected = cat.id === selectedCategoryId;
          return (
            <button
              key={cat.id}
              ref={isSelected ? activeItemRef : null}
              onClick={() => onSelectCategory(cat.id)}
              className={`
                w-full flex flex-col items-center justify-center p-2 sm:p-2.5 text-center transition-all cursor-pointer relative group
                ${isSelected 
                  ? 'bg-white text-emerald-950 font-bold border-l-4 border-emerald-600 shadow-2xs' 
                  : 'text-slate-600 hover:bg-white/80 hover:text-emerald-700'}
              `}
            >
              {/* Category Thumbnail / Icon */}
              <div className={`
                w-11 h-11 sm:w-13 sm:h-13 rounded-xl overflow-hidden mb-1 flex items-center justify-center transition-all shadow-2xs
                ${isSelected 
                  ? 'ring-2 ring-emerald-500 bg-emerald-50 scale-105' 
                  : 'bg-white group-hover:scale-102'}
              `}>
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      if (e.target.nextSibling) e.target.nextSibling.style.display = 'inline';
                    }}
                  />
                ) : null}
                <span className="text-xl" style={{ display: cat.image ? 'none' : 'inline' }}>
                  {cat.icon || '📦'}
                </span>
              </div>

              {/* Label */}
              <span className={`text-[10px] sm:text-xs leading-tight line-clamp-2 px-0.5 ${
                isSelected ? 'font-bold text-emerald-950' : 'font-medium'
              }`}>
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
