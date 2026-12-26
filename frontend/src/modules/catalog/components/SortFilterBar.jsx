import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpDown, ChevronDown } from 'lucide-react';

export default function SortFilterBar({ sortBy, onSortChange }) {
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const barRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sortOptions = [
    { value: 'default', label: 'Default' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
    { value: 'discount', label: 'Highest Tier Discount' },
    { value: 'rating', label: 'Top Customer Rating' }
  ];

  const currentSortLabel = sortOptions.find(o => o.value === sortBy)?.label || 'Default';

  return (
    <div ref={barRef} className="flex items-center flex-wrap gap-2 py-1.5 px-1 relative z-30">
      {/* Sort By Dropdown */}
      <div className="relative shrink-0">
        <button
          onClick={() => setShowSortDropdown(!showSortDropdown)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-emerald-300 transition-colors shadow-2xs cursor-pointer"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-emerald-600" />
          <span>Sort by: <strong className="text-emerald-800">{currentSortLabel}</strong></span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${showSortDropdown ? 'rotate-180' : ''}`} />
        </button>

        {showSortDropdown && (
          <div className="absolute left-0 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-30">
            {sortOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onSortChange(opt.value);
                  setShowSortDropdown(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer ${
                  sortBy === opt.value
                    ? 'bg-emerald-50 text-emerald-800 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
