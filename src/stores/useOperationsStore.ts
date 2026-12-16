import { create } from 'zustand';
import { onOrderCreated } from '@/src/services/fulfillment';
import { persist } from 'zustand/middleware';
import {
  BlogPost,
  Coupon,
  Customer,
  ExchangeRequest,
  FAQItem,
  InstallationRequest,
  Order,
  OrderStatus,
  ProductReview,
  ServiceCity,
  SupportTicket,
} from '@/src/types';
import {
  MOCK_BLOG_POSTS,
  MOCK_COUPONS,
  MOCK_CUSTOMERS,
  MOCK_EXCHANGE_REQUESTS,
  MOCK_FAQS,
  MOCK_INSTALLATION_REQUESTS,
  MOCK_ORDERS,
  MOCK_REVIEWS,
  MOCK_SERVICE_CITIES,
  MOCK_TICKETS,
} from '@/src/data/operationsData';
import { generateId } from '@/src/utils/formatters';
import { useCatalogueStore } from './useCatalogueStore';

interface OperationsState {
  orders: Order[];
  customers: Customer[];
  installationRequests: InstallationRequest[];
  exchangeRequests: ExchangeRequest[];
  serviceCities: ServiceCity[];
  coupons: Coupon[];
  homepage?: {headline:string; description:string; action:string};
  blogs: BlogPost[];
  faqs: FAQItem[];
  reviews: ProductReview[];
  tickets: SupportTicket[];
  newsletterSubscribers: { email: string; subscribedAt: string }[];

  placeOrder: (orderInput: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  patchOrder: (orderId: string, patch: Partial<Order>) => void;
  upsertCustomerFromOrder: (input: {
    id?: string;
    name: string;
    email: string;
    phone: string;
    whatsappNumber?: string;
    whatsappOptIn?: boolean;
    city: string;
    state: string;
    orderAmount: number;
  }) => Customer;
  updateCustomerPreferences: (
    customerId: string,
    prefs: Partial<Pick<Customer, 'whatsappOptIn' | 'emailOptIn' | 'smsOptIn' | 'whatsappNumber'>>
  ) => void;
  updateInstallationStatus: (id: string, status: InstallationRequest['status'], technicianName?: string) => void;
  updateExchangeInspection: (
    id: string,
    status: ExchangeRequest['inspectionStatus'],
    finalDiscount: number,
    notes: string
  ) => void;
  addCoupon: (coupon: Omit<Coupon, 'id'>) => void;
  toggleCoupon: (id: string) => void;
  addCity: (city: Omit<ServiceCity, 'id'>) => void;
  addReview: (review: Omit<ProductReview, 'id' | 'createdAt'>) => void;
  addTicket: (ticket: Omit<SupportTicket, 'id' | 'ticketNumber' | 'createdAt' | 'lastUpdate' | 'status'>) => SupportTicket;
  updateTicketStatus: (id: string, status: SupportTicket['status']) => void;
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };
  resetOperations: () => void;
}

