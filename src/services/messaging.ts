import { useEcosystemStore as eco } from '@/src/stores/useEcosystemStore';
import { useOperationsStore as ops } from '@/src/stores/useOperationsStore';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { generateId } from '@/src/utils/formatters';
import type { Order } from '@/src/types';
import type {
  BroadcastCampaign,
  CrmContact,
  CrmSegment,
  WhatsAppConversation,
  VisualFlowDefinition,
} from '@/src/types/ecosystem';

export const normalizePhone = (phone: string) => phone.replace(/\D/g, '').slice(-10);
export function ensureChat(
  name: string,
  phone: string,
  sender?: string,
  customerId?: string
): WhatsAppConversation {
  const s = eco.getState();
  const wabaId = sender || s.wabaAccounts.find((w) => w.isDefault)?.id || 'waba-1';
  const number = normalizePhone(phone);
  const existing = s.conversations.find((c) => normalizePhone(c.phone) === number && c.wabaId === wabaId);
  if (existing) return existing;
  const contact = s.crmContacts.find((c) => normalizePhone(c.whatsappNumber || c.phone) === number);
  const chat: WhatsAppConversation = {
    id: generateId('conv'),
    customerId: customerId || contact?.customerId || generateId('visitor'),
    customerName: name,
    phone: number,
    wabaId,
    status: 'bot_active',
    unreadCount: 0,
    labels: [],
    botHandoffRequested: false,
    optIn: contact?.whatsappOptIn ?? false,
    lastMessageAt: new Date().toISOString(),
    lastMessagePreview: '',
    notes: [],
  };
  eco.setState({ conversations: [chat, ...s.conversations] });
  return chat;
}

export function matchedContacts(contacts: CrmContact[], seg: Pick<CrmSegment, 'conditions' | 'logic'>) {
  return contacts.filter((c) => {
    const results = seg.conditions.map(({ field, operator, value }) => {
      const values = field === 'tag' ? c.tags : [c[field]];
      return values.some((x) => {
        const a = String(x).trim().toLowerCase(),
          b = value.trim().toLowerCase();
        switch (operator) {
          case 'contains':
            return a.includes(b);
          case 'gt':
            return Number(a) > Number(b);
          case 'lt':
            return Number(a) < Number(b);
          default:
            return a === b;
        }
      });
    });
    return !results.length || (seg.logic === 'AND' ? results.every(Boolean) : results.some(Boolean));
  });
}

export function runCampaign(b: BroadcastCampaign) {
  const s = eco.getState();
  const seg = s.crmSegments.find((x) => x.id === b.segmentId);
  const tpl = s.waTemplates.find(
    (t) => t.id === b.templateId && t.status === 'approved' && t.wabaId === b.wabaId
  );
  if (!tpl || !seg || !s.wabaAccounts.some((w) => w.id === b.wabaId && w.status === 'connected')) {
    s.updateBroadcastStatus(b.id, 'paused');
    return;
  }
  const parent = s.broadcasts.find((x) => x.id === b.followUpOf);
  const ids =
    parent?.recipients
      ?.filter(
        (r) =>
          !r.orderNumber &&
          (b.retargetingCohort === 'Delivered not read'
            ? !r.read
            : b.retargetingCohort === 'Read not replied'
              ? r.read && !r.replied
              : r.replied)
      )
      .map((r) => r.contactId) ?? b.targetIds;
  const audience = ids
    ? s.crmContacts.filter((c) => ids.includes(c.id))
    : matchedContacts(s.crmContacts, seg);
  const eligible = audience.filter((c) => c.whatsappOptIn);
  const recipients: NonNullable<BroadcastCampaign['recipients']> = [];
  const messages: import('@/src/types/ecosystem').WhatsAppMessage[] = [];
  for (const c of eligible) {
    const conv = ensureChat(c.name, c.whatsappNumber || c.phone, b.wabaId, c.customerId);
    if (recipients.some((r) => r.conversationId === conv.id)) continue;
    const order = ops.getState().orders.find((o) => o.customerId === c.customerId);
    const vars: Record<string, string> = {
      customer_name: c.name,
      city: c.city,
      order_number: order?.orderNumber || '—',
      amount: order ? '₹' + order.totalAmount : '—',
      product_name: order?.items[0]?.productName || 'Bombay Batteries',
    };
    recipients.push({ contactId: c.id, conversationId: conv.id });
    messages.push({
      id: generateId('msg'),
      campaignId: b.id,
      conversationId: conv.id,
      direction: 'outbound' as const,
      senderName: 'Bombay Batteries',
      senderType: 'system' as const,
      messageType: 'template' as const,
      templateName: tpl.name,
      choices: tpl.buttons.filter((x) => x.type === 'QUICK_REPLY').map((x) => x.text),
      productIds: b.productIds,
      body: tpl.body.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? '—'),
      status: 'delivered' as const,
      timestamp: new Date().toISOString(),
    });
  }
  const latest = new Map(messages.map((m) => [m.conversationId, m]));
  eco.setState((v) => ({
    waMessages: [...v.waMessages, ...messages],
    conversations: v.conversations.map((c) => {
      const message = latest.get(c.id);
      return message
        ? { ...c, lastMessageAt: message.timestamp, lastMessagePreview: message.body.slice(0, 90) }
        : c;
    }),
    waTemplates: v.waTemplates.map((t) =>
      t === tpl ? { ...t, usageCount: t.usageCount + messages.length } : t
    ),
    broadcasts: v.broadcasts.map((x) =>
      x.id === b.id
        ? {
            ...x,
            recipients,
            status: 'completed',
            totalAudience: audience.length,
            optedOutExcluded: audience.length - eligible.length,
            sentCount: messages.length,
            deliveredCount: messages.length,
          }
        : x
    ),
  }));
}

