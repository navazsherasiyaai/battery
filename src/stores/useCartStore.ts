import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, Product } from '@/src/types';
import { useOperationsStore } from './useOperationsStore';
import { useEcosystemStore } from './useEcosystemStore';
import { quoteShipping, validCoupon } from '@/src/utils/commerce';
import { calculateGSTBreakdown } from '@/src/utils/formatters';

interface CartSummary {
  itemCount: number;
  subtotal: number;
  exchangeDiscountTotal: number;
  couponDiscount: number;
  installationCharges: number;
  deliveryCharges: number;
  gstBreakdown: {
    taxableValue: number;
    cgst: number;
    sgst: number;
    totalTax: number;
  };
  finalPayable: number;
}

export function snapshotCart(items: CartItem[], summary: CartSummary) {
  return {
    items: items.map(i=>({
      productId:i.productId, productName:i.product.name, sku:i.product.sku, brandName:i.product.brandName,
      price:i.product.sellingPrice, quantity:i.quantity,
      exchange:i.withExchange && i.product.exchangeAvailable ? i.product.exchangeDiscount : 0,
      installation:i.includeInstallation && i.product.installationAvailable ? i.product.installationCharge : 0,
    })),
    charges:{deliveryCharges:summary.deliveryCharges,couponDiscount:summary.couponDiscount,gstAmount:summary.gstBreakdown.totalTax},
    cartValue:summary.finalPayable
  };
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  appliedCouponCode: string | null;
  selectedCity: string;
  selectedPincode: string;
  wishlistIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  recentSearches: string[];

  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (
    product: Product,
    options?: {
      quantity?: number;
      withExchange?: boolean;
      includeInstallation?: boolean;
      installationDate?: string;
      deliveryMethod?: CartItem['deliveryMethod'];
      installationSlot?: string;
      openDrawer?: boolean;
    }
  ) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  toggleItemExchange: (itemId: string, withExchange: boolean) => void;
  toggleItemInstallation: (itemId: string, includeInstallation: boolean) => void;
  removeFromCart: (itemId: string) => void;
  moveToWishlist: (itemId: string) => void;
  clearCart: () => void;

  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  setLocation: (city: string, pincode: string) => void;

  toggleWishlist: (productId: string) => boolean;
  toggleCompare: (productId: string) => { ok: boolean; added: boolean; message: string };
  removeCompare: (productId: string) => void;
  clearCompare: () => void;
  recordRecentlyViewed: (productId: string) => void;
  addRecentSearch: (term: string) => void;

  getSummary: (deliveryMethod?: 'standard' | 'express' | 'store_pickup', city?: string) => CartSummary;
  resetStorefrontState: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      appliedCouponCode: null,
      selectedCity: 'Ahmedabad',
      selectedPincode: '380054',
      wishlistIds: ['prod-car-01', 'prod-inv-01'],
      compareIds: ['prod-car-01', 'prod-car-02', 'prod-car-03'],
      recentlyViewedIds: ['prod-car-01', 'prod-inv-01', 'prod-bike-01'],
      recentSearches: ['Amaron 35Ah', 'Luminous 150Ah Tubular', 'Swift Petrol Battery'],

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      addToCart: (product, options) => {
        const qty = Math.max(1, options?.quantity ?? 1);
        const withExchange = options?.withExchange ?? product.exchangeAvailable;
        const includeInstallation = options?.includeInstallation ?? product.installationAvailable;
        const shouldOpen = options?.openDrawer ?? true;

        set((state) => {
          const existingIdx = state.items.findIndex(
            (item) =>
              item.productId === product.id &&
              item.product.selectedOption === product.selectedOption &&
              item.withExchange === withExchange &&
              item.includeInstallation === includeInstallation
          );
          let nextItems: CartItem[];
          if (existingIdx >= 0) {
            nextItems = state.items.map((item, idx) =>
              idx === existingIdx ? { ...item, quantity: item.quantity + qty } : item
            );
          } else {
            nextItems = [
              ...state.items,
              {
                id: crypto.randomUUID(),
                productId: product.id,
                product,
                quantity: qty,
                withExchange: product.exchangeAvailable ? withExchange : false,
                includeInstallation: product.installationAvailable ? includeInstallation : false,
                installationDate: options?.installationDate,
                installationSlot: options?.installationSlot,
                deliveryMethod: options?.deliveryMethod,
              },
            ];
          }
          return { items: nextItems, isDrawerOpen: shouldOpen };
        });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(itemId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) => (i.id === itemId ? { ...i, quantity } : i)),
        }));
      },

      toggleItemExchange: (itemId, withExchange) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === itemId
              ? { ...i, withExchange: i.product.exchangeAvailable ? withExchange : false }
              : i
          ),
        }));
      },

      toggleItemInstallation: (itemId, includeInstallation) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === itemId
              ? { ...i, includeInstallation: i.product.installationAvailable ? includeInstallation : false }
              : i
          ),
        }));
      },

      removeFromCart: (itemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== itemId),
        }));
      },

      moveToWishlist: (itemId) => {
        const item = get().items.find((i) => i.id === itemId);
        if (!item) return;
        set((state) => ({
          items: state.items.filter((i) => i.id !== itemId),
          wishlistIds: state.wishlistIds.includes(item.productId)
            ? state.wishlistIds
            : [item.productId, ...state.wishlistIds],
        }));
      },

      clearCart: () => set({ items: [], appliedCouponCode: null }),

      applyCoupon: (code) => {
        const normalized = code.trim().toUpperCase();
        const coupon = useOperationsStore.getState().coupons.find((c) => c.code === normalized && validCoupon(c, get().items.map(i=>i.product.categorySlug)));
        if (!coupon) {
          return { ok: false, message: 'Invalid or expired coupon code.' };
        }
        const summary = get().getSummary();
        const netBeforeCoupon = summary.subtotal - summary.exchangeDiscountTotal;
        if (netBeforeCoupon < coupon.minOrderAmount) {
          return {
            ok: false,
            message: `Minimum order value of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for ${coupon.code}.`,
          };
        }
        if (
          coupon.applicableCategory &&
          coupon.applicableCategory !== 'all' &&
          !get().items.some((i) => i.product.categorySlug === coupon.applicableCategory)
        ) {
          return {
            ok: false,
            message: `Coupon ${coupon.code} applies only to ${coupon.applicableCategory.replace('-', ' ')}.`,
          };
        }
        set({ appliedCouponCode: coupon.code });
        return { ok: true, message: `Coupon ${coupon.code} applied!` };
      },

      removeCoupon: () => set({ appliedCouponCode: null }),

      setLocation: (city, pincode) => set({ selectedCity: city, selectedPincode: pincode }),

      toggleWishlist: (productId) => {
        const exists = get().wishlistIds.includes(productId);
        set((state) => ({
          wishlistIds: exists
            ? state.wishlistIds.filter((id) => id !== productId)
            : [productId, ...state.wishlistIds],
        }));
        return !exists;
      },

      toggleCompare: (productId) => {
        const current = get().compareIds;
        if (current.includes(productId)) {
          set({ compareIds: current.filter((id) => id !== productId) });
          return { ok: true, added: false, message: 'Removed from comparison.' };
        }
        if (current.length >= 4) {
          return { ok: false, added: false, message: 'You can compare up to 4 batteries at once.' };
        }
        set({ compareIds: [...current, productId] });
        return { ok: true, added: true, message: 'Added to comparison list.' };
      },

      removeCompare: (productId) => {
        set((state) => ({
          compareIds: state.compareIds.filter((id) => id !== productId),
        }));
      },

      clearCompare: () => set({ compareIds: [] }),

      recordRecentlyViewed: (productId) => {
        set((state) => ({
          recentlyViewedIds: [
            productId,
            ...state.recentlyViewedIds.filter((id) => id !== productId),
          ].slice(0, 8),
        }));
      },

      addRecentSearch: (term) => {
        const clean = term.trim();
        if (!clean) return;
        set((state) => ({
          recentSearches: [
            clean,
            ...state.recentSearches.filter((t) => t.toLowerCase() !== clean.toLowerCase()),
          ].slice(0, 6),
        }));
      },

      getSummary: (deliveryMethod = 'standard', city) => {
        const { items, appliedCouponCode, selectedCity } = get();
        const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
        const subtotal = items.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0);
        const exchangeDiscountTotal = items.reduce(
          (sum, i) =>
            sum +
            (i.withExchange && i.product.exchangeAvailable ? i.product.exchangeDiscount : 0) * i.quantity,
          0
        );
        const installationCharges = items.reduce(
          (sum, i) =>
            sum +
            (i.includeInstallation && i.product.installationAvailable
              ? i.product.installationCharge
              : 0) * i.quantity,
          0
        );

        const netBeforeCoupon = Math.max(0, subtotal - exchangeDiscountTotal);
        let couponDiscount = 0;
        if (appliedCouponCode && netBeforeCoupon > 0) {
          const coupon = useOperationsStore.getState().coupons.find((c) => c.code === appliedCouponCode && validCoupon(c, get().items.map(i=>i.product.categorySlug)));
          if (coupon && netBeforeCoupon >= coupon.minOrderAmount) {
            if (coupon.discountType === 'flat') {
              couponDiscount = Math.min(coupon.discountValue, netBeforeCoupon);
            } else {
              const raw = Math.round((netBeforeCoupon * coupon.discountValue) / 100);
              couponDiscount = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
            }
          }
        }

        const netProductTotal = Math.max(0, netBeforeCoupon - couponDiscount);
        const quote = quoteShipping(city || selectedCity, netProductTotal, useEcosystemStore.getState().deliveryZones, useOperationsStore.getState().serviceCities);
        const deliveryCharges = items.length ? quote[deliveryMethod] : 0;

        // Weighted GST breakdown (prices are GST-inclusive; no double counting)
        const avgGst = items.length
          ? Math.round(
              items.reduce((acc, i) => acc + i.product.gstPercentage, 0) / items.length
            )
          : 28;
        const gstBreakdown = calculateGSTBreakdown(netProductTotal, avgGst);
        const finalPayable = Math.max(0, netProductTotal + installationCharges + deliveryCharges);

        return {
          itemCount,
          subtotal,
          exchangeDiscountTotal,
          couponDiscount,
          installationCharges,
          deliveryCharges,
          gstBreakdown,
          finalPayable,
        };
      },

      resetStorefrontState: () =>
        set({
          items: [],
          appliedCouponCode: null,
          selectedCity: 'Ahmedabad',
          selectedPincode: '380054',
          wishlistIds: ['prod-car-01', 'prod-inv-01'],
          compareIds: ['prod-car-01', 'prod-car-02', 'prod-car-03'],
          recentlyViewedIds: ['prod-car-01', 'prod-inv-01', 'prod-bike-01'],
        }),
    }),
    {
      name: 'voltora-cart-store-v1',
      partialize: (state) => ({
        items: state.items,
        appliedCouponCode: state.appliedCouponCode,
        selectedCity: state.selectedCity,
        selectedPincode: state.selectedPincode,
        wishlistIds: state.wishlistIds,
        compareIds: state.compareIds,
        recentlyViewedIds: state.recentlyViewedIds,
        recentSearches: state.recentSearches,
      }),
    }
  )
);
