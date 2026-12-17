import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Product } from '@/src/types';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { SEOHead } from '@/src/components/common/SEOHead';
import { ProductCard } from '@/src/components/ecommerce/ProductCard';
import { QuickViewModal } from '@/src/components/ecommerce/QuickViewModal';
import { calculateDiscountPct, formatINR } from '@/src/utils/formatters';

type SortOption =
  | 'relevance'
  | 'popularity'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'newest'
  | 'best_selling'
  | 'discount_desc';

export const ShopPage: React.FC = () => {
  const { categorySlug, brandSlug } = useParams<{ categorySlug?: string; brandSlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const products = useCatalogueStore((s) => s.products);
  const categories = useCatalogueStore((s) => s.categories);
  const brands = useCatalogueStore((s) => s.brands);
  const manufacturers = useCatalogueStore((s) => s.vehicleManufacturers);
  const vehicleModels = useCatalogueStore((s) => s.vehicleModels);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  // Filters
  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(categorySlug || searchParams.get('category') || 'all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    if (brandSlug) {
      const matched = brands.find((b) => b.slug === brandSlug);
      return matched ? [matched.id] : [];
    }
    return [];
  });
  const [maxPrice, setMaxPrice] = useState<number>(100000);
  const [capacityBucket, setCapacityBucket] = useState<string>('all');
  const [voltageFilter, setVoltageFilter] = useState<string>('all');
  const [techFilter, setTechFilter] = useState<string>('all');
  const [vehicleMfg, setVehicleMfg] = useState<string>('all');
  const [vehicleModel, setVehicleModel] = useState<string>('all');
  const [minWarranty, setMinWarranty] = useState<number>(0);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [exchangeOnly, setExchangeOnly] = useState(false);
  const [installationOnly, setInstallationOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popularity');

  useEffect(() => {
    if (categorySlug) {
      setSelectedCategory(categorySlug);
      setSelectedSubcategory('all');
    } else if (!searchParams.get('category')) {
      setSelectedCategory('all');
    }
    if (brandSlug) {
      const found = brands.find((b) => b.slug === brandSlug);
      setSelectedBrands(found ? [found.id] : []);
    } else {
      setSelectedBrands([]);
    }
    setPage(1);
  }, [categorySlug, brandSlug, brands, searchParams]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearchText(q);
  }, [searchParams]);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const activeBrandObj = brandSlug ? brands.find((b) => b.slug === brandSlug) : undefined;

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === 'published'),
    [products]
  );

  const technologies = useMemo(
    () => Array.from(new Set(publishedProducts.map((p) => p.batteryTechnology))).slice(0, 10),
    [publishedProducts]
  );

  const filteredModelsForMfg = useMemo(() => {
    if (vehicleMfg === 'all') return vehicleModels;
    return vehicleModels.filter((m) => m.manufacturerName === vehicleMfg);
  }, [vehicleModels, vehicleMfg]);

  const filteredProducts = useMemo(() => {
    let list = publishedProducts.filter((p) => {
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
      if (selectedSubcategory !== 'all' && p.subcategory !== selectedSubcategory) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brandId)) return false;
      if (p.sellingPrice > maxPrice) return false;
      if (capacityBucket === 'under-20' && p.capacityAh >= 20) return false;
      if (capacityBucket === '20-75' && (p.capacityAh < 20 || p.capacityAh > 75)) return false;
      if (capacityBucket === '76-150' && (p.capacityAh < 76 || p.capacityAh > 150)) return false;
      if (capacityBucket === 'above-150' && p.capacityAh <= 150) return false;
      if (voltageFilter !== 'all' && p.voltage !== Number(voltageFilter)) return false;
      if (techFilter !== 'all' && p.batteryTechnology !== techFilter) return false;
      if (minWarranty > 0 && p.totalWarrantyMonths < minWarranty) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (exchangeOnly && !p.exchangeAvailable) return false;
      if (installationOnly && !p.installationAvailable) return false;

      if (vehicleMfg !== 'all') {
        const hasVeh = p.compatibleVehicles.some(
          (v) =>
            v.manufacturer === vehicleMfg &&
            (vehicleModel === 'all' || v.model === vehicleModel)
        );
        if (!hasVeh) return false;
      }

      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        const hay = `${p.name} ${p.brandName} ${p.sku} ${p.modelNumber} ${p.categoryName} ${p.capacityAh}ah`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price_asc':
        list = [...list].sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case 'price_desc':
        list = [...list].sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case 'rating_desc':
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        list = [...list].sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
        break;
      case 'best_selling':
      case 'popularity':
        list = [...list].sort((a, b) => b.salesCount - a.salesCount);
        break;
      case 'discount_desc':
        list = [...list].sort(
          (a, b) => calculateDiscountPct(b.mrp, b.sellingPrice) - calculateDiscountPct(a.mrp, a.sellingPrice)
        );
        break;
      default:
        break;
    }

    return list;
  }, [
    publishedProducts,
    selectedCategory,
    selectedSubcategory,
    selectedBrands,
    maxPrice,
    capacityBucket,
    voltageFilter,
    techFilter,
    minWarranty,
    minRating,
    inStockOnly,
    exchangeOnly,
    installationOnly,
    vehicleMfg,
    vehicleModel,
    searchText,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const paginatedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  const toggleBrand = (brandId: string) => {
    setPage(1);
    setSelectedBrands((prev) =>
      prev.includes(brandId) ? prev.filter((b) => b !== brandId) : [...prev, brandId]
    );
  };

  const clearAllFilters = () => {
    setSearchText('');
    setSelectedCategory(categorySlug || 'all');
    setSelectedSubcategory('all');
    setSelectedBrands(activeBrandObj ? [activeBrandObj.id] : []);
    setMaxPrice(100000);
    setCapacityBucket('all');
    setVoltageFilter('all');
    setTechFilter('all');
    setVehicleMfg('all');
    setVehicleModel('all');
    setMinWarranty(0);
    setMinRating(0);
    setInStockOnly(false);
    setExchangeOnly(false);
    setInstallationOnly(false);
    setSearchParams({});
    setPage(1);
  };

  const simulateFilterFeedback = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 120);
  };

  const activeFilterChips: { label: string; onClear: () => void }[] = [];
  if (selectedCategory !== 'all' && !categorySlug) {
    activeFilterChips.push({
      label: `Category: ${activeCategoryObj?.name || selectedCategory}`,
      onClear: () => setSelectedCategory('all'),
    });
  }
  if (selectedSubcategory !== 'all') {
    activeFilterChips.push({
      label: selectedSubcategory,
      onClear: () => setSelectedSubcategory('all'),
    });
  }
  selectedBrands.forEach((bId) => {
    if (activeBrandObj?.id === bId) return;
    const bName = brands.find((b) => b.id === bId)?.name || bId;
    activeFilterChips.push({ label: `Brand: ${bName}`, onClear: () => toggleBrand(bId) });
  });
  if (maxPrice < 100000) {
    activeFilterChips.push({ label: `Max ${formatINR(maxPrice)}`, onClear: () => setMaxPrice(100000) });
  }
  if (capacityBucket !== 'all') {
    activeFilterChips.push({ label: `Capacity: ${capacityBucket}`, onClear: () => setCapacityBucket('all') });
  }
  if (voltageFilter !== 'all') {
    activeFilterChips.push({ label: `${voltageFilter}V`, onClear: () => setVoltageFilter('all') });
  }
  if (vehicleMfg !== 'all') {
    activeFilterChips.push({
      label: `${vehicleMfg}${vehicleModel !== 'all' ? ` ${vehicleModel}` : ''}`,
      onClear: () => {
        setVehicleMfg('all');
        setVehicleModel('all');
      },
    });
  }
  if (inStockOnly) activeFilterChips.push({ label: 'In Stock Only', onClear: () => setInStockOnly(false) });
  if (exchangeOnly) activeFilterChips.push({ label: 'Exchange Eligible', onClear: () => setExchangeOnly(false) });
  if (installationOnly) activeFilterChips.push({ label: 'Installation Included', onClear: () => setInstallationOnly(false) });

  const pageTitle = activeCategoryObj
    ? activeCategoryObj.name
    : activeBrandObj
      ? `${activeBrandObj.name} Batteries`
      : 'Shop All Batteries';

  const filterSidebarContent = (
    <div className="space-y-6 text-sm">
      {/* Category */}
      <div>
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">Category</h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedSubcategory('all');
              setPage(1);
            }}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium ${
              selectedCategory === 'all' ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.slug);
                setSelectedSubcategory('all');
                setPage(1);
                simulateFilterFeedback();
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                selectedCategory === cat.slug
                  ? 'bg-brand-50 text-brand-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Subcategory */}
      {activeCategoryObj && (
        <div className="pt-4 border-t border-slate-200">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">Subcategory</h3>
          <select
            value={selectedSubcategory}
            onChange={(e) => {
              setSelectedSubcategory(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Subcategories</option>
            {activeCategoryObj.subcategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Brand */}
      <div className="pt-4 border-t border-slate-200">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">Brand</h3>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {brands.map((brand) => (
            <label key={brand.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer py-0.5">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand.id)}
                onChange={() => toggleBrand(brand.id)}
                className="rounded border-slate-300 text-brand-600"
              />
              <span>{brand.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-4 border-t border-slate-200 space-y-2">
        <div className="flex justify-between text-xs">
          <span className="font-bold text-slate-900 uppercase tracking-wider">Max Price</span>
          <span className="font-mono font-semibold text-brand-700">{formatINR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={100000}
          step={1000}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          className="w-full accent-brand-600"
        />
      </div>

      {/* Capacity & Voltage */}
      <div className="pt-4 border-t border-slate-200 space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
            Capacity (Ah)
          </label>
          <select
            value={capacityBucket}
            onChange={(e) => {
              setCapacityBucket(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Capacities</option>
            <option value="under-20">Under 20Ah (Bike / Small UPS)</option>
            <option value="20-75">20Ah – 75Ah (Car / SUV / UPS)</option>
            <option value="76-150">76Ah – 150Ah (Inverter / Truck / Solar)</option>
            <option value="above-150">Above 150Ah (Jumbo / Industrial)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
            Voltage
          </label>
          <select
            value={voltageFilter}
            onChange={(e) => {
              setVoltageFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Voltages</option>
            <option value="12">12V</option>
            <option value="24">24V</option>
            <option value="48">48V</option>
            <option value="60">60V</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
            Technology
          </label>
          <select
            value={techFilter}
            onChange={(e) => {
              setTechFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Technologies</option>
            {technologies.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Vehicle Filter */}
      <div className="pt-4 border-t border-slate-200 space-y-2.5">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Vehicle Compatibility</h3>
        <select
          value={vehicleMfg}
          onChange={(e) => {
            setVehicleMfg(e.target.value);
            setVehicleModel('all');
            setPage(1);
          }}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value="all">All Manufacturers</option>
          {manufacturers.map((m) => (
            <option key={m.id} value={m.name}>
              {m.name}
            </option>
          ))}
        </select>

        {vehicleMfg !== 'all' && (
          <select
            value={vehicleModel}
            onChange={(e) => {
              setVehicleModel(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Models</option>
            {filteredModelsForMfg.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Warranty, Rating & Toggles */}
      <div className="pt-4 border-t border-slate-200 space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
            Minimum Warranty
          </label>
          <select
            value={minWarranty}
            onChange={(e) => setMinWarranty(Number(e.target.value))}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value={0}>Any Warranty</option>
            <option value={24}>24+ Months</option>
            <option value={36}>36+ Months</option>
            <option value={48}>48+ Months</option>
            <option value={60}>60+ Months</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
            Customer Rating
          </label>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value={0}>All Ratings</option>
            <option value={4.5}>4.5★ & above</option>
            <option value={4.7}>4.7★ & above</option>
          </select>
        </div>

        <div className="space-y-2 pt-1">
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded border-slate-300 text-brand-600"
            />
            In Stock Only
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={exchangeOnly}
              onChange={(e) => setExchangeOnly(e.target.checked)}
              className="rounded border-slate-300 text-brand-600"
            />
            Old Battery Exchange Available
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={installationOnly}
              onChange={(e) => setInstallationOnly(e.target.checked)}
              className="rounded border-slate-300 text-brand-600"
            />
            Doorstep Installation Eligible
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <SEOHead
        title={pageTitle}
        description={activeCategoryObj?.description || activeBrandObj?.description || 'Browse genuine automotive, inverter, solar, UPS, and EV batteries.'}
        canonical={categorySlug ? `/batteries/${categorySlug}` : brandSlug ? `/brands/${brandSlug}` : '/shop'}
      />

      {/* Page Header */}
      <div className="shop-intro mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{pageTitle}</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {activeCategoryObj?.description ||
              activeBrandObj?.description ||
              'Explore genuine OEM batteries across automotive, home inverter, solar, UPS, commercial, and EV segments.'}
          </p>
        </div>
        <div className="text-xs text-slate-500 tabular-nums shrink-0">
          Showing <strong className="text-slate-900">{filteredProducts.length}</strong> batteries
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sticky top-28 max-h-[calc(100dvh-165px)] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </span>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Clear All
              </button>
            </div>
            {filterSidebarContent}
          </div>
        </aside>

        {/* Main Listing Area */}
        <div className="lg:col-span-9 space-y-5">
          {/* Toolbar */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:flex-1 sm:min-w-[200px]">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex shrink-0 items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800"
              >
                <Filter className="w-3.5 h-3.5" />
                Filters
              </button>
              <div className="relative flex-1 min-w-0 max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Search within results" placeholder="Search within results..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="flex-1 sm:flex-none px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-medium"
              >
                <option value="popularity">Sort: Popularity</option>
                <option value="relevance">Sort: Relevance</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Highest Rated</option>
                <option value="newest">New Arrivals</option>
                <option value="best_selling">Best Selling</option>
                <option value="discount_desc">Highest Discount</option>
              </select>

              <div className="inline-flex border border-slate-200 rounded-lg p-0.5 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded-md ${
                    viewMode === 'grid' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-1.5 rounded-md ${
                    viewMode === 'list' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeFilterChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onClear}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-200/70 hover:bg-slate-200 text-xs font-medium text-slate-800"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-brand-600 hover:underline ml-1"
              >
                Reset all
              </button>
            </div>
          )}

          {/* Product Grid / List */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 h-80 animate-pulse space-y-3">
                  <div className="h-44 bg-slate-100 rounded-lg" />
                  <div className="h-4 bg-slate-100 rounded w-3/4" />
                  <div className="h-4 bg-slate-100 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <h3 className="text-lg font-bold text-slate-900">No batteries match your current filters</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Clear one or more filters or reset all criteria to view our complete catalogue.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-5 py-2.5 rounded-lg bg-brand-lime text-brand-dark text-sm font-semibold"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
                  : 'space-y-4'
              }
            >
              {paginatedProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  viewMode={viewMode}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <span className="text-xs text-slate-500 tabular-nums">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium disabled:opacity-40"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="font-bold text-slate-900">Filter Batteries</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebarContent}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-2.5 rounded-lg bg-brand-lime text-brand-dark text-sm font-semibold"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
