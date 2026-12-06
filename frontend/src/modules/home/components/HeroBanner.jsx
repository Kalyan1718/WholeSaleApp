import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

export default function HeroBanner() {
  const [banners, setBanners] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    async function loadBanners() {
      try {
        const list = await api.getBanners();
        if (isMounted && list && list.length > 0) {
          setBanners(list);
        }
      } catch (err) {
        console.warn('Failed to load hero banners from API:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadBanners();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx(prev => (prev + 1) % banners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (loading) {
    return (
      <div className="w-full h-36 sm:h-44 bg-slate-200 animate-pulse rounded-2xl my-3" />
    );
  }

  if (banners.length === 0) {
    return null;
  }

  const banner = banners[currentIdx] || banners[0];

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIdx(prev => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIdx(prev => (prev + 1) % banners.length);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl shadow-md my-3 group">
      <div 
        onClick={() => navigate(banner.targetCategory ? `/category/${banner.targetCategory}` : '/category')}
        className={`w-full bg-gradient-to-r ${banner.bgGradient} text-white p-4 sm:p-6 md:p-8 min-h-[160px] sm:min-h-[190px] flex items-center justify-between cursor-pointer relative transition-all duration-500`}
      >
        {/* Background Image Overlay with subtle opacity */}
        {banner.image && (
          <div className="absolute inset-0 opacity-20 mix-blend-overlay">
            <img
              src={banner.image}
              alt={banner.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Content */}
        <div className="relative z-10 max-w-lg space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase text-emerald-100">
            <Sparkles className="w-3 h-3 text-emerald-300" />
            {banner.tag}
          </div>

          <h2 className="text-lg sm:text-2xl md:text-3xl font-black text-white leading-tight">
            {banner.title}
          </h2>

          <p className="text-xs sm:text-sm text-emerald-100 font-medium">
            {banner.subtitle}
          </p>

          <div className="pt-2">
            <span className="inline-block px-4 py-2 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl text-xs sm:text-sm font-black shadow-md transition-all">
              {banner.buttonText} →
            </span>
          </div>
        </div>

        {/* Visual Badge / Preview Image on large screens */}
        {banner.image && (
          <div className="hidden md:block relative z-10 w-44 h-36 rounded-xl overflow-hidden shadow-2xl border-2 border-white/30 rotate-2 group-hover:rotate-0 transition-transform">
            <img
              src={banner.image}
              alt={banner.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Prev / Next Carousel Controls */}
      {banners.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 cursor-pointer"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={handleNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 cursor-pointer"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Carousel Dots */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
            {banners.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIdx(idx);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === currentIdx ? 'w-6 bg-white' : 'w-2 bg-white/40'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