export function recordCampaign(
  id: string,
  phone: string,
  event: 'read' | 'replied' | 'clicked' | 'converted',
  order?: Order
) {
  const s = eco.getState();
  const b = s.broadcasts.find((b) => b.id === id);
  const recipient = b?.recipients?.find((r) =>
    s.conversations.some(
      (c) => c.id === r.conversationId && normalizePhone(c.phone) === normalizePhone(phone)
    )
  );
  if (!recipient || !b?.recipients || (event === 'converted' ? recipient.orderNumber : recipient[event]))
    return;
  const recipients = b.recipients.map((r) =>
    r !== recipient
      ? r
      : {
          ...r,
          read: true,
          [event]: true,
          ...(order ? { orderNumber: order.orderNumber, amount: order.totalAmount } : {}),
        }
  );
  const updated = {
    ...b,
    recipients,
    readCount: recipients.filter((r) => r.read).length,
    repliedCount: recipients.filter((r) => r.replied).length,
    clickCount: recipients.filter((r) => r.clicked).length,
    convertedCount: recipients.filter((r) => r.orderNumber).length,
    revenueGenerated: recipients.reduce((sum, r) => sum + (r.amount || 0), 0),
  };
  eco.setState({
    broadcasts: s.broadcasts.map((x) => (x.id === id ? updated : x)),
    waMessages: s.waMessages.map((m) =>
      m.campaignId === id && m.conversationId === recipient.conversationId ? { ...m, status: 'read' } : m
    ),
  });
}

