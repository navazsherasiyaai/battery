import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  Plus,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { AdminDataTable, ColumnDef } from '@/src/components/admin/AdminDataTable';
import { BatteryArtwork } from '@/src/components/common/BatteryArtwork';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { useAuth, usePermissions } from '@/src/rbac/hooks';
import { Can } from '@/src/rbac/guards';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { Product, ProductStatus } from '@/src/types';
import { formatINR } from '@/src/utils/formatters';

export const AdminProductsPage: React.FC = () => {
  const products = useCatalogueStore((s) => s.products);
  const categories = useCatalogueStore((s) => s.categories);
  const brands = useCatalogueStore((s) => s.brands);
  const setProductStatus = useCatalogueStore((s) => s.setProductStatus);
  const duplicateProduct = useCatalogueStore((s) => s.duplicateProduct);
  const deleteProduct = useCatalogueStore((s) => s.deleteProduct);

  const { currentUser, currentRole } = useAuth();
  const { hasAnyPermission } = usePermissions();
  const actorName = currentUser?.fullName || currentRole?.name || 'Admin';
  const actorRoleCode = currentRole?.code || 'admin';

  const canCreate = hasAnyPermission(['products.create', 'products.editor.create']);
  const canEdit = hasAnyPermission(['products.edit', 'products.editor.edit']);
  const canPublish = hasAnyPermission(['products.publish', 'products.list.publish']);
  const canDuplicate = hasAnyPermission(['products.duplicate', 'products.list.duplicate']);
  const canDelete = hasAnyPermission(['products.delete', 'products.list.delete']);
  const canExport = hasAnyPermission(['products.export', 'products.list.export']);
  const canImport = hasAnyPermission(['products.import', 'products.bulk_import.view']);

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<string>('all');

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    variant: 'danger' | 'primary';
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    variant: 'primary',
    onConfirm: () => {},
  });

  const filteredRows = useMemo(() => {
    return products.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && p.categorySlug !== categoryFilter) return false;
      if (brandFilter !== 'all' && p.brandId !== brandFilter) return false;
      if (stockFilter !== 'all' && p.stockStatus !== stockFilter) return false;
      return true;
    });
  }, [products, statusFilter, categoryFilter, brandFilter, stockFilter]);

  const counts = useMemo(() => {
    return {
      total: products.length,
      published: products.filter((p) => p.status === 'published').length,
      draft: products.filter((p) => p.status === 'draft').length,
      pending_review: products.filter((p) => p.status === 'pending_review').length,
      archived: products.filter((p) => p.status === 'archived').length,
    };
  }, [products]);

  const columns: ColumnDef<Product>[] = [
    {
      key: 'product',
      label: 'Product & SKU',
      sortable: true,
      sortValue: (r) => r.name,
      csvValue: (r) => `${r.name} (${r.sku})`,
      render: (r) => (
        <div className="flex items-center gap-3 min-w-[240px]">
          <div className="w-12 h-12 rounded-lg border border-slate-200 bg-slate-50 shrink-0 overflow-hidden">
            <BatteryArtwork
              product={r}
              brandName={r.brandName}
              categorySlug={r.categorySlug}
              capacityAh={r.capacityAh}
              voltage={r.voltage}
              compact
              className="w-full h-full"
            />
          </div>
          <div className="min-w-0">
            {canEdit ? (
              <Link
                to={`/admin/products/edit/${r.id}`}
                className="font-semibold text-slate-900 hover:text-brand-600 line-clamp-1"
              >
                {r.name}
              </Link>
            ) : (
              <span className="font-semibold text-slate-900 line-clamp-1">{r.name}</span>
            )}
            <div className="text-[11px] text-slate-500 font-mono truncate">
              {r.sku} · {r.brandName}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category & Specs',
      sortable: true,
      sortValue: (r) => r.categoryName,
      csvValue: (r) => `${r.categoryName} (${r.capacityAh}Ah ${r.voltage}V)`,
      render: (r) => (
        <div className="text-xs">
          <div className="font-medium text-slate-800">{r.categoryName}</div>
          <div className="text-[11px] text-slate-500 font-mono">
            {r.capacityAh}Ah · {r.voltage}V · {r.totalWarrantyMonths}M
          </div>
        </div>
      ),
    },
    {
      key: 'pricing',
      label: 'Price / Exchange',
      sortable: true,
      sortValue: (r) => r.sellingPrice,
      csvValue: (r) => r.sellingPrice,
      render: (r) => (
        <div className="text-xs tabular-nums">
          <div className="font-bold text-slate-900">{formatINR(r.sellingPrice)}</div>
          <div className="text-[11px] text-slate-500">
            MRP {formatINR(r.mrp)} · Exch {formatINR(r.priceWithExchange)}
          </div>
        </div>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      sortable: true,
      sortValue: (r) => r.stock,
      csvValue: (r) => r.stock,
      render: (r) => (
        <div className="text-xs tabular-nums">
          <span
            className={`font-bold ${
              r.stockStatus === 'out_of_stock'
                ? 'text-red-600'
                : r.stockStatus === 'low_stock'
                  ? 'text-amber-600'
                  : 'text-emerald-700'
            }`}
          >
            {r.stock} units
          </span>
          <div className="text-[11px] text-slate-500">{r.warehouse.split(' ')[0]}</div>
        </div>
      ),
    },
    {
      key: 'compat',
      label: 'Fitment',
      sortable: true,
      sortValue: (r) => r.compatibleVehicles.length,
      csvValue: (r) => r.compatibleVehicles.length,
      defaultHidden: true,
      render: (r) => (
        <span className="text-xs font-mono text-slate-700">
          {r.compatibleVehicles.length} vehicles
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      csvValue: (r) => r.status,
      render: (r) =>
        canPublish || canEdit ? (
          <select
            value={r.status}
            onChange={(e) => {
              const next = e.target.value as ProductStatus;
              setProductStatus(r.id, next, actorName, actorRoleCode);
              toast.success(`${r.sku} marked as ${next.replace('_', ' ')}`);
            }}
            className={`text-xs font-semibold px-2 py-1 rounded-md border ${
              r.status === 'published'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : r.status === 'draft'
                  ? 'border-slate-200 bg-slate-100 text-slate-700'
                  : r.status === 'pending_review'
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            <option value="published" disabled={!canPublish}>
              Published
            </option>
            <option value="draft" disabled={!canEdit}>
              Draft
            </option>
            <option value="pending_review" disabled={!canEdit}>
              Pending Review
            </option>
            <option value="archived" disabled={!canEdit}>
              Archived
            </option>
          </select>
        ) : (
          <span
            className={`inline-block text-xs font-semibold px-2 py-1 rounded-md border capitalize ${
              r.status === 'published'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : r.status === 'draft'
                  ? 'border-slate-200 bg-slate-100 text-slate-700'
                  : r.status === 'pending_review'
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {r.status.replace('_', ' ')}
          </span>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          {canEdit && (
            <Link
              to={`/admin/products/edit/${r.id}`}
              title="Edit Product"
              className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Edit3 className="w-4 h-4" />
            </Link>
          )}
          {canDuplicate && (
            <button
              type="button"
              title="Duplicate Product"
              onClick={() => {
                const copy = duplicateProduct(r.id, actorName, actorRoleCode);
                if (copy) toast.success(`Duplicated into Draft: ${copy.sku}`);
              }}
              className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Copy className="w-4 h-4" />
            </button>
          )}
          <Link
            to={`/product/${r.slug}`}
            title="View on Storefront"
            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 hover:text-brand-600"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
          {canDelete && (
            <button
              type="button"
              title="Delete Product"
              onClick={() =>
                setConfirmState({
                  open: true,
                  title: `Delete ${r.sku}?`,
                  description: `This removes "${r.name}" from the local browser catalogue state. You can reset demo data later from Settings.`,
                  variant: 'danger',
                  onConfirm: () => {
                    deleteProduct(r.id);
                    toast.success(`Deleted ${r.sku}`);
                    setConfirmState((s) => ({ ...s, open: false }));
                  },
                })
              }
              className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Product Catalogue</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {counts.total} total SKUs · {counts.published} published · {counts.draft} drafts ·{' '}
            {counts.pending_review} pending review · {counts.archived} archived
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canImport && (
            <Link
              to="/admin/products/import"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileSpreadsheet className="w-4 h-4 text-brand-600" />
              Bulk Excel / CSV Import
            </Link>
          )}
          {canCreate && (
            <Link
              to="/admin/products/add"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold hover:bg-slate-800"
            >
              <Plus className="w-4 h-4 text-brand-lime" />
              Add New Battery
            </Link>
          )}
        </div>
      </div>

      <AdminDataTable
        title="All Battery SKUs"
        rows={filteredRows}
        columns={columns}
        searchPlaceholder="Search by name, SKU, brand, Ah..."
        searchFilter={(r, q) =>
          r.name.toLowerCase().includes(q) ||
          r.sku.toLowerCase().includes(q) ||
          r.brandName.toLowerCase().includes(q) ||
          `${r.capacityAh}ah`.includes(q)
        }
        exportFileName="voltora-battery-catalogue.csv"
        canExport={canExport}
        filterSlot={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published ({counts.published})</option>
              <option value="draft">Draft ({counts.draft})</option>
              <option value="pending_review">Pending Review ({counts.pending_review})</option>
              <option value="archived">Archived ({counts.archived})</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Brands</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Stock Levels</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>
        }
        bulkActions={
          canPublish || canEdit || canDelete
            ? (selectedIds, clearSelection) => (
                <>
                  <Can anyOf={['products.publish', 'products.list.publish']}>
                    <button
                      type="button"
                      onClick={() => {
                        selectedIds.forEach((id) =>
                          setProductStatus(id, 'published', actorName, actorRoleCode)
                        );
                        toast.success(`Published ${selectedIds.length} product(s) to storefront.`);
                        clearSelection();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-600 text-white font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Publish
                    </button>
                  </Can>
                  <Can anyOf={['products.edit', 'products.editor.edit']}>
                    <button
                      type="button"
                      onClick={() => {
                        selectedIds.forEach((id) =>
                          setProductStatus(id, 'draft', actorName, actorRoleCode)
                        );
                        toast.success(`Moved ${selectedIds.length} product(s) to Draft.`);
                        clearSelection();
                      }}
                      className="px-3 py-1.5 rounded-md bg-slate-700 text-white font-semibold"
                    >
                      Move to Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmState({
                          open: true,
                          title: `Archive ${selectedIds.length} selected product(s)?`,
                          description:
                            'Archived products will immediately hide from public storefront browsing and search results.',
                          variant: 'primary',
                          onConfirm: () => {
                            selectedIds.forEach((id) =>
                              setProductStatus(id, 'archived', actorName, actorRoleCode)
                            );
                            toast.success(`Archived ${selectedIds.length} product(s).`);
                            clearSelection();
                            setConfirmState((s) => ({ ...s, open: false }));
                          },
                        });
                      }}
                      className="px-3 py-1.5 rounded-md bg-amber-600 text-white font-semibold"
                    >
                      Archive
                    </button>
                  </Can>
                  <Can anyOf={['products.delete', 'products.list.delete']}>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmState({
                          open: true,
                          title: `Delete ${selectedIds.length} selected product(s)?`,
                          description: 'Selected SKUs will be deleted from the local catalogue.',
                          variant: 'danger',
                          onConfirm: () => {
                            selectedIds.forEach((id) => deleteProduct(id));
                            toast.success(`Deleted ${selectedIds.length} product(s).`);
                            clearSelection();
                            setConfirmState((s) => ({ ...s, open: false }));
                          },
                        });
                      }}
                      className="px-3 py-1.5 rounded-md bg-red-600 text-white font-semibold"
                    >
                      Delete
                    </button>
                  </Can>
                </>
              )
            : undefined
        }
      />

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        variant={confirmState.variant}
        confirmLabel="Confirm"
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />
    </div>
  );
};
