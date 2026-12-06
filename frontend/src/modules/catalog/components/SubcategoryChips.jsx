import React from 'react';

export default function SubcategoryChips({ 
  subcategories = [], 
  selectedSubId, 
  onSelectSub 
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 px-1">
      {/* "All" Option */}
      <button
        onClick={() => onSelectSub(null)}
        className={`
          px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border
          ${selectedSubId === null
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
            : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-emerald-800'}
        `}
      >
        All Items
      </button>

      {/* Subcategory Pills */}
      {subcategories.map((sub) => {
        const isSelected = selectedSubId === sub.id;
        return (
          <button
            key={sub.id}
            onClick={() => onSelectSub(sub.id)}
            className={`
              px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border
              ${isSelected
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-emerald-800'}
            `}
          >
            {sub.name}
          </button>
        );
      })}
    </div>
  );
}
