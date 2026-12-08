import { BRAND_CONFIG } from '@/src/config/brand.config';
import {
  IBrandService,
  ICategoryService,
  ICatalogueServiceWorkOrderAPI,
  ICMSService,
  IDeliveryService,
  IExchangeService,
  IInstallationService,
  IOrderService,
  IPaymentService,
  IProductService,
  IReportsService,
  ISettingsService,
  IVehicleCompatibilityService,
  ProductFilterQuery,
} from '@/src/services/api/contracts';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useCatalogueServiceStore } from '@/src/stores/useCatalogueServiceStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { calculateDiscountPct } from '@/src/utils/formatters';

export const mockProductService: IProductService = {
  async listProducts(query?: ProductFilterQuery) {
    let list = useCatalogueStore.getState().products.filter((p) => p.status === 'published');
    if (!query) return list;

    if (query.categorySlug && query.categorySlug !== 'all') {
      list = list.filter((p) => p.categorySlug === query.categorySlug);
    }
    if (query.subcategory) {
      list = list.filter((p) => p.subcategory === query.subcategory);
    }
    if (query.brandId) {
      list = list.filter((p) => p.brandId === query.brandId);
    }
    if (query.search) {
      const q = query.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.modelNumber.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          String(p.capacityAh).includes(q)
      );
    }
    if (query.minPrice !== undefined) list = list.filter((p) => p.sellingPrice >= query.minPrice!);
    if (query.maxPrice !== undefined) list = list.filter((p) => p.sellingPrice <= query.maxPrice!);
    if (query.minAh !== undefined) list = list.filter((p) => p.capacityAh >= query.minAh!);
    if (query.maxAh !== undefined) list = list.filter((p) => p.capacityAh <= query.maxAh!);
    if (query.voltage !== undefined) list = list.filter((p) => p.voltage === query.voltage);
    if (query.technology) {
      list = list.filter((p) => p.batteryTechnology.toLowerCase().includes(query.technology!.toLowerCase()));
    }
    if (query.inStockOnly) list = list.filter((p) => p.stock > 0);
    if (query.exchangeOnly) list = list.filter((p) => p.exchangeAvailable);
    if (query.installationOnly) list = list.filter((p) => p.installationAvailable);
    if (query.minRating) list = list.filter((p) => p.rating >= query.minRating!);

    if (query.vehicleManufacturer || query.vehicleModel) {
      list = list.filter((p) =>
        p.compatibleVehicles.some(
          (v) =>
            (!query.vehicleManufacturer || v.manufacturer === query.vehicleManufacturer) &&
            (!query.vehicleModel || v.model === query.vehicleModel)
        )
      );
    }

    switch (query.sortBy) {
      case 'price_asc':
        list = [...list].sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case 'price_desc':
        list = [...list].sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case 'rating_desc':
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        list = [...list].sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
        break;
      case 'best_selling':
      case 'popularity':
        list = [...list].sort((a, b) => b.salesCount - a.salesCount);
        break;
      case 'discount_desc':
        list = [...list].sort(
          (a, b) => calculateDiscountPct(b.mrp, b.sellingPrice) - calculateDiscountPct(a.mrp, a.sellingPrice)
        );
        break;
      default:
        break;
    }

    return list;
  },

  async getProductBySlug(slug: string) {
    return useCatalogueStore.getState().products.find((p) => p.slug === slug);
  },

  async createProduct(data) {
    return useCatalogueStore.getState().addProduct(data);
  },

  async updateProduct(id, patch) {
    useCatalogueStore.getState().updateProduct(id, patch);
  },
};

export const mockCategoryService: ICategoryService = {
  async listCategories() {
    return useCatalogueStore.getState().categories;
  },
};

export const mockBrandService: IBrandService = {
  async listBrands() {
    return useCatalogueStore.getState().brands;
  },
};

export const mockCompatibilityService: IVehicleCompatibilityService = {
  async findCompatibleBatteries({ vehicleType, manufacturer, model, fuelType }) {
    const products = useCatalogueStore.getState().products.filter((p) => p.status === 'published');
    return products.filter((p) =>
      p.compatibleVehicles.some(
        (v) =>
          (!vehicleType || v.vehicleType === vehicleType) &&
          (!manufacturer || v.manufacturer === manufacturer) &&
          (!model || v.model === model) &&
          (!fuelType || v.fuelType === fuelType)
      )
    );
  },
  async addMapping(productId, entry) {
    useCatalogueStore.getState().addVehicleCompatibility(productId, entry);
  },
};

export const mockDeliveryService: IDeliveryService = {
  async listServiceCities() {
    return useOperationsStore.getState().serviceCities;
  },
  async checkPincode(pincode: string) {
    const clean = pincode.trim();
    const city = useOperationsStore
      .getState()
      .serviceCities.find((c) => c.isActive && c.pincodes.includes(clean));
    return { serviceable: Boolean(city), city };
  },
};

export const mockExchangeService: IExchangeService = {
  async listExchangeRequests() {
    return useOperationsStore.getState().exchangeRequests;
  },
  estimateValue(categorySlug, capacityAh, condition) {
    const baseRatePerAh =
      categorySlug === 'inverter-batteries' || categorySlug === 'solar-batteries'
        ? 22
        : categorySlug === 'bike-batteries'
          ? 40
          : 23;
    const multiplier = condition === 'good' ? 1.0 : condition === 'fair' ? 0.85 : 0.72;
    return Math.round(capacityAh * baseRatePerAh * multiplier);
  },
};

export const mockOrderService: IOrderService = {
  async listOrders() {
    return useOperationsStore.getState().orders;
  },
  async getOrderByNumber(orderNumber: string) {
    return useOperationsStore.getState().orders.find(
      (o) => o.orderNumber.toLowerCase() === orderNumber.trim().toLowerCase()
    );
  },
  async createOrder(order) {
    return useOperationsStore.getState().placeOrder(order);
  },
  async updateStatus(orderId, status) {
    useOperationsStore.getState().updateOrderStatus(orderId, status);
  },
};

export const mockInstallationService: IInstallationService = {
  async listInstallations() {
    return useOperationsStore.getState().installationRequests;
  },
};

export const mockPaymentService: IPaymentService = {
  async initiateDemoPayment(_amount, method) {
    return {
      transactionId: `DEMO-${method.toUpperCase()}-${Date.now().toString().slice(-6)}`,
      status: 'success',
    };
  },
};

export const mockCatalogueServiceWorkOrders: ICatalogueServiceWorkOrderAPI = {
  async listWorkOrders() {
    return useCatalogueServiceStore.getState().workOrders;
  },
};

export const mockCMSService: ICMSService = {
  async listBlogs() {
    return useOperationsStore.getState().blogs;
  },
  async listFAQs() {
    return useOperationsStore.getState().faqs;
  },
  async listCoupons() {
    return useOperationsStore.getState().coupons;
  },
};

export const mockReportsService: IReportsService = {
  async getRevenueSummary() {
    const orders = useOperationsStore.getState().orders.filter((o) => o.orderStatus !== 'cancelled');
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    return {
      totalRevenue,
      totalOrders: orders.length,
      avgOrderValue: orders.length ? Math.round(totalRevenue / orders.length) : 0,
    };
  },
};

export const mockSettingsService: ISettingsService = {
  getApiMode() {
    return {
      useMockApi: BRAND_CONFIG.api.useMockApi,
      baseUrl: BRAND_CONFIG.api.baseUrl,
    };
  },
};
