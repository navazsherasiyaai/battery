import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AdminRoleKey,
  Brand,
  CatalogueActivityLog,
  Category,
  ImportHistoryRecord,
  Product,
  ProductStatus,
  StockAdjustment,
  VehicleCompatibilityEntry,
  VehicleManufacturer,
  VehicleModel,
} from '@/src/types';
import { MOCK_BRANDS, MOCK_CATEGORIES } from '@/src/data/categoriesAndBrands';
import { MOCK_PRODUCTS } from '@/src/data/products';
import { MOCK_VEHICLE_MANUFACTURERS, MOCK_VEHICLE_MODELS } from '@/src/data/vehicles';
import { MOCK_CATALOGUE_LOGS, MOCK_STOCK_ADJUSTMENTS } from '@/src/data/operationsData';
import { generateId, slugify } from '@/src/utils/formatters';

interface CatalogueState {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  vehicleManufacturers: VehicleManufacturer[];
  vehicleModels: VehicleModel[];
  catalogueLogs: CatalogueActivityLog[];
  importHistory: ImportHistoryRecord[];
  stockAdjustments: StockAdjustment[];

  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>, actorName?: string, actorRole?: AdminRoleKey) => Product;
  updateProduct: (id: string, patch: Partial<Product>, actorName?: string, actorRole?: AdminRoleKey) => void;
  setProductStatus: (id: string, status: ProductStatus, actorName?: string, actorRole?: AdminRoleKey) => void;
  duplicateProduct: (id: string, actorName?: string, actorRole?: AdminRoleKey) => Product | null;
  deleteProduct: (id: string) => void;
  bulkImportProducts: (
    records: Product[],
    mode: 'create_only' | 'update_by_sku' | 'skip_duplicates',
    meta: { fileName: string; fileType: 'CSV' | 'XLSX'; failedCount: number; importedBy: string; actorRole: AdminRoleKey }
  ) => { created: number; updated: number; skipped: number };
  adjustStock: (productId: string, delta: number, reason: string, actor: string) => void;
  addVehicleCompatibility: (productId: string, entry: VehicleCompatibilityEntry, actorName?: string) => void;
  removeVehicleCompatibility: (productId: string, index: number) => void;
  addCategory: (cat: Omit<Category, 'id'>) => void;
  addBrand: (brand: Omit<Brand, 'id'>) => void;
  addVehicleModel: (model: Omit<VehicleModel, 'id'>) => void;
  resetCatalogue: () => void;
}

