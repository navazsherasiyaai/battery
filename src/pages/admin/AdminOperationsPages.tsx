import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Download,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { MOCK_WAREHOUSES } from '@/src/data/categoriesAndBrands';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { useCatalogueServiceStore } from '@/src/stores/useCatalogueServiceStore';
import { useCartStore } from '@/src/stores/useCartStore';
import { useRbacStore } from '@/src/stores/useRbacStore';
import { useAuth, usePermissions } from '@/src/rbac/hooks';
import { Can } from '@/src/rbac/guards';
import {
  CategorySlug,
  ExchangeRequest,
  FuelType,
  InstallationRequest,
  OrderStatus,
  SupportTicket,
  VehicleType,
} from '@/src/types';
import { formatDate, formatINR, slugify } from '@/src/utils/formatters';
import { downloadDemoOrderInvoice } from '@/src/utils/invoiceGenerator';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { BRAND_CONFIG } from '@/src/config/brand.config';

/* 1. Categories & Brands Management */
export const AdminCategoriesBrandsPage: React.FC = () => {
  const categories = useCatalogueStore((s) => s.categories);
  const brands = useCatalogueStore((s) => s.brands);
  const products = useCatalogueStore((s) => s.products);
  const addCategory = useCatalogueStore((s) => s.addCategory);
  const addBrand = useCatalogueStore((s) => s.addBrand);

  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandTagline, setNewBrandTagline] = useState('');
  const [newBrandWarranty, setNewBrandWarranty] = useState('Up to 48 Months Warranty');

  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    addBrand({
      name: newBrandName.trim(),
      slug: slugify(newBrandName),
      country: 'India',
      foundedYear: 2020,
      tagline: newBrandTagline || 'Trusted Energy Partner',
      description: `${newBrandName} high-reliability automotive and backup batteries.`,
      warrantyHighlight: newBrandWarranty,
      accentColor: '#2563EB',
      isFeatured: true,
    });
    toast.success(`Added brand ${newBrandName}`);
    setNewBrandName('');
    setNewBrandTagline('');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory({
      name: newCatName.trim(),
      shortName: newCatName.split(' ')[0],
      slug: (slugify(newCatName) || 'industrial-batteries') as CategorySlug,
      description: newCatDesc || `${newCatName} high-performance battery solutions.`,
      subcategories: ['Standard Series', 'Heavy Duty'],
      featuredSpecs: ['12V / 24V', 'Digital Warranty'],
    });
    toast.success(`Added category ${newCatName}`);
    setNewCatName('');
    setNewCatDesc('');
  };

  const { hasPermission } = usePermissions();
  const canViewCategories = hasPermission('categories.view');
  const canViewBrands = hasPermission('brands.view');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Categories & Brands Directory</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {canViewCategories && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Battery Categories ({categories.length})</h2>
            <div className="divide-y divide-slate-100">
              {categories.map((c) => {
                const count = products.filter((p) => p.categorySlug === c.slug).length;
                return (
                  <div key={c.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{c.name}</div>
                      <div className="text-slate-500 font-mono">/{c.slug} · {c.subcategories.length} subcategories</div>
                    </div>
                    <span className="font-bold tabular-nums text-slate-700">{count} SKUs</span>
                  </div>
                );
              })}
            </div>
            <Can permission="categories.create">
              <form onSubmit={handleAddCategory} className="pt-4 border-t border-slate-100 space-y-2.5">
                <div className="text-xs font-bold text-slate-700">Add Custom Category</div>
                <input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Category Name (e.g. Marine Batteries)"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short description"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Category
                </button>
              </form>
            </Can>
          </section>
        )}

        {canViewBrands && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Partner Brands ({brands.length})</h2>
            <div className="divide-y divide-slate-100">
              {brands.map((b) => {
                const count = products.filter((p) => p.brandId === b.id).length;
                return (
                  <div key={b.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{b.name}</div>
                      <div className="text-slate-500">{b.warrantyHighlight} · Est. {b.foundedYear}</div>
                    </div>
                    <span className="font-bold tabular-nums text-slate-700">{count} SKUs</span>
                  </div>
                );
              })}
            </div>
            <Can permission="brands.create">
              <form onSubmit={handleAddBrand} className="pt-4 border-t border-slate-100 space-y-2.5">
                <div className="text-xs font-bold text-slate-700">Add Partner Brand</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="Brand Name"
                    className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                  <input
                    value={newBrandTagline}
                    onChange={(e) => setNewBrandTagline(e.target.value)}
                    placeholder="Brand Tagline"
                    className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <input
                  value={newBrandWarranty}
                  onChange={(e) => setNewBrandWarranty(e.target.value)}
                  placeholder="Warranty Highlight"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Brand
                </button>
              </form>
            </Can>
          </section>
        )}
      </div>
    </div>
  );
};

