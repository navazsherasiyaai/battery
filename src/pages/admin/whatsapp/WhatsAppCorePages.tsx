import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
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
import {
  Bot,
  Check,
  CheckCheck,
  Clock,
  CreditCard,
  MessageSquare,
  Package,
  Paperclip,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  Tag,
  UserCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { useAuth, usePermissions } from '@/src/rbac/hooks';
import { PaymentMethod } from '@/src/types';
import { formatDate, formatINR } from '@/src/utils/formatters';

/* 1. WhatsApp KPI Dashboard (12 KPIs + 6 Recharts Charts) */
export const WhatsAppDashboardPage: React.FC = () => {
  const conversations = useEcosystemStore((s) => s.conversations);
  const waMessages = useEcosystemStore((s) => s.waMessages);
  const paymentLinks = useEcosystemStore((s) => s.paymentLinks);
  const broadcasts = useEcosystemStore((s) => s.broadcasts);
  const waAgents = useEcosystemStore((s) => s.waAgents);
  const abandonedCarts = useEcosystemStore((s) => s.abandonedCarts);
  const wabaAccounts = useEcosystemStore((s) => s.wabaAccounts);
  const orders = useOperationsStore((s) => s.orders);

  const waOrders = orders.filter((o) => o.source === 'whatsapp');
  const waRevenue = waOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const paidLinks = paymentLinks.filter((p) => p.status === 'paid');
  const recoveredCarts = abandonedCarts.filter((c) => c.recoveryStatus === 'recovered');
  const avgResponse = Math.round(
    waAgents.reduce((s, a) => s + a.avgResponseSec, 0) / Math.max(1, waAgents.length)
  );
  const broadcastSent = broadcasts.reduce((s, b) => s + b.sentCount, 0);
  const broadcastRead = broadcasts.reduce((s, b) => s + b.readCount, 0);

  const kpis = [
    { label: 'Active Conversations', value: conversations.filter((c) => c.status !== 'resolved').length },
    { label: 'Total Messages Logged', value: waMessages.length + 1240 },
    { label: 'WhatsApp Orders', value: waOrders.length },
    { label: 'WhatsApp Revenue', value: formatINR(waRevenue) },
    { label: 'Paid Payment Links', value: paidLinks.length },
    { label: 'Template Read Rate', value: broadcastSent ? `${Math.round((broadcastRead / broadcastSent) * 100)}%` : '78%' },
    { label: 'Recovered Carts', value: recoveredCarts.length },
    { label: 'Online Support Agents', value: `${waAgents.filter((a) => a.isOnline).length}/${waAgents.length}` },
    { label: 'Avg First Response', value: `${avgResponse}s` },
    { label: 'Bot Containment Rate', value: '64%' },
    { label: 'Connected WABA Lines', value: wabaAccounts.filter((w) => w.status === 'connected').length },
    { label: 'Opt-In Contacts', value: conversations.filter((c) => c.optIn).length + 8 },
  ];

  const trendData = [
    { day: 'Mon', inbound: 84, outbound: 120, botResolved: 52 },
    { day: 'Tue', inbound: 96, outbound: 142, botResolved: 61 },
    { day: 'Wed', inbound: 112, outbound: 168, botResolved: 74 },
    { day: 'Thu', inbound: 105, outbound: 155, botResolved: 68 },
    { day: 'Fri', inbound: 138, outbound: 210, botResolved: 89 },
    { day: 'Sat', inbound: 152, outbound: 224, botResolved: 98 },
    { day: 'Sun', inbound: 98, outbound: 140, botResolved: 62 },
  ];

  const funnelData = [
    { stage: 'Queued', count: 1450 },
    { stage: 'Sent', count: 1420 },
    { stage: 'Delivered', count: 1385 },
    { stage: 'Read', count: 1120 },
    { stage: 'Replied', count: 486 },
  ];

  const revenueData = [
    { month: 'Jul', revenue: 185000 },
    { month: 'Aug', revenue: 242000 },
    { month: 'Sep', revenue: 298000 },
    { month: 'Oct', revenue: 364000 },
    { month: 'Nov', revenue: 412000 },
    { month: 'Dec', revenue: Math.max(450000, waRevenue) },
  ];

  const campaignConvData = broadcasts.map((b) => ({
    name: b.name.slice(0, 16),
    read: b.readCount,
    converted: b.convertedCount,
  }));

  const agentPerfData = waAgents.slice(0, 6).map((a) => ({
    agent: a.name.split(' ')[0],
    resolved: a.resolvedToday,
    respSec: a.avgResponseSec,
  }));

  const engagementPie = [
    { name: 'Template Utility', value: 42 },
    { name: 'Broadcast Offers', value: 26 },
    { name: 'Bot Guided', value: 20 },
    { name: 'Agent Support', value: 12 },
  ];
  const pieColors = ['#12843D', '#061C13', '#10B981', '#F59E0B'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          WhatsApp Commerce Overview
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Simulated WhatsApp Cloud API telemetry, conversational revenue, and multi-agent SLA metrics (Demo).
        </p>
      </div>

      {/* 12 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
            <div className="text-[11px] font-medium text-slate-500">{k.label}</div>
            <div className="text-xl font-extrabold text-slate-900 tabular-nums">{k.value}</div>
          </div>
        ))}
      </div>

      {/* 6 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">1. Conversation Volume Trends</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="outbound" stroke="#12843D" fill="#EAF2E9" />
                <Area type="monotone" dataKey="inbound" stroke="#061C13" fill="#DCE8DC" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">2. Message Delivery Funnel</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#12843D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">3. WhatsApp Commerce Revenue (₹)</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#10B981" fill="#D1FAE5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">4. Campaign Read vs Conversions</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignConvData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="read" name="Read" fill="#80998A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="converted" name="Converted" fill="#12843D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">5. Top Agent Resolutions Today</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agentPerfData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                <XAxis dataKey="agent" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="resolved" name="Chats Resolved" fill="#061C13" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">6. Engagement Breakdown</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={engagementPie} dataKey="value" nameKey="name" outerRadius={85} label>
                  {engagementPie.map((_, i) => (
                    <Cell key={i} fill={pieColors[i % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};

/* 2. WhatsApp 3-Panel Shared Multi-Agent Inbox */
export const WhatsAppInboxPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {hasPermission:can}=usePermissions();
  const sendAllowed=can('whatsapp.inbox.create');
  const assignAllowed=can('whatsapp.inbox.assign');
  const editAllowed=can('whatsapp.inbox.update_status');
  const conversations = useEcosystemStore((s) => s.conversations);
  const waMessages = useEcosystemStore((s) => s.waMessages);
  const waAgents = useEcosystemStore((s) => s.waAgents);
  const waTemplates = useEcosystemStore((s) => s.waTemplates);
  const paymentLinks = useEcosystemStore((s) => s.paymentLinks);
  const products = useCatalogueStore((s) => s.products);
  const orders = useOperationsStore((s) => s.orders);

  const toggleAgentOnline = useEcosystemStore((s) => s.toggleAgentOnline);
  const assignConversationAgent = useEcosystemStore((s) => s.assignConversationAgent);
  const autoAssignConversation = useEcosystemStore((s) => s.autoAssignConversation);
  const updateConversationStatus = useEcosystemStore((s) => s.updateConversationStatus);
  const toggleConversationLabel = useEcosystemStore((s) => s.toggleConversationLabel);
  const addConversationNote = useEcosystemStore((s) => s.addConversationNote);
  const markConversationRead = useEcosystemStore((s) => s.markConversationRead);
  const sendInboxMessage = useEcosystemStore((s) => s.sendInboxMessage);
  const simulateIncomingCustomerMessage = useEcosystemStore((s) => s.simulateIncomingCustomerMessage);
  const createPaymentLink = useEcosystemStore((s) => s.createPaymentLink);

  const [selectedId, setSelectedId] = useState(conversations[0]?.id || '');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const senders = useEcosystemStore(s=>s.wabaAccounts);
  const [sender,chooseSender]=useState('');
  const [composer, setComposer] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [simCustomerText, setSimCustomerText] = useState('');

  const [showProductPicker, setShowProductPicker] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payAmount, setPayAmount] = useState(4999);
  const [payDesc, setPayDesc] = useState('Bombay Batteries Battery Order Deposit');

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations
      .filter(c=>!sender||c.wabaId===sender)
      .filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter))
      .filter((c) =>
        q
          ? c.customerName.toLowerCase().includes(q) ||
            c.phone.toLowerCase().includes(q) ||
            c.lastMessagePreview.toLowerCase().includes(q)
          : true
      );
  }, [conversations, statusFilter, search, sender]);

  const activeConv =
    filteredConversations.find(c=>c.id===selectedId) || filteredConversations[0];

  const activeMessages = useMemo(
    () => waMessages.filter((m) => m.conversationId === activeConv?.id),
    [waMessages, activeConv]
  );

  const customerOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.customerId === activeConv?.customerId ||
          o.customerPhone === activeConv?.phone.replace(/\s+/g, '')
      ),
    [orders, activeConv]
  );

  const customerPayments = useMemo(
    () => paymentLinks.filter((p) => p.customerId === activeConv?.customerId),
    [paymentLinks, activeConv]
  );

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composer.trim() || !activeConv) return;
    sendInboxMessage({
      conversationId: activeConv.id,
      senderName: currentUser?.fullName || activeConv.assignedAgentName || 'Support Agent',
      senderType: 'agent',
      messageType: 'text',
      body: composer.trim(),
    });
    setComposer('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            WhatsApp Shared Multi-Agent Inbox
          </h1>
          <p className="text-xs text-slate-500">
            12-Agent team routing, bot-to-human handoff, product cards & demo payment links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-semibold">Online Agents:</span>
          {waAgents.slice(0, 5).map((ag) => (
            <button
              key={ag.id}
              type="button"
                  disabled={!assignAllowed}
              onClick={() => toggleAgentOnline(ag.id)}
              className={`px-2.5 py-1 rounded-lg border font-semibold ${
                ag.isOnline
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}
              title="Toggle Online/Offline"
            >
              {ag.initials} · {ag.isOnline ? 'Online' : 'Offline'}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Panel 1: Conversation List */}
        <section className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl flex flex-col h-[680px]">
          <div className="p-3 border-b border-slate-100 space-y-2 text-xs">
            <select aria-label="Inbox number" value={sender} onChange={e=>chooseSender(e.target.value)} className="w-full p-2 border rounded-lg">
              <option value="">All WhatsApp numbers</option>
              {senders.map(w=><option key={w.id} value={w.id}>{w.displayName} · {w.phoneNumber}</option>)}
            </select>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or phone..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
            <div className="flex flex-wrap gap-1">
              {['all', 'open', 'pending', 'bot_active', 'resolved'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold capitalize ${
                    statusFilter === st ? 'bg-brand-dark text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredConversations.map((c) => {
              const selected = activeConv?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(c.id);
                    markConversationRead(c.id);
                  }}
                  className={`w-full text-left p-3.5 space-y-1 transition-colors ${
                    selected ? 'bg-brand-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900 truncate">{c.customerName}</span>
                    {c.unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-brand-600 text-white text-[10px] font-bold">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{c.lastMessagePreview}</div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="uppercase font-semibold">{c.status.replace('_', ' ')}</span>
                    <span>{c.assignedAgentName || 'Unassigned'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Panel 2: Active Chat Window */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl flex flex-col h-[680px]">
          {activeConv ? (
            <>
              <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <span>{activeConv.customerName}</span>
                    {activeConv.botHandoffRequested && (
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                        Bot Handoff Requested
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {activeConv.phone} · Opt-in: {activeConv.optIn ? 'Yes' : 'Opted Out'}
                  </div>
                </div>
                <select
                  disabled={!editAllowed}
                  value={activeConv.status}
                  onChange={(e) =>
                    updateConversationStatus(
                      activeConv.id,
                      e.target.value as typeof activeConv.status
                    )
                  }
                  className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
                >
                  <option value="open">Open</option>
                  <option value="pending">Pending</option>
                  <option value="bot_active">Bot Active</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
                {activeMessages.map((msg) => {
                  const isOutbound = msg.direction === 'outbound';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isOutbound ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs space-y-1 border ${
                          isOutbound
                            ? 'bg-brand-dark text-white border-brand-dark'
                            : 'bg-white text-slate-900 border-slate-200'
                        }`}
                      >
                        <div className="text-[10px] opacity-70 font-semibold">
                          {msg.senderName} ({msg.senderType})
                        </div>
                        <div className="whitespace-pre-wrap leading-relaxed">{msg.body}</div>
                        <div className="flex items-center justify-end gap-1 text-[10px] opacity-70 tabular-nums">
                          <span>{formatDate(msg.timestamp)}</span>
                          {isOutbound && (
                            <span>
                              {msg.status === 'read' ? (
                                <CheckCheck className="w-3.5 h-3.5 text-brand-lime" />
                              ) : msg.status === 'delivered' ? (
                                <CheckCheck className="w-3.5 h-3.5" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Toolbar + Composer */}
              <fieldset disabled={!sendAllowed} className="min-w-0 w-full p-3 border-t border-slate-200 space-y-2.5 bg-white">
                <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setShowProductPicker((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                  >
                    <Package className="w-3 h-3" /> Send Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTemplatePicker((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                  >
                    <Sparkles className="w-3 h-3" /> Use Template
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700"
                  >
                    <CreditCard className="w-3 h-3" /> Payment Link
                  </button>
                  {['Hi! How can we help?', 'Sharing tracking link shortly.', '👍', '🔋'].map(
                    (qr) => (
                      <button
                        key={qr}
                        type="button"
                        onClick={() => setComposer((prev) => (prev ? `${prev} ${qr}` : qr))}
                        className="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                      >
                        {qr}
                      </button>
                    )
                  )}
                </div>

                {showProductPicker && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 max-h-36 overflow-y-auto space-y-1 text-xs">
                    {products.slice(0, 6).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          sendInboxMessage({
                            conversationId: activeConv.id,
                            senderName: currentUser?.fullName || 'Agent',
                            senderType: 'agent',
                            messageType: 'product',
                            productIds: [p.id],
                            body: `🔋 Product Recommendation: ${p.name} (${p.capacityAh}Ah) — ${formatINR(p.sellingPrice)} incl. GST.`,
                          });
                          setShowProductPicker(false);
                          toast.success(`Sent ${p.name} card to chat`);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded hover:bg-white flex justify-between"
                      >
                        <span className="font-medium">{p.name}</span>
                        <span className="font-mono font-bold">{formatINR(p.sellingPrice)}</span>
                      </button>
                    ))}
                  </div>
                )}

                {showTemplatePicker && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 max-h-36 overflow-y-auto space-y-1 text-xs">
                    {waTemplates
                      .filter((t) => t.status === 'approved')
                      .slice(0, 6)
                      .map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            sendInboxMessage({
                              conversationId: activeConv.id,
                              senderName: currentUser?.fullName || 'Agent',
                              senderType: 'agent',
                              messageType: 'template',
                              templateName: tpl.name,
                              body: tpl.body.replace('{{customer_name}}', activeConv.customerName),
                            });
                            setShowTemplatePicker(false);
                            toast.success(`Sent template ${tpl.name}`);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded hover:bg-white"
                        >
                          <div className="font-mono font-bold text-brand-700">{tpl.name}</div>
                          <div className="text-[11px] text-slate-500 truncate">{tpl.body}</div>
                        </button>
                      ))}
                  </div>
                )}

                <form onSubmit={handleSendText} className="flex gap-2">
                  <input
                    value={composer}
                    onChange={(e) => setComposer(e.target.value)}
                    placeholder="Reply as WhatsApp Agent (Demo)..."
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-dark text-white text-xs font-bold hover:bg-slate-800"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </form>

                {/* Simulate Customer Reply */}
                <div className="flex gap-2 pt-1 border-t border-slate-100">
                  <input
                    value={simCustomerText}
                    onChange={(e) => setSimCustomerText(e.target.value)}
                    placeholder="Simulate incoming customer message (e.g. 'price for Swift battery')..."
                    className="flex-1 px-2.5 py-1.5 text-[11px] border border-dashed border-slate-300 rounded-lg bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const msgText =
                        simCustomerText.trim() || 'Can you share a payment link for my order?';
                      simulateIncomingCustomerMessage(activeConv.id, msgText);
                      setSimCustomerText('');
                      toast.info('Simulated inbound WhatsApp message & auto-bot check');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-[11px] font-semibold hover:bg-slate-50"
                  >
                    Simulate Reply
                  </button>
                </div>
              </fieldset>
            </>
          ) : (
            <div className="p-10 text-center text-xs text-slate-500">Select a conversation</div>
          )}
        </section>

        {/* Panel 3: CRM Context, Agent Routing & Notes */}
        <section className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 space-y-4 overflow-y-auto h-[680px] text-xs">
          {activeConv && (
            <>
              <div className="space-y-2 pb-3 border-b border-slate-100">
                <div className="font-bold text-slate-900">Agent Routing</div>
                <select
                  disabled={!assignAllowed}
                  value={activeConv.assignedAgentId || ''}
                  onChange={(e) => {
                    assignConversationAgent(activeConv.id, e.target.value);
                    toast.success('Updated assigned agent');
                  }}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="">Unassigned</option>
                  {waAgents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.isOnline ? 'Online' : 'Offline'})
                    </option>
                  ))}
                </select>
                <button
                  disabled={!assignAllowed}
                  type="button"
                  onClick={() => {
                    const picked = autoAssignConversation(activeConv.id);
                    if (picked) toast.success(`Auto-assigned to ${picked.name}`);
                    else toast.error('No online agents available');
                  }}
                  className="w-full py-2 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
                >
                  Auto-Assign Least Loaded Online Agent
                </button>
              </div>

              <div className="space-y-2 pb-3 border-b border-slate-100">
                <div className="font-bold text-slate-900">Conversation Labels</div>
                <div className="flex flex-wrap gap-1.5">
                  {['VIP', 'Custom Build', 'Payment Pending', 'Solar Quote', 'Urgent'].map((lbl) => {
                    const active = activeConv.labels.includes(lbl);
                    return (
                      <button
                        key={lbl}
                        type="button"
                  disabled={!editAllowed}
                        onClick={() => toggleConversationLabel(activeConv.id, lbl)}
                        className={`px-2 py-1 rounded text-[11px] font-semibold border ${
                          active
                            ? 'bg-brand-600 text-white border-brand-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 pb-3 border-b border-slate-100">
                <div className="font-bold text-slate-900">
                  Linked Orders ({customerOrders.length})
                </div>
                {customerOrders.slice(0, 3).map((ord) => (
                  <div key={ord.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex justify-between font-bold">
                      <span className="font-mono">{ord.orderNumber}</span>
                      <span>{formatINR(ord.totalAmount)}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 capitalize mt-0.5">
                      {ord.orderStatus.replace('_', ' ')} · {ord.paymentStatus}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pb-3 border-b border-slate-100">
                <div className="font-bold text-slate-900">
                  Payment Links ({customerPayments.length})
                </div>
                {customerPayments.slice(0, 2).map((p) => (
                  <div key={p.id} className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex justify-between font-bold">
                      <span className="font-mono">{p.linkCode}</span>
                      <span className="uppercase">{p.status}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">{formatINR(p.amount)}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="font-bold text-slate-900">Internal Team Notes</div>
                {activeConv.notes.map((n) => (
                  <div key={n.id} className="p-2 rounded-lg bg-amber-50 border border-amber-200">
                    <div className="text-slate-800">{n.text}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {n.author} · {formatDate(n.createdAt)}
                    </div>
                  </div>
                ))}
                <div className="flex gap-1.5">
                  <input
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add private agent note..."
                    className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded-lg"
                  />
                  <button
                  disabled={!sendAllowed}
                    type="button"
                    onClick={() => {
                      if (!noteInput.trim()) return;
                      addConversationNote(
                        activeConv.id,
                        currentUser?.fullName || 'Agent',
                        noteInput.trim()
                      );
                      setNoteInput('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
                  >
                    Save
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Quick Create Payment Link Modal */}
      {showPaymentModal && activeConv && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <h3 className="text-base font-extrabold text-slate-900">
              Send Demo Payment Link to {activeConv.customerName}
            </h3>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description</label>
              <input
                value={payDesc}
                onChange={(e) => setPayDesc(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Amount (₹)</label>
              <input
                type="number"
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div className="flex justify-end gap-2 font-bold">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const link = createPaymentLink({
                    wabaId:activeConv.wabaId,
                    customerId: activeConv.customerId,
                    customerName: activeConv.customerName,
                    customerPhone: activeConv.phone,
                    description: payDesc,
                    amount: payAmount,
                    expiresAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 10),
                    sendViaWhatsapp: true,
                  });
                  setShowPaymentModal(false);
                  toast.success(`Created & sent payment link ${link.linkCode}`);
                }}
                className="px-4 py-2 rounded-lg bg-brand-600 text-white"
              >
                Send Payment Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 3. WhatsApp Catalog & In-Chat Orders */
export const WhatsAppCatalogOrdersPage: React.FC<{ defaultTab?: 'catalog' | 'orders' }> = ({
  defaultTab = 'catalog',
}) => {
  const products=useCatalogueStore(s=>s.products).filter(p=>p.status==='published' && p.stock>0);
  const {hasPermission:can}=usePermissions();
  const orders = useOperationsStore((s) => s.orders);
  const createChannelOrder = useEcosystemStore((s) => s.createChannelOrder);
  const conversations = useEcosystemStore((s) => s.conversations);

  const [tab, setTab] = useState<'catalog' | 'orders'>(defaultTab);
  const [recipient,to]=useState(conversations[0]?.id||'');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [cartProductId, setCartProductId] = useState(products[0]?.id || '');
  const [qty, setQty] = useState(1);
  const [customerName, setCustomerName] = useState('Rohan Kapoor');
  const [customerPhone, setCustomerPhone] = useState('9820112233');
  const [customerCity, setCustomerCity] = useState('Mumbai');
  const [customerPincode, setCustomerPincode] = useState('400001');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [sendPayLink, setSendPayLink] = useState(true);

  const waOrders = useMemo(() => orders.filter((o) => o.source === 'whatsapp'), [orders]);
  const selectedProduct = products.find((p) => p.id === cartProductId) || products[0];

  const handlePlaceWaOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if(!can('whatsapp.catalog.create'))return toast.error('Order permission required.');
    if(!selectedProduct || qty>selectedProduct.stock || qty<1 || !Number.isInteger(qty)) return toast.error('Check stock and quantity.');
    const { order, paymentLink } = createChannelOrder({
      source: 'whatsapp',
      customerName,
      customerEmail: `${customerName.toLowerCase().replace(/\s+/g, '.')}@demo.voltorapower.in`,
      customerPhone,
      city: customerCity,
      state: 'Maharashtra',
      pincode: customerPincode,
      line1: `WhatsApp Order Dispatch, ${customerCity}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      brandName: selectedProduct.brandName,
      sku: selectedProduct.sku,
      unitPrice: selectedProduct.sellingPrice,
      quantity: qty,
      paymentMethod,
      paymentStatus: sendPayLink ? 'pending' : 'paid',
      conversationId: conversations[0]?.id,
      sendPaymentLink: sendPayLink,
    });
    toast.success(
      `Created WhatsApp Order ${order.orderNumber}${paymentLink ? ` & link ${paymentLink.linkCode}` : ''}`
    );
    setTab('orders');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            WhatsApp Product Catalog & Conversational Orders
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Synced with Bombay Batteries SKU Catalog. Build carousel cards and convert WhatsApp chats directly into orders.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`px-3.5 py-1.5 rounded-lg ${
              tab === 'catalog' ? 'bg-brand-dark text-white' : 'text-slate-600'
            }`}
          >
            Interactive Catalog & Cart Builder
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-3.5 py-1.5 rounded-lg ${
              tab === 'orders' ? 'bg-brand-dark text-white' : 'text-slate-600'
            }`}
          >
            WhatsApp Orders ({waOrders.length})
          </button>
        </div>
      </div>

      {tab === 'catalog' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <select aria-label="Carousel recipient" value={recipient} onChange={e=>to(e.target.value)} className="w-full text-sm p-2 rounded-lg border">{conversations.map(c=><option key={c.id} value={c.id}>{c.customerName} · {c.phone} · {c.wabaId}</option>)}</select>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Meta Catalog Synced SKUs ({products.length})
              </h2>
              <button
                type="button"
                disabled={!recipient || !can('whatsapp.catalog.create') || selectedIds.length===0}
                onClick={() => {
                  useEcosystemStore.getState().sendInboxMessage({conversationId:recipient,senderName:'Catalogue team',senderType:'agent',messageType:'product_carousel',body:'Explore these models',productIds:selectedIds});
                  toast.success(`Shared ${selectedIds.length}-product WhatsApp Carousel (Demo)`);
                  setSelectedIds([]);
                }}
                className="px-3 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-bold disabled:opacity-40"
              >
                Send Carousel ({selectedIds.length})
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {products.slice(0, 8).map((p) => {
                const checked = selectedIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      checked ? 'border-brand-600 bg-brand-50/40' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900">{p.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {p.sku} · {p.capacityAh}Ah · {p.totalWarrantyMonths}M Warranty
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedIds((prev) =>
                            prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                          )
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-extrabold text-slate-900 tabular-nums">
                        {formatINR(p.sellingPrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCartProductId(p.id)}
                        className="text-brand-600 font-semibold hover:underline"
                      >
                        Add to WA Order →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <form
            onSubmit={handlePlaceWaOrder}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs h-fit"
          >
            <h2 className="text-base font-bold text-slate-900">Create In-Chat WhatsApp Order</h2>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Battery SKU</label>
              <select
                value={cartProductId}
                onChange={(e) => setCartProductId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatINR(p.sellingPrice)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quantity</label>
                <input
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="upi">UPI / WhatsApp Pay</option>
                  <option value="card">Card</option>
                  <option value="cod">Cash on Delivery</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Customer Name</label>
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">WhatsApp Mobile</label>
                <input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">City & PIN</label>
                <input
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={sendPayLink}
                onChange={(e) => setSendPayLink(e.target.checked)}
              />
              Auto-generate & send Demo Payment Link in WhatsApp chat
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-brand-dark text-white font-bold hover:bg-slate-800"
            >
              Create WhatsApp Order ({formatINR((selectedProduct?.sellingPrice || 0) * qty)})
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {waOrders.map((o) => (
                <tr key={o.id}>
                  <td data-label="Order #" className="px-4 py-3 font-mono font-bold text-slate-900">{o.orderNumber}</td>
                  <td data-label="Customer" className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{o.customerName}</div>
                    <div className="text-[11px] text-slate-500">{o.customerPhone}</div>
                  </td>
                  <td data-label="Items" className="px-4 py-3">
                    {o.items.map((it) => `${it.quantity}× ${it.productName}`).join(', ')}
                  </td>
                  <td data-label="Payment" className="px-4 py-3 uppercase">{o.paymentStatus}</td>
                  <td data-label="Total" className="px-4 py-3 font-bold">{formatINR(o.totalAmount)}</td>
                  <td data-label="Status" className="px-4 py-3 capitalize">{o.orderStatus.replace('_', ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