function patchChat(c: WhatsAppConversation, patch: Partial<WhatsAppConversation>) {
  eco.setState((s) => ({
    conversations: s.conversations.map((x) => (x.id === c.id ? { ...x, ...patch } : x)),
  }));
}
function reply(c: WhatsAppConversation, body: string, choices?: string[], products?: string[]) {
  const s = eco.getState();
  s.sendInboxMessage({
    conversationId: c.id,
    senderName: s.chatbotConfig.botName,
    senderType: 'bot',
    body,
    choices,
    messageType: products ? 'product_carousel' : 'text',
    productIds: products,
  });
}
function label(c: WhatsAppConversation, value: string) {
  eco.setState((s) => ({
    conversations: s.conversations.map((x) =>
      x.id === c.id ? { ...x, labels: [...new Set([...x.labels, value])] } : x
    ),
    crmContacts: s.crmContacts.map((x) =>
      normalizePhone(x.phone) === normalizePhone(c.phone)
        ? { ...x, tags: [...new Set([...x.tags, value])] }
        : x
    ),
  }));
}
function handoff(c: WhatsAppConversation) {
  const agent = eco.getState().autoAssignConversation(c.id);
  patchChat(c, { flow: undefined, status: 'open', botHandoffRequested: !agent });
  reply(
    c,
    agent ? 'Your chat is now assigned to ' + agent.name + '.' : eco.getState().chatbotConfig.offlineMessage
  );
}
function runFlow(c: WhatsAppConversation, flow: VisualFlowDefinition, input: string, from?: string) {
  const s = eco.getState();
  if (!from) s.recordVisualFlowExecution(flow.id);
  let node = from
    ? flow.nodes.find((n) => n.id === from)
    : flow.nodes.find((n) => /trigger/i.test(n.data.nodeType)) || flow.nodes[0];
  patchChat(c, { flow: undefined });
  const visited = new Set<string>();
  while (node && !visited.has(node.id)) {
    visited.add(node.id);
    const d = node.data,
      kind = d.nodeType.toLowerCase().replaceAll('_', ' ');
    const value = d.messageBody || d.conditionExpr || d.configSummary;
    const edges = flow.edges.filter((e) => e.source === node!.id);
    let next = edges.find((e) => e.label?.toLowerCase() === input.toLowerCase()) || edges[0];
    if (kind.includes('condition')) {
      const match = input.toLowerCase().includes(value.toLowerCase().trim());
      next = edges.find((e) => e.label?.toLowerCase() === (match ? 'yes' : 'no')) || edges[match ? 0 : 1];
    } else if (/button|list msg|ask question|wait.*reply/.test(kind)) {
      if (!kind.includes('wait')) {
        if (kind.includes('ask')) reply(c, value);
        else
          reply(
            c,
            d.label,
            value
              .split(/[|/]/)
              .map((x) => x.trim())
              .filter(Boolean)
              .slice(0, 10)
          );
      }
      if (next) {
        const target = flow.nodes.find((n) => n.id === next.target);
        const branches =
          !kind.includes('wait') && target?.data.nodeType.match(/wait.*reply/i)
            ? flow.edges.filter((e) => e.source === target.id)
            : edges;
        patchChat(c, {
          flow: {
            id: flow.id,
            node: branches[0]?.target || next.target,
            branches: branches.filter((e) => e.label).map((e) => ({ label: e.label!, target: e.target })),
          },
        });
      }
      return;
    } else if (kind.includes('delay')) {
      if (next)
        patchChat(c, {
          flow: {
            id: flow.id,
            node: next.target,
            wakeAt: Date.now() + Math.max(1, Number(value) || d.delaySeconds || 60) * 1000,
          },
        });
      return;
    } else if (kind.includes('product list')) {
      reply(
        c,
        'Available models',
        [],
        useCatalogueStore
          .getState()
          .products.filter((p) => p.status === 'published' && p.stock > 0)
          .slice(0, 5)
          .map((p) => p.id)
      );
    } else if (kind.includes('assign') || kind.includes('human handoff')) return handoff(c);
    else if (kind.includes('tag')) label(c, d.tagValue || value);
    else if (kind.includes('payment link')) {
      const link = s.paymentLinks.find(
        (l) => normalizePhone(l.customerPhone) === normalizePhone(c.phone) && l.status === 'pending'
      );
      if (link)
        s.sendInboxMessage({
          conversationId: c.id,
          senderType: 'bot',
          senderName: s.chatbotConfig.botName,
          messageType: 'payment_link',
          paymentLinkId: link.id,
          body: link.description,
        });
      else reply(c, 'Choose your batteries and check out to receive a payment link.', ['Shop batteries']);
    } else if (kind.includes('template')) {
      const t = s.waTemplates.find(
        (t) => t.status === 'approved' && t.name === (d.templateName || value) && t.wabaId === c.wabaId
      );
      if (t) reply(c, t.body.replaceAll('{{customer_name}}', c.customerName));
    } else if (kind.includes('send message')) reply(c, value.replaceAll('{{customer_name}}', c.customerName));
    node = flow.nodes.find((n) => n.id === next?.target);
  }
}

