import { BrandLogo } from '@/src/components/common/BrandLogo';
import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, ChevronDown, MapPin, Phone, ShieldAlert, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { SEOHead } from '@/src/components/common/SEOHead';
import { BatteryFinderWidget } from '@/src/features/battery-finder/BatteryFinderWidget';
import { ExchangeCalculatorWidget } from '@/src/components/ecommerce/ExchangeCalculatorWidget';
import { BatteryArtwork } from '@/src/components/common/BatteryArtwork';
import { formatDate } from '@/src/utils/formatters';

export const BrandsDirectoryPage: React.FC = () => {
  const brands = useCatalogueStore((s) => s.brands);
  const products = useCatalogueStore((s) => s.products);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <SEOHead title="All Battery Brands" canonical="/brands" />
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Authorized Battery Brands</h1>
        <p className="text-sm text-slate-600 mt-1">Explore 10 leading automotive, inverter, solar, and EV battery brands.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {brands.map((b) => {
          const count = products.filter((p) => p.status === 'published' && p.brandId === b.id).length;
          return (
            <Link
              key={b.id}
              to={`/brands/${b.slug}`}
              className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-brand-500 transition-colors space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-slate-900">{b.name}</h2>
                <span className="text-xs font-mono text-slate-500">{count} SKUs</span>
              </div>
              <p className="text-xs font-semibold text-brand-700">{b.tagline} · {b.warrantyHighlight}</p>
              <p className="text-sm text-slate-600">{b.description}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export const CategoriesDirectoryPage: React.FC = () => {
  const categories = useCatalogueStore((s) => s.categories);
  const products = useCatalogueStore((s) => s.products);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <SEOHead title="All Battery Categories" canonical="/categories" />
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Battery Categories</h1>
        <p className="text-sm text-slate-600 mt-1">Browse specialized battery architectures engineered for each application.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((cat) => {
          const count = products.filter((p) => p.status === 'published' && p.categorySlug === cat.slug).length;
          return (
            <Link
              key={cat.id}
              to={`/batteries/${cat.slug}`}
              className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-brand-500 transition-colors space-y-3"
            >
              <BatteryArtwork brandName="" categorySlug={cat.slug} className="h-36" compact />
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-slate-900">{cat.name}</h2>
                <span className="text-xs font-mono text-slate-500">{count}</span>
              </div>
              <p className="text-xs text-slate-600">{cat.description}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export const BatteryFinderPage: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
    <SEOHead title="Battery Finder — Vehicle & Inverter Compatibility" canonical="/battery-finder" />
    <BatteryFinderWidget />
  </div>
);

export const BatteryExchangePage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
    <SEOHead title="Old Battery Exchange Program" canonical="/battery-exchange" />
    <div className="space-y-3">
      <h1 className="text-3xl font-extrabold text-slate-900">Old Battery Exchange & Eco-Recycling</h1>
      <p className="text-sm text-slate-600 max-w-2xl">
        Reduce the upfront cost of your new battery by trading in your old lead-acid unit. Final trade-in value is confirmed after physical capacity and casing inspection during delivery.
      </p>
    </div>
    <ExchangeCalculatorWidget />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {[
        ['Eligibility Criteria', 'Scrap battery must match approximate Ah tier and have an intact outer casing without cracks.'],
        ['Instant Checkout Rebate', 'Select "With Old Battery Exchange" on any eligible product to deduct the estimated discount immediately.'],
        ['Authorized Recycling', 'Collected scrap units are routed to authorized lead recovery facilities under Battery Waste Management norms.'],
      ].map(([t, d]) => (
        <div key={t} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h3 className="text-sm font-bold text-slate-900">{t}</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{d}</p>
        </div>
      ))}
    </div>
  </div>
);

export const InstallationServicesPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
    <SEOHead title="Doorstep Battery Installation Services" canonical="/installation-services" />
    <div className="bg-brand-dark text-white rounded-2xl p-8 space-y-4">
      <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-lime">
        <Wrench className="w-4 h-4" /> Professional Fitment (Demo Workflow)
      </div>
      <h1 className="text-3xl font-extrabold">Doorstep Battery Delivery & Installation</h1>
      <p className="text-sm text-slate-300 max-w-2xl">
        Trained technicians deliver your battery, remove the old unit safely, clean terminal clamps, and run a load/alternator charging check.
      </p>
      <Link to="/shop" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold">
        Shop & Book Installation <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {[
        ['Two-Wheeler VRLA Fitment', '₹99 · Factory-charged installation & terminal tightening'],
        ['Car & SUV Installation', '₹249 · Memory-saver swap, terminal grease & alternator voltage test'],
        ['Home Inverter & UPS Setup', '₹249 · Distilled water check, inverter pairing & backup test'],
      ].map(([t, d]) => (
        <div key={t} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-base font-bold text-slate-900">{t}</h2>
          <p className="text-xs text-slate-600">{d}</p>
        </div>
      ))}
    </div>
  </div>
);

export const LocationsAndStoresPage: React.FC<{ mode: 'locations' | 'stores' }> = ({ mode }) => {
  const cities = useOperationsStore((s) => s.serviceCities);
  const [query, setQuery] = useState('');
  const filtered = cities.filter(
    (c) =>
      c.city.toLowerCase().includes(query.toLowerCase()) ||
      c.state.toLowerCase().includes(query.toLowerCase()) ||
      c.pincodes.some((p) => p.includes(query))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <SEOHead title={mode === 'stores' ? 'Store Locator (Demo)' : 'Serviceable Locations (Demo)'} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {mode === 'stores' ? 'Store Pickup & Experience Centers (Demo)' : 'Serviceable Cities & Pincodes (Demo)'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Demonstration fulfillment hubs. Actual delivery availability depends on live warehouse inventory.
          </p>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by city or pincode..."
          className="px-4 py-2 text-sm border border-slate-300 rounded-xl bg-white w-full sm:w-64"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => (
          <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-brand-600" /> {c.city}, {c.state}
              </h2>
              <span className="text-xs font-semibold text-emerald-700">{c.standardDeliveryEta}</span>
            </div>
            {c.storePickupAddress && (
              <p className="text-xs text-slate-600">{c.storePickupAddress}</p>
            )}
            <div className="text-xs font-mono text-slate-500 pt-1">
              Sample Pincodes: {c.pincodes.join(', ')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const OffersPage: React.FC = () => {
  const coupons = useOperationsStore((s) => s.coupons);
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <SEOHead title="Offers & Promotional Coupons" canonical="/offers" />
      <h1 className="text-3xl font-extrabold text-slate-900">Active Offers & Coupon Codes (Demo)</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {coupons.map((c) => (
          <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold text-brand-700">{c.code}</div>
              <h2 className="text-base font-bold text-slate-900">{c.title}</h2>
              <p className="text-xs text-slate-600">{c.description}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(c.code);
                toast.success(`Copied coupon ${c.code}`);
              }}
              className="px-4 py-2 rounded-lg bg-brand-lime text-brand-dark text-xs font-semibold shrink-0"
            >
              Copy Code
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BlogListPage: React.FC = () => {
  const blogs = useOperationsStore((s) => s.blogs);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <SEOHead title="Battery Knowledge Center & Guides" canonical="/blog" />
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Battery Knowledge Center</h1>
        <p className="text-sm text-slate-600 mt-1">Technical guides on automotive, inverter, solar, and EV power systems.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((b) => (
          <Link key={b.id} to={`/blog/${b.slug}`} className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-brand-500 transition-colors space-y-3">
            <div className="text-xs text-slate-500">{b.category} · {b.readTime} · {formatDate(b.publishedAt)}</div>
            <h2 className="text-lg font-bold text-slate-900">{b.title}</h2>
            <p className="text-sm text-slate-600">{b.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const blogs = useOperationsStore((s) => s.blogs);
  const post = blogs.find((b) => b.slug === slug) || blogs[0];
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <SEOHead title={post.title} description={post.excerpt} canonical={`/blog/${post.slug}`} />
      <Link to="/blog" className="text-xs font-semibold text-brand-600 hover:underline">← Back to Knowledge Center</Link>
      <div className="space-y-3">
        <div className="text-xs text-slate-500">{post.category} · {post.readTime} · {formatDate(post.publishedAt)} · {post.author}</div>
        <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">{post.title}</h1>
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 text-slate-700 leading-relaxed">
        {post.content.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </article>
  );
};

export const FAQsAndHelpPage: React.FC<{ isHelpCenter?: boolean }> = ({ isHelpCenter = false }) => {
  const faqs = useOperationsStore((s) => s.faqs);
  const [cat, setCat] = useState('All');
  const [openId, setOpenId] = useState(faqs[0]?.id || '');

  const filtered = cat === 'All' ? faqs : faqs.filter((f) => f.category === cat);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <SEOHead title={isHelpCenter ? 'Help Center' : 'Frequently Asked Questions'} />
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">
          {isHelpCenter ? 'Bombay Batteries Help Center' : 'Frequently Asked Questions'}
        </h1>
        <p className="text-sm text-slate-600">
          Support hours: {BRAND_CONFIG.contact.workingHours} · {BRAND_CONFIG.contact.supportPhone}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Delivery', 'Warranty', 'Installation', 'Payments', 'Exchange', 'Returns', 'Compatibility'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              cat === c ? 'bg-brand-dark text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.map((f) => (
          <div key={f.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenId(openId === f.id ? '' : f.id)}
              className="w-full px-5 py-4 text-left flex justify-between items-center gap-4 font-semibold text-sm text-slate-900"
            >
              <span>{f.category} · {f.question}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${openId === f.id ? 'rotate-180' : ''}`} />
            </button>
            {openId === f.id && (
              <div className="px-5 pb-4 text-sm text-slate-600 border-t border-slate-100 pt-3">{f.answer}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
    <SEOHead title={`About ${BRAND_CONFIG.brandName}`} canonical="/about" />
    <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-4">
      <div className="about-brand rounded-xl p-6 flex justify-center"><BrandLogo /></div>
      <h1 className="text-3xl font-extrabold text-slate-900">About {BRAND_CONFIG.brandName}</h1>
      <p className="text-slate-600 leading-relaxed">
        {BRAND_CONFIG.brandName} is a modern battery discovery, retail, and energy-service demonstration platform designed to simplify how vehicle owners, households, and commercial fleets buy, exchange, and install batteries across India.
      </p>
      <p className="text-slate-600 leading-relaxed">
        The platform pairs a vehicle-accurate Battery Finder with transparent old-battery trade-in valuation, scheduled doorstep installation, and an enterprise-grade Catalogue Operations console supported by {BRAND_CONFIG.developerCredit.company}.
      </p>
    </div>
  </div>
);

export const InquiryFormPage: React.FC<{ variant: 'contact' | 'bulk' | 'b2b' | 'dealer' }> = ({ variant }) => {
  const [submitted, setSubmitted] = useState(false);
  const titles = {
    contact: 'Contact Us',
    bulk: 'Bulk Order Inquiry',
    b2b: 'Corporate & Fleet B2B Inquiry',
    dealer: 'Dealer & Distribution Inquiry',
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <SEOHead title={titles[variant]} />
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3">
          <Building2 className="w-6 h-6 text-brand-600 shrink-0 mt-1" />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{titles[variant]}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Demonstration inquiry form · Reach us at {BRAND_CONFIG.contact.supportEmail} or {BRAND_CONFIG.contact.supportPhone}
            </p>
          </div>
        </div>

        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <h2 className="font-bold text-slate-900">Inquiry Logged (Demonstration)</h2>
            <p className="text-xs text-slate-600">This demo saved your inquiry on screen. No email was sent.</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
              toast.success('Inquiry submitted (Demo)');
            }}
            className="inquiry-form grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <input type="text" required aria-label="Full Name / Contact Person" placeholder="Full Name / Contact Person" className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg" />
            <input type="email" required aria-label="Business or Personal Email" placeholder="Business or Personal Email" className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg" />
            <input type="tel" required aria-label="10-Digit Mobile Number" placeholder="10-Digit Mobile Number" className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg" />
            <input type="text" required aria-label="City & State" placeholder="City & State" className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg" />
            {variant !== 'contact' && (
              <input type="number" min={5} aria-label="Estimated Quantity (Units)" placeholder="Estimated Quantity (Units)" className="sm:col-span-2 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg" />
            )}
            <textarea rows={4} required aria-label="Share battery requirements, vehicle fleet size, or message..." placeholder="Share battery requirements, vehicle fleet size, or message..." className="sm:col-span-2 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg" />
            <button type="submit" className="sm:col-span-2 py-3 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold">
              Submit Inquiry
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap gap-4">
          <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {BRAND_CONFIG.contact.supportPhone}</span>
          <span>{BRAND_CONFIG.contact.headquarters}</span>
        </div>
      </div>
    </div>
  );
};

export const PolicyDraftPage: React.FC<{ policyType: 'warranty' | 'shipping' | 'return' | 'privacy' | 'terms' }> = ({ policyType }) => {
  const map = {
    warranty: {
      title: 'Warranty Policy (Draft)',
      body: [
        'All genuine batteries sold through the platform carry official manufacturer Free Replacement and Pro-Rata warranties as stated on the individual product datasheet.',
        'Warranty validation requires serial number matching and GST invoice verification. Physical damage, bulging due to overcharging, or improper acid tampering is excluded under standard OEM rules.',
      ],
    },
    shipping: {
      title: 'Shipping & Delivery Policy (Draft)',
      body: [
        'Serviceable metro pincodes qualify for same-day (4–8 hour) or express dispatch from regional demonstration hubs.',
        'Hazardous goods handling guidelines apply to wet lead-acid and lithium modules; doorstep technicians handle safe transit and installation.',
      ],
    },
    return: {
      title: 'Return & Refund Policy (Draft)',
      body: [
        'Uninstalled batteries in original factory-sealed packaging may be requested for return within 7 days of delivery.',
        'If an incompatible fitment was recommended by the Battery Finder tool, priority swap is arranged after inspection.',
      ],
    },
    privacy: {
      title: 'Privacy Policy (Draft)',
      body: [
        'This frontend demonstration stores cart items, sample orders, and preferences strictly in browser local storage.',
        'Production deployment will enforce encrypted transit, minimal PII retention, and explicit customer consent in line with applicable Indian data protection law.',
      ],
    },
    terms: {
      title: 'Terms & Conditions (Draft)',
      body: [
        'All prices, stock quantities, delivery ETAs, and exchange valuations presented in this application are demonstration figures.',
        'Final old battery exchange rebates are confirmed solely upon physical technician inspection.',
      ],
    },
  };
  const info = map[policyType];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <SEOHead title={info.title} />
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-2.5 text-xs text-amber-900">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Draft Legal Content:</strong> This policy text is demonstration placeholder copy requiring formal business & legal review before production launch.
        </span>
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">{info.title}</h1>
        {info.body.map((p, i) => (
          <p key={i} className="text-sm text-slate-600 leading-relaxed">{p}</p>
        ))}
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => (
  <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
    <SEOHead title="Page Not Found" noindex />
    <div className="text-5xl font-extrabold font-mono text-slate-300">404</div>
    <h1 className="text-2xl font-bold text-slate-900">Page Not Found</h1>
    <p className="text-sm text-slate-600">The requested route does not exist on {BRAND_CONFIG.brandName}.</p>
    <div className="flex justify-center gap-3 pt-2">
      <Link to="/" className="px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold">Go Home</Link>
      <Link to="/shop" className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold">Browse Shop</Link>
    </div>
  </div>
);
