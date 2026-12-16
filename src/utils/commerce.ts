import type { Product, Coupon } from '@/src/types';
import type { DeliveryZoneRule } from '@/src/types/ecosystem';

export function configureProduct(base: Product, label?: string): Product {
  const option = base.options?.find((o) => o.label === label);
  return option
    ? {
        ...base,
        selectedOption: label,
        name: base.name + ' · ' + label,
        sellingPrice: option.price,
        priceWithoutExchange: option.price,
        priceWithExchange: Math.max(0, option.price - base.exchangeDiscount),
      }
    : base;
}

export function today(days = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function validCoupon(c: Coupon, categories: string[]) {
  return (
    c.isActive &&
    (!c.validUntil || c.validUntil.slice(0, 10) >= today()) &&
    (!c.applicableCategory || c.applicableCategory === 'all' || categories.includes(c.applicableCategory))
  );
}

export function quoteShipping(
  city: string,
  net: number,
  zones: DeliveryZoneRule[],
  cities: { city: string; isActive: boolean; deliveryCharge: number; freeDeliveryAbove: number }[]
) {
  const matches = (v: string) => v.trim().toLowerCase() === city.trim().toLowerCase();
  const zone = zones.find((z) => z.isActive && z.cities.some(matches));
  const local = cities.find((c) => c.isActive && matches(c.city));
  const threshold = zone?.freeAbove ?? local?.freeDeliveryAbove ?? 0;
  return {
    available: !!zone || (!!local && !zones.some((z) => z.cities.some(matches))),
    standard: threshold > 0 && net >= threshold ? 0 : (zone?.standardFee ?? local?.deliveryCharge ?? 0),
    express: zone?.expressFee ?? 199,
    store_pickup: 0,
  };
}
