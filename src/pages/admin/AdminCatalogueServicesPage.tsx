import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Briefcase,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  Lock,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { workOrderSchema, WorkOrderFormValues } from '@/src/schemas';
import { useCatalogueServiceStore } from '@/src/stores/useCatalogueServiceStore';
import { usePermissions } from '@/src/rbac/hooks';
import { CatalogueWorkOrder } from '@/src/types';
import { formatINR } from '@/src/utils/formatters';
import { downloadGenmaxServiceInvoice } from '@/src/utils/invoiceGenerator';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';

export const AdminCatalogueServicesPage: React.FC = () => {
  const workOrders = useCatalogueServiceStore((s) => s.workOrders);
  const serviceRates = useCatalogueServiceStore((s) => s.serviceRates);
  const createWorkOrder = useCatalogueServiceStore((s) => s.createWorkOrder);
  const updateWorkOrder = useCatalogueServiceStore((s) => s.updateWorkOrder);
  const deleteWorkOrder = useCatalogueServiceStore((s) => s.deleteWorkOrder);
  const updateServiceRate = useCatalogueServiceStore((s) => s.updateServiceRate);
  const calculateOrderTotal = useCatalogueServiceStore((s) => s.calculateOrderTotal);

  const { hasPermission, hasAnyPermission } = usePermissions();
  const canEditRates = hasPermission('catalogue_services.rates.edit');
  const canCreateOrder = hasAnyPermission([
    'catalogue_services.create',
    'catalogue_services.work_orders.create',
  ]);
  const canEditOrder = hasAnyPermission([
    'catalogue_services.edit',
    'catalogue_services.work_orders.edit',
  ]);
  const canDeleteOrder = hasAnyPermission([
    'catalogue_services.delete',
    'catalogue_services.work_orders.delete',
  ]);
  const canApproveOrder = hasAnyPermission([
    'catalogue_services.approve',
    'catalogue_services.work_orders.approve',
  ]);
  const canDownload = hasAnyPermission([
    'catalogue_services.download',
    'catalogue_services.work_orders.download',
  ]);
  const canExport = hasAnyPermission([
    'catalogue_services.export',
    'catalogue_services.work_orders.export',
  ]);

  const [workStatusFilter, setWorkStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<CatalogueWorkOrder | null>(null);
  const [estimateOrder, setEstimateOrder] = useState<CatalogueWorkOrder | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CatalogueWorkOrder | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<WorkOrderFormValues>({
    resolver: zodResolver(workOrderSchema) as any,
    defaultValues: {
      title: '',
      assignedManager: 'Riya Trivedi',
      uploadType: 'detailed_entry',
      productsRequested: 20,
      productsCompleted: 0,
      productsRejected: 0,
      imagesProcessed: 20,
      compatibilityMappingsCount: 15,
      paymentStatus: 'unpaid',
      workStatus: 'pending',
      clientApprovalStatus: 'pending',
      internalNotes: '',
    },
  });

  const wUploadType = watch('uploadType');
  const wProducts = Number(watch('productsRequested') || 0);
  const wImages = Number(watch('imagesProcessed') || 0);
  const wCompat = Number(watch('compatibilityMappingsCount') || 0);

  const liveCalc = calculateOrderTotal({
    uploadType: wUploadType || 'detailed_entry',
    productsCount: wProducts,
    imagesCount: wImages,
    compatCount: wCompat,
  });

  const openCreateModal = () => {
    setEditingOrder(null);
    reset({
      title: '',
      assignedManager: 'Riya Trivedi',
      uploadType: 'detailed_entry',
      productsRequested: 25,
      productsCompleted: 0,
      productsRejected: 0,
      imagesProcessed: 25,
      compatibilityMappingsCount: 20,
      paymentStatus: 'unpaid',
      workStatus: 'pending',
      clientApprovalStatus: 'pending',
      internalNotes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (wo: CatalogueWorkOrder) => {
    setEditingOrder(wo);
    reset({
      title: wo.title,
      assignedManager: wo.assignedManager,
      uploadType: wo.uploadType,
      productsRequested: wo.productsRequested,
      productsCompleted: wo.productsCompleted,
      productsRejected: wo.productsRejected,
      imagesProcessed: wo.imagesProcessed,
      compatibilityMappingsCount: wo.compatibilityMappingsCount,
      paymentStatus: wo.paymentStatus,
      workStatus: wo.workStatus,
      clientApprovalStatus: wo.clientApprovalStatus,
      internalNotes: wo.internalNotes,
    });
    setModalOpen(true);
  };

  const onSubmitWorkOrder = handleSubmit((data) => {
    const today = new Date().toISOString().slice(0, 10);
    if (editingOrder) {
      updateWorkOrder(editingOrder.id, {
        ...data,
        completionDate: data.workStatus === 'completed' ? today : editingOrder.completionDate,
      });
      toast.success(`Updated work order ${editingOrder.workOrderNumber}`);
    } else {
      const created = createWorkOrder({
        title: data.title,
        clientDataReceivedDate: today,
        assignedManager: data.assignedManager,
        uploadType: data.uploadType,
        productsRequested: data.productsRequested,
        productsCompleted: data.productsCompleted,
        productsRejected: data.productsRejected,
        imagesProcessed: data.imagesProcessed,
        compatibilityMappingsCount: data.compatibilityMappingsCount,
        paymentStatus: data.paymentStatus,
        workStatus: data.workStatus,
        startDate: today,
        completionDate: data.workStatus === 'completed' ? today : undefined,
        clientApprovalStatus: data.clientApprovalStatus,
        internalNotes: data.internalNotes || '',
      });
      toast.success(`Created work order ${created.workOrderNumber}`);
    }
    setModalOpen(false);
  });

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workOrders.filter((w) => {
      if (workStatusFilter !== 'all' && w.workStatus !== workStatusFilter) return false;
      if (paymentFilter !== 'all' && w.paymentStatus !== paymentFilter) return false;
      if (
        q &&
        !w.title.toLowerCase().includes(q) &&
        !w.workOrderNumber.toLowerCase().includes(q) &&
        !w.assignedManager.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [workOrders, workStatusFilter, paymentFilter, search]);

  const metrics = useMemo(() => {
    const totalBilled = workOrders.reduce((s, w) => s + w.totalServiceCharges, 0);
    const unpaidBilled = workOrders
      .filter((w) => w.paymentStatus !== 'paid')
      .reduce((s, w) => s + w.totalServiceCharges, 0);
    const totalSkus = workOrders.reduce((s, w) => s + w.productsCompleted, 0);
    return { totalBilled, unpaidBilled, totalSkus };
  }, [workOrders]);

  const exportCsvReport = () => {
    const headers = [
      'WorkOrder',
      'Title',
      'Manager',
      'UploadType',
      'Requested',
      'Completed',
      'Images',
      'CompatMappings',
      'ServiceChargeINR',
      'WorkStatus',
      'PaymentStatus',
      'ClientApproval',
    ];
    const rows = filteredOrders.map((w) => [
      w.workOrderNumber,
      w.title,
      w.assignedManager,
      w.uploadType,
      w.productsRequested,
      w.productsCompleted,
      w.imagesProcessed,
      w.compatibilityMappingsCount,
      w.totalServiceCharges,
      w.workStatus,
      w.paymentStatus,
      w.clientApprovalStatus,
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Genmax-Catalogue-Work-Orders.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported Genmax service report CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Genmax IT Solution — Catalogue Service Billing & Work Orders
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Separately chargeable catalogue entry, SEO optimization, and compatibility mapping operations. Strictly isolated from storefront customer pricing and product sales revenue.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canExport && (
            <button
              type="button"
              onClick={exportCsvReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-4 h-4" /> Export Report CSV
            </button>
          )}
          {canCreateOrder && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold hover:bg-slate-800"
            >
              <Plus className="w-4 h-4 text-brand-lime" /> New Work Order
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Work Orders</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{workOrders.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {workOrders.filter((w) => w.workStatus === 'completed').length} completed batches
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Service Charges (Demo)</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {formatINR(metrics.totalBilled)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Excluded from product sales revenue</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">Receivable / Pending Payment</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">
            {formatINR(metrics.unpaidBilled)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Unpaid & partially paid orders</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">Products Entered via Service</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {metrics.totalSkus} SKUs
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Verified & synced to storefront</div>
        </div>
      </div>

      {/* Service Rate Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Configurable Catalogue Entry Service Rate Card (INR)
            </h2>
            <p className="text-xs text-slate-500">
              Rate adjustments automatically recalculate open service estimates and new work orders.
            </p>
          </div>
          {!canEditRates && (
            <div className="inline-flex items-center gap-1.5 text-xs text-amber-700 font-medium">
              <Lock className="w-3.5 h-3.5" /> Rate edits require Catalogue Service Rate Edit permission
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {serviceRates.map((rate) => (
            <div
              key={rate.id}
              className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">{rate.label}</div>
                <p className="text-[11px] text-slate-500 mt-1">{rate.description}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                <span className="text-[11px] font-medium text-slate-500">{rate.unitLabel}</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-700">₹</span>
                  <input
                    type="number"
                    disabled={!canEditRates}
                    value={rate.rateInr}
                    onChange={(e) => {
                      updateServiceRate(rate.key, Number(e.target.value));
                      toast.success(`Updated ${rate.label} rate`);
                    }}
                    className="w-20 px-2.5 py-1 text-xs font-bold border border-slate-300 rounded-md bg-white text-right tabular-nums disabled:bg-slate-100"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Work Orders Table */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-brand-600" />
            <h2 className="text-base font-bold text-slate-900">
              Catalogue Work Orders ({filteredOrders.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search WO #, title, manager..."
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50"
            />
            <select
              value={workStatusFilter}
              onChange={(e) => setWorkStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Work Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="review">In Review</option>
              <option value="completed">Completed</option>
              <option value="on_hold">On Hold</option>
            </select>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Payments</option>
              <option value="unpaid">Unpaid</option>
              <option value="partially_paid">Partially Paid</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Work Order</th>
                <th className="px-4 py-3">Service Scope</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Charges</th>
                <th className="px-4 py-3">Work / Client Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {filteredOrders.map((wo) => (
                <tr key={wo.id} className="hover:bg-slate-50/70">
                  <td data-label="Work Order" className="px-4 py-3">
                    <div className="font-mono font-bold text-slate-900">{wo.workOrderNumber}</div>
                    <div className="text-[11px] text-slate-500">{wo.startDate}</div>
                  </td>
                  <td data-label="Service Scope" className="px-4 py-3 min-w-[220px]">
                    <div className="font-semibold text-slate-900">{wo.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {wo.uploadType.replace(/_/g, ' ')} · {wo.assignedManager}
                    </div>
                  </td>
                  <td data-label="Progress" className="px-4 py-3">
                    <div className="font-semibold text-slate-800">
                      {wo.productsCompleted} / {wo.productsRequested} SKUs
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {wo.imagesProcessed} imgs · {wo.compatibilityMappingsCount} fitments
                    </div>
                  </td>
                  <td data-label="Charges" className="px-4 py-3">
                    <div className="font-extrabold text-slate-900">
                      {formatINR(wo.totalServiceCharges)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      ₹{wo.ratePerProduct}/SKU
                    </div>
                  </td>
                  <td data-label="Work / Client Status" className="px-4 py-3">
                    <div className="font-semibold capitalize text-slate-800">
                      {wo.workStatus.replace('_', ' ')}
                    </div>
                    <div className="text-[11px] text-slate-500 capitalize">
                      Client: {wo.clientApprovalStatus.replace('_', ' ')}
                    </div>
                  </td>
                  <td data-label="Payment" className="px-4 py-3">
                    {canEditOrder || canApproveOrder ? (
                      <select
                        value={wo.paymentStatus}
                        onChange={(e) => {
                          updateWorkOrder(wo.id, {
                            paymentStatus: e.target.value as CatalogueWorkOrder['paymentStatus'],
                          });
                          toast.success(`Payment updated for ${wo.workOrderNumber}`);
                        }}
                        className={`px-2 py-1 rounded-md border text-[11px] font-semibold ${
                          wo.paymentStatus === 'paid'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : wo.paymentStatus === 'partially_paid'
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                      >
                        <option value="unpaid">Unpaid</option>
                        <option value="partially_paid">Partially Paid</option>
                        <option value="paid">Paid</option>
                      </select>
                    ) : (
                      <span
                        className={`inline-block px-2 py-1 rounded-md border text-[11px] font-semibold capitalize ${
                          wo.paymentStatus === 'paid'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : wo.paymentStatus === 'partially_paid'
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                      >
                        {wo.paymentStatus.replace('_', ' ')}
                      </span>
                    )}
                  </td>
                  <td data-label="Actions" className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        title="Service Estimate"
                        onClick={() => setEstimateOrder(wo)}
                        className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      {canDownload && (
                        <button
                          type="button"
                          title="Download Demo Service Invoice"
                          onClick={() => {
                            downloadGenmaxServiceInvoice(wo);
                            toast.success(`Downloaded demo invoice for ${wo.workOrderNumber}`);
                          }}
                          className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 hover:text-brand-600"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                      {canEditOrder && (
                        <button
                          type="button"
                          title="Edit Work Order"
                          onClick={() => openEditModal(wo)}
                          className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                      {canDeleteOrder && (
                        <button
                          type="button"
                          title="Delete Work Order"
                          onClick={() => setDeleteTarget(wo)}
                          className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingOrder
                  ? `Edit Work Order ${editingOrder.workOrderNumber}`
                  : 'Create Genmax Catalogue Work Order'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={onSubmitWorkOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Batch / Work Order Title *
                  </label>
                  <input
                    {...register('title')}
                    placeholder="e.g. Q1 Solar & LiFePO4 Catalogue Onboarding"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  {errors.title && (
                    <p className="text-xs text-red-600 mt-1">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assigned Manager *
                  </label>
                  <input
                    {...register('assignedManager')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service Tier / Upload Type *
                  </label>
                  <select
                    {...register('uploadType')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="basic_entry">Basic Product Entry</option>
                    <option value="detailed_entry">Detailed Product Entry</option>
                    <option value="seo_entry">SEO Optimized Product Entry</option>
                    <option value="bulk_excel_import">Bulk Excel Import</option>
                    <option value="compatibility_mapping">Vehicle Compatibility Mapping</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Products Requested
                  </label>
                  <input
                    type="number"
                    {...register('productsRequested')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Products Completed
                  </label>
                  <input
                    type="number"
                    {...register('productsCompleted')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Images Processed (₹{liveCalc.imageEditingRate}/img)
                  </label>
                  <input
                    type="number"
                    {...register('imagesProcessed')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Compatibility Mappings (₹{liveCalc.compatibilityRate}/unit)
                  </label>
                  <input
                    type="number"
                    {...register('compatibilityMappingsCount')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Work Status
                  </label>
                  <select
                    {...register('workStatus')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Payment Status
                  </label>
                  <select
                    {...register('paymentStatus')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="partially_paid">Partially Paid</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Client Approval
                  </label>
                  <select
                    {...register('clientApprovalStatus')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="revision_requested">Revision Requested</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Products Rejected
                  </label>
                  <input
                    type="number"
                    {...register('productsRejected')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Internal Notes
                </label>
                <textarea
                  rows={2}
                  {...register('internalNotes')}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="bg-slate-950 text-white rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 tabular-nums">
                <div className="text-xs text-slate-300">
                  Auto-Calculated Charge: {wProducts} × ₹{liveCalc.ratePerProduct} + {wImages} × ₹
                  {liveCalc.imageEditingRate}
                  {wUploadType !== 'compatibility_mapping'
                    ? ` + ${wCompat} × ₹${liveCalc.compatibilityRate}`
                    : ''}
                </div>
                <div className="text-lg font-extrabold text-brand-lime">
                  {formatINR(liveCalc.total)}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-brand-dark text-white text-xs font-bold hover:bg-slate-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-brand-lime" />
                  {editingOrder ? 'Save Changes' : 'Create Work Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Estimate Preview Modal */}
      {estimateOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="text-[11px] font-bold uppercase text-brand-600">
                  Genmax IT Solution Service Estimate
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {estimateOrder.workOrderNumber} · {estimateOrder.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEstimateOrder(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs tabular-nums">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span>
                  Product Entry ({estimateOrder.uploadType.replace(/_/g, ' ')}) ×{' '}
                  {estimateOrder.productsRequested}
                </span>
                <strong>
                  {formatINR(estimateOrder.productsRequested * estimateOrder.ratePerProduct)}
                </strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span>
                  Image Editing & Alt Tags × {estimateOrder.imagesProcessed}
                </span>
                <strong>
                  {formatINR(estimateOrder.imagesProcessed * estimateOrder.imageEditingRate)}
                </strong>
              </div>
              {estimateOrder.uploadType !== 'compatibility_mapping' && (
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span>
                    Compatibility Mapping × {estimateOrder.compatibilityMappingsCount}
                  </span>
                  <strong>
                    {formatINR(
                      estimateOrder.compatibilityMappingsCount * estimateOrder.compatibilityRate
                    )}
                  </strong>
                </div>
              )}
              <div className="flex justify-between py-2 text-sm font-extrabold text-slate-900">
                <span>Total Service Estimate (Demo)</span>
                <span>{formatINR(estimateOrder.totalServiceCharges)}</span>
              </div>
            </div>
            {canDownload && (
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    downloadGenmaxServiceInvoice(estimateOrder);
                    toast.success('Downloaded service invoice HTML.');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold"
                >
                  <Download className="w-4 h-4 text-brand-lime" /> Download Demo Invoice
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.workOrderNumber}?`}
        description="This deletes the catalogue service work order record from local state."
        variant="danger"
        confirmLabel="Delete Work Order"
        onConfirm={() => {
          if (deleteTarget) {
            deleteWorkOrder(deleteTarget.id);
            toast.success(`Removed ${deleteTarget.workOrderNumber}`);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
