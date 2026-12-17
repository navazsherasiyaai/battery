import { LogisticsEditor } from '@/src/components/admin/StoreEditors';
import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Download,
  ExternalLink,
  Plus,
  Printer,
  RotateCcw,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { useCatalogueServiceStore } from '@/src/stores/useCatalogueServiceStore';
import { useCartStore } from '@/src/stores/useCartStore';
import { useRbacStore } from '@/src/stores/useRbacStore';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { usePermissions } from '@/src/rbac/hooks';
import { Can } from '@/src/rbac/guards';
import { OrderSource, OrderStatus, PaymentMethod, ShippingStatus } from '@/src/types';
import { formatDate, formatINR } from '@/src/utils/formatters';
import { downloadDemoOrderInvoice } from '@/src/utils/invoiceGenerator';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { BRAND_CONFIG } from '@/src/config/brand.config';

const SOURCE_LABELS: Record<OrderSource, string> = {
  website: 'Website',
  whatsapp: 'WhatsApp',
  custom_order: 'Custom Order',
  manual_order: 'Manual Order',
};

/* Enhanced Orders & Invoices + Source Filter + Manual Order Creator */
export const AdminOrdersEnhanced: React.FC = () => {
  const orders = useOperationsStore((s) => s.orders);
  const updateOrderStatus = useOperationsStore((s) => s.updateOrderStatus);
  const products = useCatalogueStore((s) => s.products);
  const createChannelOrder = useEcosystemStore((s) => s.createChannelOrder);

  const { hasPermission } = usePermissions();
  const canUpdateStatus = hasPermission('orders.update_status');
  const canCancelOrder = hasPermission('orders.cancel');
  const canDownloadInvoice = hasPermission('orders.download');

  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | OrderSource>('all');
  const [showManualModal, setShowManualModal] = useState(false);

  const [mCustomer, setMCustomer] = useState('Suresh Raina');
  const [mPhone, setMPhone] = useState('9818001122');
  const [mCity, setMCity] = useState('New Delhi');
  const [mProductId, setMProductId] = useState(products[0]?.id || '');
  const [mQty, setMQty] = useState(1);
  const [mPayMethod, setMPayMethod] = useState<PaymentMethod>('upi');

  const filtered = orders
    .filter((o) => (statusFilter === 'all' ? true : o.orderStatus === statusFilter))
    .filter((o) => (sourceFilter === 'all' ? true : (o.source || 'website') === sourceFilter));

  const handleCreateManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === mProductId) || products[0];
    if (!prod) return;
    const { order } = createChannelOrder({
      source: 'manual_order',
      customerName: mCustomer,
      customerEmail: `${mCustomer.toLowerCase().replace(/\s+/g, '.')}@demo.voltorapower.in`,
      customerPhone: mPhone,
      city: mCity,
      state: 'Delhi',
      pincode: '110001',
      line1: `Counter / Manual Dispatch — ${mCity}`,
      productId: prod.id,
      productName: prod.name,
      brandName: prod.brandName,
      sku: prod.sku,
      unitPrice: prod.sellingPrice,
      quantity: mQty,
      paymentMethod: mPayMethod,
      paymentStatus: 'paid',
    });
    setShowManualModal(false);
    toast.success(`Created Manual Order ${order.orderNumber}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Orders & Invoices ({filtered.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Unified view of Website, Custom Order, WhatsApp, and Manual Counter orders.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as 'all' | OrderSource)}
            className="px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
          >
            <option value="all">All Channels</option>
            <option value="website">Website Storefront</option>
            <option value="custom_order">Custom Order</option>
            <option value="whatsapp">WhatsApp Commerce</option>
            <option value="manual_order">Manual Order</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Order Statuses</option>
            {['placed', 'confirmed', 'processing', 'packed', 'out_for_delivery', 'delivered', 'cancelled'].map(
              (st) => (
                <option key={st} value={st}>
                  {st.replace(/_/g, ' ')}
                </option>
              )
            )}
          </select>
          <button
            type="button"
            onClick={() => setShowManualModal(true)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-brand-dark text-white font-bold"
          >
            <Plus className="w-3.5 h-3.5" /> Create Manual Order
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Order # & Source</th>
                <th className="px-4 py-3">Customer & City</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total (Incl. GST)</th>
                <th className="px-4 py-3">Order Status</th>
                {canDownloadInvoice && <th className="px-4 py-3 text-right">Invoice</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {filtered.map((o) => {
                const src = o.source || 'website';
                return (
                  <tr key={o.id}>
                    <td data-label="Order # & Source" className="px-4 py-3">
                      <div className="font-mono font-bold text-slate-900">{o.orderNumber}</div>
                      <div className="text-[11px] font-semibold text-brand-700 mt-0.5">
                        {SOURCE_LABELS[src]}
                        {o.productionStage ? ` · ${o.productionStage.replace('_', ' ')}` : ''}
                      </div>
                    </td>
                    <td data-label="Customer & City" className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{o.customerName}</div>
                      <div className="text-[11px] text-slate-500">
                        {o.shippingAddress.city} · {o.paymentMethod.toUpperCase()}
                        {o.pickupHub && <div>Pickup · {o.pickupHub} · {o.preferredSlot}</div>}
                      </div>
                    </td>
                    <td data-label="Items" className="px-4 py-3">
                      {o.items.map((it) => (
                        <div key={it.sku} className="text-[11px] text-slate-700">
                          {it.quantity}× {it.productName}
                        </div>
                      ))}
                    </td>
                    <td data-label="Total (Incl. GST)" className="px-4 py-3 font-extrabold text-slate-900">
                      {formatINR(o.totalAmount)}
                    </td>
                    <td data-label="Order Status" className="px-4 py-3">
                      {o.productionStage ? <Link to="/admin/production" className="font-semibold text-brand-700">{o.orderStatus.replaceAll('_',' ')} · Production →</Link> : canUpdateStatus ? (
                        <select
                          value={o.orderStatus}
                          onChange={(e) => {
                            updateOrderStatus(o.id, e.target.value as OrderStatus);
                            toast.success(`Order ${o.orderNumber} updated to ${e.target.value}`);
                          }}
                          className="px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded-md bg-white"
                        >
                          {['placed', 'confirmed', 'processing', 'packed', 'out_for_delivery', 'delivered', 'cancelled'].map(
                            (st) => (
                              <option
                                key={st}
                                value={st}
                                disabled={st === 'cancelled' && !canCancelOrder}
                              >
                                {st.replace(/_/g, ' ')}
                              </option>
                            )
                          )}
                        </select>
                      ) : (
                        <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold capitalize">
                          {o.orderStatus.replace(/_/g, ' ')}
                        </span>
                      )}
                    </td>
                    {canDownloadInvoice && (
                      <td data-label="Invoice" className="px-4 py-3 text-right">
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
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateManualOrder}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 text-xs"
          >
            <h3 className="text-base font-extrabold text-slate-900">Create Manual Admin Order</h3>
            <div className="space-y-3">
              <input
                value={mCustomer}
                onChange={(e) => setMCustomer(e.target.value)}
                placeholder="Customer Name"
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={mPhone}
                  onChange={(e) => setMPhone(e.target.value)}
                  placeholder="Mobile"
                  required
                  className="px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
                <input
                  value={mCity}
                  onChange={(e) => setMCity(e.target.value)}
                  placeholder="City"
                  required
                  className="px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <select
                value={mProductId}
                onChange={(e) => setMProductId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatINR(p.sellingPrice)}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  value={mQty}
                  onChange={(e) => setMQty(Math.max(1, Number(e.target.value)))}
                  className="px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
                />
                <select
                  value={mPayMethod}
                  onChange={(e) => setMPayMethod(e.target.value as PaymentMethod)}
                  className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="cod">COD</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 font-bold">
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-brand-dark text-white">
                Create Order
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* Enhanced Delivery, Shipping Logistics, Zones & Pickup Hubs */
export const AdminDeliveryEnhanced: React.FC = () => {
  const serviceCities = useOperationsStore((s) => s.serviceCities);
  const {hasPermission} = usePermissions();
  const addCity = useOperationsStore((s) => s.addCity);
  const deliveryZones = useEcosystemStore((s) => s.deliveryZones);
  const pickupLocations = useEcosystemStore((s) => s.pickupLocations);
  const productionJobs = useEcosystemStore((s) => s.productionJobs);
  const toggleDeliveryZone = useEcosystemStore((s) => s.toggleDeliveryZone);
  const updateJobShipping = useEcosystemStore((s) => s.updateJobShipping);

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
      storePickupAddress: `Bombay Batteries Partner Hub, ${cityName.trim()}`,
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
        Delivery Logistics, Zones, Store Hubs & Dispatch Queue
      </h1>

      <LogisticsEditor/>
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Zone Pricing Rules ({deliveryZones.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {deliveryZones.map((z) => (
            <div key={z.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between font-bold text-slate-900">
                <span>{z.zoneName}</span>
                <button
                  type="button"
                  onClick={() => toggleDeliveryZone(z.id)}
                  disabled={!hasPermission('delivery.edit')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    z.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {z.isActive ? 'Active' : 'Paused'}
                </button>
              </div>
              <div className="text-slate-600">{z.cities.join(', ')}</div>
              <div className="text-[11px] text-slate-500 tabular-nums">
                Std: {formatINR(z.standardFee)} · Express: {formatINR(z.expressFee)} · Free above{' '}
                {formatINR(z.freeAbove)} · ETA {z.etaHours}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pickup Hubs */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Local Store Pickup Hubs ({pickupLocations.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {pickupLocations.map((loc) => (
            <div key={loc.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-bold text-slate-900">{loc.hubName}</div>
              <div className="text-slate-600">{loc.address}</div>
              <div className="text-[11px] font-mono text-slate-500">
                Slots: {loc.slots.join(' | ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Production Shipping & Courier Tracking Queue */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">
            Shipping & Courier Tracking Queue ({productionJobs.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Courier & Tracking ID</th>
                <th className="px-4 py-3">Shipping Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {productionJobs.map((job) => (
                <tr key={job.id}>
                  <td data-label="Order #" className="px-4 py-3 font-mono font-bold text-slate-900">{job.orderNumber}</td>
                  <td data-label="Customer" className="px-4 py-3">{job.customerName}</td>
                  <td data-label="Courier & Tracking ID" className="px-4 py-3 font-mono">
                    {job.courierName || 'Pending Assignment'}{' '}
                    {job.trackingId ? `· ${job.trackingId}` : ''}
                  </td>
                  <td data-label="Shipping Status" className="px-4 py-3">
                    <select
                      value={job.shippingStatus}
                      disabled={!hasPermission('delivery.edit') || job.stage!=='dispatched'}
                      onChange={(e) => {
                        updateJobShipping(
                          job.id,
                          {
                            shippingStatus: e.target.value as ShippingStatus,
                            courierName: job.courierName || 'Delhivery Heavy Surface',
                            trackingId: job.trackingId || `TRK-${job.orderNumber.slice(-4)}`,
                          },
                          'Logistics Admin'
                        );
                        toast.success(`Updated shipping status for ${job.orderNumber}`);
                      }}
                      className="px-2.5 py-1 border border-slate-300 rounded-md bg-white font-semibold"
                    >
                      {[
                        'pending',
                        'ready_for_dispatch',
                        'dispatched',
                        'in_transit',
                        'out_for_delivery',
                        'delivered',
                        'returned',
                      ].map((st) => (
                        <option key={st} value={st} disabled={['pending','ready_for_dispatch','dispatched'].includes(st)}>
                          {st.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Can permission="delivery.create">
        <form
          onSubmit={handleAddCity}
          className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">City Name</label>
            <input
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              placeholder="e.g. Surat"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
            <input
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="Gujarat"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pincodes (comma separated)
            </label>
            <input
              value={pincodesStr}
              onChange={(e) => setPincodesStr(e.target.value)}
              placeholder="395001, 395007"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold"
          >
            Add Service City ({serviceCities.length})
          </button>
        </form>
      </Can>
    </div>
  );
};

/* 9-Tab Executive Reports & Analytics Suite */
const REPORT_TABS = [
  'E-commerce',
  'Production',
  'Editor Performance',
  'WhatsApp',
  'Campaign',
  'Customer CRM',
  'Payment',
  'Delivery',
  'File Storage',
] as const;

export const AdminReports9Tab: React.FC = () => {
  const products = useCatalogueStore((s) => s.products);
  const categories = useCatalogueStore((s) => s.categories);
  const orders = useOperationsStore((s) => s.orders);

  const productionJobs = useEcosystemStore((s) => s.productionJobs);
  const editors = useEcosystemStore((s) => s.editors);
  const broadcasts = useEcosystemStore((s) => s.broadcasts);
  const crmLeads = useEcosystemStore((s) => s.crmLeads);
  const paymentLinks = useEcosystemStore((s) => s.paymentLinks);
  const storageProviders = useEcosystemStore((s) => s.storageProviders);
  const waAgents = useEcosystemStore((s) => s.waAgents);

  const [activeTab, setActiveTab] = useState<(typeof REPORT_TABS)[number]>('E-commerce');
  const [granularity, setGranularity] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly');

  const chartData = useMemo(() => {
    switch (activeTab) {
      case 'E-commerce':
        const groups = new Map<string,{label:string;primary:number;secondary:number}>();
        for(const order of orders){
          const day=new Date(order.createdAt);
          if(!Number.isFinite(day.getTime()))continue;
          if(granularity==='Weekly')day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);
          const label=day.toISOString().slice(0,granularity==='Monthly'?7:10);
          const group=groups.get(label)??{label,primary:0,secondary:0};
          if(order.paymentStatus==='paid' && order.orderStatus!=='cancelled')group.primary+=order.totalAmount;
          group.secondary++;
          groups.set(label,group);
        }
        return [...groups.values()].sort((a,b)=>a.label.localeCompare(b.label));
      case 'Production':
        return ['order_placed', 'processing', 'review', 'approved', 'dispatched'].map((st) => ({
          label: st.replace('_', ' '),
          primary: productionJobs.filter((j) => j.stage === st).length,
          secondary: productionJobs.filter((j) => j.stage === st && j.revisionCount > 0).length,
        }));
      case 'Editor Performance':
        return editors.map((e) => ({
          label: e.name.split(' ')[0],
          primary: e.approvalRate,
          secondary: e.activeLoad,
        }));
      case 'WhatsApp':
        return waAgents.slice(0, 8).map((a) => ({
          label: a.name.split(' ')[0],
          primary: a.resolvedToday,
          secondary: a.avgResponseSec,
        }));
      case 'Campaign':
        return broadcasts.map((b) => ({
          label: b.name.slice(0, 14),
          primary: b.readCount,
          secondary: b.convertedCount,
        }));
      case 'Customer CRM':
        return ['new_lead', 'contacted', 'qualified', 'proposal_sent', 'negotiation', 'won'].map(
          (st) => ({
            label: st.replace('_', ' '),
            primary: crmLeads.filter((l) => l.stage === st).length,
            secondary: Math.round(
              crmLeads
                .filter((l) => l.stage === st)
                .reduce((s, l) => s + l.estimatedValue, 0) / 1000
            ),
          })
        );
      case 'Payment':
        return ['paid', 'pending', 'failed', 'refunded'].map((st) => ({
          label: st.toUpperCase(),
          primary: paymentLinks.filter((p) => p.status === st).length,
          secondary: Math.round(
            paymentLinks
              .filter((p) => p.status === st)
              .reduce((s, p) => s + p.amount, 0) / 1000
          ),
        }));
      case 'Delivery':
        return ['pending', 'dispatched', 'in_transit', 'delivered'].map((st) => ({
          label: st.replace('_', ' '),
          primary: productionJobs.filter((j) => j.shippingStatus === st).length,
          secondary: 0,
        }));
      case 'File Storage':
        return storageProviders.map((sp) => ({
          label: sp.name.replace(' (Mock)', ''),
          primary: sp.usedGb,
          secondary: sp.quotaGb,
        }));
    }
  }, [
    activeTab,
    orders, granularity,
    categories,
    products,
    productionJobs,
    editors,
    waAgents,
    broadcasts,
    crmLeads,
    paymentLinks,
    storageProviders,
  ]);

  const exportCsv = () => {
    const header = 'Label,PrimaryMetric,SecondaryMetric';
    const lines = chartData.map((r) => `"${r.label}",${r.primary},${r.secondary}`);
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Voltora-${activeTab.replace(/\s+/g, '-')}-Report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${activeTab} CSV`);
  };

  const totalRevenue = orders.filter(o=>o.paymentStatus==='paid' && o.orderStatus!=='cancelled').reduce((s,o)=>s+o.totalAmount,0);
  const times = productionJobs.flatMap(j=>{
    const done = j.timeline.find(t=>t.stage==='dispatched');
    return done ? [Math.max(0,Date.parse(done.timestamp)-Date.parse(j.createdAt))/3600000] : [];
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Enterprise Reports & 9-Domain Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Paid revenue <strong>{formatINR(totalRevenue)}</strong> · {orders.length} orders · Average time to dispatch {times.length ? (times.reduce((a,b)=>a+b,0)/times.length).toFixed(1)+' h' : '—'} · {broadcasts.reduce((a,b)=>a+b.convertedCount,0)} campaign conversions
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={granularity}
            onChange={(e) => setGranularity(e.target.value as 'Daily' | 'Weekly' | 'Monthly')}
            className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold"
          >
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
          <Can permission="reports.export">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </Can>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-dark text-white font-semibold"
          >
            <Printer className="w-3.5 h-3.5" /> Print Report
          </button>
        </div>
      </div>

      {/* 9 Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-2xl p-2 text-xs font-semibold">
        {REPORT_TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActiveTab(t)}
            className={`px-3 py-1.5 rounded-xl transition-colors ${
              activeTab === t ? 'bg-brand-dark text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {activeTab==='E-commerce'?'Paid revenue (₹) · '+granularity:activeTab+' primary distribution'}
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="primary" fill="#12843D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {activeTab==='E-commerce'?'Order volume · '+granularity:activeTab+' secondary metric'}
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="secondary" stroke="#061C13" fill="#EAF2E9" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};

/* Enhanced System Settings + 9-Provider Integration Center + Ecosystem Reset */
export const AdminSettingsCenter: React.FC = () => {
  const catalogueLogs = useCatalogueStore((s) => s.catalogueLogs);
  const resetCatalogue = useCatalogueStore((s) => s.resetCatalogue);
  const resetOperations = useOperationsStore((s) => s.resetOperations);
  const resetCatalogueServices = useCatalogueServiceStore((s) => s.resetCatalogueServices);
  const resetAuth = useAuthStore((s) => s.resetAuth);
  const clearCart = useCartStore((s) => s.clearCart);
  const roles = useRbacStore((s) => s.roles);
  const users = useRbacStore((s) => s.users);
  const resetRbac = useRbacStore((s) => s.resetRbac);

  const integrations = useEcosystemStore((s) => s.integrations);
  const globalSettings = useEcosystemStore((s) => s.globalSettings);
  const toggleIntegration = useEcosystemStore((s) => s.toggleIntegration);
  const testIntegrationConnection = useEcosystemStore((s) => s.testIntegrationConnection);
  const updateGlobalSettings = useEcosystemStore((s) => s.updateGlobalSettings);
  const resetEcosystem = useEcosystemStore((s) => s.resetEcosystem);

  const [resetOpen, setResetOpen] = useState(false);

  const handleResetAll = () => {
    resetCatalogue();
    resetOperations();
    resetCatalogueServices();
    resetAuth();
    resetRbac();
    resetEcosystem();
    clearCart();
    setResetOpen(false);
    toast.success('All demo data, ecosystem workflows, and RBAC roles restored.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Integration Center, Global Settings & RBAC
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure simulated external API adapters (WhatsApp, Razorpay, Stripe, Drive, Dropbox, S3, OpenAI, Gemini, Courier) and global preferences (Demo).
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

      {/* 9-Provider Integration Center */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Integration Center ({integrations.length} Simulated Adapters)
          </h2>
          <span className="text-[11px] font-mono text-slate-500">DEMO ADAPTER MODE</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {integrations.map((intg) => (
            <div key={intg.id} className="p-4 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-900">{intg.name}</div>
                  <div className="text-[11px] text-slate-500">{intg.category}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                    intg.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {intg.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-slate-600">{intg.description}</p>
              <div className="text-[11px] font-mono text-slate-500 truncate">
                Key: {intg.maskedKey}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    testIntegrationConnection(intg.id);
                    toast.success(`Health check passed for ${intg.name} (Demo)`);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50"
                >
                  Test Connection
                </button>
                <button
                  type="button"
                  onClick={() => toggleIntegration(intg.id)}
                  className="px-3 py-1.5 rounded-lg bg-brand-dark text-white font-semibold"
                >
                  {intg.enabled ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Global Platform Settings */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs">
        <h2 className="text-base font-bold text-slate-900">
          Tax, Customization & Production Defaults
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Company Display Name</label>
            <input
              value={globalSettings.companyName}
              onChange={(e) => updateGlobalSettings({ companyName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Default GST Rate (%)</label>
            <input
              type="number"
              value={globalSettings.defaultGstRate}
              onChange={(e) => updateGlobalSettings({ defaultGstRate: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Base Customization Charge (₹)
            </label>
            <input
              type="number"
              value={globalSettings.customizationBaseFee}
              onChange={(e) =>
                updateGlobalSettings({ customizationBaseFee: Number(e.target.value) })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Default Production SLA (Hours)
            </label>
            <input
              type="number"
              value={globalSettings.defaultProductionDueHours}
              onChange={(e) =>
                updateGlobalSettings({ defaultProductionDueHours: Number(e.target.value) })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* Dynamic RBAC Matrix */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Active Dynamic RBAC Directory ({roles.length} Roles)
          </h2>
          <Can permission="roles.view">
            <Link to="/admin/roles" className="text-xs font-semibold text-brand-600 hover:underline">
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
                    <td data-label="Role" className="px-4 py-3 font-bold text-slate-900">
                      {r.name}
                      {r.isSystem && (
                        <span className="ml-2 text-[10px] font-semibold uppercase text-brand-700">
                          System
                        </span>
                      )}
                    </td>
                    <td data-label="Status" className="px-4 py-3 capitalize text-slate-700">{r.status}</td>
                    <td data-label="Users" className="px-4 py-3 tabular-nums text-slate-700">{assignedCount}</td>
                    <td data-label="Permitted Modules" className="px-4 py-3 font-mono text-[11px] text-slate-600">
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
        <h2 className="text-base font-bold text-slate-900">
          Future Backend Integration Configuration
        </h2>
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
              Node.js / NestJS + PostgreSQL + Prisma + BullMQ + WhatsApp Cloud API
            </div>
          </div>
        </div>
      </section>

      {/* Activity Log */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h2 className="text-base font-bold text-slate-900">Catalogue Audit Log</h2>
        <div className="divide-y divide-slate-100 text-xs">
          {catalogueLogs.slice(0, 10).map((log) => (
            <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-900">{log.actorName}</span> ·{' '}
                <span className="font-mono text-brand-600">{log.action}</span> · {log.targetName}
                <div className="text-slate-500">{log.details}</div>
              </div>
              <span className="text-slate-500 tabular-nums">{formatDate(log.timestamp)}</span>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={resetOpen}
        title="Reset all Bombay Batteries demo data?"
        description="This restores all products, orders, production jobs, WhatsApp inbox, CRM, RBAC roles/users, and cart items back to the initial demonstration seed."
        variant="danger"
        confirmLabel="Reset Demo Data"
        onConfirm={handleResetAll}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
};
