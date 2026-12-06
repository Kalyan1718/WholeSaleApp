import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Share2, Search, Package } from 'lucide-react';
import { api } from '../services/api';
import CategoryRail from '../modules/catalog/components/CategoryRail';
import SubcategoryChips from '../modules/catalog/components/SubcategoryChips';
import SortFilterBar from '../modules/catalog/components/SortFilterBar';
import ProductCard from '../modules/catalog/components/ProductCard';

export default function CategoryCatalogPage({ onOpenTiers }) {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';

  const [categories, setCategories] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Active category: If categoryId in URL, use it; else fallback to first loaded category
  const activeCatId = categoryId ? Number(categoryId) : (categories[0]?.id || null);
  const currentCategory = categories.find(c => c.id === activeCatId) || categories[0] || { name: 'Catalog', subcategories: [] };

  const [selectedSubId, setSelectedSubId] = useState(null);
  const [sortBy, setSortBy] = useState('default');
  const [productType, setProductType] = useState('all');
  const [localSearch, setLocalSearch] = useState(queryParam);
  const [showSearchInput, setShowSearchInput] = useState(!!queryParam);

  // Fetch Categories on Mount
  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const catList = await api.getCategories();
        if (isMounted) {
          setCategories(catList || []);
          // If no categoryId was in route, automatically navigate or set active
          if (!categoryId && catList && catList.length > 0) {
            navigate(`/category/${catList[0].id}`, { replace: true });
          }
        }
      } catch (err) {
        console.warn('Failed to load categories from API:', err);
      } finally {
        if (isMounted) setLoadingCategories(false);
      }
    }
    loadCategories();
    return () => { isMounted = false; };
  }, [categoryId, navigate]);

  // Fetch Products whenever active category or localSearch changes
  useEffect(() => {
    if (!activeCatId && !localSearch) return;

    let isMounted = true;
    async function loadCategoryProducts() {
      setLoadingProducts(true);
      try {
        const prods = await api.getProducts(activeCatId, localSearch);
        if (isMounted) {
          setProductsList(prods || []);
        }
      } catch (err) {
        console.warn('Failed to load products from API:', err);
      } finally {
        if (isMounted) setLoadingProducts(false);
      }
    }
    loadCategoryProducts();
    return () => { isMounted = false; };
  }, [activeCatId, localSearch]);

  const productsContainerRef = useRef(null);

  // Reset subcategory and scroll products to top when category changes
  useEffect(() => {
    setSelectedSubId(null);
    if (productsContainerRef.current) {
      productsContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeCatId]);

  // Scroll products to top when subcategory changes
  useEffect(() => {
    if (productsContainerRef.current) {
      productsContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedSubId]);

  // Filter products by category, subcategory, search, and type
  const activeSubIds = new Set([activeCatId, ...(currentCategory.subcategories || []).map(s => s.id)]);
  let products = productsList.filter(p => 
    !activeCatId || 
    activeSubIds.has(p.categoryId) || 
    (p.parentCategoryId != null && activeSubIds.has(p.parentCategoryId)) ||
    !p.categoryId
  );

  if (selectedSubId) {
    products = products.filter(p => p.categoryId === selectedSubId || p.subcategoryId === selectedSubId);
  }

  if (localSearch) {
    const q = localSearch.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.subName?.toLowerCase().includes(q)
    );
  }

  // Sort products
  if (sortBy === 'price_low') {
    products = [...products].sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price_high') {
    products = [...products].sort((a, b) => b.price - a.price);
  } else if (sortBy === 'discount') {
    products = [...products].sort((a, b) => (b.highlightTier ? 1 : 0) - (a.highlightTier ? 1 : 0));
  } else if (sortBy === 'rating') {
    products = [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${currentCategory.name} - Harini Foods Wholesale`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Wholesale category link copied to clipboard!');
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full max-w-7xl mx-auto bg-slate-50 overflow-hidden">
      {/* 1. Category View Header */}
      <div className="shrink-0 z-30 bg-white border-b border-slate-200 px-3 py-2 sm:py-2.5 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/')}
            className="p-1 rounded-full text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
            {currentCategory.name}
          </h1>
        </div>

        {/* Share & Search Icons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleShare}
            className="p-2 rounded-full text-slate-600 hover:text-emerald-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Share Category Price List"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowSearchInput(!showSearchInput)}
            className="p-2 rounded-full text-slate-600 hover:text-emerald-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Search in Category"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Optional In-Category Search Box */}
      {showSearchInput && (
        <div className="shrink-0 p-3 bg-white border-b border-slate-200 animate-fadeIn">
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={`Search ${currentCategory.name}...`}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-emerald-500"
            autoFocus
          />
        </div>
      )}

      {/* Main 2-Column Split Layout */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Fixed Category Rail */}
        {loadingCategories ? (
          <aside className="w-20 sm:w-28 md:w-36 shrink-0 bg-slate-50 border-r border-slate-200 p-2 space-y-3 h-full overflow-y-auto">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex flex-col items-center space-y-1">
                <div className="w-12 h-12 bg-slate-200/80 animate-pulse rounded-xl" />
                <div className="w-10 h-2 bg-slate-200/80 animate-pulse rounded" />
              </div>
            ))}
          </aside>
        ) : (
          <CategoryRail
            categories={categories}
            selectedCategoryId={activeCatId}
            onSelectCategory={(id) => navigate(`/category/${id}`)}
          />
        )}

        {/* Right Scrollable Products Panel */}
        <main 
          ref={productsContainerRef}
          className="flex-1 min-w-0 h-full overflow-y-auto p-2 sm:p-4 space-y-2.5 pb-24 sm:pb-12 thin-scrollbar overscroll-contain"
        >
          {/* Top Subcategory Chips */}
          {currentCategory.subcategories && currentCategory.subcategories.length > 0 && (
            <SubcategoryChips
              subcategories={currentCategory.subcategories}
              selectedSubId={selectedSubId}
              onSelectSub={setSelectedSubId}
            />
          )}

          {/* Sort & Filter Bar */}
          <SortFilterBar
            sortBy={sortBy}
            onSortChange={setSortBy}
            productType={productType}
            onProductTypeChange={setProductType}
            onOpenFilterModal={() => {}}
          />

          {/* Section Divider Header */}
          <div className="py-2 flex items-center justify-center gap-3">
            <div className="h-px bg-slate-300 flex-1 max-w-[80px]" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {currentCategory.name}
            </span>
            <div className="h-px bg-slate-300 flex-1 max-w-[80px]" />
          </div>

          {/* Products List */}
          {loadingProducts ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-48 bg-slate-200 animate-pulse rounded" />
                    <div className="h-3 w-20 bg-slate-100 animate-pulse rounded" />
                    <div className="h-5 w-24 bg-slate-200 animate-pulse rounded mt-3" />
                  </div>
                  <div className="w-24 h-24 bg-slate-100 animate-pulse rounded-xl shrink-0" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-400">
              <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No products match this subcategory</p>
              <button
                onClick={() => { setSelectedSubId(null); setLocalSearch(''); }}
                className="mt-3 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-emerald-700 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  layout="list"
                  onOpenTiers={onOpenTiers}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
