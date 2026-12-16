export type CategorySlug =
  | 'car-batteries'
  | 'bike-batteries'
  | 'truck-batteries'
  | 'inverter-batteries'
  | 'ups-batteries'
  | 'solar-batteries'
  | 'ev-batteries'
  | 'industrial-batteries';

export type VehicleType = 'Car' | 'Bike' | 'Commercial' | 'EV';
export type FuelType = 'Petrol' | 'Diesel' | 'CNG' | 'Hybrid' | 'Electric';
export type ProductStatus = 'draft' | 'pending_review' | 'published' | 'archived';
export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Category {
  id: string;
  name: string;
  slug: CategorySlug;
  shortName: string;
  description: string;
  subcategories: string[];
  featuredSpecs: string[];
  productCount?: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  country: string;
  foundedYear: number;
  tagline: string;
  description: string;
  warrantyHighlight: string;
  accentColor: string;
  isFeatured: boolean;
}

export interface VehicleCompatibilityEntry {
  vehicleType: VehicleType;
  manufacturer: string;
  model: string;
  yearFrom: number;
  yearTo: number;
  fuelType: FuelType;
  variant: string;
}

export interface VehicleManufacturer {
  id: string;
  name: string;
  types: VehicleType[];
}

export interface VehicleModel {
  id: string;
  manufacturerId: string;
  manufacturerName: string;
  name: string;
  vehicleType: VehicleType;
  fuelTypes: FuelType[];
  variants: string[];
  yearStart: number;
  yearEnd: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  barcode: string;
  brandId: string;
  brandName: string;
  categoryId: string;
  categorySlug: CategorySlug;
  categoryName: string;
  subcategory: string;
  productType: string;
  modelNumber: string;
  manufacturer: string;
  countryOfOrigin: string;
  shortDescription: string;
  fullDescription: string;

  // Configurations share the model's physical inventory.
  options?: { label: string; price: number }[];
  selectedOption?: string;
  mrp: number;
  sellingPrice: number;
  costPrice: number;
  exchangeDiscount: number;
  priceWithExchange: number;
  priceWithoutExchange: number;
  gstPercentage: number;
  hsnCode: string;
  installationCharge: number;
  deliveryCharge: number;

  // Technical Specifications
  capacityAh: number;
  voltage: number;
  batteryTechnology: string;
  batteryType: string;
  cca?: number;
  reserveCapacity?: number;
  terminalPosition: string;
  polarity: string;
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  weightKg: number;
  maintenanceType: string;
  applicationType: string;
  backupHoursEstimate?: string;

  // Warranty
  totalWarrantyMonths: number;
  freeReplacementMonths: number;
  proRataMonths: number;
  warrantyProvider: string;
  warrantyTerms: string;

  // Inventory
  stock: number;
  minStock: number;
  warehouse: string;
  stockStatus: StockStatus;
  locationStock: Record<string, number>;

  // Compatibility
  compatibleVehicles: VehicleCompatibilityEntry[];

  // Media
  featuredImage: string;
  galleryImages: string[];
  imageAlt: string;
  videoUrl?: string;
  specPdfName?: string;
  warrantyDocName?: string;

  // SEO
  metaTitle: string;
  metaDescription: string;
  seoKeywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage?: string;

  // Publishing
  status: ProductStatus;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  exchangeAvailable: boolean;
  installationAvailable: boolean;

