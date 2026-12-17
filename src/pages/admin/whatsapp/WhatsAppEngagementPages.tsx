import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Megaphone,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Send,
  Smartphone,
  Trash2,
  Webhook,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import {
  AutomationEventKey,
  PaymentLinkStatus,
  TemplateApprovalStatus,
  WebhookEventLog,
  WhatsAppTemplate,
} from '@/src/types/ecosystem';
import { formatDate, formatINR } from '@/src/utils/formatters';
import {useCatalogueStore} from '@/src/stores/useCatalogueStore';
import {useOperationsStore} from '@/src/stores/useOperationsStore';
import {matchedContacts,normalizePhone} from '@/src/services/messaging';
import {usePermissions} from '@/src/rbac/hooks';

/* 1. WhatsApp Payment Links Manager */
export const WhatsAppPaymentsPage: React.FC = () => {
  const paymentLinks = useEcosystemStore((s) => s.paymentLinks);
  const createPaymentLink = useEcosystemStore((s) => s.createPaymentLink);
  const simulatePaymentStatus = useEcosystemStore((s) => s.simulatePaymentStatus);

  const [customerName, setCustomerName] = useState('Vikramaditya Joshi');
  const [customerPhone, setCustomerPhone] = useState('+91 98112 44019');
  const [orderNumber, setOrderNumber] = useState('');
  const [description, setDescription] = useState('Custom Inverter Battery Order Settlement');
  const [amount, setAmount] = useState(14500);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const customer=useOperationsStore.getState().customers.find(c=>normalizePhone(c.phone)===normalizePhone(customerPhone));
    const order=useOperationsStore.getState().orders.find(o=>o.orderNumber===orderNumber.trim());
    if(normalizePhone(customerPhone).length!==10 || amount<=0 || (orderNumber.trim() &&
      (!order || order.totalAmount!==amount || normalizePhone(order.customerPhone)!==normalizePhone(customerPhone) || order.paymentStatus==='paid')))
      return toast.error('Check the phone, order number and unpaid total.');
    const link = createPaymentLink({
      customerId: order?.customerId||customer?.id||'visitor-'+normalizePhone(customerPhone),
      customerName,
      customerPhone,
      orderNumber: orderNumber.trim() || undefined,
      description,
      amount,
      expiresAt: new Date(Date.now() + 72 * 3600 * 1000).toISOString().slice(0, 10),
      sendViaWhatsapp: true,
    });
    toast.success(`Generated Demo Payment Link ${link.linkCode}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          WhatsApp Payment Links & Checkout Simulator
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Simulated UPI / WhatsApp Pay / GPay / PhonePe / Paytm / Card links synced with Order & Automation status (Demo).
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end text-xs"
      >
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Customer Name</label>
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">WhatsApp Phone</label>
          <input
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Order # (Optional)</label>
          <input
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="VP-2026-1001"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Amount (₹)</label>
          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-brand-dark text-white font-bold hover:bg-slate-800"
        >
          + Create & Send Link
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Link Code & URL</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Supported Methods</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Simulate Webhook Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {paymentLinks.map((pl) => (
                <tr key={pl.id}>
                  <td data-label="Link Code & URL" className="px-4 py-3">
                    <div className="font-mono font-bold text-slate-900">{pl.linkCode}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <a className="text-brand-700 underline" href={'/pay/'+pl.linkCode}>Open demo checkout</a>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(location.origin+'/pay/'+pl.linkCode);
                          toast.success('Copied demo link');
                        }}
                        className="text-brand-600"
                        title="Copy Demo URL"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td data-label="Customer" className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{pl.customerName}</div>
                    <div className="text-[11px] text-slate-500">
                      {pl.orderNumber || 'Standalone'} · {pl.customerPhone}
                    </div>
                  </td>
                  <td data-label="Supported Methods" className="px-4 py-3 text-[11px] text-slate-600">
                    {pl.supportedMethods.join(', ')}
                  </td>
                  <td data-label="Amount" className="px-4 py-3 font-extrabold text-slate-900">
                    {formatINR(pl.amount)}
                  </td>
                  <td data-label="Status" className="px-4 py-3">
                    <span
                      className={`px-2.5 py-1 rounded font-semibold uppercase text-[10px] ${
                        pl.status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : pl.status === 'failed'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {pl.status}
                    </span>
                  </td>
                  <td data-label="Simulate Webhook Action" className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {(['paid', 'failed', 'refunded', 'expired'] as PaymentLinkStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            simulatePaymentStatus(pl.id, st);
                            if(useEcosystemStore.getState().paymentLinks.find(p=>p.id===pl.id)?.status!==st)return toast.error('That payment transition is unavailable.');
                            toast.info(`Payment ${pl.linkCode} simulated as ${st.toUpperCase()}`);
                          }}
                          className="px-2 py-1 rounded border border-slate-200 hover:bg-slate-50 font-semibold capitalize"
                        >
                          {st}
                        </button>
                      ))}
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

