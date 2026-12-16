import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, MapPin, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '@/src/stores/useCartStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { SEOHead } from '@/src/components/common/SEOHead';
import { BatteryArtwork } from '@/src/components/common/BatteryArtwork';
import { formatINR } from '@/src/utils/formatters';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const items = useCartStore((s) => s.items);
  const appliedCouponCode = useCartStore((s) => s.appliedCouponCode);
  const selectedCity = useCartStore((s) => s.selectedCity);
  const selectedPincode = useCartStore((s) => s.selectedPincode);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const toggleItemExchange = useCartStore((s) => s.toggleItemExchange);
  const toggleItemInstallation = useCartStore((s) => s.toggleItemInstallation);
  const removeFromCart = useCartStore((s) => s.removeFromCart);
  const moveToWishlist = useCartStore((s) => s.moveToWishlist);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const getSummary = useCartStore((s) => s.getSummary);

  const coupons = useOperationsStore((s) => s.coupons);
  const [couponInput, setCouponInput] = useState('');

  const summary = getSummary('standard');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    if (res.ok) {
      toast.success(res.message);
      setCouponInput('');
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <SEOHead title="Shopping Cart" noindex />

      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Shopping Cart</h1>
          <p className="text-sm text-slate-600 mt-1 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-brand-600" />
            Delivering to <strong>{selectedCity} ({selectedPincode})</strong>
          </p>
        </div>
        <Link to="/shop" className="text-sm font-semibold text-brand-600 hover:underline">
          ← Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Your cart is currently empty</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Browse our 60+ genuine batteries or use the Advanced Battery Finder to pick the exact fitment for your vehicle.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/battery-finder" className="px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold">
              Launch Battery Finder
            </Link>
            <Link to="/shop" className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold">
              Explore Batteries
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const unitNet =
                item.product.sellingPrice -
                (item.withExchange && item.product.exchangeAvailable ? item.product.exchangeDiscount : 0);

              return (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row gap-5"
                >
                  <Link to={`/product/${item.product.slug}`} className="w-full sm:w-32 shrink-0">
                    <BatteryArtwork
                      product={item.product}
                      brandName={item.product.brandName}
                      categorySlug={item.product.categorySlug}
                      capacityAh={item.product.capacityAh}
                      voltage={item.product.voltage}
                      compact
                      className="h-32 w-full"
                    />
                  </Link>

                  <div className="flex-1 space-y-3 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs text-slate-500">
                          {item.product.brandName} · {item.product.capacityAh}Ah · {item.product.totalWarrantyMonths}M Warranty
                        </div>
                        <Link
                          to={`/product/${item.product.slug}`}
                          className="text-base font-bold text-slate-900 hover:text-brand-600"
                        >
                          {item.product.name}
                        </Link>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <div className="text-lg font-extrabold text-slate-900">
                          {formatINR(unitNet * item.quantity)}
                        </div>
                        {item.withExchange && item.product.exchangeAvailable && (
                          <div className="text-xs text-brand-700 font-medium">
                            Includes {formatINR(item.product.exchangeDiscount * item.quantity)} exchange rebate
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      {item.product.exchangeAvailable && (
                        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
                          <input
                            type="checkbox"
                            checked={item.withExchange}
                            onChange={(e) => toggleItemExchange(item.id, e.target.checked)}
                            className="rounded border-slate-300 text-brand-600"
                          />
                          With Old Battery Exchange (−{formatINR(item.product.exchangeDiscount)}/unit)
                        </label>
                      )}
                      {item.product.installationAvailable && (
                        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
                          <input
                            type="checkbox"
                            checked={item.includeInstallation}
                            onChange={(e) => toggleItemInstallation(item.id, e.target.checked)}
                            className="rounded border-slate-300 text-brand-600"
                          />
                          Doorstep Installation (+{formatINR(item.product.installationCharge)}/unit)
                        </label>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <div className="inline-flex items-center border border-slate-300 rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-2 text-slate-600 hover:text-slate-900"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-2 text-slate-600 hover:text-slate-900"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            moveToWishlist(item.id);
                            toast.success('Moved to wishlist');
                          }}
                          className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium"
                        >
                          <Heart className="w-3.5 h-3.5" /> Move to Wishlist
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary & Coupon */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5 sticky top-28">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

            {/* Coupon Input */}
            <div className="space-y-2">
              {appliedCouponCode ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  <span className="font-bold">Coupon {appliedCouponCode} Applied</span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="font-semibold underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (e.g. WELCOME250)"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg uppercase font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                  >
                    Apply
                  </button>
                </form>
              )}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {coupons.slice(0, 3).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      const res = applyCoupon(c.code);
                      if (res.ok) toast.success(res.message);
                      else toast.error(res.message);
                    }}
                    className="text-[11px] font-mono px-2 py-1 rounded border border-slate-200 hover:border-brand-500 text-slate-700"
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-slate-600 pt-3 border-t border-slate-100 tabular-nums">
              <div className="flex justify-between">
                <span>Product Subtotal ({summary.itemCount} items)</span>
                <span className="font-semibold text-slate-900">{formatINR(summary.subtotal)}</span>
              </div>
              {summary.exchangeDiscountTotal > 0 && (
                <div className="flex justify-between text-brand-700">
                  <span>Old Battery Exchange Rebate</span>
                  <span>−{formatINR(summary.exchangeDiscountTotal)}</span>
                </div>
              )}
              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span>−{formatINR(summary.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Doorstep Installation</span>
                <span>{summary.installationCharges > 0 ? formatINR(summary.installationCharges) : '₹0'}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charges</span>
                <span>{summary.deliveryCharges === 0 ? 'Free' : formatINR(summary.deliveryCharges)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                <span>Included GST (CGST + SGST)</span>
                <span>{formatINR(summary.gstBreakdown.totalTax)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-3 border-t border-slate-200">
                <span>Final Payable</span>
                <span>{formatINR(summary.finalPayable)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold hover:bg-lime-hover inline-flex items-center justify-center gap-2"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};
