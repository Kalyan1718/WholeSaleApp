import React from 'react';

export default function BrandTitle({ size = 'md', inverted = false, className = '' }) {
  const config = {
    sm: {
      title: 'text-[22px]',
      sub: 'text-[6px]',
      gap: 'gap-1',
      mt: 'mt-0.5'
    },
    md: {
      title: 'text-[26px] sm:text-[30px]',
      sub: 'text-[7px] sm:text-[8px]',
      gap: 'gap-1',
      mt: 'mt-0.5'
    },
    lg: {
      title: 'text-[36px] sm:text-[42px]',
      sub: 'text-[9.5px] sm:text-[11px]',
      gap: 'gap-1.5',
      mt: 'mt-1'
    }
  };

  const c = config[size] || config.md;

  return (
    <span
      aria-label="HMART by HARINI FOODS"
      className={`inline-grid grid-cols-1 w-fit leading-none select-none ${className}`}
    >
      <span
        className={`block text-center font-black italic tracking-normal leading-none whitespace-nowrap ${c.title}`}
        style={{ fontFamily: "'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif", fontKerning: 'normal' }}
      >
        <span className="text-orange-500">H</span><span className={inverted ? 'text-white' : 'text-emerald-800'}>MART</span>
      </span>

      <span className={`flex items-center ${c.gap} ${c.mt} w-full`}>
        <span className="h-[1.5px] flex-1 bg-orange-500 rounded-full" />
        <span
          className={`italic font-extrabold tracking-tight whitespace-nowrap leading-none ${c.sub} ${
            inverted ? 'text-white/95' : 'text-emerald-800'
          }`}
        >
          by HARINI FOODS
        </span>
        <span className="h-[1.5px] flex-1 bg-orange-500 rounded-full" />
      </span>
    </span>
  );
}
