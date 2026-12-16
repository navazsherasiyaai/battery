import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, GitCompare, Heart, ShoppingCart, Star, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { Product } from '@/src/types';
import { useCartStore } from '@/src/stores/useCartStore';
import { BatteryArtwork } from '@/src/components/common/BatteryArtwork';
import { calculateDiscountPct, formatINR } from '@/src/utils/formatters';
import { cn } from '@/src/utils/cn';

interface ProductCardProps {
  product: Product;
  viewMode?: 'grid' | 'list';
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, viewMode = 'grid', onQuickView }) => {
  const navigate = useNavigate();
  const addToCart = useCartStore((s) => s.addToCart);
  const wishlistIds = useCartStore((s) => s.wishlistIds);
  const compareIds = useCartStore((s) => s.compareIds);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const toggleCompare = useCartStore((s) => s.toggleCompare);

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const discountPct = calculateDiscountPct(product.mrp, product.sellingPrice);
  const outOfStock = product.stock <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product, {
      quantity: 1,
      withExchange: product.exchangeAvailable,
      includeInstallation: product.installationAvailable,
    });
    toast.success(`${product.name} added to cart`);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product, {
      quantity: 1,
      withExchange: product.exchangeAvailable,
      includeInstallation: product.installationAvailable,
      openDrawer: false,
    });
    navigate('/checkout');
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product.id);
    toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleCompare(product.id);
    if (!res.ok) toast.error(res.message);
    else toast.success(res.message);
  };

  if (viewMode === 'list') {
    return (
      <article className="product-card bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-5 hover:border-slate-300 transition-colors">
        <Link to={`/product/${product.slug}`} className="w-full sm:w-52 shrink-0">
          <BatteryArtwork
            product={product}
            brandName={product.brandName}
            categorySlug={product.categorySlug}
            capacityAh={product.capacityAh}
            voltage={product.voltage}
            modelNumber={product.modelNumber}
            className="h-44 sm:h-full w-full"
          />
        </Link>

        <div className="flex-1 flex flex-col justify-between gap-3 min-w-0">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-700">
                {product.brandName} · {product.capacityAh}Ah · {product.voltage}V ·{' '}
                {product.totalWarrantyMonths}M Warranty
              </span>
              <span className="inline-flex items-center gap-1 text-slate-700 font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <Link
              to={`/product/${product.slug}`}
              className="block text-base sm:text-lg font-semibold text-slate-900 hover:text-brand-600 transition-colors"
            >
              {product.name}
            </Link>

            <p className="text-sm text-slate-600 line-clamp-2">{product.shortDescription}</p>

            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
              <span>Tech: {product.batteryTechnology}</span>
              <span aria-hidden="true">·</span>
              <span>
                SKU: <span className="font-mono">{product.sku}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className={outOfStock ? 'text-red-600 font-medium' : 'text-emerald-700 font-medium'}>
                {outOfStock
                  ? 'Out of Stock'
                  : product.stock <= product.minStock
                    ? `Low Stock (${product.stock} left)`
                    : 'In Stock'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="space-y-0.5 tabular-nums">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-xl font-bold text-slate-900">{formatINR(product.sellingPrice)}</span>
                {discountPct > 0 && (
                  <>
                    <span className="text-xs text-slate-500 line-through">{formatINR(product.mrp)}</span>
                    <span className="text-xs text-brand-600 font-semibold">{discountPct}% off</span>
                  </>
                )}
              </div>
              {product.exchangeAvailable && (
                <p className="text-xs text-brand-700 font-medium">
                  With Old Battery Exchange: {formatINR(product.priceWithExchange)} (Save{' '}
                  {formatINR(product.exchangeDiscount)})
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onQuickView && (
                <button
                  type="button"
                  onClick={() => onQuickView(product)}
                  aria-label={`Quick view ${product.name}`}
                  className="p-2.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={`Wishlist ${product.name}`}
                className={cn(
                  'p-2.5 rounded-lg border transition-colors',
                  isWishlisted
                    ? 'border-red-200 bg-red-50 text-red-600'
                    : 'border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                )}
              >
                <Heart className={cn('w-4 h-4', isWishlisted && 'fill-current')} />
              </button>
              <button
                type="button"
                onClick={handleCompare}
                aria-label={`Compare ${product.name}`}
                className={cn(
                  'p-2.5 rounded-lg border transition-colors',
                  isCompared
                    ? 'border-brand-200 bg-brand-50 text-brand-600'
                    : 'border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                )}
              >
                <GitCompare className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-900 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                Add to Cart
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="px-4 py-2 rounded-lg bg-brand-lime text-brand-dark text-sm font-medium hover:bg-lime-hover disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="product-card group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
      <div className="product-image relative p-3 pb-0">
        {discountPct > 0 && <span className="product-offer">{discountPct}% off</span>}
        <Link to={`/product/${product.slug}`} className="block">
          <BatteryArtwork
            product={product}
            brandName={product.brandName}
            categorySlug={product.categorySlug}
            capacityAh={product.capacityAh}
            voltage={product.voltage}
            modelNumber={product.modelNumber}
            className="h-48 w-full"
          />
        </Link>

        {/* Action tools top-right */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={`Toggle wishlist for ${product.name}`}
            className={cn(
              'w-8 h-8 rounded-lg bg-white/95 border border-slate-200 flex items-center justify-center shadow-xs transition-colors',
              isWishlisted ? 'text-red-600 border-red-200' : 'text-slate-500 hover:text-slate-900'
            )}
          >
            <Heart className={cn('w-4 h-4', isWishlisted && 'fill-current')} />
          </button>
          <button
            type="button"
            onClick={handleCompare}
            aria-label={`Compare ${product.name}`}
            className={cn(
              'w-8 h-8 rounded-lg bg-white/95 border border-slate-200 flex items-center justify-center shadow-xs transition-colors',
              isCompared ? 'text-brand-600 border-brand-200' : 'text-slate-500 hover:text-slate-900'
            )}
          >
            <GitCompare className="w-4 h-4" />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="w-8 h-8 rounded-lg bg-white/95 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 shadow-xs transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Unboxed typographic metadata */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-600 truncate">
              {product.brandName} · {product.capacityAh}Ah · {product.voltage}V
            </span>
            <span className="inline-flex items-center gap-1 text-slate-700 font-medium tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="block font-display text-[17px] font-semibold text-slate-900 leading-snug line-clamp-2 hover:text-brand-600 transition-colors min-h-[2.95rem]"
          >
            {product.name}
          </Link>

          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span>{product.totalWarrantyMonths}M Warranty</span>
            <span aria-hidden="true">·</span>
            <span className={outOfStock ? 'text-red-600 font-medium' : 'text-emerald-700 font-medium'}>
              {outOfStock ? 'Out of Stock' : 'In Stock'}
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <div className="tabular-nums">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-xl font-bold text-brand-forest">{formatINR(product.sellingPrice)}</span>
              {discountPct > 0 && (
                <>
                  <span className="text-xs text-slate-400 line-through">{formatINR(product.mrp)}</span>
                </>
              )}
            </div>
            {product.exchangeAvailable ? (
              <p className="text-xs text-brand-700 font-medium mt-0.5">
                {formatINR(product.priceWithExchange)} with exchange
              </p>
            ) : (
              <p className="text-xs text-slate-500 mt-0.5">Direct OEM price · Smart BMS</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add to Cart
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-brand-lime text-brand-dark text-xs font-semibold hover:bg-lime-hover disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5" />
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
