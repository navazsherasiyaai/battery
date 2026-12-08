import { z } from 'zod';

export const productFormSchema = z.object({
  name: z.string().min(3, 'Product name must be at least 3 characters'),
  slug: z.string().min(3, 'Slug is required'),
  sku: z.string().min(3, 'SKU is required'),
  barcode: z.string().optional().default(''),
  brandId: z.string().min(1, 'Brand is required'),
  categorySlug: z.string().min(1, 'Category is required'),
  subcategory: z.string().min(1, 'Subcategory is required'),
  productType: z.string().min(1, 'Product type is required'),
  modelNumber: z.string().min(1, 'Model number is required'),
  manufacturer: z.string().min(1, 'Manufacturer is required'),
  countryOfOrigin: z.string().min(1, 'Country of origin is required'),
  shortDescription: z.string().min(10, 'Short description must be at least 10 characters'),
  fullDescription: z.string().min(20, 'Full description must be at least 20 characters'),

  mrp: z.coerce.number().positive('MRP must be positive'),
  sellingPrice: z.coerce.number().positive('Selling price must be positive'),
  costPrice: z.coerce.number().nonnegative('Cost price must be 0 or more'),
  exchangeDiscount: z.coerce.number().nonnegative('Exchange discount cannot be negative'),
  gstPercentage: z.coerce.number().min(0).max(28),
  hsnCode: z.string().min(4, 'HSN code is required'),
  installationCharge: z.coerce.number().nonnegative(),
  deliveryCharge: z.coerce.number().nonnegative(),

  capacityAh: z.coerce.number().positive('Capacity (Ah) is required'),
  voltage: z.coerce.number().positive('Voltage is required'),
  batteryTechnology: z.string().min(1, 'Technology is required'),
  batteryType: z.string().min(1, 'Battery type is required'),
  cca: z.coerce.number().optional(),
  reserveCapacity: z.coerce.number().optional(),
  terminalPosition: z.string().min(1, 'Terminal position is required'),
  polarity: z.string().min(1, 'Polarity is required'),
  length: z.coerce.number().positive('Length is required'),
  width: z.coerce.number().positive('Width is required'),
  height: z.coerce.number().positive('Height is required'),
  weightKg: z.coerce.number().positive('Weight is required'),
  maintenanceType: z.string().min(1, 'Maintenance type is required'),
  applicationType: z.string().min(1, 'Application type is required'),
  backupHoursEstimate: z.string().optional(),

  totalWarrantyMonths: z.coerce.number().nonnegative(),
  freeReplacementMonths: z.coerce.number().nonnegative(),
  proRataMonths: z.coerce.number().nonnegative(),
  warrantyProvider: z.string().min(1, 'Warranty provider is required'),
  warrantyTerms: z.string().min(5, 'Warranty terms are required'),

  stock: z.coerce.number().int().nonnegative(),
  minStock: z.coerce.number().int().nonnegative(),
  warehouse: z.string().min(1, 'Warehouse is required'),

  metaTitle: z.string().optional().default(''),
  metaDescription: z.string().optional().default(''),
  seoKeywords: z.string().optional().default(''),
  canonicalUrl: z.string().optional().default(''),
  ogTitle: z.string().optional().default(''),
  ogDescription: z.string().optional().default(''),

  status: z.enum(['draft', 'pending_review', 'published', 'archived']),
  isFeatured: z.boolean(),
  isBestSeller: z.boolean(),
  isNewArrival: z.boolean(),
  exchangeAvailable: z.boolean(),
  installationAvailable: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const checkoutCustomerSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  isGuest: z.boolean().default(false),
});

export const checkoutAddressSchema = z.object({
  addressType: z.enum(['Home', 'Office', 'Fleet Yard']),
  line1: z.string().min(5, 'Address line 1 is required'),
  line2: z.string().optional(),
  landmark: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  gstNumber: z.string().optional(),
});

export const workOrderSchema = z.object({
  title: z.string().min(4, 'Work order title is required'),
  assignedManager: z.string().min(2, 'Assigned manager is required'),
  uploadType: z.enum([
    'basic_entry',
    'detailed_entry',
    'seo_entry',
    'bulk_excel_import',
    'compatibility_mapping',
  ]),
  productsRequested: z.coerce.number().int().positive('Must be at least 1 product'),
  productsCompleted: z.coerce.number().int().nonnegative(),
  productsRejected: z.coerce.number().int().nonnegative(),
  imagesProcessed: z.coerce.number().int().nonnegative(),
  compatibilityMappingsCount: z.coerce.number().int().nonnegative(),
  paymentStatus: z.enum(['unpaid', 'partially_paid', 'paid']),
  workStatus: z.enum(['pending', 'in_progress', 'review', 'completed', 'on_hold']),
  clientApprovalStatus: z.enum(['pending', 'approved', 'revision_requested']),
  internalNotes: z.string().optional().default(''),
});

export type WorkOrderFormValues = z.infer<typeof workOrderSchema>;
