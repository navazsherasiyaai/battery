import React, { useEffect, useMemo, useState } from 'react';
import { configureProduct, today, quoteShipping } from '@/src/utils/commerce';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  GitCompare,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  Minus,
  PhoneCall,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Wrench,
  X,
  ZoomIn,
} from 'lucide-react';
import { toast } from 'sonner';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useCartStore } from '@/src/stores/useCartStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { SEOHead } from '@/src/components/common/SEOHead';
import { BatteryArtwork, isProductImage } from '@/src/components/common/BatteryArtwork';
import { ProductCard } from '@/src/components/ecommerce/ProductCard';
import { ExchangeCalculatorWidget } from '@/src/components/ecommerce/ExchangeCalculatorWidget';
import { calculateDiscountPct, formatDate, formatINR } from '@/src/utils/formatters';

type TabKey =
  | 'description'
  | 'specs'
  | 'compatibility'
  | 'warranty'
  | 'delivery'
  | 'returns'
  | 'reviews'
  | 'faqs';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const products = useCatalogueStore((s) => s.products);
  const manufacturers = useCatalogueStore((s) => s.vehicleManufacturers);
  const models = useCatalogueStore((s) => s.vehicleModels);

  const addToCart = useCartStore((s) => s.addToCart);
  const wishlistIds = useCartStore((s) => s.wishlistIds);
  const compareIds = useCartStore((s) => s.compareIds);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const toggleCompare = useCartStore((s) => s.toggleCompare);
  const recordRecentlyViewed = useCartStore((s) => s.recordRecentlyViewed);
  const recentlyViewedIds = useCartStore((s) => s.recentlyViewedIds);
  const selectedPincode = useCartStore((s) => s.selectedPincode);

  const serviceCities = useOperationsStore((s) => s.serviceCities);
  const zones=useEcosystemStore(s=>s.deliveryZones);
  const city=useCartStore(s=>s.selectedCity);
  const reviews = useOperationsStore((s) => s.reviews);
  const faqs = useOperationsStore((s) => s.faqs);

  const base = products.find(p => p.slug === slug && p.status === 'published');
  const [option, setOption] = useState('');
  const product = base && configureProduct(base, option);

  const [selectedThumb, setSelectedThumb] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [withExchange, setWithExchange] = useState(true);
  const [includeInstallation, setIncludeInstallation] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express' | 'store_pickup'>('standard');
  const [installDate, setInstallDate] = useState(today(1));
  const [installSlot, setInstallSlot] = useState('10:00 AM – 01:00 PM');
  const [pincodeInput, setPincodeInput] = useState(selectedPincode);
  const [pincodeResult, setPincodeResult] = useState<string>('');
  const [activeTab, setActiveTab] = useState<TabKey>('description');
  const [expertModalOpen, setExpertModalOpen] = useState(false);
  const [expertPhone, setExpertPhone] = useState('');

  // Compatibility checker
  const [compatMfg, setCompatMfg] = useState('Maruti Suzuki');
  const [compatModel, setCompatModel] = useState('Swift');
  const [compatChecked, setCompatChecked] = useState<null | boolean>(null);

  useEffect(() => {
    if (product?.id) {
      setOption('');
      recordRecentlyViewed(product.id);
      setWithExchange(product.exchangeAvailable);
      setIncludeInstallation(product.installationAvailable);
      setSelectedThumb(0);
      setCompatChecked(null);
    }
  }, [product?.id, recordRecentlyViewed]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Battery Not Found</h1>
        <Link to="/shop" className="inline-block px-5 py-2.5 rounded-lg bg-brand-lime text-brand-dark text-sm font-semibold">
          Back to Shop
        </Link>
      </div>
    );
  }

  const effectiveExchange = product.exchangeAvailable && withExchange;
  const effectiveInstall = product.installationAvailable && includeInstallation;
  const activeUnitPrice = effectiveExchange ? product.priceWithExchange : product.sellingPrice;
  const gallery = Array.from(new Set([product.featuredImage,...(product.galleryImages ?? [])].filter(isProductImage)));
  const discountPct = calculateDiscountPct(product.mrp, product.sellingPrice);
  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const matchedCity = serviceCities.find((c) => c.pincodes.includes(pincodeInput.trim()));
  const shipping = quoteShipping(matchedCity?.city||city,activeUnitPrice*quantity,zones,serviceCities);

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincodeInput.trim())) {
      setPincodeResult('Enter a valid 6-digit Indian pincode.');
      return;
    }
    if (matchedCity && shipping.available) {
      useCartStore.getState().setLocation(matchedCity.city,pincodeInput.trim());
      setPincodeResult(
        `Demo Delivery Available in ${matchedCity.city}, ${matchedCity.state}: ${matchedCity.standardDeliveryEta} · Installation Available.`
      );
    } else {
      setPincodeResult(
        'Delivery coverage unconfirmed. Check your city at checkout or select pickup.'
      );
    }
  };

  const handleCheckCompatibility = () => {
    if (product.compatibleVehicles.length === 0) {
      setCompatChecked(false);
      return;
    }
    const found = product.compatibleVehicles.some(
      (v) => v.manufacturer === compatMfg && v.model === compatModel
    );
    setCompatChecked(found);
  };

  const relatedProducts = products
    .filter((p) => p.status === 'published' && p.id !== product.id && p.categorySlug === product.categorySlug)
    .slice(0, 4);

  const recentlyViewed = products
    .filter((p) => recentlyViewedIds.includes(p.id) && p.id !== product.id)
    .slice(0, 4);

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const whatsappText = encodeURIComponent(
    `Hello ${BRAND_CONFIG.brandName}, I would like fitment assistance for ${product.name} (SKU: ${product.sku}).`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <SEOHead
        title={product.metaTitle || product.name}
        description={product.metaDescription || product.shortDescription}
        canonical={`/product/${product.slug}`}
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            sku: product.sku,
            brand: { '@type': 'Brand', name: product.brandName },
            description: product.shortDescription,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: product.sellingPrice,
              availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
              { '@type': 'ListItem', position: 2, name: product.categoryName, item: `/batteries/${product.categorySlug}` },
              { '@type': 'ListItem', position: 3, name: product.name },
            ],
          },
        ]}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-slate-900">Home</Link>
        <span>/</span>
        <Link to={`/batteries/${product.categorySlug}`} className="hover:text-slate-900">
          {product.categoryName}
        </Link>
        <span>/</span>
        <Link to={`/brands/${product.brandName.toLowerCase().replace(/\s+/g, '-')}`} className="hover:text-slate-900">
          {product.brandName}
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Split Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Gallery */}
        <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-28">
          <div className="relative bg-white border border-slate-200 rounded-2xl p-4 overflow-hidden">
            <div className={`transition-transform duration-300 ${zoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in'}`} onClick={() => setZoomed((z) => !z)}>
              <BatteryArtwork
                product={product}
                src={gallery[selectedThumb]}
                brandName={product.brandName}
                categorySlug={product.categorySlug}
                capacityAh={product.capacityAh}
                voltage={product.voltage}
                modelNumber={product.modelNumber}
                className="h-80 sm:h-96"
              />
            </div>

            {!gallery.length && selectedThumb > 0 && <p className="text-sm text-center font-semibold bg-slate-100 rounded-lg p-3 relative">{selectedThumb===1 ? [product.dimensions.length, product.dimensions.width, product.dimensions.height].join(" × ")+" mm" : product.totalWarrantyMonths+" months · "+product.batteryTechnology}</p>}
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label="Toggle image zoom"
                className="p-2 rounded-lg bg-white/95 border border-slate-200 text-slate-600 hover:text-slate-900 shadow-xs"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                aria-label="Full screen preview"
                className="p-2 rounded-lg bg-white/95 border border-slate-200 text-slate-600 hover:text-slate-900 shadow-xs"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {(gallery.length ? gallery.map((_,i)=>'Photo '+(i+1)) : ['Overview', 'Dimensions', 'Warranty & Tech']).map((label, idx) => (
              <button
                key={label}
                type="button"
                aria-pressed={selectedThumb === idx}
                onClick={() => { setSelectedThumb(idx); setZoomed(false); }}
                className={`p-2 rounded-xl border text-center transition-colors ${
                  selectedThumb === idx ? 'border-brand-600 bg-brand-50/50' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                {!gallery.length && idx > 0 ? (
                  <div className="h-16 mb-1 grid place-items-center text-brand-600">
                    {idx === 1 ? <Ruler size={30} /> : <ShieldCheck size={30} />}
                  </div>
                ) : <BatteryArtwork
                  product={product}
                  src={gallery[idx]}
                  brandName={product.brandName}
                  categorySlug={product.categorySlug}
                  capacityAh={product.capacityAh}
                  voltage={product.voltage}
                  compact
                  className="h-16 mb-1"
                />}
                <span className="text-[11px] font-medium text-slate-700">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Purchase & Spec Configuration */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-100 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                {product.brandName} · Model <span className="font-mono text-slate-800">{product.modelNumber}</span> · SKU <span className="font-mono text-slate-800">{product.sku}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-slate-800 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)} ({product.reviewCount} demo reviews)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {product.name}
            </h1>

            <p className="text-sm text-slate-600">{product.shortDescription}</p>
            {!!base?.options?.length && <label className="block text-xs font-semibold">Configuration
              <select value={option} onChange={e=>setOption(e.target.value)} className="block w-full p-3 mt-2 rounded-xl bg-white border border-slate-300 text-sm">
                <option value="">Standard · {formatINR(base.sellingPrice)}</option>
                {base.options.map(o=><option key={o.label} value={o.label}>{o.label} · {formatINR(o.price)}</option>)}
              </select>
            </label>}

            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              <span className={product.stock > 0 ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>
                {product.stock > 0 ? `In Stock (${product.stock} units across hubs)` : 'Out of Stock'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600">{product.totalWarrantyMonths} Months Warranty ({product.freeReplacementMonths}M Free)</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600">HSN {product.hsnCode}</span>
            </div>
          </div>

          {/* Exchange & Pricing Selection */}
          <div className="space-y-4">
            <div className="tabular-nums flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900">{formatINR(activeUnitPrice)}</span>
              <span className="text-base text-slate-400 line-through">{formatINR(product.mrp)}</span>
              {discountPct > 0 && (
                <span className="text-sm font-bold text-emerald-700">{discountPct}% off MRP</span>
              )}
              <span className="text-xs text-slate-500">Inclusive of {product.gstPercentage}% GST</span>
            </div>

            {product.exchangeAvailable && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Select Purchase Option
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setWithExchange(true)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      withExchange ? 'border-brand-600 bg-brand-50/70' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        <RefreshCw className="w-4 h-4 text-brand-600" />
                        With Old Battery Exchange
                      </span>
                      <span className="text-sm font-extrabold text-brand-700 tabular-nums">
                        {formatINR(product.priceWithExchange)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Includes estimated {formatINR(product.exchangeDiscount)} trade-in discount (subject to inspection).
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWithExchange(false)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      !withExchange ? 'border-brand-600 bg-brand-50/70' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">Without Old Battery Exchange</span>
                      <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatINR(product.sellingPrice)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Keep your existing battery; pay standard selling price.
                    </p>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Core Tech Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs tabular-nums">
            <div>
              <div className="text-slate-500">Capacity / Voltage</div>
              <div className="font-bold text-slate-900 mt-0.5 font-mono">{product.capacityAh}Ah · {product.voltage}V</div>
            </div>
            <div>
              <div className="text-slate-500">Dimensions (L×W×H)</div>
              <div className="font-bold text-slate-900 mt-0.5 font-mono">
                {product.dimensions.length}×{product.dimensions.width}×{product.dimensions.height} mm
              </div>
            </div>
            <div>
              <div className="text-slate-500">Weight / Terminal</div>
              <div className="font-bold text-slate-900 mt-0.5">{product.weightKg} kg · {product.terminalPosition}</div>
            </div>
            <div>
              <div className="text-slate-500">Technology</div>
              <div className="font-bold text-slate-900 mt-0.5 truncate">{product.batteryTechnology}</div>
            </div>
          </div>

          {/* Delivery & Installation Checker */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <MapPin className="w-4 h-4 text-brand-600" />
                Delivery & Doorstep Installation Check (Demo)
              </div>
              <form onSubmit={handlePincodeCheck} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincodeInput}
                  onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Pincode"
                  className="w-28 px-3 py-1.5 text-xs border border-slate-300 rounded-lg font-mono"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                >
                  Check
                </button>
              </form>
            </div>
            {pincodeResult && <p className="text-xs text-brand-700 font-medium">{pincodeResult}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                ['standard', 'Standard Delivery',formatINR(shipping.standard)],
                ['express', 'Express Delivery',formatINR(shipping.express)],
                ['store_pickup', 'Store Pickup', 'Free'],
              ].map(([key, title, price]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDeliveryMethod(key as 'standard' | 'express' | 'store_pickup')}
                  className={`p-2.5 rounded-lg border text-left ${
                    deliveryMethod === key ? 'border-brand-600 bg-brand-50/50' : 'border-slate-200'
                  }`}
                >
                  <div className="font-semibold text-slate-900">{title}</div>
                  <div className="text-slate-500 mt-0.5">{price}</div>
                </button>
              ))}
            </div>

            {product.installationAvailable && (
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <Wrench className="w-4 h-4 text-brand-600" />
                    Include Doorstep Installation & Alternator Voltage Check
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="text-xs font-bold tabular-nums">+{formatINR(product.installationCharge)}</span>
                    <input
                      type="checkbox"
                      checked={includeInstallation}
                      onChange={(e) => setIncludeInstallation(e.target.checked)}
                      className="rounded border-slate-300 text-brand-600"
                    />
                  </span>
                </label>

                {includeInstallation && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Preferred Installation Date
                      </label>
                      <input
                        type="date"
                        value={installDate}
                        onChange={(e) => setInstallDate(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Preferred Time Slot
                      </label>
                      <select
                        value={installSlot}
                        onChange={(e) => setInstallSlot(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option>09:00 AM – 12:00 PM</option>
                        <option>10:00 AM – 01:00 PM</option>
                        <option>02:00 PM – 05:00 PM</option>
                        <option>05:00 PM – 08:00 PM</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Purchase CTA Row */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-slate-300 rounded-xl bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-slate-600 hover:text-slate-900"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="p-3 text-slate-600 hover:text-slate-900"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  addToCart(product, {
                    quantity,
                    withExchange: effectiveExchange,
                    includeInstallation: effectiveInstall,
                    installationDate: installDate,
                    deliveryMethod,
                    installationSlot: installSlot,
                  });
                  toast.success(`Added ${quantity} × ${product.name} to cart`);
                }}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-dark text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-50"
              >
                <ShoppingCart className="w-4 h-4 text-brand-lime" />
                Add to Cart
              </button>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  addToCart(product, {
                    quantity,
                    withExchange: effectiveExchange,
                    includeInstallation: effectiveInstall,
                    installationDate: installDate,
                    deliveryMethod,
                    installationSlot: installSlot,
                    openDrawer: false,
                  });
                  navigate('/checkout');
                }}
                className="flex-1 min-w-[140px] px-6 py-3.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold hover:bg-lime-hover disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product.id);
                  toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border ${
                  isWishlisted ? 'border-red-200 bg-red-50 text-red-600' : 'border-slate-200 text-slate-700'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
              </button>

              <button
                type="button"
                onClick={() => {
                  const res = toggleCompare(product.id);
                  if (!res.ok) toast.error(res.message);
                  else toast.success(res.message);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border ${
                  isCompared ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-700'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5" />
                {isCompared ? 'In Compare List' : 'Compare Battery'}
              </button>

              <button
                type="button"
                onClick={() => setExpertModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                <PhoneCall className="w-3.5 h-3.5 text-brand-600" />
                Request Expert Assistance
              </button>

              <a
                href={`https://wa.me/${BRAND_CONFIG.contact.whatsappNumber}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Inquiry
              </a>
            </div>
          </div>

          {/* Quick Vehicle Compatibility Checker */}
          {product.compatibleVehicles.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="text-xs font-bold text-slate-900">Quick Vehicle Compatibility Checker</div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={compatMfg}
                  onChange={(e) => {
                    const nextMfg = e.target.value;
                    setCompatMfg(nextMfg);
                    const firstMod = models.find((m) => m.manufacturerName === nextMfg)?.name || '';
                    setCompatModel(firstMod);
                    setCompatChecked(null);
                  }}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {manufacturers.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <select
                  value={compatModel}
                  onChange={(e) => {
                    setCompatModel(e.target.value);
                    setCompatChecked(null);
                  }}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {models
                    .filter((m) => m.manufacturerName === compatMfg)
                    .map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  onClick={handleCheckCompatibility}
                  className="px-4 py-1.5 rounded-lg bg-brand-lime text-brand-dark text-xs font-semibold"
                >
                  Verify Fitment
                </button>
              </div>
              {compatChecked !== null && (
                <div className={`text-xs font-semibold flex items-center gap-1.5 ${compatChecked ? 'text-emerald-700' : 'text-amber-700'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                  {compatChecked
                    ? `Compatible with ${compatMfg} ${compatModel} (Mock fitment verified).`
                    : `Not listed as standard OEM fitment for ${compatMfg} ${compatModel}. Try the Battery Finder for exact matches.`}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Exchange Calculator Strip */}
      {product.exchangeAvailable && <ExchangeCalculatorWidget />}

      {/* 8 Product Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-wrap gap-1 border-b border-slate-200 px-2 sm:px-4 pt-3">
          {[
            ['description', 'Description'],
            ['specs', 'Technical Specifications'],
            ['compatibility', 'Vehicle Compatibility'],
            ['warranty', 'Warranty'],
            ['delivery', 'Delivery & Installation'],
            ['returns', 'Returns & Replacement'],
            ['reviews', `Customer Reviews (${productReviews.length})`],
            ['faqs', 'FAQs'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key as TabKey)}
              className={`px-1 lg:px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                activeTab === key
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-6 text-sm text-slate-700 leading-relaxed">
          {activeTab === 'description' && (
            <div className="space-y-4 max-w-3xl">
              <p>{product.fullDescription}</p>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li>Manufacturer: {product.manufacturer} ({product.countryOfOrigin})</li>
                <li>Application: {product.applicationType}</li>
                <li>Maintenance: {product.maintenanceType}</li>
                {product.backupHoursEstimate && <li>Estimated Backup: {product.backupHoursEstimate}</li>}
              </ul>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 tabular-nums">
              {[
                ['SKU', product.sku],
                ['Model Number', product.modelNumber],
                ['Capacity', `${product.capacityAh} Ah`],
                ['Voltage', `${product.voltage} V`],
                ['Battery Technology', product.batteryTechnology],
                ['Battery Type', product.batteryType],
                ['Cold Cranking Amps (CCA)', product.cca ? `${product.cca} A` : 'N/A (Deep Cycle)'],
                ['Dimensions (L × W × H)', `${product.dimensions.length} × ${product.dimensions.width} × ${product.dimensions.height} mm`],
                ['Weight', `${product.weightKg} kg`],
                ['Terminal Position', product.terminalPosition],
                ['Polarity', product.polarity],
                ['HSN Code / GST', `${product.hsnCode} (${product.gstPercentage}%)`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2.5 border-b border-slate-100 text-xs sm:text-sm">
                  <span className="text-slate-500">{k}</span>
                  <span className="font-semibold text-slate-900">{v}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'compatibility' && (
            <div>
              {product.compatibleVehicles.length > 0 ? (
                <div className="vehicle-fitments">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-4 py-2.5">Type</th>
                        <th className="px-4 py-2.5">Manufacturer</th>
                        <th className="px-4 py-2.5">Model</th>
                        <th className="px-4 py-2.5">Years</th>
                        <th className="px-4 py-2.5">Fuel</th>
                        <th className="px-4 py-2.5">Variant</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {product.compatibleVehicles.map((v, i) => (
                        <tr key={i}>
                          <td data-label="Type" className="px-4 py-2.5">{v.vehicleType}</td>
                          <td data-label="Manufacturer" className="px-4 py-2.5 font-semibold">{v.manufacturer}</td>
                          <td data-label="Model" className="px-4 py-2.5">{v.model}</td>
                          <td data-label="Years" className="px-4 py-2.5 font-mono">{v.yearFrom}–{v.yearTo}</td>
                          <td data-label="Fuel" className="px-4 py-2.5">{v.fuelType}</td>
                          <td data-label="Variant" className="px-4 py-2.5">{v.variant}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-slate-600">
                  This is a stationary/universal {product.categoryName} unit compatible with matching {product.voltage}V inverter, UPS, or solar setups.
                </p>
              )}
            </div>
          )}

          {activeTab === 'warranty' && (
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Total Warranty: {product.totalWarrantyMonths} Months ({product.freeReplacementMonths}M Free + {product.proRataMonths}M Pro-Rata)
              </div>
              <p>{product.warrantyTerms}</p>
              <p className="text-xs text-slate-500">Provider: {product.warrantyProvider} (Demo data).</p>
            </div>
          )}

          {activeTab === 'delivery' && (
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Truck className="w-5 h-5 text-brand-600" />
                Same-Day / Scheduled Delivery & Fitment (Demo)
              </div>
              <p>
                Standard delivery charge: {formatINR(shipping.standard)}. Doorstep installation fee: {product.installationAvailable ? formatINR(product.installationCharge) : 'Not applicable'}.
              </p>
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="space-y-2 max-w-2xl">
              <p>
                Sealed, uninstalled batteries can be returned or exchanged within 7 days of delivery if an incorrect model was shipped. Refer to our <Link to="/return-policy" className="text-brand-600 underline">Return & Refund Policy</Link> (Draft).
              </p>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {productReviews.length > 0 ? (
                productReviews.map((rev) => (
                  <div key={rev.id} className="border border-slate-200 rounded-xl p-4 space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span className="font-bold text-slate-900">{rev.customerName} · {rev.city}</span>
                      <span>Demo Review · {formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="font-semibold text-slate-900">{rev.title}</div>
                    <p className="text-slate-600 text-xs sm:text-sm">{rev.comment}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">Rating summary: {product.rating.toFixed(1)}/5 across {product.reviewCount} demonstration reviews.</p>
              )}
            </div>
          )}

          {activeTab === 'faqs' && (
            <div className="space-y-3">
              {faqs.slice(0, 5).map((f) => (
                <div key={f.id} className="border-b border-slate-100 pb-3">
                  <div className="font-semibold text-slate-900">{f.question}</div>
                  <div className="text-xs text-slate-600 mt-1">{f.answer}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Related & Frequently Bought Alternatives</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-slate-900">Recently Viewed Batteries</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Preview Modal */}
      {fullscreenOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-6">
          <button
            type="button"
            onClick={() => setFullscreenOpen(false)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full">
            <BatteryArtwork
              product={product}
              src={gallery[selectedThumb]}
              brandName={product.brandName}
              categorySlug={product.categorySlug}
              capacityAh={product.capacityAh}
              voltage={product.voltage}
              modelNumber={product.modelNumber}
              className="h-96"
            />
          </div>
        </div>
      )}

      {/* Expert Assistance Modal */}
      {expertModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Request Expert Fitment Call (Demo)</h3>
              <button type="button" onClick={() => setExpertModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Leave your mobile number and our battery specialist will advise on {product.name} compatibility.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.success('Demo callback request logged! Our specialist team would contact you shortly.');
                setExpertModalOpen(false);
                setExpertPhone('');
              }}
              className="space-y-3"
            >
              <input
                type="tel"
                required
                value={expertPhone}
                onChange={(e) => setExpertPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-brand-lime text-brand-dark text-sm font-semibold"
              >
                Request Callback
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
