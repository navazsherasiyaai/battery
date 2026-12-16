import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, RefreshCw, ShieldCheck, Star, Wrench, X } from 'lucide-react';
import { toast } from 'sonner';
import { Product } from '@/src/types';
import { useCartStore } from '@/src/stores/useCartStore';
import { BatteryArtwork } from '@/src/components/common/BatteryArtwork';
import { calculateDiscountPct, formatINR } from '@/src/utils/formatters';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const navigate = useNavigate();
  const addToCart = useCartStore((s) => s.addToCart);
  const [withExchange, setWithExchange] = useState(true);
  const [includeInstall, setIncludeInstall] = useState(true);

  React.useEffect(() => {
    if (!product) return;
    const dismiss = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [product, onClose]);

  if (!product) return null;

  const effectiveExchange = product.exchangeAvailable && withExchange;
  const displayPrice = effectiveExchange ? product.priceWithExchange : product.sellingPrice;
  const discountPct = calculateDiscountPct(product.mrp, product.sellingPrice);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="text-xs text-slate-500 font-medium">
            {product.brandName} · {product.categoryName} · <span className="font-mono">{product.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus aria-label="Close quick view"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          <div className="space-y-3">
            <BatteryArtwork
              product={product}
              brandName={product.brandName}
              categorySlug={product.categorySlug}
              capacityAh={product.capacityAh}
              voltage={product.voltage}
              modelNumber={product.modelNumber}
              className="h-64 w-full"
            />
            <div className="grid grid-cols-3 gap-2 text-center text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5">
              <div>
                <div className="text-slate-500">Capacity</div>
                <div className="font-semibold text-slate-900 font-mono">{product.capacityAh}Ah</div>
              </div>
              <div>
                <div className="text-slate-500">Voltage</div>
                <div className="font-semibold text-slate-900 font-mono">{product.voltage}V</div>
              </div>
              <div>
                <div className="text-slate-500">Warranty</div>
                <div className="font-semibold text-slate-900 font-mono">{product.totalWarrantyMonths}M</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                <span className="inline-flex items-center gap-1 text-slate-800 font-semibold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} demo reviews)</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 leading-snug">{product.name}</h2>
              <p className="text-sm text-slate-600 mt-1.5">{product.shortDescription}</p>
            </div>

            <div className="tabular-nums">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-slate-900">{formatINR(displayPrice)}</span>
                <span className="text-sm text-slate-400 line-through">{formatINR(product.mrp)}</span>
                {discountPct > 0 && (
                  <span className="text-xs font-semibold text-emerald-700">{discountPct}% off MRP</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Inclusive of {product.gstPercentage}% GST</p>
            </div>

            {product.exchangeAvailable && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWithExchange(true)}
                  className={`p-2.5 rounded-lg border text-left transition-colors ${
                    withExchange ? 'border-brand-600 bg-brand-50/70' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <RefreshCw className="w-3.5 h-3.5 text-brand-600" />
                    With Exchange
                  </div>
                  <div className="text-sm font-bold text-brand-700 tabular-nums mt-0.5">
                    {formatINR(product.priceWithExchange)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setWithExchange(false)}
                  className={`p-2.5 rounded-lg border text-left transition-colors ${
                    !withExchange ? 'border-brand-600 bg-brand-50/70' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-900">Without Exchange</div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                    {formatINR(product.sellingPrice)}
                  </div>
                </button>
              </div>
            )}

            {product.installationAvailable && (
              <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                <span className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <Wrench className="w-4 h-4 text-slate-500" />
                  Doorstep Installation & Alternator Check
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-900 tabular-nums">
                    +{formatINR(product.installationCharge)}
                  </span>
                  <input
                    type="checkbox"
                    checked={includeInstall}
                    onChange={(e) => setIncludeInstall(e.target.checked)}
                    className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                </span>
              </label>
            )}

            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                {product.freeReplacementMonths}M Free Replacement
              </span>
              <span className="inline-flex items-center gap-1">
                <Check className="w-4 h-4 text-brand-600" />
                {product.stock > 0 ? 'Ready to Dispatch' : 'Out of Stock'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  addToCart(product, {
                    withExchange: effectiveExchange,
                    includeInstallation: product.installationAvailable && includeInstall,
                  });
                  toast.success(`${product.name} added to cart`);
                  onClose();
                }}
                className="flex-1 px-4 py-2.5 rounded-lg bg-brand-dark text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
              >
                Add to Cart
              </button>
              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold text-center hover:bg-slate-50"
              >
                Full Details
              </Link>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  addToCart(product, {
                    withExchange: effectiveExchange,
                    includeInstallation: product.installationAvailable && includeInstall,
                    openDrawer: false,
                  });
                  onClose();
                  navigate('/checkout');
                }}
                className="px-4 py-2.5 rounded-lg bg-brand-lime text-brand-dark text-sm font-semibold hover:bg-lime-hover disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