/* 2. WhatsApp Message Templates & Live Phone Preview */
export const WhatsAppTemplatesPage: React.FC = () => {
  const waTemplates = useEcosystemStore((s) => s.waTemplates);
  const wabaAccounts = useEcosystemStore((s) => s.wabaAccounts);
  const createTemplate = useEcosystemStore((s) => s.createTemplate);
  const duplicateTemplate = useEcosystemStore((s) => s.duplicateTemplate);
  const deleteTemplate = useEcosystemStore((s) => s.deleteTemplate);
  const simulateTemplateMetaReview = useEcosystemStore((s) => s.simulateTemplateMetaReview);

  const [selectedId, setSelectedId] = useState(waTemplates[0]?.id || '');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<WhatsAppTemplate['category']>('UTILITY');
  const [body, setBody] = useState(
    'Hi {{customer_name}}, your Bombay Batteries order {{order_number}} update is ready. Amount: {{amount}}.'
  );
  const [footer, setFooter] = useState('Bombay Batteries Customer Care');
  const [quick,setQuick]=useState('View Order');
  const [sender,chooseSender]=useState(wabaAccounts.find(w=>w.isDefault)?.id||'');

  const selectedTpl = waTemplates.find((t) => t.id === selectedId) || waTemplates[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !body.trim() || !sender) return toast.error('Select a sender and enter a name and body.');
    const vars = Array.from(body.matchAll(/\{\{(\w+)\}\}/g)).map((m) => m[1]);
    const created = createTemplate({
      name: name.trim().toLowerCase().replace(/\s+/g, '_'),
      category,
      language: 'en',
      headerType: 'TEXT',
      headerText: 'Bombay Batteries Update',
      body,
      footer,
      buttons: quick.split('|').map(x=>x.trim()).filter(Boolean).slice(0,3).map(text=>({type:'QUICK_REPLY',text})),
      variables: Array.from(new Set(vars)),
      status: 'pending_approval',
      wabaId:sender,
    });
    setSelectedId(created.id);
    setName('');
    toast.success(`Submitted template "${created.name}" for Meta review (Demo)`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          WhatsApp Message Templates ({waTemplates.length})
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Build Meta-compliant Utility, Marketing, and Auth templates with variable interpolation & approval simulation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <form
            onSubmit={handleCreate}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs"
          >
            <div className="font-bold text-slate-900 text-sm">Create New Template</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="template_slug_name"
                required
                className="px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WhatsAppTemplate['category'])}
                className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="UTILITY">UTILITY</option>
                <option value="MARKETING">MARKETING</option>
                <option value="AUTHENTICATION">AUTHENTICATION</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-lg"
            />
            <label className="block">WhatsApp number<select className="block w-full p-2 border rounded-lg" value={sender} onChange={e=>chooseSender(e.target.value)}>
              {wabaAccounts.map(w=><option key={w.id} value={w.id}>{w.displayName} · {w.phoneNumber}</option>)}
            </select></label>
            <label className="block">Up to 3 quick replies separated with |
              <input value={quick} onChange={e=>setQuick(e.target.value)} className="w-full p-2 border rounded-lg"/>
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                value={footer}
                onChange={(e) => setFooter(e.target.value)}
                placeholder="Footer text"
                className="px-3 py-2 border border-slate-300 rounded-lg flex-1"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-brand-dark text-white font-bold"
              >
                Create & Submit Review
              </button>
            </div>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {waTemplates.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                className={`p-4 cursor-pointer text-xs space-y-2 ${
                  selectedTpl?.id === t.id ? 'bg-brand-50/50' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-slate-900">{t.name}</span>
                    <span className="ml-2 text-[10px] font-semibold text-slate-500">
                      {t.category} · {t.language.toUpperCase()}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                      t.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : t.status === 'rejected'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {t.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-slate-600 line-clamp-2">{t.body}</div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-slate-400">Used {t.usageCount}×</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(['approved', 'rejected', 'paused'] as TemplateApprovalStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          simulateTemplateMetaReview(
                            t.id,
                            st,
                            st === 'rejected' ? 'Promotional phrasing in Utility category' : undefined
                          );
                          toast.info(`Meta review simulated: ${t.name} -> ${st}`);
                        }}
                        className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px] font-semibold capitalize hover:bg-slate-50"
                      >
                        {st}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        duplicateTemplate(t.id);
                        toast.success(`Duplicated ${t.name}`);
                      }}
                      className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        deleteTemplate(t.id);
                        toast.info('Template deleted');
                      }}
                      className="px-2 py-1 rounded border border-rose-200 text-rose-600 text-[11px]"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live WhatsApp Phone Preview */}
        <div className="lg:col-span-5 bg-brand-dark rounded-3xl p-5 text-white space-y-4 sticky top-24">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-brand-lime flex items-center gap-1.5">
              <Smartphone className="w-4 h-4" /> Live WhatsApp Preview
            </span>
            <span className="font-mono text-slate-400">{selectedTpl?.name}</span>
          </div>
          {selectedTpl && (
            <div className="bg-[#EAF2E9] text-slate-900 rounded-2xl p-4 space-y-2 text-xs shadow-inner">
              <div className="bg-white rounded-xl p-3.5 shadow-sm space-y-2">
                {selectedTpl.headerText && (
                  <div className="font-bold text-slate-900">{selectedTpl.headerText}</div>
                )}
                <div className="whitespace-pre-wrap leading-relaxed">
                  {selectedTpl.body
                    .replace(/\{\{customer_name\}\}/g, 'Aarav Mehta')
                    .replace(/\{\{order_number\}\}/g, 'VP-2026-1001')
                    .replace(/\{\{amount\}\}/g, '₹18,450')
                    .replace(/\{\{(\w+)\}\}/g, 'DemoValue')}
                </div>
                {selectedTpl.footer && (
                  <div className="text-[11px] text-slate-400">{selectedTpl.footer}</div>
                )}
                {selectedTpl.buttons.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    {selectedTpl.buttons.map((b, i) => (
                      <div
                        key={i}
                        className="text-center py-1.5 rounded bg-brand-50 text-brand-700 font-bold"
                      >
                        {b.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* 3. Broadcast Campaigns */
export const WhatsAppBroadcastsPage: React.FC = () => {
  const broadcasts = useEcosystemStore((s) => s.broadcasts);
  const crmSegments = useEcosystemStore((s) => s.crmSegments);
  const waTemplates = useEcosystemStore((s) => s.waTemplates);
  const wabaAccounts = useEcosystemStore((s) => s.wabaAccounts);
  const crmContacts = useEcosystemStore((s) => s.crmContacts);

  const createBroadcast = useEcosystemStore((s) => s.createBroadcast);
  const updateBroadcastStatus = useEcosystemStore((s) => s.updateBroadcastStatus);
  const duplicateBroadcast = useEcosystemStore((s) => s.duplicateBroadcast);

  const [name, setName] = useState('');
  const [segmentId, setSegmentId] = useState(crmSegments[0]?.id || '');
  const [templateId, setTemplateId] = useState(
    waTemplates.find((t) => t.status === 'approved')?.id || waTemplates[0]?.id || ''
  );

  const {hasPermission:can}=usePermissions();
  const products=useCatalogueStore(s=>s.products).filter(p=>p.status==='published'&&p.stock>0);
  const [productIds,choose]=useState<string[]>([]);
  const [schedule,setSchedule]=useState('');
  const leads=useEcosystemStore(s=>s.crmLeads);
  const [cohort,setCohort]=useState<{label:string;ids:string[];parent?:string}>();
  const contacts=cohort?crmContacts.filter(c=>cohort.ids.includes(c.id)):matchedContacts(crmContacts,crmSegments.find(s=>s.id===segmentId) || {logic:'AND',conditions:[]});
  const optedOutCount=contacts.filter(c=>!c.whatsappOptIn).length;

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const seg = crmSegments.find((s) => s.id === segmentId) || crmSegments[0];
    const tpl = waTemplates.find((t) => t.id === templateId) || waTemplates[0];
    if(!can('whatsapp.broadcasts.create') || !name.trim() || !seg || tpl?.status!=='approved')return toast.error('Choose an approved template.');
    if(!wabaAccounts.some(w=>w.id===tpl.wabaId&&w.status==='connected'))return toast.error('Connect the sender for this template.');
    if(schedule && Date.parse(schedule)<=Date.now())return toast.error('Choose a future time.');
    if(contacts.length===optedOutCount && !(cohort?.parent && schedule))return toast.error('No opted-in recipients in this audience.');
    createBroadcast({
      name: name.trim(),
      segmentId: seg.id,
      segmentName: seg.name,
      templateId: tpl.id,
      templateName: tpl.name,
      wabaId:tpl.wabaId,productIds,targetIds:cohort?.ids,retargetingCohort:cohort?.label,followUpOf:cohort?.parent,
      status:schedule?'scheduled':'sending',scheduledFor:schedule?new Date(schedule).toISOString():undefined,
      totalAudience:contacts.length,
      optedOutExcluded: optedOutCount,
    });
    setName('');
    setSchedule('');setCohort(undefined);choose([]);
    toast.success(schedule?'Scheduled locally. The app checks due messages while open.':'Demo broadcast added to inboxes');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          WhatsApp Broadcast Campaigns ({broadcasts.length})
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Segment-targeted bulk messaging with automatic opt-out compliance and retargeting cohorts (Demo).
        </p>
      </div>

      {can('whatsapp.broadcasts.create') && <form
        onSubmit={handleLaunch}
        className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end text-xs"
      >
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Campaign Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Monsoon Inverter Checkup Offer"
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Target CRM Segment</label>
          <select
            value={segmentId}
            onChange={e=>{setSegmentId(e.target.value);setCohort(undefined)}}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
          >
            {crmSegments.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({matchedContacts(crmContacts,s).length} contacts)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Approved Template</label>
          <select
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
          >
            {waTemplates
              .filter((t) => t.status === 'approved')
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} · {wabaAccounts.find(w=>w.id===t.wabaId)?.displayName}
                </option>
              ))}
          </select>
        </div>
        <label>Schedule locally · blank sends now<input type="datetime-local" value={schedule} onChange={e=>setSchedule(e.target.value)} className="block mt-1 px-2 py-2 w-full border rounded-lg"/></label>
        <label className="md:col-span-2">Product carousel · select one or more
          <select multiple value={productIds} onChange={e=>choose(Array.from(e.target.selectedOptions,o=>o.value))} className="block w-full border rounded-lg p-2 mt-1">{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </label>
        <div className="space-y-2"><strong>{contacts.length-optedOutCount} eligible · {optedOutCount} excluded</strong>
          {cohort && <p>{cohort.label} <button type="button" onClick={()=>setCohort(undefined)}>Clear ×</button></p>}
          <p>Scheduled sends run while this app is open.</p>
          <button type="button" className="text-brand-700 font-bold" onClick={()=>setCohort({label:'Past leads',ids:crmContacts.filter(c=>leads.some(l=>l.stage!=='won'&&normalizePhone(c.phone)===normalizePhone(l.phone))).map(c=>c.id)})}>Target past leads</button>
          {cohort?.parent && <p>Recipients will be checked again when the follow-up runs.</p>}
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-brand-dark text-white font-bold hover:bg-slate-800"
        >
          {schedule?'Schedule broadcast':'Send Demo Broadcast'}
        </button>
      </form>}

      <div className="space-y-4">
        {broadcasts.map((b) => (
          <div
            key={b.id}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-base font-extrabold text-slate-900">{b.name}</div>
                <div className="text-slate-500">
                  Segment: <strong>{b.segmentName}</strong> · Template:{' '}
                  <span className="font-mono">{b.templateName}</span> · Excluded Opt-outs:{' '}
                  {b.optedOutExcluded}
                  {b.scheduledFor && ' · '+new Date(b.scheduledFor).toLocaleString()} · Clicks {b.clickCount??0} · Open rate {b.deliveredCount?Math.round(100*b.readCount/b.deliveredCount):0}%
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-slate-100 font-bold uppercase text-[10px]">
                  {b.status}
                </span>
                {b.status!=='completed' && b.status!=='cancelled' && <>
                  {can('whatsapp.broadcasts.edit') && <button className="border p-2 rounded" onClick={()=>updateBroadcastStatus(b.id,b.status==='scheduled'?'paused':b.scheduledFor && Date.parse(b.scheduledFor)>Date.now()?'scheduled':'sending')}>{b.status==='scheduled'?'Pause':'Resume / send'}</button>}
                  {can('whatsapp.broadcasts.cancel') && <button onClick={()=>updateBroadcastStatus(b.id,'cancelled')}>Cancel</button>}
                </>}
                <button disabled={!can('whatsapp.broadcasts.duplicate')}
                  type="button"
                  onClick={() => {
                    duplicateBroadcast(b.id);
                    toast.success('Duplicated campaign');
                  }}
                  className="px-2.5 py-1 rounded border border-slate-300 font-semibold"
                >
                  Duplicate
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 tabular-nums">
              <div>
                <div className="text-slate-500">Sent</div>
                <div className="font-extrabold text-slate-900">{b.sentCount}</div>
              </div>
              <div>
                <div className="text-slate-500">Delivered</div>
                <div className="font-extrabold text-slate-900">{b.deliveredCount}</div>
              </div>
              <div>
                <div className="text-slate-500">Read</div>
                <div className="font-extrabold text-brand-600">{b.readCount}</div>
              </div>
              <div>
                <div className="text-slate-500">Replied</div>
                <div className="font-extrabold text-slate-900">{b.repliedCount}</div>
              </div>
              <div>
                <div className="text-slate-500">Converted</div>
                <div className="font-extrabold text-emerald-700">{b.convertedCount}</div>
              </div>
              <div>
                <div className="text-slate-500">Attributed Rev</div>
                <div className="font-extrabold text-slate-900">{formatINR(b.revenueGenerated)}</div>
              </div>
            </div>

            {b.recipients && can('whatsapp.broadcasts.create') && <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="text-slate-500 font-semibold">Build follow-up:</span>
              {['Delivered not read', 'Read not replied', 'Replied without purchase'].map((cohort) => (
                <button
                  key={cohort}
                  type="button"
                  onClick={()=>{
                    const ids=b.recipients!.filter(r=>cohort==='Delivered not read'?!r.read:cohort==='Read not replied'?r.read&&!r.replied:r.replied&&!r.orderNumber).map(r=>r.contactId);
                    setCohort({ids,label:cohort,parent:b.id});setSegmentId(b.segmentId);setTemplateId(b.templateId);choose(b.productIds||[]);
                    setName(b.name+' · '+cohort);document.querySelector<HTMLInputElement>('input[placeholder="Monsoon Inverter Checkup Offer"]')?.focus();
                  }}
                  className="px-2.5 py-1 rounded-lg border border-brand-200 bg-brand-50 text-brand-700 font-semibold hover:bg-brand-100"
                >
                  Retarget: {cohort}
                </button>
              ))}
            </div>}
          </div>
        ))}
      </div>
    </div>
  );
};

/* 4. Automation Rules (15 Triggers) & Webhook Logs */
export const WhatsAppAutomationPage: React.FC<{ defaultTab?: 'rules' | 'webhooks' }> = ({
  defaultTab = 'rules',
}) => {
  const automationRules = useEcosystemStore((s) => s.automationRules);
  const automationLogs = useEcosystemStore((s) => s.automationLogs);
  const webhookLogs = useEcosystemStore((s) => s.webhookLogs);
  const waTemplates = useEcosystemStore((s) => s.waTemplates);
  const wabaAccounts = useEcosystemStore((s) => s.wabaAccounts);

  const toggleAutomationRule = useEcosystemStore((s) => s.toggleAutomationRule);
  const createAutomationRule = useEcosystemStore((s) => s.createAutomationRule);
  const triggerAutomationEvent = useEcosystemStore((s) => s.triggerAutomationEvent);
  const retryAutomationLog = useEcosystemStore((s) => s.retryAutomationLog);
  const simulateWebhookEvent = useEcosystemStore((s) => s.simulateWebhookEvent);

  const [tab, setTab] = useState<'rules' | 'logs' | 'webhooks'>(defaultTab);
  const [newName, setNewName] = useState('');
  const [newEvent, setNewEvent] = useState<AutomationEventKey>('order_placed');
  const [delay,setDelay]=useState(0);
  const [newTemplateId, setNewTemplateId] = useState(waTemplates[0]?.id || '');

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    const tpl = waTemplates.find((t) => t.id === newTemplateId) || waTemplates[0];
    if (!newName.trim() || !tpl) return;
    createAutomationRule({
      name: newName.trim(),
      eventKey: newEvent,
      conditionSummary: 'All opted-in customers',
      targetSegment: 'Opt-in Verified',
      templateId: tpl.id,
      templateName: tpl.name,
      wabaId: tpl.wabaId,
      delayMinutes: delay,
      scheduleWindow: delay?'After '+delay+' minutes':'24/7 Instant',
      isActive: true,
    });
    setNewName('');
    toast.success('Created WhatsApp event automation rule');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            WhatsApp Automation Triggers & Webhooks
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            15 lifecycle triggers with duplicate-event idempotency checks, delivery retry queue & simulated webhooks.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('rules')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'rules' ? 'bg-brand-dark text-white' : 'text-slate-600'
            }`}
          >
            Event Rules ({automationRules.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('logs')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'logs' ? 'bg-brand-dark text-white' : 'text-slate-600'
            }`}
          >
            Execution Logs ({automationLogs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('webhooks')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'webhooks' ? 'bg-brand-dark text-white' : 'text-slate-600'
            }`}
          >
            Webhook Simulator ({webhookLogs.length})
          </button>
        </div>
      </div>

      {tab === 'rules' && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateRule}
            className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end text-xs"
          >
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Rule Name (e.g. Dispatch Alert)"
              required
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
            <select
              value={newEvent}
              onChange={(e) => setNewEvent(e.target.value as AutomationEventKey)}
              className="px-3 py-2 border border-slate-300 rounded-lg bg-white font-mono"
            >
              {[
                'order_placed',
                'custom_order_submitted',
                'order_status_changed',
                'editor_assigned',
                'processing_started',
                'review_ready',
                'revision_requested',
                'order_approved',
                'order_dispatched',
                'order_delivered',
                'payment_link_sent',
                'payment_success',
                'payment_failed',
                'abandoned_cart_detected',
                'customer_registered',
              ].map((ev) => (
                <option key={ev} value={ev}>
                  {ev}
                </option>
              ))}
            </select>
            <select
              value={newTemplateId}
              onChange={(e) => setNewTemplateId(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
            >
              {waTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <label>Delay (minutes)<input type="number" min={0} value={delay} onChange={e=>setDelay(Math.max(0,+e.target.value))} className="p-2 border rounded-lg w-full"/></label>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-brand-dark text-white font-bold"
            >
              + Add Trigger Rule
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {automationRules.map((rule) => (
              <div
                key={rule.id}
                className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-brand-600" />
                    <span className="font-bold text-slate-900">{rule.name}</span>
                    <span className="break-all font-mono text-[11px] text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                      {rule.eventKey}
                    </span>
                  </div>
                  <div className="text-slate-500 mt-1">
                    Template: <span className="font-mono">{rule.templateName}</span> · Fired{' '}
                    {rule.triggerCount}× · {rule.scheduleWindow}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const logs = triggerAutomationEvent(rule.eventKey, {
                        eventSignature: `manual_test:${rule.eventKey}:${Date.now()}`,
                        customerName: 'Aarav Mehta',
                        phone: '+91 98110 00000',
                        orderNumber: 'VP-2026-1001',
                        vars: {
                          customer_name: 'Aarav Mehta',
                          order_number: 'VP-2026-1001',
                          amount: '₹12,990',
                        },
                        forceAllowDuplicate: true,
                      });
                      toast.success(`Simulated "${rule.eventKey}" (${logs.length} execution logged)`);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50"
                  >
                    Test Trigger
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleAutomationRule(rule.id)}
                    className={`px-3 py-1.5 rounded-lg font-bold ${
                      rule.isActive
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                  >
                    {rule.isActive ? 'Active' : 'Paused'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Event & Rule</th>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Template</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Retry / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {automationLogs.map((log) => (
                <tr key={log.id}>
                  <td data-label="Event & Rule" className="px-4 py-3">
                    <div className="font-bold text-slate-900">{log.ruleName}</div>
                    <div className="font-mono text-[11px] text-slate-500">{log.eventKey}</div>
                  </td>
                  <td data-label="Recipient" className="px-4 py-3">
                    <div>{log.customerName}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{log.phone}</div>
                  </td>
                  <td data-label="Template" className="px-4 py-3 font-mono">{log.templateName}</td>
                  <td data-label="Status" className="px-4 py-3 uppercase font-semibold">{log.status.replaceAll('_', ' ')}
                    {log.status==='queued' && log.dueAt && <p>{new Date(log.dueAt).toLocaleString()}</p>}
                    {log.failureReason && <p className="normal-case font-normal">{log.failureReason}</p>}
                  </td>
                  <td data-label="Retry / Action" className="px-4 py-3 text-right">
                    {log.status === 'failed' ? (
                      <button
                        type="button"
                        onClick={() => {
                          retryAutomationLog(log.id);
                          toast.info('Retry checked. See the updated delivery status.');
                        }}
                        className="px-3 py-1 rounded bg-brand-600 text-white font-semibold"
                      >
                        Retry Delivery
                      </button>
                    ) : (
                      <span className="text-slate-400">{formatDate(log.timestamp)}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'webhooks' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-slate-700 mr-2">Simulate Meta Cloud Webhook:</span>
            {(
              [
                ['message.inbound', 'Customer replied "Need invoice copy"'],
                ['message.status', 'Delivered & Read callback for VP-2026-1001'],
                ['payment.webhook', 'Razorpay UPI settlement confirmed ₹14,500'],
                ['template.status', 'Meta approved utility template batch'],
              ] as [WebhookEventLog['eventType'], string][]
            ).map(([evType, summary]) => (
              <button
                key={evType}
                type="button"
                onClick={() => {
                  simulateWebhookEvent(evType, wabaAccounts[0]?.id || 'waba-1', summary);
                  toast.success(`Dispatched simulated ${evType} webhook`);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono font-semibold hover:bg-slate-50"
              >
                + {evType}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {webhookLogs.map((w) => (
              <div
                key={w.id}
                className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="font-mono font-bold text-slate-900">
                    HTTP {w.statusCode} · {w.eventType}
                  </div>
                  <div className="text-slate-600 mt-0.5">{w.payloadSummary}</div>
                </div>
                <span className="text-slate-400">{formatDate(w.receivedAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