export const useOperationsStore = create<OperationsState>()(
  persist(
    (set, get) => ({
      orders: MOCK_ORDERS,
      customers: MOCK_CUSTOMERS,
      installationRequests: MOCK_INSTALLATION_REQUESTS,
      exchangeRequests: MOCK_EXCHANGE_REQUESTS,
      serviceCities: MOCK_SERVICE_CITIES,
      coupons: MOCK_COUPONS,
      blogs: MOCK_BLOG_POSTS,
      faqs: MOCK_FAQS,
      reviews: MOCK_REVIEWS,
      tickets: MOCK_TICKETS,
      newsletterSubscribers: [
        { email: 'fleet.ops@demo.voltorapower.in', subscribedAt: '2026-11-10T09:00:00Z' },
        { email: 'aarav.mehta@demo.voltorapower.in', subscribedAt: '2026-11-22T12:30:00Z' },
      ],

      placeOrder: (input) => {
        const now = new Date().toISOString();
        let serial = 1070 + get().orders.length;
        const prefix = 'VLT-' + now.slice(0,4) + '-';
        while (get().orders.some(o=>o.orderNumber===prefix+serial)) serial++;
        const orderNum = prefix+serial;
        const newOrder: Order = {
          ...input,
          source: input.source || 'website',
          shippingStatus: input.shippingStatus || 'pending',
          productionStage: input.productionStage ?? 'order_placed',
          id: generateId('ord').toLowerCase(),
          orderNumber: orderNum,
          createdAt: now,
          updatedAt: now,
        };

        // Synchronize stock, installation requests, and exchange requests
        const catalogueStore = useCatalogueStore.getState();
        input.items.forEach((item) => {
          if (item.productId && catalogueStore.products.some((p) => p.id === item.productId)) {
            catalogueStore.adjustStock(
              item.productId,
              -item.quantity,
              `Order ${orderNum} (${newOrder.source})`,
              'Order Sync'
            );
          }
        });

        const newInstalls: InstallationRequest[] = input.items
          .filter((i) => i.includeInstallation)
          .map((item) => ({
            id: generateId('inst').toLowerCase(),
            orderNumber: orderNum,
            customerName: input.customerName,
            customerPhone: input.customerPhone,
            city: input.shippingAddress.city,
            pincode: input.shippingAddress.pincode,
            address: `${input.shippingAddress.line1}, ${input.shippingAddress.city}`,
            productName: item.productName,
            vehicleOrSystem: 'Verified Checkout Fitment',
            preferredDate: input.preferredDate || now.slice(0, 10),
            preferredSlot: input.preferredSlot || '10:00 AM – 01:00 PM',
            technicianName: 'Mahesh Solanki',
            charge: item.installationCharge,
            status: 'scheduled',
            createdAt: now,
          }));

        const newExchanges: ExchangeRequest[] = input.items
          .filter((i) => i.withExchange && i.exchangeDiscountPerUnit > 0)
          .map((item) => ({
            id: generateId('exch').toLowerCase(),
            orderNumber: orderNum,
            customerName: input.customerName,
            city: input.shippingAddress.city,
            oldBatteryType: 'Customer Trade-In Unit',
            oldBatteryBrand: 'Existing Battery',
            oldBatteryAh: 45,
            newProductName: item.productName,
            estimatedDiscount: item.exchangeDiscountPerUnit * item.quantity,
            finalDiscount: item.exchangeDiscountPerUnit * item.quantity,
            inspectionStatus: 'pending',
            inspectorNotes: 'Awaiting technician doorstep inspection.',
            createdAt: now,
          }));

        set((state) => ({
          orders: [newOrder, ...state.orders],
          installationRequests: [...newInstalls, ...state.installationRequests],
          exchangeRequests: [...newExchanges, ...state.exchangeRequests],
        }));

        onOrderCreated(newOrder);
        return newOrder;
      },

      updateOrderStatus: (orderId, status) => {
        const now = new Date().toISOString();
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, orderStatus: status, updatedAt: now } : o
          ),
        }));
      },

      patchOrder: (orderId, patch) => {
        const now = new Date().toISOString();
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, ...patch, updatedAt: now } : o
          ),
        }));
      },

      upsertCustomerFromOrder: (input) => {
        const existing = get().customers.find(
          (c) =>
            input.id ? c.id === input.id :
              (!!input.email && c.email.toLowerCase() === input.email.toLowerCase()) ||
              (!!input.phone && c.phone === input.phone)
        );
        if (existing) {
          const updated: Customer = {
            ...existing,
            totalOrders: existing.totalOrders + 1,
            totalSpent: existing.totalSpent + input.orderAmount,
            whatsappOptIn:input.whatsappOptIn??existing.whatsappOptIn,
            whatsappNumber: input.whatsappNumber || existing.whatsappNumber || input.phone,
          };
          set((state) => ({
            customers: state.customers.map((c) => (c.id === existing.id ? updated : c)),
          }));
          return updated;
        }
        const created: Customer = {
          id: input.id || generateId('cust').toLowerCase(),
          name: input.name,
          email: input.email,
          phone: input.phone,
          whatsappNumber: input.whatsappNumber || input.phone,
          whatsappOptIn: input.whatsappOptIn??false,
          emailOptIn: false,
          smsOptIn: false,
          city: input.city,
          state: input.state,
          joinedAt: new Date().toISOString(),
          totalOrders: 1,
          totalSpent: input.orderAmount,
          vehicles: [],
          addresses: [],
        };
        set((state) => ({ customers: [created, ...state.customers] }));
        return created;
      },

      updateCustomerPreferences: (customerId, prefs) => {
        set((state) => ({
          customers: state.customers.map((c) => (c.id === customerId ? { ...c, ...prefs } : c)),
        }));
      },

      updateInstallationStatus: (id, status, technicianName) => {
        set((state) => ({
          installationRequests: state.installationRequests.map((r) =>
            r.id === id
              ? { ...r, status, technicianName: technicianName ?? r.technicianName }
              : r
          ),
        }));
      },

      updateExchangeInspection: (id, inspectionStatus, finalDiscount, inspectorNotes) => {
        set((state) => ({
          exchangeRequests: state.exchangeRequests.map((r) =>
            r.id === id ? { ...r, inspectionStatus, finalDiscount, inspectorNotes } : r
          ),
        }));
      },

      addCoupon: (coupon) => {
        set((state) => ({
          coupons: [{ ...coupon, id: generateId('cpn').toLowerCase() }, ...state.coupons],
        }));
      },

      toggleCoupon: (id) => {
        set((state) => ({
          coupons: state.coupons.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c)),
        }));
      },

      addCity: (city) => {
        set((state) => ({
          serviceCities: [{ ...city, id: generateId('city').toLowerCase() }, ...state.serviceCities],
        }));
      },

      addReview: (rev) => {
        set((state) => ({
          reviews: [
            { ...rev, id: generateId('rev').toLowerCase(), createdAt: new Date().toISOString().slice(0, 10) },
            ...state.reviews,
          ],
        }));
      },

      addTicket: (ticket) => {
        const now = new Date().toISOString().slice(0, 10);
        const created: SupportTicket = {
          ...ticket,
          id: generateId('tkt').toLowerCase(),
          ticketNumber: `SUP-2026-${415 + get().tickets.length}`,
          status: 'open',
          createdAt: now,
          lastUpdate: now,
        };
        set((state) => ({ tickets: [created, ...state.tickets] }));
        return created;
      },

      updateTicketStatus: (id, status) => {
        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.id === id ? { ...t, status, lastUpdate: new Date().toISOString().slice(0, 10) } : t
          ),
        }));
      },

      subscribeNewsletter: (email) => {
        const clean = email.trim().toLowerCase();
        if (!clean || !clean.includes('@')) {
          return { ok: false, message: 'Enter a valid email address.' };
        }
        if (get().newsletterSubscribers.some((s) => s.email === clean)) {
          return { ok: true, message: 'Email is already subscribed to Bombay Batteries updates (Demo).' };
        }
        set((state) => ({
          newsletterSubscribers: [
            { email: clean, subscribedAt: new Date().toISOString() },
            ...state.newsletterSubscribers,
          ],
        }));
        return { ok: true, message: 'Subscribed to seasonal power & battery care updates (Demo).' };
      },

      resetOperations: () => {
        set({
          homepage: undefined,
          orders: MOCK_ORDERS,
          customers: MOCK_CUSTOMERS,
          installationRequests: MOCK_INSTALLATION_REQUESTS,
          exchangeRequests: MOCK_EXCHANGE_REQUESTS,
          serviceCities: MOCK_SERVICE_CITIES,
          coupons: MOCK_COUPONS,
          blogs: MOCK_BLOG_POSTS,
          faqs: MOCK_FAQS,
          reviews: MOCK_REVIEWS,
          tickets: MOCK_TICKETS,
        });
      },
    }),
    {
      name: 'voltora-operations-store-v1',
    }
  )
);