/* 2. Vehicle Compatibility Manager */
export const AdminVehiclesPage: React.FC = () => {
  const vehicleManufacturers = useCatalogueStore((s) => s.vehicleManufacturers);
  const vehicleModels = useCatalogueStore((s) => s.vehicleModels);
  const products = useCatalogueStore((s) => s.products);
  const addVehicleModel = useCatalogueStore((s) => s.addVehicleModel);
  const addVehicleCompatibility = useCatalogueStore((s) => s.addVehicleCompatibility);
  const removeVehicleCompatibility = useCatalogueStore((s) => s.removeVehicleCompatibility);

  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [makerName, setMakerName] = useState(vehicleManufacturers[0]?.name || 'Maruti Suzuki');
  const [modelName, setModelName] = useState('Swift');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Car');
  const [fuelType, setFuelType] = useState<FuelType>('Petrol');

  const [newModelMaker, setNewModelMaker] = useState(vehicleManufacturers[0]?.name || 'Maruti Suzuki');
  const [newModelName, setNewModelName] = useState('');
  const [newModelType, setNewModelType] = useState<VehicleType>('Car');

  const { hasAnyPermission } = usePermissions();
  const canCreateMapping = hasAnyPermission(['vehicles.fitment_mapping.create', 'vehicles.create']);
  const canDeleteMapping = hasAnyPermission(['vehicles.fitment_mapping.delete', 'vehicles.delete']);
  const canCreateModel = hasAnyPermission(['vehicles.vehicle_directory.create', 'vehicles.create']);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        Vehicle Fitment & Compatibility Mapping
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Map Fitment to Product */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Map Fitment to Battery SKU</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Battery SKU</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name} ({p.compatibleVehicles.length} mapped)
                </option>
              ))}
            </select>
          </div>

          {canCreateMapping && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                  className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Car">Car</option>
                  <option value="Bike">Bike</option>
                  <option value="Commercial">Commercial</option>
                  <option value="EV">EV</option>
                </select>
                <select
                  value={makerName}
                  onChange={(e) => setMakerName(e.target.value)}
                  className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {vehicleManufacturers.map((m) => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
                <input
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="Model Name"
                  className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value as FuelType)}
                  className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'].map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!selectedProduct) return;
                  addVehicleCompatibility(selectedProduct.id, {
                    vehicleType,
                    manufacturer: makerName,
                    model: modelName,
                    yearFrom: 2019,
                    yearTo: 2026,
                    fuelType,
                    variant: 'All Variants',
                  });
                  toast.success(`Mapped ${makerName} ${modelName} to ${selectedProduct.sku}`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Compatibility Mapping
              </button>
            </>
          )}

          {selectedProduct && (
            <div className="pt-3 border-t border-slate-100 space-y-2 max-h-64 overflow-y-auto">
              <div className="text-xs font-bold text-slate-700">
                Existing Mappings ({selectedProduct.compatibleVehicles.length})
              </div>
              {selectedProduct.compatibleVehicles.map((v, i) => (
                <div
                  key={`${v.model}-${i}`}
                  className="flex items-center justify-between text-xs py-1.5 px-3 rounded-lg bg-slate-50"
                >
                  <span>
                    <strong>{v.manufacturer} {v.model}</strong> · {v.fuelType} ({v.yearFrom}–{v.yearTo})
                  </span>
                  {canDeleteMapping && (
                    <button
                      type="button"
                      onClick={() => removeVehicleCompatibility(selectedProduct.id, i)}
                      className="text-red-600 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Vehicle Models Master List */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Vehicle Models Directory ({vehicleModels.length} models)
          </h2>
          {canCreateModel && (
            <div className="flex flex-wrap gap-2">
              <select
                value={newModelMaker}
                onChange={(e) => setNewModelMaker(e.target.value)}
                className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {vehicleManufacturers.map((m) => (
                  <option key={m.id} value={m.name}>{m.name}</option>
                ))}
              </select>
              <select
                value={newModelType}
                onChange={(e) => setNewModelType(e.target.value as VehicleType)}
                className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Car">Car</option>
                <option value="Bike">Bike</option>
                <option value="Commercial">Commercial</option>
                <option value="EV">EV</option>
              </select>
              <input
                value={newModelName}
                onChange={(e) => setNewModelName(e.target.value)}
                placeholder="New vehicle model"
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newModelName.trim()) return;
                  const mk = vehicleManufacturers.find((m) => m.name === newModelMaker) || vehicleManufacturers[0];
                  addVehicleModel({
                    manufacturerId: mk.id,
                    manufacturerName: mk.name,
                    name: newModelName.trim(),
                    vehicleType: newModelType,
                    fuelTypes: newModelType === 'EV' ? ['Electric'] : ['Petrol', 'Diesel'],
                    variants: ['Base', 'Top'],
                    yearStart: 2020,
                    yearEnd: 2026,
                  });
                  toast.success(`Added ${mk.name} ${newModelName}`);
                  setNewModelName('');
                }}
                className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
              >
                Add Model
              </button>
            </div>
          )}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 text-xs">
            {vehicleModels.map((vm) => (
              <div key={vm.id} className="py-2 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900">{vm.manufacturerName} {vm.name}</span>
                  <span className="text-slate-500 ml-2">({vm.vehicleType})</span>
                </div>
                <span className="text-slate-500 font-mono">{vm.yearStart}–{vm.yearEnd}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

/* 3. Inventory & Warehouses */
export const AdminInventoryPage: React.FC = () => {
  const products = useCatalogueStore((s) => s.products);
  const stockAdjustments = useCatalogueStore((s) => s.stockAdjustments);
  const adjustStock = useCatalogueStore((s) => s.adjustStock);
  const { currentUser, currentRole } = useAuth();
  const { hasAnyPermission } = usePermissions();
  const actorLabel = currentUser?.fullName || currentRole?.name || 'Inventory Staff';
  const canEditStock = hasAnyPermission(['inventory.edit', 'inventory.stock_control.edit']);
  const canViewLedger = hasAnyPermission(['inventory.adjustment_history.view', 'inventory.view']);

  const [filter, setFilter] = useState<'all' | 'low_stock' | 'out_of_stock'>('all');
  const [deltaMap, setDeltaMap] = useState<Record<string, number>>({});

  const visibleProducts = products.filter((p) => (filter === 'all' ? true : p.stockStatus === filter));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Inventory & Warehouse Hubs</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        {MOCK_WAREHOUSES.map((w) => (
          <div key={w.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
            <div className="text-sm font-bold text-slate-900">{w.name}</div>
            <div className="text-xs text-slate-500">{w.city}, {w.state} · Mgr: {w.manager}</div>
            <div className="text-xs font-semibold text-[#2563EB] pt-2">
              {w.activeSkus} active SKUs · {w.capacityUnits} capacity
            </div>
          </div>
        ))}
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">Stock Control ({visibleProducts.length} SKUs)</h2>
          <div className="flex gap-2 text-xs">
            {(['all', 'low_stock', 'out_of_stock'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`px-3 py-1.5 rounded-lg font-semibold ${
                  filter === k ? 'bg-[#0B1220] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {k.replace(/_/g, ' ').toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">SKU & Product</th>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3">Current Stock</th>
                <th className="px-4 py-3">Min Threshold</th>
                {canEditStock && <th className="px-4 py-3">Adjust (+/-)</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {visibleProducts.slice(0, 25).map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{p.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{p.sku}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.warehouse}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-bold ${
                        p.stockStatus === 'out_of_stock'
                          ? 'text-red-600'
                          : p.stockStatus === 'low_stock'
                            ? 'text-amber-600'
                            : 'text-emerald-700'
                      }`}
                    >
                      {p.stock} units
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{p.minStock}</td>
                  {canEditStock && (
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={deltaMap[p.id] ?? 10}
                          onChange={(e) =>
                            setDeltaMap((m) => ({ ...m, [p.id]: Number(e.target.value) }))
                          }
                          className="w-16 px-2 py-1 border border-slate-300 rounded text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const d = deltaMap[p.id] ?? 10;
                            adjustStock(p.id, d, 'Manual Warehouse Replenishment', actorLabel);
                            toast.success(`Adjusted ${p.sku} by ${d > 0 ? '+' : ''}${d}`);
                          }}
                          className="px-2.5 py-1 rounded bg-[#0B1220] text-white font-semibold"
                        >
                          Apply
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {canViewLedger && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Recent Stock Adjustment History</h2>
          <div className="space-y-2 text-xs">
            {stockAdjustments.slice(0, 8).map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-slate-100 tabular-nums">
                <div>
                  <span className="font-mono font-bold">{a.sku}</span> · {a.productName} ({a.reason})
                </div>
                <div className="font-semibold">
                  {a.previousStock} → <span className="text-[#2563EB]">{a.newStock}</span> ({a.delta >= 0 ? `+${a.delta}` : a.delta})
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

/* 4. Orders & Invoices */
export const AdminOrdersPage: React.FC = () => {
  const orders = useOperationsStore((s) => s.orders);
  const updateOrderStatus = useOperationsStore((s) => s.updateOrderStatus);
  const { hasPermission } = usePermissions();
  const canUpdateStatus = hasPermission('orders.update_status');
  const canCancelOrder = hasPermission('orders.cancel');
  const canDownloadInvoice = hasPermission('orders.download');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = orders.filter((o) => (statusFilter === 'all' ? true : o.orderStatus === statusFilter));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Orders & Invoices ({orders.length})</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value="all">All Order Statuses</option>
          {['placed', 'confirmed', 'processing', 'packed', 'out_for_delivery', 'delivered', 'cancelled'].map((st) => (
            <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer & City</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total (Incl. GST)</th>
                <th className="px-4 py-3">Order Status</th>
                {canDownloadInvoice && <th className="px-4 py-3 text-right">Invoice</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-bold text-slate-900">{o.orderNumber}</div>
                    <div className="text-[11px] text-slate-500">{formatDate(o.createdAt)}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{o.customerName}</div>
                    <div className="text-[11px] text-slate-500">{o.shippingAddress.city} · {o.paymentMethod.toUpperCase()}</div>
                  </td>
                  <td className="px-4 py-3">
                    {o.items.map((it) => (
                      <div key={it.sku} className="text-[11px] text-slate-700">
                        {it.quantity}× {it.productName}
                      </div>
                    ))}
                  </td>
                  <td className="px-4 py-3 font-extrabold text-slate-900">{formatINR(o.totalAmount)}</td>
                  <td className="px-4 py-3">
                    {canUpdateStatus ? (
                      <select
                        value={o.orderStatus}
                        onChange={(e) => {
                          updateOrderStatus(o.id, e.target.value as OrderStatus);
                          toast.success(`Order ${o.orderNumber} updated to ${e.target.value}`);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded-md bg-white"
                      >
                        {['placed', 'confirmed', 'processing', 'packed', 'out_for_delivery', 'delivered', 'cancelled'].map((st) => (
                          <option key={st} value={st} disabled={st === 'cancelled' && !canCancelOrder}>
                            {st.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold capitalize">
                        {o.orderStatus.replace(/_/g, ' ')}
                      </span>
                    )}
                  </td>
                  {canDownloadInvoice && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => downloadDemoOrderInvoice(o)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="w-3.5 h-3.5" /> Invoice
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* 5. Exchange Inspection Queue */
export const AdminExchangePage: React.FC = () => {
  const exchangeRequests = useOperationsStore((s) => s.exchangeRequests);
  const updateExchangeInspection = useOperationsStore((s) => s.updateExchangeInspection);
  const { hasPermission, hasAnyPermission } = usePermissions();
  const canEditRebate = hasPermission('exchange.edit');
  const canApproveOrReject = hasAnyPermission([
    'exchange.approve',
    'exchange.reject',
    'exchange.update_status',
  ]);
  const canApprove = hasPermission('exchange.approve');
  const canReject = hasPermission('exchange.reject');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        Old Battery Exchange Inspection Queue ({exchangeRequests.length})
      </h1>
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Order & Customer</th>
                <th className="px-4 py-3">Old Battery</th>
                <th className="px-4 py-3">Estimated / Final Rebate</th>
                <th className="px-4 py-3">Inspection Status</th>
                <th className="px-4 py-3">Inspector Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {exchangeRequests.map((ex) => (
                <tr key={ex.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-bold">{ex.orderNumber}</div>
                    <div className="text-[11px] text-slate-500">{ex.customerName} · {ex.city}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{ex.oldBatteryBrand} ({ex.oldBatteryAh}Ah)</div>
                    <div className="text-[11px] text-slate-500">{ex.oldBatteryType}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-[11px] text-slate-500">Est: {formatINR(ex.estimatedDiscount)}</div>
                    {canEditRebate ? (
                      <input
                        type="number"
                        value={ex.finalDiscount}
                        onChange={(e) =>
                          updateExchangeInspection(
                            ex.id,
                            ex.inspectionStatus,
                            Number(e.target.value),
                            ex.inspectorNotes
                          )
                        }
                        className="w-24 px-2 py-1 mt-1 border border-slate-300 rounded text-xs font-bold"
                      />
                    ) : (
                      <div className="text-xs font-bold text-slate-900 mt-0.5">
                        Final: {formatINR(ex.finalDiscount)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {canApproveOrReject ? (
                      <select
                        value={ex.inspectionStatus}
                        onChange={(e) => {
                          updateExchangeInspection(
                            ex.id,
                            e.target.value as ExchangeRequest['inspectionStatus'],
                            ex.finalDiscount,
                            ex.inspectorNotes
                          );
                          toast.success(`Updated inspection for ${ex.orderNumber}`);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded-md bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="inspected_pass" disabled={!canApprove}>
                          Inspected Pass
                        </option>
                        <option value="adjusted">Adjusted</option>
                        <option value="rejected" disabled={!canReject}>
                          Rejected
                        </option>
                      </select>
                    ) : (
                      <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold capitalize">
                        {ex.inspectionStatus.replace(/_/g, ' ')}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs">{ex.inspectorNotes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* 6. Doorstep Installations */
export const AdminInstallationsPage: React.FC = () => {
  const installationRequests = useOperationsStore((s) => s.installationRequests);
  const updateInstallationStatus = useOperationsStore((s) => s.updateInstallationStatus);
  const { hasPermission } = usePermissions();
  const canAssignTech = hasPermission('installation.assign');
  const canUpdateStatus = hasPermission('installation.update_status');
  const canCancel = hasPermission('installation.cancel');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        Doorstep Installation Dispatch ({installationRequests.length})
      </h1>
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Order & Customer</th>
                <th className="px-4 py-3">Product & Fitment</th>
                <th className="px-4 py-3">Slot & City</th>
                <th className="px-4 py-3">Technician</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {installationRequests.map((inst) => (
                <tr key={inst.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-bold">{inst.orderNumber}</div>
                    <div className="text-[11px] text-slate-500">{inst.customerName} · {inst.customerPhone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{inst.productName}</div>
                    <div className="text-[11px] text-slate-500">{inst.vehicleOrSystem}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{inst.preferredDate} · {inst.preferredSlot}</div>
                    <div className="text-[11px] text-slate-500">{inst.city} ({inst.pincode})</div>
                  </td>
                  <td className="px-4 py-3">
                    {canAssignTech ? (
                      <input
                        value={inst.technicianName}
                        onChange={(e) =>
                          updateInstallationStatus(inst.id, inst.status, e.target.value)
                        }
                        className="px-2.5 py-1 border border-slate-300 rounded text-xs w-36"
                      />
                    ) : (
                      <span className="font-medium text-slate-700">{inst.technicianName}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {canUpdateStatus ? (
                      <select
                        value={inst.status}
                        onChange={(e) => {
                          updateInstallationStatus(
                            inst.id,
                            e.target.value as InstallationRequest['status']
                          );
                          toast.success(`Updated installation status for ${inst.orderNumber}`);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded-md bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled" disabled={!canCancel}>
                          Cancelled
                        </option>
                      </select>
                    ) : (
                      <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold capitalize">
                        {inst.status.replace(/_/g, ' ')}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* 7. Delivery Cities & Pincodes */
export const AdminDeliveryPage: React.FC = () => {
  const serviceCities = useOperationsStore((s) => s.serviceCities);
  const addCity = useOperationsStore((s) => s.addCity);

  const [cityName, setCityName] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincodesStr, setPincodesStr] = useState('');

  const handleAddCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityName.trim() || !pincodesStr.trim()) return;
    addCity({
      city: cityName.trim(),
      state: stateName.trim() || 'India',
      pincodes: pincodesStr.split(',').map((s) => s.trim()).filter(Boolean),
      standardDeliveryEta: '24 Hours',
      expressDeliveryEta: 'Same Day (4–6 Hrs)',
      deliveryCharge: 199,
      freeDeliveryAbove: 3999,
      installationAvailable: true,
      storePickupAddress: `Voltora Partner Hub, ${cityName.trim()}`,
      isActive: true,
    });
    toast.success(`Added serviceable city ${cityName}`);
    setCityName('');
    setStateName('');
    setPincodesStr('');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        Serviceable Cities, Pincodes & Store Hubs ({serviceCities.length})
      </h1>

      <Can permission="delivery.create">
        <form onSubmit={handleAddCity} className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">City Name</label>
            <input value={cityName} onChange={(e) => setCityName(e.target.value)} placeholder="e.g. Surat" className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
            <input value={stateName} onChange={(e) => setStateName(e.target.value)} placeholder="Gujarat" className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Pincodes (comma separated)</label>
            <input value={pincodesStr} onChange={(e) => setPincodesStr(e.target.value)} placeholder="395001, 395007" className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold">
            Add Service City
          </button>
        </form>
      </Can>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {serviceCities.map((c) => (
          <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 text-xs">
            <div className="flex justify-between font-bold text-slate-900 text-sm">
              <span>{c.city}, {c.state}</span>
              <span className="text-emerald-700">{c.expressDeliveryEta}</span>
            </div>
            <div className="text-slate-600">{c.storePickupAddress}</div>
            <div className="font-mono text-[11px] text-slate-500">
              Pincodes: {c.pincodes.join(', ')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 8. Customers & Support Tickets */
export const AdminCustomersPage: React.FC = () => {
  const customers = useOperationsStore((s) => s.customers);
  const tickets = useOperationsStore((s) => s.tickets);
  const updateTicketStatus = useOperationsStore((s) => s.updateTicketStatus);
  const { hasAnyPermission } = usePermissions();

  const canViewDirectory = hasAnyPermission(['customers.directory.view', 'customers.view']);
  const canViewTickets = hasAnyPermission(['customers.tickets.view', 'customers.view']);
  const canUpdateTicketStatus = hasAnyPermission([
    'customers.tickets.update_status',
    'customers.update_status',
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Customers & Support Desk</h1>

      {canViewDirectory && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">Registered Demo Customers ({customers.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spent</th>
                  <th className="px-4 py-3">Vehicles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{c.name}</div>
                      <div className="text-[11px] text-slate-500">{c.email} · {c.phone}</div>
                    </td>
                    <td className="px-4 py-3">{c.city}, {c.state}</td>
                    <td className="px-4 py-3">{c.totalOrders}</td>
                    <td className="px-4 py-3 font-bold">{formatINR(c.totalSpent)}</td>
                    <td className="px-4 py-3">{c.vehicles.length} vehicle(s)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {canViewTickets && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">Support Tickets ({tickets.length})</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {tickets.map((t) => (
              <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <div className="font-bold text-slate-900">
                    <span className="font-mono text-[#2563EB] mr-2">{t.ticketNumber}</span>
                    {t.subject}
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    {t.customerName} · {t.category} · Priority: {t.priority}
                  </div>
                </div>
                {canUpdateTicketStatus ? (
                  <select
                    value={t.status}
                    onChange={(e) => {
                      updateTicketStatus(t.id, e.target.value as SupportTicket['status']);
                      toast.success(`Ticket ${t.ticketNumber} updated`);
                    }}
                    className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                ) : (
                  <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold capitalize">
                    {t.status.replace('_', ' ')}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

/* 9. Marketing, Coupons & Reviews */
export const AdminMarketingPage: React.FC = () => {
  const coupons = useOperationsStore((s) => s.coupons);
  const addCoupon = useOperationsStore((s) => s.addCoupon);
  const toggleCoupon = useOperationsStore((s) => s.toggleCoupon);
  const reviews = useOperationsStore((s) => s.reviews);
  const newsletterSubscribers = useOperationsStore((s) => s.newsletterSubscribers);

  const { hasAnyPermission } = usePermissions();
  const canViewCoupons = hasAnyPermission(['marketing.coupons.view', 'marketing.view']);
  const canCreateCoupon = hasAnyPermission(['marketing.coupons.create', 'marketing.create']);
  const canToggleCoupon = hasAnyPermission([
    'marketing.coupons.update_status',
    'marketing.update_status',
  ]);
  const canViewEngagement = hasAnyPermission(['marketing.engagement.view', 'marketing.view']);

  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [discountValue, setDiscountValue] = useState(500);

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    addCoupon({
      code: code.trim().toUpperCase(),
      title: title.trim(),
      description: `Flat ${formatINR(discountValue)} promotional discount`,
      discountType: 'flat',
      discountValue,
      minOrderAmount: 3500,
      applicableCategory: 'all',
      validUntil: '2026-12-31',
      isActive: true,
    });
    toast.success(`Created coupon ${code.toUpperCase()}`);
    setCode('');
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Marketing, Coupons & Reviews</h1>

      {canCreateCoupon && (
        <form onSubmit={handleAddCoupon} className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Coupon Code</label>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="VOLT750" className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono uppercase" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Offer Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Festival Power Offer" className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Flat Discount (₹)</label>
            <input type="number" value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg tabular-nums" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold">
            Create Coupon
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {canViewCoupons && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Promo Coupons ({coupons.length})</h2>
            <div className="divide-y divide-slate-100 text-xs">
              {coupons.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-mono font-bold text-slate-900">{c.code}</span> — {c.title}
                    <div className="text-slate-500">Min order {formatINR(c.minOrderAmount)} · Valid till {c.validUntil}</div>
                  </div>
                  {canToggleCoupon ? (
                    <button
                      type="button"
                      onClick={() => toggleCoupon(c.id)}
                      className={`px-3 py-1 rounded-md font-semibold ${
                        c.isActive ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Paused'}
                    </button>
                  ) : (
                    <span
                      className={`px-3 py-1 rounded-md font-semibold ${
                        c.isActive ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Paused'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {canViewEngagement && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Newsletter Subscribers ({newsletterSubscribers.length}) & Reviews ({reviews.length})
            </h2>
            <div className="space-y-2 text-xs">
              {newsletterSubscribers.map((s) => (
                <div key={s.email} className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="font-mono">{s.email}</span>
                  <span className="text-slate-500">{formatDate(s.subscribedAt)}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 space-y-2 text-xs">
              <div className="font-bold text-slate-700">Recent Product Reviews</div>
              {reviews.slice(0, 4).map((r) => (
                <div key={r.id} className="p-3 rounded-lg bg-slate-50">
                  <div className="font-bold">{r.title} ({r.rating}/5)</div>
                  <div className="text-slate-600 mt-0.5">{r.customerName} · {r.city}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

/* 10. Content & SEO */
export const AdminContentPage: React.FC = () => {
  const blogs = useOperationsStore((s) => s.blogs);
  const faqs = useOperationsStore((s) => s.faqs);
  const { hasAnyPermission } = usePermissions();
  const canViewBlogs = hasAnyPermission(['content.blogs.view', 'content.view']);
  const canViewFaqs = hasAnyPermission(['content.faqs.view', 'content.view']);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Content, Guides & Storefront SEO</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {canViewBlogs && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Published Guides ({blogs.length})</h2>
            {blogs.map((b) => (
              <div key={b.id} className="py-2.5 border-b border-slate-100 text-xs">
                <div className="font-bold text-slate-900">{b.title}</div>
                <div className="text-slate-500 mt-0.5">{b.category} · {b.readTime} · /{b.slug}</div>
              </div>
            ))}
          </section>
        )}
        {canViewFaqs && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">FAQ Knowledge Base ({faqs.length})</h2>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 text-xs">
              {faqs.map((f) => (
                <div key={f.id} className="py-2.5">
                  <div className="font-bold text-slate-900">{f.question}</div>
                  <div className="text-slate-500 mt-0.5">{f.category}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

/* 11. Reports & Analytics */
export const AdminReportsPage: React.FC = () => {
  const products = useCatalogueStore((s) => s.products);
  const categories = useCatalogueStore((s) => s.categories);
  const orders = useOperationsStore((s) => s.orders);

  const categoryPerformance = useMemo(() => {
    return categories.map((c) => {
      const catProds = products.filter((p) => p.categorySlug === c.slug);
      const salesUnits = catProds.reduce((s, p) => s + p.salesCount, 0);
      const estRevenue = catProds.reduce((s, p) => s + p.salesCount * p.sellingPrice, 0);
      return {
        category: c.shortName,
        units: salesUnits,
        revenueLakhs: Number((estRevenue / 100000).toFixed(2)),
      };
    });
  }, [categories, products]);

  const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
  const aov = orders.length ? Math.round(totalRevenue / orders.length) : 0;

  const exportCategoryCsv = () => {
    const header = 'Category,SalesUnits,EstRevenueLakhsINR';
    const lines = categoryPerformance.map(
      (c) => `"${c.category}",${c.units},${c.revenueLakhs}`
    );
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Voltora-Category-Analytics.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported category analytics CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Reports & Storefront Analytics</h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs text-slate-500 tabular-nums">
            Total Order Volume: <strong>{formatINR(totalRevenue)}</strong> · Avg Order Value:{' '}
            <strong>{formatINR(aov)}</strong>
          </div>
          <Can permission="reports.export">
            <button
              type="button"
              onClick={exportCategoryCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </Can>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Category Revenue Contribution (₹ Lakhs)</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="category" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="revenueLakhs" fill="#2563EB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

/* 12. Settings, Dynamic RBAC Matrix Overview, Audit Logs & Reset */
export const AdminSettingsPage: React.FC = () => {
  const catalogueLogs = useCatalogueStore((s) => s.catalogueLogs);
  const resetCatalogue = useCatalogueStore((s) => s.resetCatalogue);
  const resetOperations = useOperationsStore((s) => s.resetOperations);
  const resetCatalogueServices = useCatalogueServiceStore((s) => s.resetCatalogueServices);
  const resetAuth = useAuthStore((s) => s.resetAuth);
  const clearCart = useCartStore((s) => s.clearCart);
  const roles = useRbacStore((s) => s.roles);
  const users = useRbacStore((s) => s.users);
  const resetRbac = useRbacStore((s) => s.resetRbac);

  const [resetOpen, setResetOpen] = useState(false);

  const handleResetAll = () => {
    resetCatalogue();
    resetOperations();
    resetCatalogueServices();
    resetAuth();
    resetRbac();
    clearCart();
    setResetOpen(false);
    toast.success('All demo data and RBAC seed roles restored to initial state.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Roles, API Architecture & Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic RBAC matrix overview, future Node.js/NestJS API integration toggles, and demo state management.
          </p>
        </div>
        <Can permission="settings.edit">
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <RotateCcw className="w-4 h-4" /> Reset All Demo Data
          </button>
        </Can>
      </div>

      {/* Dynamic RBAC Matrix */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Active Dynamic RBAC Directory ({roles.length} Roles)
          </h2>
          <Can permission="roles.view">
            <Link to="/admin/roles" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Configure Roles & Permissions →
            </Link>
          </Can>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Users</th>
                <th className="px-4 py-2.5">Permitted Modules</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roles.map((r) => {
                const assignedCount = users.filter((u) => u.roleId === r.id).length;
                const modulesSummary = r.isSystem
                  ? 'All Modules & Actions (Unrestricted)'
                  : Array.from(new Set(r.permissions.map((p) => p.split('.')[0]))).join(' · ') || 'None';
                return (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {r.name}
                      {r.isSystem && (
                        <span className="ml-2 text-[10px] font-semibold uppercase text-blue-700">
                          System
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-700">{r.status}</td>
                    <td className="px-4 py-3 tabular-nums text-slate-700">{assignedCount}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                      {modulesSummary}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Future Backend Integration Architecture */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-xs">
        <h2 className="text-base font-bold text-slate-900">Future Backend Integration Configuration</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <div className="text-slate-500">Execution Mode</div>
            <div className="font-mono font-bold text-slate-900 mt-0.5">
              VITE_USE_MOCK_API = {String(BRAND_CONFIG.api.useMockApi)}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Configured API Base URL</div>
            <div className="font-mono font-bold text-slate-900 mt-0.5">
              {BRAND_CONFIG.api.baseUrl || '(Mock Adapter Active — Set VITE_API_BASE_URL)'}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Target Production Stack</div>
            <div className="font-semibold text-slate-900 mt-0.5">
              Node.js / NestJS + PostgreSQL + Prisma + JWT RBAC
            </div>
          </div>
        </div>
      </section>

      {/* Activity Log */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h2 className="text-base font-bold text-slate-900">Catalogue Audit Log</h2>
        <div className="divide-y divide-slate-100 text-xs">
          {catalogueLogs.slice(0, 12).map((log) => (
            <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-900">{log.actorName}</span> ·{' '}
                <span className="font-mono text-[#2563EB]">{log.action}</span> · {log.targetName}
                <div className="text-slate-500">{log.details}</div>
              </div>
              <span className="text-slate-500 tabular-nums">{formatDate(log.timestamp)}</span>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={resetOpen}
        title="Reset all Voltora Power demo data?"
        description="This restores all products, orders, work orders, RBAC roles/users, coupons, and cart items back to the initial demonstration seed."
        variant="danger"
        confirmLabel="Reset Demo Data"
        onConfirm={handleResetAll}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
};
