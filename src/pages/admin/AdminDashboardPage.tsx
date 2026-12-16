import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Boxes, Package, RefreshCw, ShoppingBag, Users, Wrench } from 'lucide-react';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { usePermissions } from '@/src/rbac/hooks';
import { Can } from '@/src/rbac/guards';
import { formatDateTime, formatINR } from '@/src/utils/formatters';

export const AdminDashboardPage: React.FC = () => {
  const products = useCatalogueStore((s) => s.products);
  const catalogueLogs = useCatalogueStore((s) => s.catalogueLogs);
  const orders = useOperationsStore((s) => s.orders);
  const customers = useOperationsStore((s) => s.customers);
  const installations = useOperationsStore((s) => s.installationRequests);
  const exchanges = useOperationsStore((s) => s.exchangeRequests);
  const { hasPermission, hasAnyPermission } = usePermissions();

  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  const canViewRevenue = hasAnyPermission(['dashboard.revenue_kpis.view', 'orders.view']);
  const canViewCatalogueSummary = hasAnyPermission([
    'dashboard.catalogue_health.view',
    'products.view',
  ]);
  const canViewInventorySummary = hasAnyPermission([
    'dashboard.catalogue_health.view',
    'inventory.view',
  ]);
  const canViewOrders = hasPermission('orders.view');
  const canViewServiceQueues = hasAnyPermission([
    'installation.view',
    'exchange.view',
    'catalogue_services.view',
  ]);

  const stats = useMemo(() => {
    const factor = dateRange === '7d' ? 0.35 : dateRange === '30d' ? 1 : dateRange === '90d' ? 2.4 : 3.2;
    const activeOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
    const rawRev = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    return {
      revenue: Math.round(rawRev * factor),
      totalOrders: Math.round(orders.length * (dateRange === '7d' ? 0.4 : 1)),
      totalProducts: products.length,
      publishedProducts: products.filter((p) => p.status === 'published').length,
      draftProducts: products.filter((p) => p.status === 'draft' || p.status === 'pending_review').length,
      totalCustomers: customers.length,
      pendingOrders: orders.filter((o) => o.orderStatus === 'placed' || o.orderStatus === 'confirmed').length,
      lowStock: products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length,
      outOfStock: products.filter((p) => p.stock <= 0).length,
      installRequests: installations.filter((i) => i.status !== 'completed').length,
      exchangeRequests: exchanges.filter((e) => e.inspectionStatus === 'pending').length,
    };
  }, [orders, products, customers, installations, exchanges, dateRange]);

  const revenueChartData = useMemo(() => {
    const scale = dateRange === '7d' ? 0.35 : dateRange === '90d' ? 2.1 : 1;
    return [
      { label: 'W1', revenue: Math.round(78000 * scale), orders: Math.round(8 * scale) },
      { label: 'W2', revenue: Math.round(94000 * scale), orders: Math.round(11 * scale) },
      { label: 'W3', revenue: Math.round(112000 * scale), orders: Math.round(14 * scale) },
      { label: 'W4', revenue: Math.round(138500 * scale), orders: Math.round(17 * scale) },
    ];
  }, [dateRange]);

  const orderStatusData = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => {
      counts[o.orderStatus] = (counts[o.orderStatus] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name: name.replace(/_/g, ' '),
      value,
    }));
  }, [orders]);

  const topSelling = useMemo(
    () => [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 5),
    [products]
  );

  const inventoryAlerts = useMemo(
    () => products.filter((p) => p.stock <= p.minStock).slice(0, 5),
    [products]
  );

  const COLORS = ['#061C13', '#12843D', '#16A34A', '#D97706', '#92D414', '#397575', '#DC2626'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Operations Overview</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Demonstration metrics synchronized with storefront checkout, inventory, and Genmax catalogue activity.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1 text-xs font-semibold">
          {[
            ['7d', '7 Days'],
            ['30d', '30 Days'],
            ['90d', '90 Days'],
            ['all', 'All Time'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setDateRange(key as '7d' | '30d' | '90d' | 'all')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                dateRange === key ? 'bg-brand-dark text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 tabular-nums">
        {canViewRevenue && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="text-xs text-slate-500 flex items-center justify-between">
              <span>Demo Revenue</span>
              <ShoppingBag className="w-4 h-4 text-brand-600" />
            </div>
            <div className="text-xl font-extrabold text-slate-900">{formatINR(stats.revenue)}</div>
            <div className="text-[11px] text-emerald-700 font-medium">{stats.totalOrders} total orders</div>
          </div>
        )}

        {canViewCatalogueSummary && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="text-xs text-slate-500 flex items-center justify-between">
              <span>Catalogue SKUs</span>
              <Package className="w-4 h-4 text-slate-700" />
            </div>
            <div className="text-xl font-extrabold text-slate-900">{stats.totalProducts}</div>
            <div className="text-[11px] text-slate-500">
              {stats.publishedProducts} published · {stats.draftProducts} draft/review
            </div>
          </div>
        )}

        {canViewOrders && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="text-xs text-slate-500 flex items-center justify-between">
              <span>Pending / Active Orders</span>
              <Users className="w-4 h-4 text-brand-600" />
            </div>
            <div className="text-xl font-extrabold text-slate-900">{stats.pendingOrders}</div>
            <div className="text-[11px] text-slate-500">{stats.totalCustomers} demo customers</div>
          </div>
        )}

        {canViewInventorySummary && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="text-xs text-slate-500 flex items-center justify-between">
              <span>Inventory Alerts</span>
              <Boxes className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-xl font-extrabold text-slate-900">
              {stats.lowStock} Low · {stats.outOfStock} Out
            </div>
            <div className="text-[11px] text-amber-700 font-medium">Needs restock review</div>
          </div>
        )}

        {canViewServiceQueues && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="text-xs text-slate-500 flex items-center justify-between">
              <span>Service Queues</span>
              <Wrench className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-extrabold text-slate-900">
              {stats.installRequests} Install · {stats.exchangeRequests} Exch
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <RefreshCw className="w-3 h-3" /> Active technician queue
            </div>
          </div>
        )}
      </div>

      {/* Charts */}
      {canViewRevenue && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Storefront Revenue Trend (Demo)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val) => formatINR(Number(val ?? 0))} />
                  <Bar dataKey="revenue" fill="#12843D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Order Status Distribution</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {orderStatusData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tables & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {canViewCatalogueSummary && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Top-Selling Batteries</h2>
              <Can permission="products.view">
                <Link to="/admin/products" className="text-xs font-semibold text-brand-600 hover:underline">
                  Manage Products →
                </Link>
              </Can>
            </div>
            <div className="divide-y divide-slate-100 text-xs sm:text-sm tabular-nums">
              {topSelling.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.sku} · {p.brandName}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-slate-900">{p.salesCount} sold</div>
                    <div className="text-xs text-slate-500">{formatINR(p.sellingPrice)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {canViewInventorySummary && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Low & Out-of-Stock Alerts
              </h2>
              <Can permission="inventory.view">
                <Link to="/admin/inventory" className="text-xs font-semibold text-brand-600 hover:underline">
                  Adjust Stock →
                </Link>
              </Can>
            </div>
            <div className="divide-y divide-slate-100 text-xs sm:text-sm tabular-nums">
              {inventoryAlerts.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.warehouse} · Min {p.minStock}</div>
                  </div>
                  <span className={`font-bold shrink-0 ${p.stock === 0 ? 'text-red-600' : 'text-amber-700'}`}>
                    {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {canViewOrders && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
              <Can permission="orders.view">
                <Link to="/admin/orders" className="text-xs font-semibold text-brand-600 hover:underline">
                  All Orders →
                </Link>
              </Can>
            </div>
            <div className="divide-y divide-slate-100 text-xs sm:text-sm tabular-nums">
              {orders.slice(0, 5).map((o) => (
                <div key={o.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono font-bold text-slate-900">{o.orderNumber}</div>
                    <div className="text-xs text-slate-500">{o.customerName} · {o.shippingAddress.city}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900">{formatINR(o.totalAmount)}</div>
                    <div className="text-[11px] uppercase font-semibold text-brand-700">{o.orderStatus.replace(/_/g, ' ')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(canViewCatalogueSummary || hasPermission('catalogue_services.view')) && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Recent Catalogue Activity</h2>
            <div className="divide-y divide-slate-100 text-xs">
              {catalogueLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="py-2.5 space-y-0.5">
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-900">{log.targetName}</span>
                    <span className="text-slate-400">{formatDateTime(log.timestamp)}</span>
                  </div>
                  <p className="text-slate-600">{log.actorName} · {log.details}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