  // Metrics
  rating: number;
  reviewCount: number;
  salesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  withExchange: boolean;
  includeInstallation: boolean;
  installationDate?: string;
  deliveryMethod?: 'standard'|'express'|'store_pickup';
  installationSlot?: string;
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'upi' | 'credit_card' | 'debit_card' | 'net_banking' | 'cod';
export type PaymentStatus = 'paid' | 'pending' | 'cod_due' | 'refunded';

export interface OrderItem {
  productId: string;
  sku: string;
  productName: string;
  brandName: string;
  quantity: number;
  unitPrice: number;
  withExchange: boolean;
  exchangeDiscountPerUnit: number;
  includeInstallation: boolean;
  installationCharge: number;
  lineTotal: number;
}

export interface OrderAddress {
  addressType: 'Home' | 'Office' | 'Fleet Yard';
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  gstNumber?: string;
}

export type OrderSource = 'website' | 'whatsapp' | 'custom_order' | 'manual_order';
export type ProductionStage = 'order_placed' | 'processing' | 'review' | 'approved' | 'dispatched';
export type ShippingStatus =
  | 'pending'
  | 'ready_for_dispatch'
  | 'dispatched'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'returned';

export interface CustomOrderMetadata {
  category: string;
  productTitle: string;
  variant: string;
  requirements: string;
  specialInstructions?: string;
  customizationCharge: number;
  gstRate: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  source?: OrderSource;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  whatsappNumber?: string;
  items: OrderItem[];
  shippingAddress: OrderAddress;
  deliveryMethod: 'standard' | 'express' | 'store_pickup';
  pickupHub?: string;
  campaignId?: string;
  preferredDate?: string;
  preferredSlot?: string;
  specialInstructions?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  productionStage?: ProductionStage;
  assignedEditorId?: string;
  assignedEditorName?: string;
  shippingStatus?: ShippingStatus;
  courierName?: string;
  trackingId?: string;
  customOrderDetails?: CustomOrderMetadata;
  installationStatus: 'not_requested' | 'scheduled' | 'assigned' | 'completed';
  exchangeStatus: 'none' | 'pending_inspection' | 'approved' | 'completed';
  couponCode?: string;
  subtotal: number;
  exchangeDiscountTotal: number;
  couponDiscount: number;
  deliveryCharges: number;
  installationCharges: number;
  gstAmount: number;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerVehicle {
  id: string;
  vehicleType: VehicleType;
  manufacturer: string;
  model: string;
  year: number;
  fuelType: FuelType;
  variant: string;
  registrationNo?: string;
}

export interface CustomerAddress extends OrderAddress {
  id: string;
  fullName: string;
  phone: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsappNumber?: string;
  whatsappOptIn?: boolean;
  emailOptIn?: boolean;
  smsOptIn?: boolean;
  city: string;
  state: string;
  joinedAt: string;
  totalOrders: number;
  totalSpent: number;
  vehicles: CustomerVehicle[];
  addresses: CustomerAddress[];
}

export interface InstallationRequest {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  pincode: string;
  address: string;
  productName: string;
  vehicleOrSystem: string;
  preferredDate: string;
  preferredSlot: string;
  technicianName: string;
  charge: number;
  status: 'pending' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface ExchangeRequest {
  id: string;
  orderNumber: string;
  customerName: string;
  city: string;
  oldBatteryType: string;
  oldBatteryBrand: string;
  oldBatteryAh: number;
  newProductName: string;
  estimatedDiscount: number;
  finalDiscount: number;
  inspectionStatus: 'pending' | 'inspected_pass' | 'adjusted' | 'rejected';
  inspectorNotes: string;
  createdAt: string;
}

export type WorkOrderStatus = 'pending' | 'in_progress' | 'review' | 'completed' | 'on_hold';
export type WorkOrderPaymentStatus = 'unpaid' | 'partially_paid' | 'paid';
export type ClientApprovalStatus = 'pending' | 'approved' | 'revision_requested';

export interface CatalogueWorkOrder {
  id: string;
  workOrderNumber: string;
  title: string;
  clientDataReceivedDate: string;
  assignedManager: string;
  uploadType:
    | 'basic_entry'
    | 'detailed_entry'
    | 'seo_entry'
    | 'bulk_excel_import'
    | 'compatibility_mapping';
  productsRequested: number;
  productsCompleted: number;
  productsPending: number;
  productsRejected: number;
  imagesProcessed: number;
  compatibilityMappingsCount: number;
  ratePerProduct: number;
  imageEditingRate: number;
  compatibilityRate: number;
  totalServiceCharges: number;
  paymentStatus: WorkOrderPaymentStatus;
  workStatus: WorkOrderStatus;
  startDate: string;
  completionDate?: string;
  clientApprovalStatus: ClientApprovalStatus;
  internalNotes: string;
}

export interface ServiceCity {
  id: string;
  city: string;
  state: string;
  pincodes: string[];
  standardDeliveryEta: string;
  expressDeliveryEta: string;
  deliveryCharge: number;
  freeDeliveryAbove: number;
  installationAvailable: boolean;
  storePickupAddress?: string;
  isActive: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  applicableCategory?: CategorySlug | 'all';
  validUntil: string;
  isActive: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  readTime: string;
  publishedAt: string;
  author: string;
  excerpt: string;
  content: string[];
  tags: string[];
}

export interface FAQItem {
  id: string;
  category: 'Delivery' | 'Warranty' | 'Installation' | 'Payments' | 'Exchange' | 'Returns' | 'Compatibility';
  question: string;
  answer: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  customerName: string;
  customerEmail: string;
  orderNumber?: string;
  subject: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
  lastUpdate: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  customerName: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  verifiedDemoPurchase: boolean;
  createdAt: string;
}

export interface CatalogueActivityLog {
  id: string;
  actorName: string;
  actorRole: string;
  action: 'create' | 'update' | 'publish' | 'archive' | 'duplicate' | 'bulk_import' | 'compatibility_update';
  targetName: string;
  details: string;
  timestamp: string;
}

export interface ImportHistoryRecord {
  id: string;
  fileName: string;
  fileType: 'CSV' | 'XLSX';
  mode: 'create_only' | 'update_by_sku' | 'skip_duplicates';
  totalRows: number;
  successCount: number;
  failedCount: number;
  importedBy: string;
  timestamp: string;
}

export type AdminRoleKey =
  | 'super_admin'
  | 'business_owner'
  | 'genmax_catalogue_manager'
  | 'genmax_service_manager'
  | 'order_manager'
  | 'inventory_manager'
  | 'support_executive';

export interface AdminRoleDefinition {
  key: AdminRoleKey;
  label: string;
  organization: 'Bombay Batteries' | 'Genmax IT Solution';
  description: string;
  allowedModules: string[];
}

export interface Warehouse {
  id: string;
  name: string;
  city: string;
  state: string;
  capacityUnits: number;
  activeSkus: number;
  manager: string;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  warehouse: string;
  previousStock: number;
  delta: number;
  newStock: number;
  reason: string;
  actor: string;
  timestamp: string;
}
