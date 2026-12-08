export interface ServiceRateConfig {
  id: string;
  key:
    | 'basic_entry'
    | 'detailed_entry'
    | 'seo_entry'
    | 'bulk_excel_import'
    | 'image_editing'
    | 'compatibility_mapping';
  label: string;
  unitLabel: string;
  rateInr: number;
  description: string;
}

export const BRAND_CONFIG = {
  brandName: 'Voltora Power',
  shortName: 'Voltora',
  legalName: 'Voltora Power Solutions Pvt. Ltd. (Demo)',
  tagline: 'Precision Energy for Every Drive & Backup',
  description:
    'India’s modern battery discovery and power solutions platform offering genuine automotive, inverter, solar, UPS, and EV batteries with old battery exchange and doorstep installation.',
  domain: 'https://voltorapower.demo',
  currency: {
    code: 'INR',
    symbol: '₹',
    locale: 'en-IN',
  },
  colors: {
    primary: '#0B1220',
    secondary: '#2563EB',
    accent: '#B9F227',
    background: '#F7F9FC',
    card: '#FFFFFF',
    textPrimary: '#111827',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    success: '#16A34A',
    error: '#DC2626',
  },
  contact: {
    supportPhone: '+91 1800-209-8420',
    whatsappNumber: '919876543210',
    supportEmail: 'support@voltorapower.demo',
    b2bEmail: 'enterprise@voltorapower.demo',
    headquarters: '402 Titanium Business Park, SG Highway, Ahmedabad, Gujarat 380054 (Demo Address)',
    workingHours: 'Mon–Sun · 8:00 AM to 9:00 PM IST',
  },
  social: {
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
    facebook: 'https://facebook.com',
  },
  developerCredit: {
    label: 'Designed & Developed by Genmax IT Solution',
    company: 'Genmax IT Solution',
    url: 'https://genmaxitsolution.com/',
  },
  featureFlags: {
    enableExchangeProgram: true,
    enableDoorstepInstallation: true,
    enableProductComparison: true,
    enableGuestCheckout: true,
    enableMockApiDelay: false,
  },
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || '',
    useMockApi: import.meta.env.VITE_USE_MOCK_API !== 'false',
  },
  defaultCatalogueServiceRates: [
    {
      id: 'srv-basic',
      key: 'basic_entry',
      label: 'Basic Product Entry',
      unitLabel: 'per product',
      rateInr: 25,
      description: 'Core SKU, MRP, selling price, category, and brand mapping.',
    },
    {
      id: 'srv-detailed',
      key: 'detailed_entry',
      label: 'Detailed Product Entry',
      unitLabel: 'per product',
      rateInr: 50,
      description: 'Complete technical specs, warranty matrix, dimensions, and warehouse stock.',
    },
    {
      id: 'srv-seo',
      key: 'seo_entry',
      label: 'SEO Optimized Product Entry',
      unitLabel: 'per product',
      rateInr: 80,
      description: 'Full specs plus meta titles, descriptions, keywords, OG tags, and rich copy.',
    },
    {
      id: 'srv-bulk',
      key: 'bulk_excel_import',
      label: 'Bulk Excel Import',
      unitLabel: 'per product',
      rateInr: 10,
      description: 'Spreadsheet normalization, SKU deduplication, and batch validation.',
    },
    {
      id: 'srv-image',
      key: 'image_editing',
      label: 'Image Editing & Optimization',
      unitLabel: 'per image',
      rateInr: 30,
      description: 'Background cleanup, aspect ratio alignment, and alt-text tagging.',
    },
    {
      id: 'srv-compat',
      key: 'compatibility_mapping',
      label: 'Vehicle Compatibility Mapping',
      unitLabel: 'per product',
      rateInr: 30,
      description: 'Make, model, year, fuel type, and variant fitment verification.',
    },
  ] as ServiceRateConfig[],
};
