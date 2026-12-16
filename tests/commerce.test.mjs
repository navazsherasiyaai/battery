import { test } from 'node:test';
import assert from 'node:assert/strict';

const db = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (k) => db.get(k) ?? null,
    setItem: (k, v) => db.set(k, v),
    removeItem: (k) => db.delete(k),
  },
});
globalThis.location = { origin: 'http://localhost:3000' };
globalThis.window = globalThis;
globalThis.sessionStorage = globalThis.localStorage;
const { useEcosystemStore: eco } = await import('../src/stores/useEcosystemStore.ts');
const { useOperationsStore: ops } = await import('../src/stores/useOperationsStore.ts');
const { useCartStore: cart } = await import('../src/stores/useCartStore.ts');
const { useCatalogueStore: catalog } = await import('../src/stores/useCatalogueStore.ts');
const { useAuthStore: auth } = await import('../src/stores/useAuthStore.ts');
const { configureProduct, quoteShipping, today } = await import('../src/utils/commerce.ts');
const { processDueWork, matchedContacts, recordCampaign } = await import('../src/services/messaging.ts');

const p = catalog.getState().products.find((x) => x.status === 'published' && x.stock >= 3);
const customer = ops.getState().customers[0];
test('priced variants remain distinct and live discounts are recalculated', () => {
  const model = { ...p, options: [{ label: 'Extended', price: p.sellingPrice + 400 }] };
  cart.getState().addToCart(model);
  cart.getState().addToCart(configureProduct(model, 'Extended'));
  assert.equal(cart.getState().items.length, 2);
  assert.equal(cart.getState().getSummary().subtotal, p.sellingPrice * 2 + 400);
  ops
    .getState()
    .addCoupon({
      code: 'QA',
      title: 'QA',
      discountType: 'flat',
      discountValue: 100,
      minOrderAmount: 1,
      validUntil: today(1),
      isActive: true,
    });
  assert.ok(cart.getState().applyCoupon('QA').ok);
  assert.equal(cart.getState().getSummary().couponDiscount, 100);
  ops.getState().toggleCoupon(ops.getState().coupons.find((x) => x.code === 'QA').id);
  assert.equal(cart.getState().getSummary().couponDiscount, 0);
});
test('city and pickup price rules', () => {
  const zones = eco.getState().deliveryZones;
  assert.equal(quoteShipping('delhi', 100, zones, []).standard, 99);
  assert.equal(quoteShipping('Delhi', 3000, zones, []).standard, 0);
  assert.equal(quoteShipping('Delhi', 3000, zones, []).express, 249);
  assert.equal(quoteShipping('Delhi', 3000, zones, []).store_pickup, 0);
  assert.equal(quoteShipping('Unserved', 3000, zones, []).available, false);
});
test('signup creates a distinct, persistent profile', () => {
  assert.equal(auth.getState().loginDemoCustomer('buyer@example.test', 'Buyer', '9912345678'), true);
  const profile = auth.getState().customerProfile;
  assert.notEqual(profile.id, customer.id);
  assert.deepEqual(profile.addresses, []);
  assert.equal(auth.getState().loginDemoCustomer('buyer@example.test', 'Duplicate', '9912345678'), false);
  auth.getState().logoutCustomer();
  assert.ok(auth.getState().loginDemoCustomer('9912345678'));
  assert.equal(auth.getState().customerProfile.id, profile.id);
});
test('custom files, proof revision, admin approval, dispatch and delivery', () => {
  const s = eco.getState();
  const { order, job } = s.submitCustomOrder({
    customerId: customer.id,
    fullName: customer.name,
    email: customer.email,
    phone: customer.phone,
    whatsappNumber: customer.phone,
    address: customer.addresses[0],
    category: p.categoryName,
    productId: p.id,
    productName: p.name,
    variant: 'Rack',
    quantity: 1,
    requirements: 'QA',
    specialInstructions: '',
    deliveryMethod: 'store_pickup',
    pickupHub: 'Test Hub',
    preferredSlot: 'Morning',
    preferredDate: today(2),
    deliveryInstructions: '',
    paymentMethod: 'upi',
    unitPrice: p.sellingPrice,
    customizationCharge: 100,
    deliveryCharges: 0,
    gstAmount: 100,
    couponDiscount: 0,
    grandTotal: p.sellingPrice + 200,
    uploadedFiles: [
      { blobKey: 'qa', fileName: 'ref.pdf', fileSize: 1024, mimeType: 'application/pdf', extension: 'pdf' },
    ],
  });
  const latest = () => eco.getState().productionJobs.find((x) => x.id === job.id);
  assert.equal(eco.getState().orderFiles[0].orderNumber, order.orderNumber);
  assert.equal(order.preferredSlot, 'Morning');
  s.transitionProductionStage(job.id, 'dispatched', 'Admin', 'Admin');
  assert.equal(latest().stage, 'order_placed');
  const move = (stage, role = 'Editor') => s.transitionProductionStage(job.id, stage, role, role);
  move('processing');
  move('review');
  s.customerRespondToOrderProof(order.orderNumber, 'revision_requested', customer.name, 'Adjust');
  assert.equal(latest().revisionCount, 1);
  move('review');
  s.customerRespondToOrderProof(order.orderNumber, 'approved', customer.name);
  move('approved');
  assert.equal(latest().stage, 'review');
  move('approved', 'Admin');
  move('dispatched', 'Admin');
  s.updateJobShipping(job.id, { shippingStatus: 'delivered' }, 'Admin');
  assert.equal(ops.getState().orders[0].orderStatus, 'delivered');
  const events = eco
    .getState()
    .automationLogs.filter((l) => l.orderNumber === order.orderNumber)
    .map((l) => l.eventKey);
  for (const key of [
    'order_placed',
    'custom_order_submitted',
    'payment_success',
    'order_dispatched',
    'order_delivered',
  ])
    assert.ok(events.includes(key), key);
});
test('chat order payment failure, retry and receipt are idempotent', () => {
  const s = eco.getState();
  const { order, paymentLink } = s.createChannelOrder({
    source: 'whatsapp',
    customerName: customer.name,
    customerEmail: customer.email,
    customerPhone: customer.phone,
    city: customer.city,
    state: customer.state,
    pincode: '380054',
    line1: 'Test location',
    productId: p.id,
    productName: p.name,
    brandName: p.brandName,
    sku: p.sku,
    unitPrice: p.sellingPrice,
    quantity: 1,
    paymentMethod: 'upi',
    paymentStatus: 'pending',
    sendPaymentLink: true,
  });
  assert.ok(paymentLink.url.includes('/pay/'));
  assert.ok(eco.getState().productionJobs.some((j) => j.orderId === order.id));
  for (const status of ['failed', 'paid', 'paid', 'failed']) s.simulatePaymentStatus(paymentLink.id, status);
  assert.equal(ops.getState().orders[0].paymentStatus, 'paid');
  assert.equal(
    eco
      .getState()
      .automationLogs.filter((l) => l.eventKey === 'payment_success' && l.orderNumber === order.orderNumber)
      .length,
    1
  );
});
test('campaign scheduling, opt-out, replies and conversion tracking', () => {
  const s = eco.getState();
  const seg = s.crmSegments.find((x) => x.id === 'seg-12');
  const audience = matchedContacts(s.crmContacts, seg).filter((c) => c.whatsappOptIn);
  const t = s.waTemplates[0];
  const b = s.createBroadcast({
    name: 'Test',
    segmentId: seg.id,
    segmentName: seg.name,
    templateId: t.id,
    templateName: t.name,
    wabaId: t.wabaId,
    status: 'scheduled',
    scheduledFor: new Date(Date.now() + 60000).toISOString(),
    totalAudience: 0,
    optedOutExcluded: 0,
    productIds: [p.id],
  });
  const latest = () => eco.getState().broadcasts.find((x) => x.id === b.id);
  assert.equal(latest().sentCount, 0);
  processDueWork(Date.now() + 61000);
  assert.equal(latest().sentCount, audience.length);
  assert.ok(audience.length > 0);
  const c = latest().recipients[0];
  s.simulateIncomingCustomerMessage(c.conversationId, 'menu');
  assert.equal(latest().repliedCount, 1);
  const phone = audience[0].whatsappNumber;
  recordCampaign(b.id, phone, 'clicked');
  recordCampaign(b.id, phone, 'converted', { orderNumber: 'QA', totalAmount: 4000 });
  assert.equal(latest().clickCount, 1);
  assert.equal(latest().revenueGenerated, 4000);
  s.simulateIncomingCustomerMessage(c.conversationId, 'STOP');
  assert.equal(eco.getState().crmContacts.find((x) => x.id === c.contactId).whatsappOptIn, false);
});
test('widget captures lead, runs flow and hands off to human', () => {
  const s = eco.getState();
  const c = s.submitWidgetInquiry({ phone: '9812398765', name: 'Visitor', topic: 'Support', message: 'hi' });
  assert.ok(eco.getState().crmLeads.some((l) => l.phone === c.phone));
  assert.ok(eco.getState().waMessages.at(-1).choices.length > 0);
  s.simulateIncomingCustomerMessage(c.id, 'human');
  assert.ok(eco.getState().conversations.find((x) => x.id === c.id).assignedAgentId);
});
test('failed local file writes never yield synthetic customer files', async () => {
  const { saveFileBlob, resolveFileObjectUrl } = await import('../src/utils/fileBlobDb.ts');
  const settings = eco.getState().storageSettings;
  assert.equal(await saveFileBlob('unavailable', new File(['data'], 'data.pdf'), settings), false);
  assert.equal(await saveFileBlob('unsupported', new File(['data'], 'bad.exe'), settings), false);
  assert.equal(await resolveFileObjectUrl('unavailable', 'data.pdf', 'application/pdf', 'QA'), '');
});
test('delayed rules recheck sender and consent before sending', () => {
  const s = eco.getState();
  const contact = s.crmContacts.find((c) => c.whatsappOptIn);
  const details = {
    eventSignature: 'delivery:QA',
    customerName: contact.name,
    customerId: contact.customerId,
    phone: contact.phone,
    orderNumber: 'QA',
    vars: { customer_name: contact.name, order_number: 'QA' },
  };
  const [queued] = s.triggerAutomationEvent('order_delivered', details);
  assert.equal(queued.status, 'queued');
  assert.equal(s.triggerAutomationEvent('order_delivered', details)[0].status, 'skipped_duplicate');
  s.updateCrmContact(contact.id, { whatsappOptIn: false });
  processDueWork(queued.dueAt + 1);
  assert.equal(eco.getState().automationLogs.find((l) => l.id === queued.id).status, 'skipped_opt_out');
  s.updateCrmContact(contact.id, { whatsappOptIn: true });
  const [delivery] = s.triggerAutomationEvent('order_delivered', {
    ...details,
    eventSignature: 'delivery:QA2',
  });
  processDueWork(delivery.dueAt + 1);
  assert.equal(eco.getState().automationLogs.find((l) => l.id === delivery.id).status, 'delivered');
});
test('conditional flows use the actual customer reply and stop after one branch', () => {
  const s = eco.getState();
  const f = s.createVisualFlow({
    name: 'Conditional',
    description: '',
    category: 'QA',
    triggerKeyword: 'conditional',
  });
  const make = (id, nodeType, messageBody) => ({
    id,
    position: { x: 0, y: 0 },
    data: { label: id, nodeType, configSummary: '', messageBody },
  });
  s.saveVisualFlow({
    ...f,
    nodes: [
      f.nodes[0],
      make('ask', 'action_button_msg', 'Yes | No'),
      make('check', 'logic_condition', 'yes'),
      make('ok', 'action_send_message', 'Accepted'),
      make('cancel', 'action_send_message', 'Declined'),
    ],
    edges: [
      [f.nodes[0].id, 'ask'],
      ['ask', 'check'],
      ['check', 'ok', 'yes'],
      ['check', 'cancel', 'no'],
    ].map(([source, target, label]) => ({ id: target, source, target, label })),
  });
  const c = s.submitWidgetInquiry({
    name: 'Test',
    phone: '9999001200',
    topic: 'Support',
    message: 'conditional',
  });
  assert.deepEqual(eco.getState().waMessages.at(-1).choices, ['Yes', 'No']);
  s.simulateIncomingCustomerMessage(c.id, 'No');
  assert.equal(eco.getState().waMessages.at(-1).body, 'Declined');
});
test('cart recovery respects consent, reminders and reply stop conditions', () => {
  const s = eco.getState();
  const contact = s.crmContacts.find((c) => c.whatsappOptIn);
  const rec = s.recordAbandonedCart({
    customerId: contact.customerId,
    customerName: contact.name,
    phone: contact.phone,
    email: contact.email,
    city: contact.city,
    items: [{ productId: p.id, productName: p.name, price: p.sellingPrice, quantity: 1 }],
    cartValue: p.sellingPrice,
  });
  const current = () => eco.getState().abandonedCarts.find((x) => x.id === rec.id);
  processDueWork(Date.parse(rec.abandonedAt) + 31 * 60000);
  assert.equal(current().recoveryStatus, 'reminder_sent');
  const c = eco.getState().conversations.find((x) => x.phone === contact.phone);
  s.simulateIncomingCustomerMessage(c.id, 'Please help');
  processDueWork(Date.parse(rec.abandonedAt) + 25 * 3600000);
  assert.equal(current().recoveryStatus, 'customer_replied');
});
test('recovery preserves all lines and leaves unrelated carts and unpaid orders alone', () => {
  const s = eco.getState();
  const base = {
    customerName: 'Test',
    phone: '9999917171',
    email: 'test@example.invalid',
    city: 'Ahmedabad',
  };
  const first = { productId: p.id, productName: p.name, price: 500, quantity: 2 };
  const unrelated = s.recordAbandonedCart({ ...base, items: [first], cartValue: 1000 });
  const multi = s.recordAbandonedCart({
    ...base,
    items: [first, { ...first, productName: 'Extended', sku: 'EXT', price: 700, quantity: 1 }],
    charges: { couponDiscount: 80, deliveryCharges: 20, gstAmount: 300 },
    cartValue: 1640,
  });
  const result = s.markCartRecovered(multi.id);
  assert.equal(result.paymentStatus, 'pending');
  assert.equal(result.totalAmount, 1640);
  assert.equal(result.subtotal, 1700);
  assert.equal(result.couponDiscount, 80);
  assert.deepEqual(
    result.items.map((i) => i.quantity),
    [2, 1]
  );
  assert.equal(result.items[1].sku, 'EXT');
  assert.equal(s.markCartRecovered(multi.id), null);
  assert.equal(
    eco.getState().abandonedCarts.find((x) => x.id === unrelated.id).recoveryStatus,
    'not_contacted'
  );
});
test('interactive button labels route replies through a wait node', () => {
  const s = eco.getState();
  const f = s.createVisualFlow({
    name: 'Routing',
    description: '',
    category: 'QA',
    triggerKeyword: 'choosemodel',
  });
  const make = (id, nodeType, messageBody) => ({
    id,
    position: { x: 0, y: 0 },
    data: { label: id, nodeType, configSummary: '', messageBody },
  });
  s.saveVisualFlow({
    ...f,
    nodes: [
      f.nodes[0],
      make('ask', 'action_button_msg', 'Small | Large'),
      make('wait', 'logic_wait_reply', ''),
      make('small', 'action_send_message', 'Small model'),
      make('large', 'action_send_message', 'Large model'),
    ],
    edges: [
      [f.nodes[0].id, 'ask'],
      ['ask', 'wait'],
      ['wait', 'small', 'Small'],
      ['wait', 'large', 'Large'],
    ].map(([source, target, label]) => ({ id: target, source, target, label })),
  });
  const chat = s.submitWidgetInquiry({
    name: 'Test',
    phone: '9999001299',
    topic: 'Support',
    message: 'choosemodel',
  });
  s.simulateIncomingCustomerMessage(chat.id, 'Large');
  assert.equal(eco.getState().waMessages.at(-1).body, 'Large model');
});
