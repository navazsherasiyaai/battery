import { useEcosystemStore as eco } from '@/src/stores/useEcosystemStore';
import { useOperationsStore as ops } from '@/src/stores/useOperationsStore';
import { generateId, formatINR } from '@/src/utils/formatters';
import type { Order } from '@/src/types';

export function onOrderCreated(o: Order) {
  const state = eco.getState();
  const c = ops.getState().customers.find((c) => c.id === o.customerId);
  const now = o.createdAt;
  const phone = o.whatsappNumber || o.customerPhone;
  const contact = state.crmContacts.find((x) => x.customerId === o.customerId || x.phone === o.customerPhone);
  const tags = new Set(contact?.tags);
  if (o.source === 'custom_order') tags.add('Custom Spec');
  if ((c?.totalOrders ?? 0) > 1) tags.add('Repeat Buyer');
  const details = {
    customerId: o.customerId,
    city: o.shippingAddress.city,
    totalOrders: c?.totalOrders ?? 1,
    lifetimeValue: c?.totalSpent ?? o.totalAmount,
    tags: [...tags],
    whatsappNumber: phone,
  };
  if (contact) state.updateCrmContact(contact.id, { ...details, lastInteractionAt: now });
  else
    state.addCrmContact({
      ...details,
      phone: o.customerPhone,
      email: o.customerEmail,
      name: o.customerName,
      leadSource: o.source ?? 'Website',
      assignedAgentName: 'Unassigned',
      whatsappOptIn: c?.whatsappOptIn ?? false,
      emailOptIn: false,
      notes: '',
    });

  const editor = state.editors[0];
  eco.setState((s) => ({
    abandonedCarts: s.abandonedCarts.map((cart) =>
      cart.phone === o.customerPhone &&
      ['not_contacted', 'reminder_sent', 'customer_replied'].includes(cart.recoveryStatus) &&
      cart.items.length === o.items.length &&
      cart.items.every((item) =>
        o.items.some(
          (line) =>
            line.productId === item.productId &&
            line.quantity === item.quantity &&
            (!item.sku || line.productName === item.productName)
        )
      )
        ? {
            ...cart,
            recoveryStatus: 'recovered',
            sequenceStage: 'completed',
            recoveredOrderNumber: o.orderNumber,
          }
        : cart
    ),
  }));
  if (o.source !== 'custom_order') {
    eco.setState((s) => ({
      productionJobs: [
        {
          id: generateId('job'),
          orderId: o.id,
          orderNumber: o.orderNumber,
          customerId: o.customerId,
          customerName: o.customerName,
          customerEmail: o.customerEmail,
          customerPhone: phone,
          productName: o.items.map((i) => i.productName).join(', '),
          variant: o.items.map((i) => i.sku).join(', '),
          quantity: o.items.reduce((n, i) => n + i.quantity, 0),
          requirements: o.specialInstructions || 'Verify stock, fitment and packaging',
          priority: 'medium',
          stage: 'order_placed',
          stageEnteredAt: now,
          dueDate: new Date(Date.now() + s.globalSettings.defaultProductionDueHours * 3600000)
            .toISOString()
            .slice(0, 10),
          assignedEditorId: editor?.id,
          assignedEditorName: editor?.name,
          internalNotes: '',
          revisionCount: 0,
          customerApprovalStatus: 'pending',
          shippingStatus: 'pending',
          createdAt: now,
          updatedAt: now,
          timeline: [
            {
              id: generateId('tl'),
              stage: 'order_placed',
              title: 'Order placed',
              description: o.pickupHub || o.deliveryMethod,
              actor: o.customerName,
              actorRole: 'Customer',
              timestamp: now,
            },
          ],
        },
        ...s.productionJobs,
      ],
    }));
  }
  const payload = {
    customerId: o.customerId,
    customerName: o.customerName,
    phone,
    orderNumber: o.orderNumber,
    vars: {
      customer_name: o.customerName,
      order_number: o.orderNumber,
      amount: formatINR(o.totalAmount),
      txn_ref: 'DEMO-' + o.orderNumber,
    },
  };
  state.triggerAutomationEvent('order_placed', {
    ...payload,
    eventSignature: 'order_placed:' + o.orderNumber,
  });
  if (o.paymentStatus === 'paid')
    state.triggerAutomationEvent('payment_success', {
      ...payload,
      eventSignature: 'payment_success:' + o.orderNumber,
    });
}
