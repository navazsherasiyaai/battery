/**
 * Mock Service Layer (Frontend-Only Adapter Architecture)
 * Exposes typed async contracts aligned for future Node.js/Express/NestJS API replacement.
 */

import { useAuthStore } from '@/src/stores/useAuthStore';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { downloadVaultFile } from '@/src/utils/fileBlobDb';
import { OrderStatus, ProductionStage, ShippingStatus } from '@/src/types';
import { CloudProviderId, LeadStage, PaymentLinkStatus } from '@/src/types/ecosystem';

const wait = <T,>(data: T, ms = 60): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(data), ms));

export const authService = {
  getCurrentCustomer: () => wait(useAuthStore.getState().customerProfile),
  loginDemoCustomer: (identifier: string, name?: string) => {
    useAuthStore.getState().loginDemoCustomer(identifier, name);
    return wait({ ok: true, customer: useAuthStore.getState().customerProfile });
  },
  logout: () => {
    useAuthStore.getState().logoutCustomer();
    return wait({ ok: true });
  },
};

export const productService = {
  listProducts: () => wait(useCatalogueStore.getState().products),
  listPublishedProducts: () =>
    wait(useCatalogueStore.getState().products.filter((p) => p.status === 'published')),
};

export const orderService = {
  listOrders: () => wait(useOperationsStore.getState().orders),
  updateOrderStatus: (orderId: string, status: OrderStatus) => {
    useOperationsStore.getState().updateOrderStatus(orderId, status);
    return wait({ ok: true });
  },
};

export const productionService = {
  listJobs: () => wait(useEcosystemStore.getState().productionJobs),
  assignEditor: (jobId: string, editorId: string, actorName: string) => {
    useEcosystemStore.getState().assignProductionEditor(jobId, editorId, actorName);
    return wait({ ok: true });
  },
  transitionStage: (
    jobId: string,
    stage: ProductionStage,
    actorName: string,
    actorRole: string,
    options?: { revisionReason?: string; courierName?: string; trackingId?: string }
  ) => {
    useEcosystemStore.getState().transitionProductionStage(jobId, stage, actorName, actorRole, options);
    return wait({ ok: true });
  },
};

export const fileService = {
  listFiles: () => wait(useEcosystemStore.getState().orderFiles),
  downloadFile: async (fileId: string) => {
    const file = useEcosystemStore.getState().orderFiles.find((f) => f.id === fileId);
    if (!file) return;
    await downloadVaultFile(
      file.blobKey,
      file.fileName,
      file.mimeType,
      `Order ${file.orderNumber} · ${file.customerName} · Category ${file.category}`
    );
  },
};

export const storageService = {
  listProviders: () => wait(useEcosystemStore.getState().storageProviders),
  syncProvider: (id: CloudProviderId) => {
    useEcosystemStore.getState().syncStorageProvider(id);
    return wait({ ok: true });
  },
};

export const customerService = {
  listCustomers: () => wait(useOperationsStore.getState().customers),
  updatePreferences: (customerId: string, prefs: { whatsappOptIn?: boolean; emailOptIn?: boolean; smsOptIn?: boolean }) => {
    useOperationsStore.getState().updateCustomerPreferences(customerId, prefs);
    return wait({ ok: true });
  },
};

export const crmService = {
  listContacts: () => wait(useEcosystemStore.getState().crmContacts),
  listLeads: () => wait(useEcosystemStore.getState().crmLeads),
  listSegments: () => wait(useEcosystemStore.getState().crmSegments),
  moveLead: (leadId: string, stage: LeadStage) => {
    useEcosystemStore.getState().moveCrmLeadStage(leadId, stage);
    return wait({ ok: true });
  },
};

export const whatsappService = {
  listWabaAccounts: () => wait(useEcosystemStore.getState().wabaAccounts),
  listAgents: () => wait(useEcosystemStore.getState().waAgents),
};

export const inboxService = {
  listConversations: () => wait(useEcosystemStore.getState().conversations),
  listMessages: (conversationId: string) =>
    wait(useEcosystemStore.getState().waMessages.filter((m) => m.conversationId === conversationId)),
};

export const paymentService = {
  listPaymentLinks: () => wait(useEcosystemStore.getState().paymentLinks),
  simulateStatus: (paymentLinkId: string, status: PaymentLinkStatus) => {
    useEcosystemStore.getState().simulatePaymentStatus(paymentLinkId, status);
    return wait({ ok: true });
  },
};

export const templateService = {
  listTemplates: () => wait(useEcosystemStore.getState().waTemplates),
};

export const campaignService = {
  listBroadcasts: () => wait(useEcosystemStore.getState().broadcasts),
};

export const automationService = {
  listRules: () => wait(useEcosystemStore.getState().automationRules),
  listLogs: () => wait(useEcosystemStore.getState().automationLogs),
};

export const chatbotService = {
  getConfig: () => wait(useEcosystemStore.getState().chatbotConfig),
  listVisualFlows: () => wait(useEcosystemStore.getState().visualFlows),
};

export const analyticsService = {
  getSummary: () => {
    const orders = useOperationsStore.getState().orders;
    const eco = useEcosystemStore.getState();
    return wait({
      totalOrders: orders.length,
      totalRevenue: orders.reduce((s, o) => s + o.totalAmount, 0),
      productionJobsCount: eco.productionJobs.length,
      abandonedCartsCount: eco.abandonedCarts.length,
      recoveredRevenue: eco.abandonedCarts
        .filter((c) => c.recoveryStatus === 'recovered')
        .reduce((s, c) => s + c.cartValue, 0),
    });
  },
};

export const deliveryService = {
  listZones: () => wait(useEcosystemStore.getState().deliveryZones),
  listPickupHubs: () => wait(useEcosystemStore.getState().pickupLocations),
  updateJobShipping: (
    jobId: string,
    patch: { shippingStatus: ShippingStatus; courierName?: string; trackingId?: string },
    actorName: string
  ) => {
    useEcosystemStore.getState().updateJobShipping(jobId, patch, actorName);
    return wait({ ok: true });
  },
};
