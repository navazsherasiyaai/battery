import Papa from 'papaparse';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  MessageSquare,
  Plus,
  RefreshCw,
  ShoppingCart,
  Sliders,
} from 'lucide-react';
import { toast } from 'sonner';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { AbandonedCartRecord } from '@/src/types/ecosystem';
import { formatDate, formatINR } from '@/src/utils/formatters';

/* 1. Abandoned Cart Recovery */
export const WhatsAppAbandonedCartsPage: React.FC = () => {
  const abandonedCarts = useEcosystemStore((s) => s.abandonedCarts);
  const sendAbandonedCartReminder = useEcosystemStore((s) => s.sendAbandonedCartReminder);
  const markCartRecovered = useEcosystemStore((s) => s.markCartRecovered);
  const updateCartRecoveryStatus = useEcosystemStore((s) => s.updateCartRecoveryStatus);

  const recoveredList = abandonedCarts.filter((c) => c.recoveryStatus === 'recovered');
  const recoveredRevenue = recoveredList.reduce((sum, c) => sum + c.cartValue, 0);
  const rate = abandonedCarts.length
    ? Math.round((recoveredList.length / abandonedCarts.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Abandoned Cart Recovery Sequences
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Automated 30m, 24h, and 48h WhatsApp nudges synced directly with Checkout drop-offs and recovered orders (Demo).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Tracked Abandoned Carts</div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {abandonedCarts.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Recovered Revenue</div>
          <div className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-1">
            {formatINR(recoveredRevenue)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Cart Recovery Rate</div>
          <div className="text-2xl font-extrabold text-brand-600 tabular-nums mt-1">{rate}%</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Cart Items</th>
                <th className="px-4 py-3">Cart Value</th>
                <th className="px-4 py-3">Sequence</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Recovery Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {abandonedCarts.map((c) => (
                <tr key={c.id}>
                  <td data-label="Customer" className="px-4 py-3">
                    <div className="font-bold text-slate-900">{c.customerName}</div>
                    <div className="text-[11px] text-slate-500">
                      {c.phone} · {c.city}
                    </div>
                  </td>
                  <td data-label="Cart Items" className="px-4 py-3">
                    {c.items.map((it) => (
                      <div key={it.productId} className="text-[11px] text-slate-700">
                        {it.quantity}× {it.productName}
                      </div>
                    ))}
                  </td>
                  <td data-label="Cart Value" className="px-4 py-3 font-extrabold text-slate-900">
                    {formatINR(c.cartValue)}
                  </td>
                  <td data-label="Sequence" className="px-4 py-3 font-mono uppercase">{c.sequenceStage}</td>
                  <td data-label="Status" className="px-4 py-3">
                    <select
                      value={c.recoveryStatus}
                      disabled={c.recoveryStatus==='recovered'}
                      onChange={(e) =>
                        updateCartRecoveryStatus(
                          c.id,
                          e.target.value as AbandonedCartRecord['recoveryStatus']
                        )
                      }
                      className="px-2 py-1 border border-slate-300 rounded bg-white text-[11px] font-semibold"
                    >
                      <option value="not_contacted">Not Contacted</option>
                      <option value="reminder_sent">Reminder Sent</option>
                      <option value="customer_replied">Customer Replied</option>
                      <option value="recovered" disabled>Recovered</option>
                      <option value="expired">Expired</option>
                      <option value="opted_out">Opted Out</option>
                    </select>
                  </td>
                  <td data-label="Recovery Actions" className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {['not_contacted','reminder_sent','customer_replied'].includes(c.recoveryStatus) && (
                        <>
                          <button
                            disabled={c.recoveryStatus==='customer_replied'||c.sequenceStage==='completed'}
                            type="button"
                            onClick={() => {
                              sendAbandonedCartReminder(c.id);
                              const next=useEcosystemStore.getState().abandonedCarts.find(x=>x.id===c.id);
                              if(next?.lastReminderAt===c.lastReminderAt)toast.info('Skipped. Check consent, sequence and active automation rules.');
                              else toast.success('Recovery sequence advanced. See automation logs for delivery status.');
                            }}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50"
                          >
                            Send WA Reminder
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const ord = markCartRecovered(c.id);
                              if (ord) {
                                toast.success(
                                  `Created ${ord.orderNumber}. Payment pending. Confirm the delivery address.`
                                );
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            Convert to Order
                          </button>
                        </>
                      )}
                      {c.recoveredOrderNumber && (
                        <span className="font-mono text-emerald-700 font-bold">
                          {c.recoveredOrderNumber}
                        </span>
                      )}
                    </div>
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

/* 2. WhatsApp Analytics Overview */
export const WhatsAppAnalyticsPage: React.FC = () => {
  const waTemplates = useEcosystemStore((s) => s.waTemplates);
  const campaigns=useEcosystemStore(s=>s.broadcasts);
  const rows=campaigns.map(b=>({Campaign:b.name,Status:b.status,Sent:b.sentCount,Delivered:b.deliveredCount,
    Opens:b.readCount,OpenRate:b.deliveredCount?(100*b.readCount/b.deliveredCount).toFixed(1)+'%':'—',
    Clicks:b.clickCount??0,Replies:b.repliedCount,Conversions:b.convertedCount,Revenue:b.revenueGenerated}));
  const download=()=>{
    const url=URL.createObjectURL(new Blob([Papa.unparse(rows,{escapeFormulae:true})],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='campaigns.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };

  const templatePerf = waTemplates.slice(0, 7).map((t) => ({
    name: t.name.slice(0, 14),
    usage: t.usageCount,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            WhatsApp Messaging & Template Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Template dispatch frequency and conversion funnel summary.
          </p>
        </div>
        <Link
          to="/admin/reports"
          className="px-4 py-2 rounded-xl bg-brand-dark text-white text-xs font-bold"
        >
          Open Full 9-Tab Executive Reports →
        </Link>
      </div>
      <div className="p-5 rounded-2xl border bg-white overflow-auto text-xs space-y-3">
        <button className="bg-brand-700 text-white rounded-lg px-4 py-2" onClick={download}>Export campaign CSV</button>
        <table className="w-full text-left whitespace-nowrap"><thead><tr>{Object.keys(rows[0]||{}).map(k=><th key={k} className="p-2">{k}</th>)}</tr></thead>
        <tbody>{rows.map((row,i)=><tr key={i} className="border-t">{Object.values(row).map((v,j)=><td data-label={Object.keys(row)[j]} key={j} className="p-2">{v}</td>)}</tr>)}</tbody></table>
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Top Template Usage Frequency</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={templatePerf}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="usage" fill="#12843D" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

/* 3. Multi-WABA Switcher & Storefront Chat Widget Settings */
export const WhatsAppWabaSettingsPage: React.FC = () => {
  const wabaAccounts = useEcosystemStore((s) => s.wabaAccounts);
  const widgetConfig = useEcosystemStore((s) => s.widgetConfig);

  const setDefaultWaba = useEcosystemStore((s) => s.setDefaultWaba);
  const toggleWabaStatus = useEcosystemStore((s) => s.toggleWabaStatus);
  const syncWabaAssets = useEcosystemStore((s) => s.syncWabaAssets);
  const addWabaAccount = useEcosystemStore((s) => s.addWabaAccount);
  const updateWidgetConfig = useEcosystemStore((s) => s.updateWidgetConfig);

  const [displayName, setDisplayName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleAddWaba = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !phoneNumber.trim()) return;
    addWabaAccount({
      displayName: displayName.trim(),
      phoneNumber: phoneNumber.trim(),
      phoneNumberId: String(Date.now()).slice(-12),
      businessAccountId: String(Date.now() + 999).slice(-12),
      maskedToken: 'EAAG...demo...NEW1',
      qualityRating: 'GREEN',
      dailyMessagingLimit: '10K / day',
      status: 'connected',
      isDefault: false,
    });
    setDisplayName('');
    setPhoneNumber('');
    toast.success('Registered new Demo WABA sender number');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Multi-WABA Manager & Storefront Chat Widget
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Switch default WhatsApp Business API sender numbers, sync catalogs/templates, and customize the public chat widget (Demo).
        </p>
      </div>

      {/* WABA Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {wabaAccounts.map((waba) => (
          <div
            key={waba.id}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-bold text-slate-900 text-sm">{waba.displayName}</div>
                <div className="font-mono text-slate-600 mt-0.5">{waba.phoneNumber}</div>
              </div>
              {waba.isDefault && (
                <span className="px-2 py-0.5 rounded bg-brand-600 text-white text-[10px] font-bold">
                  DEFAULT
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px]">
              <div>
                Quality: <strong>{waba.qualityRating}</strong>
              </div>
              <div>
                Limit: <strong>{waba.dailyMessagingLimit}</strong>
              </div>
              <div className="col-span-2 font-mono text-slate-500">
                WABA ID: {waba.businessAccountId}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {!waba.isDefault && (
                <button
                  type="button"
                  onClick={() => {
                    setDefaultWaba(waba.id);
                    toast.success(`Set ${waba.displayName} as default sender`);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-brand-dark text-white font-semibold"
                >
                  Set Default
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  toggleWabaStatus(waba.id);
                  toast.info(`Updated status for ${waba.displayName}`);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold"
              >
                {waba.status === 'connected' ? 'Disconnect' : 'Connect'}
              </button>
              <button
                type="button"
                onClick={() => {
                  syncWabaAssets(waba.id, 'templates');
                  syncWabaAssets(waba.id, 'catalog');
                  toast.success(`Synced templates & catalog for ${waba.displayName}`);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold"
              >
                Sync Assets
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add WABA + Widget Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleAddWaba}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs"
        >
          <h2 className="text-base font-bold text-slate-900">Connect Additional WABA Line (Demo)</h2>
          <div className="space-y-3">
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Business Display Name (e.g. Bombay Batteries West Regional)"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
            <input
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+91 98XXX XXXXX"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-dark text-white font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Add WABA Number
            </button>
          </div>
        </form>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
          <h2 className="text-base font-bold text-slate-900">
            Storefront Floating WhatsApp Chat Widget
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Button Label</label>
              <input
                value={widgetConfig.buttonLabel}
                onChange={(e) => updateWidgetConfig({ buttonLabel: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Corner Position</label>
              <select
                value={widgetConfig.position}
                onChange={(e) =>
                  updateWidgetConfig({ position: e.target.value as 'bottom-right' | 'bottom-left' })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Greeting Message</label>
            <input
              value={widgetConfig.greetingText}
              onChange={(e) => updateWidgetConfig({ greetingText: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <label className="flex items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={widgetConfig.enabled}
              onChange={(e) => updateWidgetConfig({ enabled: e.target.checked })}
            />
            Show Floating WhatsApp Support Widget across public storefront pages
          </label>
          <label className="block">Display number<input className="w-full border p-2 rounded-lg" value={widgetConfig.supportPhoneDisplay} onChange={e=>updateWidgetConfig({supportPhoneDisplay:e.target.value})}/></label>
          <label className="block">Open after seconds (0 disables)<input className="w-full border p-2 rounded-lg" type="number" min={0} value={widgetConfig.autoOpenAfterSec} onChange={e=>updateWidgetConfig({autoOpenAfterSec:Math.max(0,+e.target.value)})}/></label>
          <label><input type="checkbox" checked={widgetConfig.showQuickActions} onChange={e=>updateWidgetConfig({showQuickActions:e.target.checked})}/> Show quick topics</label>
        </section>
      </div>
    </div>
  );
};
