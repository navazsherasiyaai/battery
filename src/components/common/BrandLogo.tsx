import { BRAND_CONFIG } from '@/src/config/brand.config';

export function BrandLogo() {
  return (
    <img
      className="brand-logo"
      src="/brand/bombay-batteries.webp"
      width="822"
      height="306"
      alt={BRAND_CONFIG.brandName + ' — ' + BRAND_CONFIG.tagline}
      fetchPriority="high"
    />
  );
}
