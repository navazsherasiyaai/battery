import { BrandLogo } from '@/src/components/common/BrandLogo';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';

export const StorefrontFooter: React.FC = () => {
  const categories = useCatalogueStore((s) => s.categories);
  const brands = useCatalogueStore((s) => s.brands);
  const subscribeNewsletter = useOperationsStore((s) => s.subscribeNewsletter);
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    if (res.ok) {
      toast.success(res.message);
      setEmail('');
    } else {
      toast.error(res.message);
    }
  };

  return (
    <footer className="store-footer bg-brand-dark text-slate-300 border-t border-slate-800 pb-16 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-5 gap-y-9">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <BrandLogo />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">{BRAND_CONFIG.description}</p>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-brand-lime shrink-0 mt-0.5" />
                <span>
                  <a href={'tel:' + BRAND_CONFIG.contact.supportPhone.replace(/\s/g, '')}>
                    {BRAND_CONFIG.contact.supportPhone}
                  </a>{' '}
                  · {BRAND_CONFIG.contact.workingHours}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-brand-lime shrink-0 mt-0.5" />
                <a href={'mailto:' + BRAND_CONFIG.contact.supportEmail}>
                  {BRAND_CONFIG.contact.supportEmail}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-lime shrink-0 mt-0.5" />
                <span>{BRAND_CONFIG.contact.headquarters}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-sm capitalize">
              {Object.entries(BRAND_CONFIG.social).map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noopener noreferrer">
                  {name}
                </a>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-white">Battery Categories</h3>
            <ul className="space-y-2 text-xs">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/batteries/${cat.slug}`} className="hover:text-white transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Brands */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-white">Popular Brands</h3>
            <ul className="space-y-2 text-xs">
              {brands.slice(0, 8).map((brand) => (
                <li key={brand.id}>
                  <Link to={`/brands/${brand.slug}`} className="hover:text-white transition-colors">
                    {brand.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links & Support */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-white">Quick Links</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/about">About us</Link>
              </li>
              <li>
                <Link to="/contact">Contact us</Link>
              </li>
              <li>
                <Link to="/help-center">Help center</Link>
              </li>
              <li>
                <Link to="/custom-order" className="hover:text-white">
                  Custom Battery Order
                </Link>
              </li>
              <li>
                <Link to="/battery-finder" className="hover:text-white">
                  Battery Finder
                </Link>
              </li>
              <li>
                <Link to="/battery-exchange" className="hover:text-white">
                  Old Battery Exchange
                </Link>
              </li>
              <li>
                <Link to="/installation-services" className="hover:text-white">
                  Doorstep Installation
                </Link>
              </li>
              <li>
                <Link to="/serviceable-locations" className="hover:text-white">
                  Serviceable Cities
                </Link>
              </li>
              <li>
                <Link to="/store-locator" className="hover:text-white">
                  Store Locator
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-white">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/b2b-inquiry" className="hover:text-white">
                  Corporate & Bulk Orders
                </Link>
              </li>
              <li>
                <Link to="/dealer-inquiry" className="hover:text-white">
                  Dealer Inquiry
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white">
                  Knowledge Center
                </Link>
              </li>
              <li>
                <Link to="/faqs" className="hover:text-white">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter & Policies */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-white">Power Updates</h3>
            <p className="text-xs text-slate-400">
              Seasonal battery health reminders and demonstration offers.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
                aria-label="Newsletter email"
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-900 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                className="w-full px-3 py-2 rounded-lg bg-brand-lime hover:bg-lime-hover text-brand-dark text-xs font-semibold transition-colors"
              >
                Subscribe
              </button>
            </form>
            <div className="pt-2 space-y-1.5 text-xs text-slate-400">
              <div>
                <Link to="/warranty-policy" className="hover:text-white">
                  Warranty Policy
                </Link>
              </div>
              <div>
                <Link to="/shipping-policy" className="hover:text-white">
                  Shipping Policy
                </Link>
              </div>
              <div>
                <Link to="/return-policy" className="hover:text-white">
                  Return & Refund Policy
                </Link>
              </div>
              <div>
                <Link to="/privacy-policy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </div>
              <div>
                <Link to="/terms" className="hover:text-white">
                  Terms & Conditions
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Payment & Legal Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-1">
            <p>
              © {new Date().getFullYear()} {BRAND_CONFIG.brandName}. Frontend demonstration platform — all
              prices, stock, and availability shown are sample data.
            </p>
            <p>
              Payment methods supported (Demo): UPI · Visa / Mastercard · RuPay · Net Banking · Cash on
              Delivery · GST Tax Invoice
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link to="/editor/login" className="text-slate-300 hover:text-white">
              Editor Portal
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/admin" className="text-slate-300 hover:text-white">
              Admin Portal
            </Link>
            <span aria-hidden="true">·</span>
            <a
              href={BRAND_CONFIG.developerCredit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              {BRAND_CONFIG.developerCredit.label}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
