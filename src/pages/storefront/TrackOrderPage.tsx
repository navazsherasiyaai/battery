import {useAuthStore} from '@/src/stores/useAuthStore';
import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Circle, PackageSearch, Phone, Search } from 'lucide-react';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { SEOHead } from '@/src/components/common/SEOHead';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { formatDate, formatINR } from '@/src/utils/formatters';

const ORDER_STAGES = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'confirmed', label: 'Order Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'packed', label: 'Packed' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'installation_scheduled', label: 'Installation Scheduled' },
  { key: 'installation_completed', label: 'Installation Completed' },
];

export const TrackOrderPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const customer = useAuthStore(s=>s.customerProfile);
  const orders = useOperationsStore(s=>s.orders).filter(o=>o.customerId===customer.id || o.orderNumber===sessionStorage.getItem('lastOrder'));

  const [orderQuery, setOrderQuery] = useState(
    searchParams.get('order') || orders[0]?.orderNumber || 'VLT-2026-1040'
  );

  const matchedOrder = useMemo(
    () =>
      orders.find(
        (o) => o.orderNumber.toLowerCase() === orderQuery.trim().toLowerCase()
      ),
    [orders, orderQuery]
  );

  const currentStageIndex = useMemo(() => {
    if (!matchedOrder) return -1;
    if (matchedOrder.orderStatus === 'cancelled') return 0;
    if (matchedOrder.installationStatus === 'completed') return 7;
    if (matchedOrder.orderStatus === 'delivered' && matchedOrder.installationStatus !== 'not_requested') {
      return 6;
    }
    const idx = ORDER_STAGES.findIndex((s) => s.key === matchedOrder.orderStatus);
    return idx >= 0 ? idx : 1;
  }, [matchedOrder]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <SEOHead title="Track Order" description="Track your battery delivery and doorstep installation milestones." canonical="/track-order" />

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <PackageSearch className="w-6 h-6 text-brand-600" />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Track Your Order & Installation</h1>
            <p className="text-xs text-slate-500">Enter a demonstration order number to inspect live fulfillment stages.</p>
          </div>
        </div>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              placeholder="Enter Order ID (e.g. VLT-2026-1040)"
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl font-mono"
            />
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {orders.slice(0, 3).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setOrderQuery(o.orderNumber)}
                className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-mono font-semibold text-slate-800"
              >
                {o.orderNumber}
              </button>
            ))}
          </div>
        </form>
      </div>

      {matchedOrder ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="text-xs text-slate-500">Order ID</div>
              <div className="text-xl font-extrabold font-mono text-slate-900">{matchedOrder.orderNumber}</div>
              <div className="text-xs text-slate-500 mt-1">
                Placed on {formatDate(matchedOrder.createdAt)} · Payment: {matchedOrder.paymentMethod.toUpperCase()}
              </div>
              <p className="mt-2 text-sm font-semibold">{matchedOrder.productionStage?.replaceAll('_',' ')} · {matchedOrder.shippingStatus?.replaceAll('_',' ')}</p>
              <p className="text-sm">{matchedOrder.pickupHub || matchedOrder.courierName} {matchedOrder.trackingId} · {matchedOrder.preferredSlot}</p>
            </div>
            <div className="text-right tabular-nums">
              <div className="text-xs text-slate-500">Order Total</div>
              <div className="text-xl font-extrabold text-slate-900">{formatINR(matchedOrder.totalAmount)}</div>
              <div className="text-xs text-brand-700 font-semibold uppercase mt-0.5">
                {matchedOrder.orderStatus.replace(/_/g, ' ')}
              </div>
            </div>
          </div>

          {/* 8-Stage Stepper */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ORDER_STAGES.map((stage, idx) => {
              const completed = idx <= currentStageIndex;
              return (
                <div
                  key={stage.key}
                  className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
                    completed
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  {completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{stage.label}</span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
              <div className="font-bold text-slate-900 text-sm">Customer & Delivery Address</div>
              <p className="text-slate-700 font-semibold">{matchedOrder.customerName} · {matchedOrder.customerPhone}</p>
              <p className="text-slate-600">
                {matchedOrder.shippingAddress.line1}, {matchedOrder.shippingAddress.city}, {matchedOrder.shippingAddress.state} - {matchedOrder.shippingAddress.pincode}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="font-bold text-slate-900 text-sm">Order Items</div>
              {matchedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-slate-700">
                  <span>{item.productName} × {item.quantity}</span>
                  <span className="font-bold tabular-nums">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Phone className="w-3.5 h-3.5" /> {BRAND_CONFIG.contact.supportPhone}
                </span>
                <Link to="/help-center" className="text-brand-600 font-semibold hover:underline">
                  Need Support?
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <h2 className="text-lg font-bold text-slate-900">Order ID not found</h2>
          <p className="text-sm text-slate-600">Check the order number or click one of the sample demonstration IDs above.</p>
        </div>
      )}
    </div>
  );
};