export const useCatalogueStore = create<CatalogueState>()(
  persist(
    (set, get) => ({
      products: MOCK_PRODUCTS,
      categories: MOCK_CATEGORIES,
      brands: MOCK_BRANDS,
      vehicleManufacturers: MOCK_VEHICLE_MANUFACTURERS,
      vehicleModels: MOCK_VEHICLE_MODELS,
      catalogueLogs: MOCK_CATALOGUE_LOGS,
      importHistory: [
        {
          id: 'imp-seed-1',
          fileName: 'PowerZone_Q4_Batch.xlsx',
          fileType: 'XLSX',
          mode: 'create_only',
          totalRows: 22,
          successCount: 22,
          failedCount: 0,
          importedBy: 'Riya Trivedi (Genmax)',
          timestamp: '2026-11-27T11:45:00Z',
        },
      ],
      stockAdjustments: MOCK_STOCK_ADJUSTMENTS,

      addProduct: (input, actorName = 'Catalogue Manager', actorRole = 'genmax_catalogue_manager') => {
        const now = new Date().toISOString();
        const newProduct: Product = {
          ...input,
          id: generateId('prod').toLowerCase(),
          slug: input.slug || slugify(input.name),
          createdAt: now,
          updatedAt: now,
        };
        const log: CatalogueActivityLog = {
          id: generateId('log'),
          actorName,
          actorRole,
          action: newProduct.status === 'published' ? 'publish' : 'create',
          targetName: newProduct.name,
          details: `SKU ${newProduct.sku} created (${newProduct.status}).`,
          timestamp: now,
        };
        set((state) => ({
          products: [newProduct, ...state.products],
          catalogueLogs: [log, ...state.catalogueLogs],
        }));
        return newProduct;
      },

      updateProduct: (id, patch, actorName = 'Catalogue Manager', actorRole = 'genmax_catalogue_manager') => {
        const now = new Date().toISOString();
        set((state) => {
          const existing = state.products.find((p) => p.id === id);
          if (!existing) return state;
          const updated: Product = {
            ...existing,
            ...patch,
            updatedAt: now,
          };
          updated.priceWithoutExchange = updated.sellingPrice;
          updated.priceWithExchange = Math.max(500, updated.sellingPrice - (updated.exchangeDiscount || 0));
          updated.stockStatus =
            updated.stock <= 0 ? 'out_of_stock' : updated.stock <= updated.minStock ? 'low_stock' : 'in_stock';

          const log: CatalogueActivityLog = {
            id: generateId('log'),
            actorName,
            actorRole,
            action: 'update',
            targetName: updated.name,
            details: `Updated product details (Status: ${updated.status}, Stock: ${updated.stock}).`,
            timestamp: now,
          };
          return {
            products: state.products.map((p) => (p.id === id ? updated : p)),
            catalogueLogs: [log, ...state.catalogueLogs],
          };
        });
      },

      setProductStatus: (id, status, actorName = 'Catalogue Manager', actorRole = 'genmax_catalogue_manager') => {
        const now = new Date().toISOString();
        set((state) => {
          const target = state.products.find((p) => p.id === id);
          if (!target) return state;
          const log: CatalogueActivityLog = {
            id: generateId('log'),
            actorName,
            actorRole,
            action: status === 'published' ? 'publish' : status === 'archived' ? 'archive' : 'update',
            targetName: target.name,
            details: `Status changed from ${target.status} to ${status}.`,
            timestamp: now,
          };
          return {
            products: state.products.map((p) => (p.id === id ? { ...p, status, updatedAt: now } : p)),
            catalogueLogs: [log, ...state.catalogueLogs],
          };
        });
      },

      duplicateProduct: (id, actorName = 'Catalogue Manager', actorRole = 'genmax_catalogue_manager') => {
        const target = get().products.find((p) => p.id === id);
        if (!target) return null;
        const now = new Date().toISOString();
        const suffix = Math.random().toString(36).substring(2, 5).toUpperCase();
        const copy: Product = {
          ...target,
          id: generateId('prod').toLowerCase(),
          name: `${target.name} (Copy)`,
          slug: `${target.slug}-copy-${suffix.toLowerCase()}`,
          sku: `${target.sku}-${suffix}`,
          status: 'draft',
          salesCount: 0,
          createdAt: now,
          updatedAt: now,
        };
        const log: CatalogueActivityLog = {
          id: generateId('log'),
          actorName,
          actorRole,
          action: 'duplicate',
          targetName: copy.name,
          details: `Duplicated from SKU ${target.sku} into Draft.`,
          timestamp: now,
        };
        set((state) => ({
          products: [copy, ...state.products],
          catalogueLogs: [log, ...state.catalogueLogs],
        }));
        return copy;
      },

      deleteProduct: (id) => {
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        }));
      },

      bulkImportProducts: (records, mode, meta) => {
        const now = new Date().toISOString();
        let created = 0;
        let updated = 0;
        let skipped = 0;

        set((state) => {
          const nextProducts = [...state.products];
          for (const rec of records) {
            const existingIdx = nextProducts.findIndex(
              (p) => p.sku.toLowerCase() === rec.sku.toLowerCase()
            );
            if (existingIdx >= 0) {
              if (mode === 'update_by_sku') {
                nextProducts[existingIdx] = {
                  ...nextProducts[existingIdx],
                  ...rec,
                  id: nextProducts[existingIdx].id,
                  updatedAt: now,
                };
                updated++;
              } else {
                skipped++;
              }
            } else {
              nextProducts.unshift({ ...rec, createdAt: now, updatedAt: now });
              created++;
            }
          }

          const historyRec: ImportHistoryRecord = {
            id: generateId('imp'),
            fileName: meta.fileName,
            fileType: meta.fileType,
            mode,
            totalRows: records.length + meta.failedCount,
            successCount: created + updated,
            failedCount: meta.failedCount,
            importedBy: meta.importedBy,
            timestamp: now,
          };

          const log: CatalogueActivityLog = {
            id: generateId('log'),
            actorName: meta.importedBy,
            actorRole: meta.actorRole,
            action: 'bulk_import',
            targetName: meta.fileName,
            details: `Imported ${created} new, updated ${updated}, skipped ${skipped} (${meta.failedCount} invalid rows).`,
            timestamp: now,
          };

          return {
            products: nextProducts,
            importHistory: [historyRec, ...state.importHistory],
            catalogueLogs: [log, ...state.catalogueLogs],
          };
        });

        return { created, updated, skipped };
      },

      adjustStock: (productId, delta, reason, actor) => {
        const now = new Date().toISOString();
        set((state) => {
          const target = state.products.find((p) => p.id === productId);
          if (!target) return state;
          const prev = target.stock;
          const next = Math.max(0, prev + delta);
          const stockStatus = next <= 0 ? 'out_of_stock' : next <= target.minStock ? 'low_stock' : 'in_stock';
          const adj: StockAdjustment = {
            id: generateId('adj'),
            productId,
            sku: target.sku,
            productName: target.name,
            warehouse: target.warehouse,
            previousStock: prev,
            delta,
            newStock: next,
            reason,
            actor,
            timestamp: now,
          };
          return {
            products: state.products.map((p) =>
              p.id === productId ? { ...p, stock: next, stockStatus, updatedAt: now } : p
            ),
            stockAdjustments: [adj, ...state.stockAdjustments],
          };
        });
      },

      addVehicleCompatibility: (productId, entry, actorName = 'Catalogue Manager') => {
        const now = new Date().toISOString();
        set((state) => {
          const target = state.products.find((p) => p.id === productId);
          if (!target) return state;
          const log: CatalogueActivityLog = {
            id: generateId('log'),
            actorName,
            actorRole: 'genmax_catalogue_manager',
            action: 'compatibility_update',
            targetName: target.name,
            details: `Mapped ${entry.manufacturer} ${entry.model} (${entry.fuelType}).`,
            timestamp: now,
          };
          return {
            products: state.products.map((p) =>
              p.id === productId
                ? { ...p, compatibleVehicles: [...p.compatibleVehicles, entry], updatedAt: now }
                : p
            ),
            catalogueLogs: [log, ...state.catalogueLogs],
          };
        });
      },

      removeVehicleCompatibility: (productId, index) => {
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  compatibleVehicles: p.compatibleVehicles.filter((_, i) => i !== index),
                }
              : p
          ),
        }));
      },

      addCategory: (cat) => {
        set((state) => ({
          categories: [...state.categories, { ...cat, id: generateId('cat').toLowerCase() }],
        }));
      },

      addBrand: (brand) => {
        set((state) => ({
          brands: [...state.brands, { ...brand, id: generateId('brand').toLowerCase() }],
        }));
      },

      addVehicleModel: (model) => {
        set((state) => ({
          vehicleModels: [...state.vehicleModels, { ...model, id: generateId('mod').toLowerCase() }],
        }));
      },

      resetCatalogue: () => {
        set({
          products: MOCK_PRODUCTS,
          categories: MOCK_CATEGORIES,
          brands: MOCK_BRANDS,
          vehicleManufacturers: MOCK_VEHICLE_MANUFACTURERS,
          vehicleModels: MOCK_VEHICLE_MODELS,
          catalogueLogs: MOCK_CATALOGUE_LOGS,
          stockAdjustments: MOCK_STOCK_ADJUSTMENTS,
        });
      },
    }),
    {
      name: 'voltora-catalogue-store-v1',
    }
  )
);
