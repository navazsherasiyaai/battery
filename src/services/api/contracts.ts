import {
  BlogPost,
  Brand,
  CatalogueWorkOrder,
  Category,
  Coupon,
  Customer,
  ExchangeRequest,
  FAQItem,
  InstallationRequest,
  Order,
  OrderStatus,
  Product,
  ServiceCity,
  VehicleCompatibilityEntry,
} from '@/src/types';

export interface ProductFilterQuery {
  categorySlug?: string;
  subcategory?: string;
  brandId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  minAh?: number;
  maxAh?: number;
  voltage?: number;
  technology?: string;
  inStockOnly?: boolean;
  exchangeOnly?: boolean;
  installationOnly?: boolean;
  minRating?: number;
  vehicleManufacturer?: string;
  vehicleModel?: string;
  sortBy?:
    | 'relevance'
    | 'popularity'
    | 'price_asc'
    | 'price_desc'
    | 'rating_desc'
    | 'newest'
    | 'best_selling'
    | 'discount_desc';
}

export interface IAuthService {
  loginWithPassword(identifier: string, password: string): Promise<{ token: string; customer: Customer }>;
  requestOtp(mobile: string): Promise<{ sent: boolean; demoOtpHint: string }>;
  verifyOtp(mobile: string, otp: string): Promise<{ token: string; customer: Customer }>;
  logout(): Promise<void>;
}

export interface IProductService {
  listProducts(query?: ProductFilterQuery): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | undefined>;
  createProduct(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product>;
  updateProduct(id: string, patch: Partial<Product>): Promise<void>;
}

export interface ICategoryService {
  listCategories(): Promise<Category[]>;
}

export interface IBrandService {
  listBrands(): Promise<Brand[]>;
}

export interface IVehicleCompatibilityService {
  findCompatibleBatteries(params: {
    vehicleType?: string;
    manufacturer?: string;
    model?: string;
    fuelType?: string;
  }): Promise<Product[]>;
  addMapping(productId: string, entry: VehicleCompatibilityEntry): Promise<void>;
}

export interface IInventoryService {
  adjustStock(productId: string, delta: number, reason: string): Promise<void>;
}

export interface IOrderService {
  listOrders(): Promise<Order[]>;
  getOrderByNumber(orderNumber: string): Promise<Order | undefined>;
  createOrder(order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>): Promise<Order>;
  updateStatus(orderId: string, status: OrderStatus): Promise<void>;
}

export interface ICustomerService {
  listCustomers(): Promise<Customer[]>;
}

export interface IExchangeService {
  listExchangeRequests(): Promise<ExchangeRequest[]>;
  estimateValue(categorySlug: string, capacityAh: number, condition: 'good' | 'fair' | 'dead'): number;
}

export interface IInstallationService {
  listInstallations(): Promise<InstallationRequest[]>;
}

export interface IDeliveryService {
  listServiceCities(): Promise<ServiceCity[]>;
  checkPincode(pincode: string): Promise<{ serviceable: boolean; city?: ServiceCity }>;
}

export interface IPaymentService {
  initiateDemoPayment(amount: number, method: string): Promise<{ transactionId: string; status: 'success' }>;
}

export interface ICatalogueServiceWorkOrderAPI {
  listWorkOrders(): Promise<CatalogueWorkOrder[]>;
}

export interface ICMSService {
  listBlogs(): Promise<BlogPost[]>;
  listFAQs(): Promise<FAQItem[]>;
  listCoupons(): Promise<Coupon[]>;
}

export interface IReportsService {
  getRevenueSummary(): Promise<{ totalRevenue: number; totalOrders: number; avgOrderValue: number }>;
}

export interface ISettingsService {
  getApiMode(): { useMockApi: boolean; baseUrl: string };
}
