import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BatteryCharging,
  ChevronDown,
  GitCompare,
  Heart,
  HelpCircle,
  Home,
  LayoutGrid,
  MapPin,
  Menu,
  PackageSearch,
  Phone,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useCartStore } from '@/src/stores/useCartStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { formatINR } from '@/src/utils/formatters';

const POPULAR_SEARCHES = [
  'Amaron 35Ah Car Battery',
  'Luminous 150Ah Tall Tubular',
  'Exide Bike Battery',
  'Solar C10 Battery',
  'UPS 7Ah SMF',
];

export const StorefrontHeader: React.FC = () => {
  const navigate = useNavigate();
  const products = useCatalogueStore((s) => s.products);
  const categories = useCatalogueStore((s) => s.categories);
  const brands = useCatalogueStore((s) => s.brands);
  const serviceCities = useOperationsStore((s) => s.serviceCities);

  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const wishlistIds = useCartStore((s) => s.wishlistIds);
  const compareIds = useCartStore((s) => s.compareIds);
  const selectedCity = useCartStore((s) => s.selectedCity);
  const selectedPincode = useCartStore((s) => s.selectedPincode);
  const setLocation = useCartStore((s) => s.setLocation);
  const recentSearches = useCartStore((s) => s.recentSearches);
  const addRecentSearch = useCartStore((s) => s.addRecentSearch);

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [pincodeInput, setPincodeInput] = useState(selectedPincode);

  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.status === 'published' &&
          (p.name.toLowerCase().includes(q) ||
            p.brandName.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.categoryName.toLowerCase().includes(q) ||
            `${p.capacityAh}ah`.includes(q))
      )
      .slice(0, 6);
  }, [products, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    addRecentSearch(searchQuery.trim());
    setSearchFocused(false);
    setMobileSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleSelectPincode = (city: string, pincode: string) => {
    setLocation(city, pincode);
    setPincodeInput(pincode);
    setLocationModalOpen(false);
  };

  const handlePincodeLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedCity = serviceCities.find((c) => c.pincodes.includes(pincodeInput.trim()));
    if (matchedCity) {
      setLocation(matchedCity.city, pincodeInput.trim());
      setLocationModalOpen(false);
    } else if (/^\d{6}$/.test(pincodeInput.trim())) {
      setLocation('Custom Pincode', pincodeInput.trim());
      setLocationModalOpen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        {/* Top Utility Bar */}
        <div className="bg-[#0B1220] text-slate-200 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <a
                href={`tel:${BRAND_CONFIG.contact.supportPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 hover:text-white whitespace-nowrap shrink-0"
              >
                <Phone className="w-3.5 h-3.5 text-[#B9F227]" />
                <span>{BRAND_CONFIG.contact.supportPhone}</span>
              </a>
              <span className="hidden md:inline text-slate-500" aria-hidden="true">|</span>
              <Link
                to="/installation-services"
                className="hidden md:inline-flex items-center gap-1.5 hover:text-white whitespace-nowrap shrink-0"
              >
                <Wrench className="w-3.5 h-3.5 text-blue-400" />
                <span>Doorstep Installation & Old Battery Exchange</span>
              </Link>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap shrink-0"
              >
                <MapPin className="w-3.5 h-3.5 text-[#B9F227]" />
                <span>
                  {selectedCity} · {selectedPincode}
                </span>
              </button>
              <Link
                to="/track-order"
                className="hidden sm:inline-flex items-center gap-1 hover:text-white whitespace-nowrap shrink-0"
              >
                <PackageSearch className="w-3.5 h-3.5" />
                <span>Track Order</span>
              </Link>
              <Link
                to="/help-center"
                className="hidden sm:inline-flex items-center gap-1 hover:text-white whitespace-nowrap shrink-0"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Help</span>
              </Link>
              <Link
                to="/editor/login"
                className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-slate-200 hover:bg-slate-700 font-medium whitespace-nowrap shrink-0"
              >
                <span>Editor Portal</span>
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-[#B9F227] hover:bg-slate-700 font-medium whitespace-nowrap shrink-0"
              >
                <span>Admin Panel</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              <span className="w-9 h-9 rounded-lg bg-[#0B1220] text-[#B9F227] flex items-center justify-center">
                <BatteryCharging className="w-5 h-5" />
              </span>
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0B1220]">
                {BRAND_CONFIG.brandName}
              </span>
            </Link>
          </div>

          {/* Desktop Global Search with Autocomplete */}
          <div ref={searchRef} className="hidden md:block flex-1 max-w-xl relative">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search by battery name, Ah, brand, SKU, or car model..."
                aria-label="Search batteries"
                className="w-full pl-10 pr-20 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600 transition-colors"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-md bg-[#0B1220] text-white text-xs font-medium hover:bg-slate-800"
              >
                Search
              </button>
            </form>

            {searchFocused && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                {searchQuery.trim() ? (
                  <div className="p-2">
                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-500">
                      Matching Batteries ({searchSuggestions.length})
                    </div>
                    {searchSuggestions.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {searchSuggestions.map((prod) => (
                          <Link
                            key={prod.id}
                            to={`/product/${prod.slug}`}
                            onClick={() => {
                              addRecentSearch(prod.name);
                              setSearchFocused(false);
                            }}
                            className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-slate-50 rounded-lg"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-slate-900 truncate">{prod.name}</div>
                              <div className="text-xs text-slate-500">
                                {prod.brandName} · {prod.capacityAh}Ah · {prod.categoryName}
                              </div>
                            </div>
                            <span className="text-sm font-bold text-slate-900 tabular-nums shrink-0">
                              {formatINR(prod.sellingPrice)}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="px-3 py-4 text-sm text-slate-500">
                        No direct match found. Press Enter to search full catalogue or use{' '}
                        <Link
                          to="/battery-finder"
                          onClick={() => setSearchFocused(false)}
                          className="text-blue-600 font-medium underline"
                        >
                          Battery Finder
                        </Link>
                        .
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs font-semibold text-slate-500 mb-2">Recent Searches</div>
                      <ul className="space-y-1">
                        {recentSearches.map((term) => (
                          <li key={term}>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery(term);
                                setSearchFocused(false);
                                navigate(`/shop?q=${encodeURIComponent(term)}`);
                              }}
                              className="text-xs text-slate-700 hover:text-blue-600 py-1 block text-left"
                            >
                              {term}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500 mb-2">Popular Searches</div>
                      <ul className="space-y-1">
                        {POPULAR_SEARCHES.map((term) => (
                          <li key={term}>
                            <button
                              type="button"
                              onClick={() => {
                                addRecentSearch(term);
                                setSearchFocused(false);
                                navigate(`/shop?q=${encodeURIComponent(term)}`);
                              }}
                              className="text-xs text-slate-700 hover:text-blue-600 py-1 block text-left"
                            >
                              {term}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              to="/compare"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-slate-100 text-xs font-medium whitespace-nowrap"
              title="Compare Batteries"
            >
              <GitCompare className="w-4 h-4" />
              <span className="hidden lg:inline">Compare</span>
              {compareIds.length > 0 && (
                <span className="font-mono text-[11px] font-semibold text-blue-600">({compareIds.length})</span>
              )}
            </Link>

            <Link
              to="/account/wishlist"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-slate-100 text-xs font-medium whitespace-nowrap"
              title="Wishlist"
            >
              <Heart className="w-4 h-4" />
              <span className="hidden lg:inline">Wishlist</span>
              {wishlistIds.length > 0 && (
                <span className="font-mono text-[11px] font-semibold text-slate-900">({wishlistIds.length})</span>
              )}
            </Link>

            <Link
              to="/account"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-slate-100 text-xs font-medium whitespace-nowrap"
            >
              <User className="w-4 h-4" />
              <span className="hidden lg:inline">Account</span>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingCart className="w-4 h-4 text-[#B9F227]" />
              <span>Cart</span>
              <span className="font-mono tabular-nums">({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden px-4 pb-3 border-t border-slate-100 pt-2.5 bg-white">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search batteries, Ah, brand..."
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold"
              >
                Go
              </button>
            </form>
          </div>
        )}

        {/* Secondary Category Navigation Bar with Mega Menu */}
        <nav
          aria-label="Primary categories"
          className="hidden lg:block border-t border-slate-100 bg-white relative"
          onMouseLeave={() => setMegaMenuOpen(false)}
        >
          <div className="max-w-7xl mx-auto px-6 h-11 flex items-center justify-between gap-4">
            <div className="flex items-center gap-5 text-[13px] font-medium text-slate-700 overflow-x-auto no-scrollbar">
              <Link to="/" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                Home
              </Link>
              <button
                type="button"
                onMouseEnter={() => setMegaMenuOpen(true)}
                onClick={() => setMegaMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-slate-900 font-semibold hover:text-blue-600 whitespace-nowrap shrink-0"
              >
                <span>Shop Batteries</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <Link to="/batteries/car-batteries" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                Car Batteries
              </Link>
              <Link to="/batteries/bike-batteries" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                Bike Batteries
              </Link>
              <Link to="/batteries/inverter-batteries" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                Inverter
              </Link>
              <Link to="/batteries/ups-batteries" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                UPS
              </Link>
              <Link to="/batteries/truck-batteries" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                Commercial
              </Link>
              <Link to="/batteries/solar-batteries" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                Solar
              </Link>
              <Link to="/batteries/ev-batteries" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                EV
              </Link>
              <Link to="/brands" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                Brands
              </Link>
              <Link to="/offers" className="hover:text-blue-600 whitespace-nowrap shrink-0">
                Offers
              </Link>
            </div>

            <div className="flex items-center gap-4 text-[13px] font-medium shrink-0">
              <Link
                to="/custom-order"
                className="text-slate-900 font-semibold hover:text-blue-600 whitespace-nowrap"
              >
                Custom Order
              </Link>
              <Link
                to="/battery-finder"
                className="text-blue-600 font-semibold hover:text-blue-700 whitespace-nowrap"
              >
                Battery Finder
              </Link>
              <Link to="/battery-exchange" className="text-slate-600 hover:text-slate-900 whitespace-nowrap">
                Exchange
              </Link>
              <Link to="/about" className="text-slate-600 hover:text-slate-900 whitespace-nowrap">
                About
              </Link>
              <Link to="/contact" className="text-slate-600 hover:text-slate-900 whitespace-nowrap">
                Contact
              </Link>
            </div>
          </div>

          {/* Mega Menu Dropdown */}
          {megaMenuOpen && (
            <div className="absolute left-0 right-0 top-full bg-white border-b border-slate-200 shadow-xl z-40">
              <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-12 gap-6">
                <div className="col-span-6 grid grid-cols-2 gap-4">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/batteries/${cat.slug}`}
                      onClick={() => setMegaMenuOpen(false)}
                      className="p-3 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-slate-50 transition-colors"
                    >
                      <div className="text-sm font-semibold text-slate-900">{cat.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {cat.subcategories.slice(0, 2).join(' · ')}
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="col-span-3 border-l border-slate-100 pl-5">
                  <div className="text-xs font-semibold text-slate-500 mb-3">Popular Brands</div>
                  <div className="grid grid-cols-2 gap-2">
                    {brands.slice(0, 8).map((brand) => (
                      <Link
                        key={brand.id}
                        to={`/brands/${brand.slug}`}
                        onClick={() => setMegaMenuOpen(false)}
                        className="text-xs font-medium text-slate-700 hover:text-blue-600 py-1"
                      >
                        {brand.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="col-span-3 bg-[#0B1220] text-white rounded-xl p-5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-[#B9F227]">Smart Compatibility</span>
                    <h4 className="text-base font-bold leading-snug">
                      Not sure which Ah or DIN size fits your vehicle?
                    </h4>
                    <p className="text-xs text-slate-300">
                      Select your make, model, fuel type & variant in 10 seconds.
                    </p>
                  </div>
                  <Link
                    to="/battery-finder"
                    onClick={() => setMegaMenuOpen(false)}
                    className="mt-4 inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#B9F227] text-[#0B1220] text-xs font-bold hover:brightness-95"
                  >
                    Launch Battery Finder
                  </Link>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-[#0B1220] text-white">
              <span className="font-bold text-base">{BRAND_CONFIG.brandName}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close mobile menu"
                className="p-1.5 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-5 flex-1">
              <div className="space-y-1">
                <div className="px-2 text-xs font-semibold text-slate-500 mb-1">Explore</div>
                {[
                  [
                    'Home',
                    '/',
                  ],
                  ['Shop All Batteries', '/shop'],
                  ['Custom Battery Order', '/custom-order'],
                  ['Advanced Battery Finder', '/battery-finder'],
                  ['Old Battery Exchange', '/battery-exchange'],
                  ['Installation Services', '/installation-services'],
                  ['Compare Batteries', '/compare'],
                  ['Offers & Coupons', '/offers'],
                  ['Track Order', '/track-order'],
                ].map(([label, to]) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
                  >
                    {label}
                  </Link>
                ))}
              </div>

              <div className="space-y-1 border-t border-slate-100 pt-4">
                <div className="px-2 text-xs font-semibold text-slate-500 mb-1">Categories</div>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/batteries/${cat.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-100"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>

              <div className="space-y-1 border-t border-slate-100 pt-4">
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  Customer Dashboard
                </Link>
                <Link
                  to="/editor/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  Editor Workspace Portal
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-blue-700 hover:bg-blue-50"
                >
                  Admin & Genmax Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Location & Pincode Selector Modal */}
      {locationModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Select delivery city and pincode"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Select Delivery Location</h3>
                <p className="text-xs text-slate-500">
                  Check demonstration same-day delivery & doorstep installation slots.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePincodeLookup} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit pincode (e.g. 380054)"
                className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-lg font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0B1220] text-white text-sm font-semibold hover:bg-slate-800"
              >
                Apply
              </button>
            </form>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">Popular Demonstration Service Cities</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {serviceCities.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => handleSelectPincode(city.city, city.pincodes[0])}
                    className={`p-2.5 rounded-lg border text-left transition-colors ${
                      selectedCity === city.city
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="text-xs font-semibold">{city.city}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{city.pincodes[0]}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 grid grid-cols-5 h-14 text-[11px] font-medium text-slate-600"
      >
        <Link to="/" className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-600">
          <Home className="w-4 h-4" />
          <span>Home</span>
        </Link>
        <Link to="/categories" className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-600">
          <LayoutGrid className="w-4 h-4" />
          <span>Categories</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileSearchOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-600"
        >
          <Search className="w-4 h-4" />
          <span>Search</span>
        </button>
        <Link to="/account/wishlist" className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-600">
          <Heart className="w-4 h-4" />
          <span>Wishlist ({wishlistIds.length})</span>
        </Link>
        <Link to="/account" className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-600">
          <ShieldCheck className="w-4 h-4" />
          <span>Account</span>
        </Link>
      </nav>
    </>
  );
};