export function incoming(c: WhatsAppConversation, text: string) {
  const s = eco.getState(),
    cfg = s.chatbotConfig,
    input = text.trim().toLowerCase();
  const campaign = [...s.waMessages].reverse().find((m) => m.conversationId === c.id && m.campaignId);
  if (campaign?.campaignId) recordCampaign(campaign.campaignId, c.phone, 'replied');
  for (const cart of s.abandonedCarts) {
    if (cart.recoveryStatus === 'reminder_sent' && normalizePhone(cart.phone) === normalizePhone(c.phone))
      s.updateCartRecoveryStatus(
        cart.id,
        /^(stop|unsubscribe)$/.test(input) ? 'opted_out' : 'customer_replied'
      );
  }
  if (/^(stop|unsubscribe|subscribe|start)$/.test(input)) {
    const enabled = ['subscribe', 'start'].includes(input);
    const contact = s.crmContacts.find(
      (x) => normalizePhone(x.whatsappNumber || x.phone) === normalizePhone(c.phone)
    );
    if (contact) s.updateCrmContact(contact.id, { whatsappOptIn: enabled });
    else
      s.addCrmContact({
        name: c.customerName,
        phone: c.phone,
        whatsappNumber: c.phone,
        city: '',
        tags: ['Widget'],
        leadSource: 'WhatsApp',
        email: '',
        emailOptIn: false,
        whatsappOptIn: enabled,
        totalOrders: 0,
        lifetimeValue: 0,
        assignedAgentName: 'Bot',
        notes: '',
      });
    patchChat(c, { optIn: enabled });
    ops.getState().updateCustomerPreferences(c.customerId, { whatsappOptIn: enabled });
    return reply(c, enabled ? 'You are subscribed. Reply STOP to opt out.' : 'WhatsApp updates paused.');
  }
  if (cfg.autoHandoffKeywords.some((k) => input.includes(k.toLowerCase()))) return handoff(c);
  if (/remind|book/.test(input)) {
    const booking = input.includes('book');
    label(c, booking ? 'Booking request' : 'Reminder');
    if (booking) {
      s.addCrmLead({
        name: c.customerName,
        email: '',
        phone: c.phone,
        source: 'WhatsApp',
        stage: 'qualified',
        estimatedValue: 0,
        assignedAgentName: c.assignedAgentName || 'Booking desk',
        tags: ['Booking request'],
        notes: text,
      });
      return reply(c, 'Booking request saved. Our team will confirm your slot.');
    }
    patchChat(c, { reminderAt: Date.now() + 3600000 });
    return reply(c, 'I will remind you in one hour in this demo chat.');
  }
  const order = ops
    .getState()
    .orders.find(
      (o) =>
        normalizePhone(o.customerPhone) === normalizePhone(c.phone) &&
        input.includes(o.orderNumber.toLowerCase())
    );
  if (order)
    return reply(
      c,
      order.orderNumber +
        ' · ' +
        (order.productionStage || order.orderStatus).replaceAll('_', ' ') +
        ' · ' +
        (order.trackingId || order.paymentStatus)
    );
  if (c.status === 'open' && c.assignedAgentId && !['menu', 'hi', 'bot'].includes(input)) return;
  patchChat(c, { status: 'bot_active' });
  const flows = s.visualFlows.filter((f) => f.isActive && f.wabaId === c.wabaId);
  const flow = flows.find((f) => f.triggerKeyword.trim().toLowerCase() === input);
  if (flow) return runFlow(c, flow, text);
  const active = flows.find((f) => f.id === c.flow?.id);
  if (active && !c.flow?.wakeAt && c.flow?.node && input !== 'menu') {
    const match = c.flow.branches?.find((b) => b.label.trim().toLowerCase() === input);
    if (match || !['shop batteries', 'track order', 'custom build'].includes(input))
      return runFlow(c, active, text, match?.target || c.flow.node);
  }
  patchChat(c, { flow: undefined });
  if (['menu', 'bot', 'hello'].includes(input))
    return reply(c, cfg.welcomeMessage, ['Shop batteries', 'Track order', 'Custom build', 'Talk to human']);
  const rule = cfg.rules.find((r) => r.isActive && r.keywords.some((k) => input.includes(k.toLowerCase())));
  if (rule) label(c, rule.intent);
  if (rule?.handoffToHuman) return handoff(c);
  const faq = cfg.knowledgeBase.find((k) => {
    const words = k.question.toLowerCase().match(/\w{4,}/g) || [];
    return (
      words.length && words.filter((w) => input.includes(w)).length / words.length >= cfg.confidenceThreshold
    );
  });
  const answer =
    cfg.mode !== 'rule_based' && faq
      ? faq.answer
      : cfg.mode !== 'ai' && rule
        ? rule.responseText
        : cfg.fallbackMessage;
  reply(c, answer, ['Shop batteries', 'Talk to human']);
}

export function processDueWork(now = Date.now()) {
  const s = eco.getState();
  for (const log of s.automationLogs)
    if (log.status === 'queued' && log.dueAt && log.dueAt <= now) s.retryAutomationLog(log.id);
  for (const b of s.broadcasts)
    if (b.status === 'scheduled' && b.scheduledFor && Date.parse(b.scheduledFor) <= now) runCampaign(b);
  for (const c of s.conversations) {
    if (c.reminderAt && c.reminderAt <= now) {
      patchChat(c, { reminderAt: undefined });
      reply(c, 'Your requested reminder · ready to continue?', ['Shop batteries']);
    }
    if (c.flow?.wakeAt && c.flow.wakeAt <= now) {
      const f = s.visualFlows.find((x) => x.isActive && x.id === c.flow?.id);
      if (f) runFlow(c, f, '', c.flow.node);
    }
  }
  const rule = s.automationRules.find((r) => r.eventKey === 'abandoned_cart_detected' && r.isActive);
  if (rule)
    for (const cart of s.abandonedCarts) {
      const wait = {
        '30m': rule.delayMinutes * 60000,
        '24h': 86400000,
        '48h': 172800000,
        completed: Infinity,
      }[cart.sequenceStage];
      if (
        ['not_contacted', 'reminder_sent'].includes(cart.recoveryStatus) &&
        now - Date.parse(cart.abandonedAt) >= wait
      )
        s.sendAbandonedCartReminder(cart.id);
    }
}
