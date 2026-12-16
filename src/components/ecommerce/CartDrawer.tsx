import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '@/src/stores/useCartStore';
import { BatteryArtwork } from '@/src/components/common/BatteryArtwork';
import { formatINR } from '@/src/utils/formatters';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const toggleItemExchange = useCartStore((s) => s.toggleItemExchange);
  const toggleItemInstallation = useCartStore((s) => s.toggleItemInstallation);
  const removeFromCart = useCartStore((s) => s.removeFromCart);
  const moveToWishlist = useCartStore((s) => s.moveToWishlist);
  const selectedCity = useCartStore((s) => s.selectedCity);
  const getSummary = useCartStore((s) => s.getSummary);

  React.useEffect(() => {
    if (!isOpen) return;
    const dismiss = (event: KeyboardEvent) => { if (event.key === 'Escape') closeDrawer(); };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [isOpen, closeDrawer]);

  if (!isOpen) return null;

  const summary = getSummary('standard');

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="fixed inset-0 bg-slate-950/50" onClick={closeDrawer} />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-slate-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900">Your Cart ({summary.itemCount})</h2>
            <p className="text-xs text-slate-500">Delivering to {selectedCity} (Demo)</p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-slate-900">Your cart is empty</h3>
                <p className="text-sm text-slate-500">
                  Find a compatible battery for your car, bike, or home inverter.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Link
                  to="/battery-finder"
                  onClick={closeDrawer}
                  className="px-4 py-2 rounded-lg bg-brand-lime text-brand-dark text-sm font-medium hover:bg-lime-hover"
                >
                  Battery Finder
                </Link>
                <Link
                  to="/shop"
                  onClick={closeDrawer}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50"
                >
                  Browse Shop
                </Link>
              </div>
            </div>
          ) : (
            items.map((item) => {
              const unitNet =
                item.product.sellingPrice -
                (item.withExchange && item.product.exchangeAvailable ? item.product.exchangeDiscount : 0);
              return (
                <div key={item.id} className="border border-slate-200 rounded-xl p-3.5 space-y-3 bg-white">
                  <div className="flex gap-3">
                    <Link
                      to={`/product/${item.product.slug}`}
                      onClick={closeDrawer}
                      className="w-20 h-20 shrink-0"
                    >
                      <BatteryArtwork
                        product={item.product}
                        brandName={item.product.brandName}
                        categorySlug={item.product.categorySlug}
                        capacityAh={item.product.capacityAh}
                        voltage={item.product.voltage}
                        compact
                        className="w-20 h-20"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.product.slug}`}
                          onClick={closeDrawer}
                          className="text-sm font-semibold text-slate-900 hover:text-brand-600 line-clamp-2"
                        >
                          {item.product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-slate-400 hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.product.capacityAh}Ah · {item.product.totalWarrantyMonths}M Warranty
                      </div>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-slate-600 hover:text-slate-900"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-slate-600 hover:text-slate-900"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right tabular-nums">
                          <div className="text-sm font-bold text-slate-900">
                            {formatINR(unitNet * item.quantity)}
                          </div>
                          {item.withExchange && item.product.exchangeAvailable && (
                            <div className="text-[11px] text-brand-700">
                              Saved {formatINR(item.product.exchangeDiscount * item.quantity)} (Exchange)
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    {item.product.exchangeAvailable && (
                      <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.withExchange}
                          onChange={(e) => toggleItemExchange(item.id, e.target.checked)}
                          className="rounded border-slate-300 text-brand-600"
                        />
                        Old Battery Exchange
                      </label>
                    )}
                    {item.product.installationAvailable && (
                      <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.includeInstallation}
                          onChange={(e) => toggleItemInstallation(item.id, e.target.checked)}
                          className="rounded border-slate-300 text-brand-600"
                        />
                        Install (+{formatINR(item.product.installationCharge)})
                      </label>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        moveToWishlist(item.id);
                        toast.success('Moved to wishlist');
                      }}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 ml-auto"
                    >
                      <Heart className="w-3 h-3" /> Save
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="space-y-1.5 text-xs text-slate-600 tabular-nums">
              <div className="flex justify-between">
                <span>Product Subtotal</span>
                <span className="font-medium text-slate-900">{formatINR(summary.subtotal)}</span>
              </div>
              {summary.exchangeDiscountTotal > 0 && (
                <div className="flex justify-between text-brand-700">
                  <span>Old Battery Exchange Rebate</span>
                  <span>−{formatINR(summary.exchangeDiscountTotal)}</span>
                </div>
              )}
              {summary.installationCharges > 0 && (
                <div className="flex justify-between">
                  <span>Doorstep Installation</span>
                  <span>+{formatINR(summary.installationCharges)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Charges</span>
                <span>{summary.deliveryCharges === 0 ? 'Free' : formatINR(summary.deliveryCharges)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Payable (Incl. GST)</span>
                <span>{formatINR(summary.finalPayable)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm font-semibold text-center hover:bg-slate-50"
              >
                View Cart
              </Link>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/checkout');
                }}
                className="px-4 py-2.5 rounded-lg bg-brand-lime text-brand-dark text-sm font-semibold hover:bg-lime-hover inline-flex items-center justify-center gap-1.5"
              >
                Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
