import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { Product } from '@/src/types';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { useCartStore } from '@/src/stores/useCartStore';
import { SEOHead } from '@/src/components/common/SEOHead';
import { BatteryArtwork } from '@/src/components/common/BatteryArtwork';
import { ProductCard } from '@/src/components/ecommerce/ProductCard';
import { QuickViewModal } from '@/src/components/ecommerce/QuickViewModal';
import { BatteryFinderWidget } from '@/src/features/battery-finder/BatteryFinderWidget';
import { ExchangeCalculatorWidget } from '@/src/components/ecommerce/ExchangeCalculatorWidget';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { formatDate } from '@/src/utils/formatters';

export const HomePage: React.FC = () => {
  const products = useCatalogueStore((s) => s.products);
  const categories = useCatalogueStore((s) => s.categories);
  const brands = useCatalogueStore((s) => s.brands);
  const serviceCities = useOperationsStore((s) => s.serviceCities);
  const blogs = useOperationsStore((s) => s.blogs);
  const faqs = useOperationsStore((s) => s.faqs);
  const reviews = useOperationsStore((s) => s.reviews);
  const subscribeNewsletter = useOperationsStore((s) => s.subscribeNewsletter);
  const setLocation = useCartStore((s) => s.setLocation);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [citySearch, setCitySearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id || '');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === 'published'),
    [products]
  );

  const bestSellers = useMemo(
    () =>
      [...publishedProducts]
        .sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0) || b.salesCount - a.salesCount)
        .slice(0, 8),
    [publishedProducts]
  );

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return serviceCities;
    return serviceCities.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.pincodes.some((pin) => pin.includes(q))
    );
  }, [serviceCities, citySearch]);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(newsletterEmail);
    if (res.ok) {
      toast.success(res.message);
      setNewsletterEmail('');
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div>
      <SEOHead
        title={`${BRAND_CONFIG.brandName} — Genuine Automotive, Inverter, Solar & EV Batteries`}
        description={BRAND_CONFIG.description}
        canonical="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: BRAND_CONFIG.brandName,
          url: BRAND_CONFIG.domain,
          contactPoint: {
            '@type': 'ContactPoint',
            telephone: BRAND_CONFIG.contact.supportPhone,
            contactType: 'customer service',
          },
        }}
      />

      {/* Section 1: Premium Split-Layout Hero */}
      <section className="bg-[#0B1220] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="text-xs font-semibold text-[#B9F227] tracking-wide">
              Automotive · Home Inverter · Solar · EV Power Solutions
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.08] tracking-tight text-balance">
              Power Every Journey.
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Discover OEM-matched batteries for cars, two-wheelers, commercial fleets, home inverters, and solar setups—complete with upfront old battery exchange rebates and scheduled doorstep installation.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#B9F227] text-[#0B1220] text-sm font-bold hover:brightness-95 transition-all whitespace-nowrap"
              >
                Shop Batteries
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#battery-finder"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold border border-slate-700 transition-colors whitespace-nowrap"
              >
                <Zap className="w-4 h-4 text-[#B9F227]" />
                Find My Battery
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/80 max-w-lg text-xs">
              <div>
                <div className="font-bold text-white text-sm">100% Genuine</div>
                <div className="text-slate-400 mt-0.5">Factory-sealed OEM units</div>
              </div>
              <div>
                <div className="font-bold text-white text-sm">Official Warranty</div>
                <div className="text-slate-400 mt-0.5">Free + pro-rata coverage</div>
              </div>
              <div>
                <div className="font-bold text-white text-sm">Doorstep Fitment</div>
                <div className="text-slate-400 mt-0.5">Old battery exchange</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5">
              <div className="bg-white rounded-xl p-3 text-slate-900 space-y-2">
                <BatteryArtwork
                  brandName="Amaron"
                  categorySlug="car-batteries"
                  capacityAh={45}
                  voltage={12}
                  modelNumber="PRO 55B24LS"
                  className="h-36"
                  compact
                />
                <div className="text-xs font-bold text-slate-900 truncate">Car & SUV Start-Stop</div>
                <div className="text-[11px] text-slate-500">35Ah – 80Ah DIN/JIS</div>
              </div>

              <div className="bg-white rounded-xl p-3 text-slate-900 space-y-2">
                <BatteryArtwork
                  brandName="Luminous"
                  categorySlug="inverter-batteries"
                  capacityAh={150}
                  voltage={12}
                  modelNumber="RC 18000"
                  className="h-36"
                  compact
                />
                <div className="text-xs font-bold text-slate-900 truncate">Tall Tubular Backup</div>
                <div className="text-[11px] text-slate-500">120Ah – 220Ah Deep Cycle</div>
              </div>

              <div className="bg-white rounded-xl p-3 text-slate-900 space-y-2">
                <BatteryArtwork
                  brandName="Exide"
                  categorySlug="bike-batteries"
                  capacityAh={6}
                  voltage={12}
                  modelNumber="XPLORE XLTZ7"
                  className="h-32"
                  compact
                />
                <div className="text-xs font-bold text-slate-900 truncate">Two-Wheeler VRLA</div>
                <div className="text-[11px] text-slate-500">Factory-Charged AGM</div>
              </div>

              <div className="bg-white rounded-xl p-3 text-slate-900 space-y-2">
                <BatteryArtwork
                  brandName="Okaya"
                  categorySlug="ev-batteries"
                  capacityAh={100}
                  voltage={48}
                  modelNumber="SOLAR & EV LFP"
                  className="h-32"
                  compact
                />
                <div className="text-xs font-bold text-slate-900 truncate">Solar & EV Lithium</div>
                <div className="text-[11px] text-slate-500">Smart BMS · C10 Rated</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Advanced Battery Finder */}
      <div id="battery-finder" className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <BatteryFinderWidget />
      </div>

      {/* Section 3: Trust & Service Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { icon: Award, title: 'Genuine Branded', desc: 'Authorized distributor sourcing' },
            { icon: ShieldCheck, title: 'Brand Warranty', desc: 'Digital GST & serial tracking' },
            { icon: Truck, title: 'Fast Delivery', desc: 'Scheduled city hub dispatch' },
            { icon: Wrench, title: 'Pro Installation', desc: 'Alternator & load check' },
            { icon: CreditCard, title: 'Secure Checkout', desc: 'UPI, Cards, NetBanking & COD' },
            { icon: RefreshCw, title: 'Battery Exchange', desc: 'Instant scrap trade-in rebate' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2"
              >
                <Icon className="w-5 h-5 text-blue-600" />
                <div className="text-sm font-bold text-slate-900">{item.title}</div>
                <div className="text-xs text-slate-500">{item.desc}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Shop by Category</h2>
            <p className="text-sm text-slate-600 mt-1">
              Purpose-built power solutions across automotive, home backup, solar, and industrial applications.
            </p>
          </div>
          <Link to="/categories" className="text-sm font-semibold text-blue-600 hover:underline whitespace-nowrap">
            View All Categories →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => {
            const count = publishedProducts.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <Link
                key={cat.id}
                to={`/batteries/${cat.slug}`}
                className="group bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-400 hover:shadow-sm transition-all flex flex-col justify-between gap-3"
              >
                <BatteryArtwork
                  brandName={
                    cat.slug === 'inverter-batteries' || cat.slug === 'solar-batteries'
                      ? 'Luminous'
                      : cat.slug === 'ev-batteries'
                        ? 'Okaya'
                        : cat.slug === 'car-batteries'
                          ? 'Amaron'
                          : 'Exide'
                  }
                  categorySlug={cat.slug}
                  className="h-36"
                  compact
                />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-mono text-slate-500">{count} SKUs</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section 5: Shop by Brand */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Shop by Brand</h2>
            <p className="text-sm text-slate-600 mt-1">
              10 leading automotive and energy storage manufacturers in one unified catalogue.
            </p>
          </div>
          <Link to="/brands" className="text-sm font-semibold text-blue-600 hover:underline whitespace-nowrap">
            Explore All Brands →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              to={`/brands/${brand.slug}`}
              className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-400 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-extrabold tracking-tight text-slate-900">
                  {brand.name}
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: brand.accentColor }}
                />
              </div>
              <p className="text-xs text-slate-500 line-clamp-1">{brand.tagline}</p>
              <span className="text-[11px] font-medium text-blue-700">{brand.warrantyHighlight}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 6: Best-Selling Batteries */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Best-Selling Batteries</h2>
            <p className="text-sm text-slate-600 mt-1">
              High-demand starter and tubular batteries with transparent MRP, selling price, and exchange savings.
            </p>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-blue-600 hover:underline whitespace-nowrap">
            Shop Full Catalogue →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bestSellers.map((prod) => (
            <ProductCard key={prod.id} product={prod} onQuickView={setQuickViewProduct} />
          ))}
        </div>
      </section>

      {/* Section 7: Old Battery Exchange */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-900 text-white rounded-2xl p-6 sm:p-10">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-semibold text-[#B9F227]">Eco-Compliant Trade-In</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-balance">
              Save Up to 25% with Old Battery Exchange
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Do not leave dead lead-acid batteries idle. Trade in your old car, bike, or inverter battery at checkout and receive an instant discount upon delivery pickup.
            </p>
            <ol className="space-y-2.5 text-sm text-slate-200">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#B9F227] shrink-0" />
                1. Select your new battery and choose “With Old Battery Exchange”
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#B9F227] shrink-0" />
                2. See your eligible trade-in discount applied upfront in cart
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#B9F227] shrink-0" />
                3. Technician inspects capacity & casing during doorstep delivery
              </li>
            </ol>
            <div className="pt-1">
              <Link
                to="/battery-exchange"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B9F227] text-[#0B1220] text-sm font-bold hover:brightness-95"
              >
                Calculate Exchange Value
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 text-slate-900">
            <ExchangeCalculatorWidget />
          </div>
        </div>
      </section>

      {/* Section 8: Featured Offers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Featured Offers</h2>
            <p className="text-sm text-slate-600 mt-1">
              Demonstration coupon codes you can apply directly in the cart and checkout.
            </p>
          </div>
          <Link to="/offers" className="text-sm font-semibold text-blue-600 hover:underline whitespace-nowrap">
            All Coupons & Deals →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Car & SUV Battery Upgrade',
              desc: 'Flat ₹500 off orders above ₹4,500 on Amaron, Exide & SF Sonic.',
              code: 'VOLT500',
              to: '/batteries/car-batteries',
            },
            {
              title: 'Home Inverter Summer Readiness',
              desc: '10% off (up to ₹1,200) on 150Ah–220Ah tall tubular models.',
              code: 'POWER10',
              to: '/batteries/inverter-batteries',
            },
            {
              title: 'Solar & Installation Savings',
              desc: 'Save ₹1,500 on C10 Solar storage or waive ₹249 installation fee.',
              code: 'SOLAR1500',
              to: '/batteries/solar-batteries',
            },
          ].map((offer) => (
            <div
              key={offer.code}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold text-blue-700">CODE: {offer.code}</div>
                <h3 className="text-lg font-bold text-slate-900">{offer.title}</h3>
                <p className="text-sm text-slate-600">{offer.desc}</p>
              </div>
              <Link
                to={offer.to}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-blue-600"
              >
                Explore Eligible Batteries <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Section 9 & 10: How It Works & Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              ['01', 'Find Compatible Battery', 'Use our make/model/year finder or backup load selector.'],
              ['02', 'Choose Exchange Option', 'Compare prices with or without old battery trade-in.'],
              ['03', 'Place Demo Order', 'Pick delivery speed, installation slot, and payment mode.'],
              ['04', 'Delivery & Installation', 'Receive doorstep fitment, terminal check, and GST invoice.'],
            ].map(([num, title, desc]) => (
              <div key={num} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
                <div className="text-sm font-mono font-bold text-blue-600">{num}.</div>
                <h3 className="text-base font-bold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            ['Authorized OEM Sourcing', 'Demonstration catalog modeled after verified factory-fresh stock standards.'],
            ['Transparent Pricing', 'Upfront MRP, selling price, exchange rebate, and GST breakdown with zero hidden fees.'],
            ['Fitment Expertise', 'Vehicle compatibility verified across 15+ manufacturers and 50+ models.'],
            ['Dedicated Support', 'Order tracking, warranty records, and ticket history in your customer portal.'],
          ].map(([title, desc]) => (
            <div key={title} className="space-y-1.5">
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 11: Customer Reviews (Demo) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Customer Reviews</h2>
            <p className="text-xs text-slate-500 mt-1">
              Demonstration customer testimonials showcasing post-installation and exchange experiences.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {reviews.slice(0, 3).map((rev) => (
            <div key={rev.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {rev.rating}.0 / 5
                </span>
                <span>Demo Review · {rev.city}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{rev.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
              <div className="text-xs font-medium text-slate-700 pt-2 border-t border-slate-100">
                {rev.customerName} · {formatDate(rev.createdAt)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 12: Serviceable Locations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Serviceable Cities & Pincodes (Demo)</h2>
              <p className="text-sm text-slate-600 mt-1">
                Search demonstration service hubs across Gujarat, Maharashtra, Delhi, Karnataka, Telangana & Rajasthan.
              </p>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="Search city or pincode..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {filteredCities.map((city) => (
              <button
                key={city.id}
                type="button"
                onClick={() => {
                  setLocation(city.city, city.pincodes[0]);
                  toast.success(`Location set to ${city.city} (${city.pincodes[0]})`);
                }}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  {city.city}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{city.standardDeliveryEta}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-1">
                  {city.pincodes.slice(0, 3).join(', ')}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 13: Battery Knowledge Center */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Battery Knowledge Center</h2>
            <p className="text-sm text-slate-600 mt-1">
              Engineering guides on battery selection, warranty terms, and inverter backup math.
            </p>
          </div>
          <Link to="/blog" className="text-sm font-semibold text-blue-600 hover:underline whitespace-nowrap">
            Read All Articles →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {blogs.slice(0, 6).map((post) => (
            <Link
              key={post.id}
              to={`/blog/${post.slug}`}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-400 transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="text-xs text-slate-500">
                  {post.category} · {post.readTime} · {formatDate(post.publishedAt)}
                </div>
                <h3 className="text-base font-bold text-slate-900 leading-snug">{post.title}</h3>
                <p className="text-sm text-slate-600 line-clamp-2">{post.excerpt}</p>
              </div>
              <span className="text-xs font-semibold text-blue-600">Read Guide →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 14: FAQs Accordion */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Frequently Asked Questions</h2>
            <p className="text-sm text-slate-600">
              Clear answers on delivery timelines, exchange eligibility, installation, and warranty coverage.
            </p>
            <Link to="/faqs" className="inline-block text-sm font-semibold text-blue-600 hover:underline">
              View All 20 FAQs →
            </Link>
          </div>

          <div className="lg:col-span-8 space-y-2.5">
            {faqs.slice(0, 7).map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50"
                  >
                    <span className="text-sm font-semibold text-slate-900">
                      <span className="text-blue-600 mr-2">{faq.category} ·</span>
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 15: Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-[#0B1220] text-white rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl font-bold">Stay Ahead of Battery Maintenance & Seasonal Offers</h2>
            <p className="text-sm text-slate-300">
              Receive monsoon checkup reminders, inverter care checklists, and demonstration promo codes.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 min-w-[260px]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#B9F227] text-[#0B1220] text-sm font-bold hover:brightness-95 whitespace-nowrap"
            >
              Subscribe (Demo)
            </button>
          </form>
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
