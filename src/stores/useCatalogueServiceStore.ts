import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BRAND_CONFIG, ServiceRateConfig } from '@/src/config/brand.config';
import { CatalogueWorkOrder } from '@/src/types';
import { MOCK_WORK_ORDERS } from '@/src/data/operationsData';
import { generateId } from '@/src/utils/formatters';

interface CatalogueServiceState {
  workOrders: CatalogueWorkOrder[];
  serviceRates: ServiceRateConfig[];

  createWorkOrder: (
    input: Omit<
      CatalogueWorkOrder,
      | 'id'
      | 'workOrderNumber'
      | 'productsPending'
      | 'ratePerProduct'
      | 'imageEditingRate'
      | 'compatibilityRate'
      | 'totalServiceCharges'
    >
  ) => CatalogueWorkOrder;
  updateWorkOrder: (id: string, patch: Partial<CatalogueWorkOrder>) => void;
  deleteWorkOrder: (id: string) => void;
  updateServiceRate: (rateKey: ServiceRateConfig['key'], newRateInr: number) => void;
  calculateOrderTotal: (params: {
    uploadType: CatalogueWorkOrder['uploadType'];
    productsCount: number;
    imagesCount: number;
    compatCount: number;
  }) => {
    ratePerProduct: number;
    imageEditingRate: number;
    compatibilityRate: number;
    total: number;
  };
  resetCatalogueServices: () => void;
}

export const useCatalogueServiceStore = create<CatalogueServiceState>()(
  persist(
    (set, get) => ({
      workOrders: MOCK_WORK_ORDERS,
      serviceRates: BRAND_CONFIG.defaultCatalogueServiceRates,

      calculateOrderTotal: ({ uploadType, productsCount, imagesCount, compatCount }) => {
        const rates = get().serviceRates;
        const rateMap = Object.fromEntries(rates.map((r) => [r.key, r.rateInr]));
        const ratePerProduct = rateMap[uploadType] ?? 50;
        const imageEditingRate = rateMap['image_editing'] ?? 30;
        const compatibilityRate = rateMap['compatibility_mapping'] ?? 30;
        const compatFee =
          uploadType === 'compatibility_mapping'
            ? 0 // already billed via ratePerProduct
            : compatCount * compatibilityRate;
        const total =
          productsCount * ratePerProduct + imagesCount * imageEditingRate + compatFee;

        return { ratePerProduct, imageEditingRate, compatibilityRate, total };
      },

      createWorkOrder: (input) => {
        const calc = get().calculateOrderTotal({
          uploadType: input.uploadType,
          productsCount: input.productsRequested,
          imagesCount: input.imagesProcessed,
          compatCount: input.compatibilityMappingsCount,
        });
        const pending = Math.max(
          0,
          input.productsRequested - input.productsCompleted - input.productsRejected
        );
        const wo: CatalogueWorkOrder = {
          ...input,
          id: generateId('wo').toLowerCase(),
          workOrderNumber: `GMX-WO-2026-${String(get().workOrders.length + 1).padStart(3, '0')}`,
          productsPending: pending,
          ratePerProduct: calc.ratePerProduct,
          imageEditingRate: calc.imageEditingRate,
          compatibilityRate: calc.compatibilityRate,
          totalServiceCharges: calc.total,
        };
        set((state) => ({ workOrders: [wo, ...state.workOrders] }));
        return wo;
      },

      updateWorkOrder: (id, patch) => {
        set((state) => ({
          workOrders: state.workOrders.map((wo) => {
            if (wo.id !== id) return wo;
            const merged = { ...wo, ...patch };
            const calc = get().calculateOrderTotal({
              uploadType: merged.uploadType,
              productsCount: merged.productsRequested,
              imagesCount: merged.imagesProcessed,
              compatCount: merged.compatibilityMappingsCount,
            });
            merged.ratePerProduct = calc.ratePerProduct;
            merged.imageEditingRate = calc.imageEditingRate;
            merged.compatibilityRate = calc.compatibilityRate;
            merged.totalServiceCharges = calc.total;
            merged.productsPending = Math.max(
              0,
              merged.productsRequested - merged.productsCompleted - merged.productsRejected
            );
            return merged;
          }),
        }));
      },

      deleteWorkOrder: (id) => {
        set((state) => ({
          workOrders: state.workOrders.filter((wo) => wo.id !== id),
        }));
      },

      updateServiceRate: (rateKey, newRateInr) => {
        set((state) => ({
          serviceRates: state.serviceRates.map((r) =>
            r.key === rateKey ? { ...r, rateInr: Math.max(0, newRateInr) } : r
          ),
        }));
      },

      resetCatalogueServices: () =>
        set({
          workOrders: MOCK_WORK_ORDERS,
          serviceRates: BRAND_CONFIG.defaultCatalogueServiceRates,
        }),
    }),
    {
      name: 'voltora-genmax-services-v1',
    }
  )
);
