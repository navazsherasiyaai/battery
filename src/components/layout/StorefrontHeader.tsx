import { BrandLogo } from '@/src/components/common/BrandLogo';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgePercent,
  ChevronDown,
  GitCompare,
  Heart,
  PhoneCall,
  Home,
  LayoutGrid,
  MapPin,
  Menu,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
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
  const menuTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const route = useLocation();
  useEffect(() => {
    setSearchFocused(false);
    setMobileSearchOpen(false);
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
    setLocationModalOpen(false);
  }, [route]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeMobileNavigation = () => {
      setMobileMenuOpen(false);
      setMobileSearchOpen(false);
    };
    desktop.addEventListener('change', closeMobileNavigation);
    return () => desktop.removeEventListener('change', closeMobileNavigation);
  }, []);

  useEffect(() => {
    function dismiss(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      if (mobileMenuOpen) menuTrigger.current?.focus({ preventScroll: true });
      setSearchFocused(false);
      setMegaMenuOpen(false);
      setMobileMenuOpen(false);
      setMobileSearchOpen(false);
      setLocationModalOpen(false);
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (mobileSearchOpen) searchRef.current?.querySelector("input")?.focus();
  }, [mobileSearchOpen]);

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
      <header
        className="store-header sticky top-0 z-40 text-white"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMegaMenuOpen(false);
        }}
      >
        <div className="header-main frame">
          <Link to="/" className="header-logo">
            <BrandLogo />
          </Link>
          <button
            title={selectedCity + ' · ' + selectedPincode}
            className="delivery-button hidden lg:flex"
            type="button"
            onClick={() => setLocationModalOpen(true)}
          >
            <MapPin size={19} />
            <span>
              <small>Deliver to</small>
              {selectedCity}
            </span>
            <ChevronDown size={14} />
          </button>
          <div
            ref={searchRef}
            className={'global-search ' + (mobileSearchOpen ? 'is-open' : '')}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setSearchFocused(false);
            }}
          >
            <form onSubmit={handleSearchSubmit} role="search">
              <input
                type="search"
                value={searchQuery}
                onFocus={() => {
                  setSearchFocused(true);
                  setMegaMenuOpen(false);
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search by battery, brand, Ah or SKU"
                aria-label="Search batteries"
              />
              <button type="submit" aria-label="Submit search">
                <Search size={21} />
              </button>
            </form>

            {searchFocused && (
              <div className="search-results text-ink absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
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
                          className="text-brand-600 font-medium underline"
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
                              className="text-xs text-slate-700 hover:text-brand-600 py-1 block text-left"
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
                              className="text-xs text-slate-700 hover:text-brand-600 py-1 block text-left"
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

          <div className="store-tools">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className="md:hidden"
            >
              <Search />
            </button>
            <Link
              to="/compare"
              className="hidden sm:flex"
              title="Compare batteries"
              aria-label="Compare batteries"
            >
              <GitCompare />
              {compareIds.length > 0 && <b>{compareIds.length}</b>}
            </Link>
            <Link to="/account/wishlist" className="hidden sm:flex" title="Wishlist" aria-label="Wishlist">
              <Heart />
              {wishlistIds.length > 0 && <b>{wishlistIds.length}</b>}
            </Link>
            <Link to="/account" aria-label="Account">
              <User />
              <span className="hidden xl:inline">Account</span>
            </Link>
            <button type="button" onClick={openDrawer} aria-label={'Cart (' + cartCount + ')'}>
              <ShoppingCart />
              <b>{cartCount}</b>
            </button>
          </div>
          <button
            ref={menuTrigger}
            type="button"
            onClick={() => {
              setMobileSearchOpen(false);
              setSearchFocused(false);
              setMobileMenuOpen(true);
            }}
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
            aria-expanded={mobileMenuOpen}
            className="grid h-11 w-9 place-items-center lg:hidden"
          >
            <Menu size={23} />
          </button>
        </div>

        <nav
          aria-label="Primary categories"
          className="hidden lg:block store-navigation relative"
          onMouseLeave={() => setMegaMenuOpen(false)}
        >
          <div
            className="frame nav-row"
            onPointerOver={(e) => {
              if ((e.target as Element).closest('a')) setMegaMenuOpen(false);
            }}
          >
            <NavLink to="/">Home</NavLink>
            <button
              type="button"
              className={
                route.pathname === '/shop' || route.pathname.startsWith('/batteries/')
                  ? 'text-brand-lime'
                  : ''
              }
              aria-expanded={megaMenuOpen}
              onMouseEnter={() => {
                if (matchMedia('(hover: hover)').matches) setMegaMenuOpen(true);
              }}
              onClick={(e) =>
                setMegaMenuOpen((v) => (e.detail === 0 || matchMedia('(hover: none)').matches ? !v : true))
              }
            >
              Shop Batteries <ChevronDown size={15} />
            </button>
            <NavLink to="/brands">Brands</NavLink>
            <NavLink to="/battery-finder">Battery Finder</NavLink>
            <NavLink to="/battery-exchange">Exchange</NavLink>
            <NavLink to="/custom-order">Custom Order</NavLink>
            <NavLink to="/offers">
              <BadgePercent size={17} />
              Offers
            </NavLink>
            <NavLink to="/track-order" className="ml-auto">
              <PackageSearch size={17} />
              Track Order
            </NavLink>
            <a className="call-store" href={'tel:' + BRAND_CONFIG.contact.supportPhone.replace(/\s+/g, '')}>
              <PhoneCall size={16} />
              {BRAND_CONFIG.contact.supportPhone}
            </a>
          </div>
          {/* Mega Menu Dropdown */}
          {megaMenuOpen && (
            <div className="mega-menu text-ink absolute left-0 right-0 top-full bg-white border-b border-slate-200 shadow-xl z-40">
              <div className="frame pt-5 flex gap-6 text-sm font-semibold text-brand-600">
                <Link to="/shop">Shop all batteries →</Link>
                <Link to="/categories">All categories →</Link>
              </div>
              <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-12 gap-6">
                <div className="col-span-6 grid grid-cols-2 gap-4">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/batteries/${cat.slug}`}
                      onClick={() => setMegaMenuOpen(false)}
                      className="p-3 rounded-xl border border-slate-100 hover:border-brand-200 hover:bg-slate-50 transition-colors"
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
                        className="text-xs font-medium text-slate-700 hover:text-brand-600 py-1"
                      >
                        {brand.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="col-span-3 bg-brand-dark text-white rounded-xl p-5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-brand-lime">Smart Compatibility</span>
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
                    className="mt-4 inline-flex items-center justify-center px-4 py-2 rounded-lg bg-brand-lime text-brand-dark text-xs font-bold hover:brightness-95"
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
        <div role="dialog" aria-modal="true" aria-label="Mobile menu" className="fixed inset-0 z-50 lg:hidden flex justify-end overflow-hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="mobile-panel relative z-10 w-80 max-w-[90%] bg-white h-full flex flex-col overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-brand-dark text-white">
              <BrandLogo />
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  menuTrigger.current?.focus({ preventScroll: true });
                }}
                autoFocus aria-label="Close mobile menu"
                className="shrink-0 p-1.5 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-5 flex-1">
              <button
                className="flex items-center gap-2 text-sm font-semibold p-2 text-brand-600"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLocationModalOpen(true);
                }}
              >
                <MapPin size={17} />
                {selectedCity} · {selectedPincode}
                <ChevronDown size={15} />
              </button>
              <div className="space-y-1">
                <div className="px-2 text-xs font-semibold text-slate-500 mb-1">Explore</div>
                {[
                  ['Home', '/'],
                  ['Shop All Batteries', '/shop'],
                  ['Custom Battery Order', '/custom-order'],
                  ['Advanced Battery Finder', '/battery-finder'],
                  ['Old Battery Exchange', '/battery-exchange'],
                  ['Installation Services', '/installation-services'],
                  ['Compare Batteries', '/compare'],
                  ['Offers & Coupons', '/offers'],
                  ['Track Order', '/track-order'],
                  ['All Brands', '/brands'],
                  ['About us', '/about'],
                  ['Contact us', '/contact'],
                  ['Help Center', '/help-center'],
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
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-brand-700 hover:bg-brand-50"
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
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Select Delivery Location</h3>
                <p className="text-xs text-slate-500">
                  Check demonstration same-day delivery & doorstep installation slots.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close location selector"
                onClick={() => setLocationModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePincodeLookup} className="flex gap-2">
              <input
                type="text"
                aria-label="Delivery pincode"
                inputMode="numeric"
                required
                pattern="[0-9]{6}"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit pincode (e.g. 380054)"
                className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-lg font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-brand-lime text-brand-dark text-sm font-semibold hover:bg-lime-hover"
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
                        ? 'border-brand-600 bg-brand-50 text-brand-800'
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
        className="mobile-quick lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 grid grid-cols-5 h-14 text-[11px] font-medium text-slate-600"
      >
        <Link to="/" className="flex flex-col items-center justify-center gap-0.5 hover:text-brand-600">
          <Home className="w-4 h-4" />
          <span>Home</span>
        </Link>
        <Link
          to="/categories"
          className="flex flex-col items-center justify-center gap-0.5 hover:text-brand-600"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Categories</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileSearchOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 hover:text-brand-600"
        >
          <Search className="w-4 h-4" />
          <span>Search</span>
        </button>
        <Link
          to="/account/wishlist"
          className="flex flex-col items-center justify-center gap-0.5 hover:text-brand-600"
        >
          <Heart className="w-4 h-4" />
          <span>Wishlist{wishlistIds.length ? ' (' + wishlistIds.length + ')' : ''}</span>
        </Link>
        <Link
          to="/account"
          className="flex flex-col items-center justify-center gap-0.5 hover:text-brand-600"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Account</span>
        </Link>
      </nav>
    </>
  );
};
