import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Order, OrderAddress, PaymentMethod, ProductionStage, ShippingStatus } from '@/src/types';
import {
  AbandonedCartRecord,
  AutomationEventKey,
  AutomationExecutionLog,
  AutomationRule,
  BroadcastCampaign,
  ChatbotConfig,
  ChatWidgetConfig,
  CloudProviderId,
  CrmContact,
  CrmLead,
  CrmSegment,
  CrmTag,
  CustomerNotificationItem,
  DeliveryZoneRule,
  EditorNotification,
  EditorTask,
  FileCategory,
  JobPriority,
  LeadStage,
  OrderFileRecord,
  PaymentLinkStatus,
  PickupLocation,
  ProductionJob,
  StorageProviderConfig,
  StorageSettings,
  SystemGlobalSettings,
  SystemIntegrationItem,
  TemplateApprovalStatus,
  VisualFlowDefinition,
  WabaAccount,
  WebhookEventLog,
  WhatsAppAgent,
  WhatsAppConversation,
  WhatsAppMessage,
  WhatsAppPaymentLink,
  WhatsAppTemplate,
} from '@/src/types/ecosystem';
import {
  DemoEditorDirectoryItem,
  SEED_ABANDONED_CARTS,
  SEED_AUTOMATION_LOGS,
  SEED_AUTOMATION_RULES,
  SEED_BROADCASTS,
  SEED_CHATBOT_CONFIG,
  SEED_CONVERSATIONS,
  SEED_CRM_CONTACTS,
  SEED_CRM_LEADS,
  SEED_CRM_SEGMENTS,
  SEED_CRM_TAGS,
  SEED_CUSTOMER_NOTIFICATIONS,
  SEED_DELIVERY_ZONES,
  SEED_EDITOR_NOTIFICATIONS,
  SEED_EDITOR_TASKS,
  SEED_EDITORS,
  SEED_GLOBAL_SETTINGS,
  SEED_INTEGRATIONS,
  SEED_ORDER_FILES,
  SEED_PAYMENT_LINKS,
  SEED_PICKUP_LOCATIONS,
  SEED_PRODUCTION_JOBS,
  SEED_STORAGE_PROVIDERS,
  SEED_STORAGE_SETTINGS,
  SEED_VISUAL_FLOWS,
  SEED_WA_AGENTS,
  SEED_WA_MESSAGES,
  SEED_WA_TEMPLATES,
  SEED_WABA_ACCOUNTS,
  SEED_WEBHOOK_LOGS,
  SEED_WIDGET_CONFIG,
} from '@/src/data/ecosystemSeed';
import { deleteFileBlob } from '@/src/utils/fileBlobDb';
import { formatINR, generateId } from '@/src/utils/formatters';
import { useOperationsStore } from './useOperationsStore';
import { ensureChat, incoming, runCampaign, matchedContacts, recordCampaign, normalizePhone } from '@/src/services/messaging';
import { today } from '@/src/utils/commerce';

function interpolateBody(body: string, vars: Record<string, string>): string {
  return body.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars[key] ?? `[${key}]`);
}

interface CustomOrderSubmissionInput {
  whatsappOptIn?:boolean;
  customerId?: string;
  pickupHub?:string;
  preferredSlot?:string;
  fullName: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  address: OrderAddress;
  category: string;
  productId: string;
  productName: string;
  variant: string;
  quantity: number;
  requirements: string;
  specialInstructions: string;
  deliveryMethod: 'standard' | 'express' | 'store_pickup';
  preferredDate: string;
  deliveryInstructions: string;
  paymentMethod: PaymentMethod;
  unitPrice: number;
  customizationCharge: number;
  deliveryCharges: number;
  gstAmount: number;
  couponCode?: string;
  couponDiscount: number;
  grandTotal: number;
  uploadedFiles: {
    blobKey: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    extension: string;
  }[];
}

export interface EcosystemState {
  editors: DemoEditorDirectoryItem[];
  activeEditorId: string;
  productionJobs: ProductionJob[];
  orderFiles: OrderFileRecord[];
  editorTasks: EditorTask[];
  editorNotifications: EditorNotification[];
  storageProviders: StorageProviderConfig[];
  storageSettings: StorageSettings;
  waAgents: WhatsAppAgent[];
  wabaAccounts: WabaAccount[];
  conversations: WhatsAppConversation[];
  waMessages: WhatsAppMessage[];
  paymentLinks: WhatsAppPaymentLink[];
  waTemplates: WhatsAppTemplate[];
  automationRules: AutomationRule[];
  automationLogs: AutomationExecutionLog[];
  webhookLogs: WebhookEventLog[];
  crmLeads: CrmLead[];
  crmContacts: CrmContact[];
  crmSegments: CrmSegment[];
  crmTags: CrmTag[];
  broadcasts: BroadcastCampaign[];
  chatbotConfig: ChatbotConfig;
  visualFlows: VisualFlowDefinition[];
  abandonedCarts: AbandonedCartRecord[];
  widgetConfig: ChatWidgetConfig;
  customerNotifications: CustomerNotificationItem[];
  deliveryZones: DeliveryZoneRule[];
  pickupLocations: PickupLocation[];
  integrations: SystemIntegrationItem[];
  globalSettings: SystemGlobalSettings;

  setActiveEditor: (editorId: string) => void;
  submitCustomOrder: (input: CustomOrderSubmissionInput) => { order: Order; job: ProductionJob };
  createChannelOrder: (input: {
    source: 'whatsapp' | 'manual_order';
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    city: string;
    state: string;
    pincode: string;
    line1: string;
    productId: string;
    productName: string;
    brandName: string;
    sku: string;
    unitPrice: number;
    quantity: number;
    paymentMethod: PaymentMethod;
    paymentStatus: Order['paymentStatus'];
    conversationId?: string;
    sendPaymentLink?: boolean;
    recovery?: AbandonedCartRecord;
  }) => { order: Order; paymentLink?: WhatsAppPaymentLink };

  // Production & Files
  assignProductionEditor: (jobId: string, editorId: string, actorName: string) => void;
  transitionProductionStage: (
    jobId: string,
    targetStage: ProductionStage,
    actorName: string,
    actorRole: string,
    options?: {
      revisionReason?: string;
      internalNotes?: string;
      courierName?: string;
      trackingId?: string;
    }
  ) => void;
  updateJobNotes: (jobId: string, internalNotes: string, priority?: JobPriority) => void;
  updateJobShipping: (
    jobId: string,
    patch: {
      shippingStatus: ShippingStatus;
      courierName?: string;
      trackingId?: string;
      estimatedDelivery?: string;
      dispatchNotes?: string;
    },
    actorName: string
  ) => void;
  addOrderFile: (input: {
    blobKey: string;
    orderId: string;
    orderNumber: string;
    customerId: string;
    customerName: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    extension: string;
    category: FileCategory;
    uploadedBy: string;
    uploadedByRole: 'customer' | 'editor' | 'admin';
    storageProvider?: OrderFileRecord['storageProvider'];
    isSimulatedBlob?: boolean;
  }) => OrderFileRecord;
  renameOrderFile: (fileId: string, newFileName: string) => void;
  replaceOrderFile: (
    fileId: string,
    next: { blobKey: string; fileName: string; fileSize: number; mimeType: string; extension: string }
  ) => void;
  deleteOrderFile: (fileId: string) => void;
  customerRespondToOrderProof: (
    orderNumber: string,
    decision: 'approved' | 'revision_requested',
    customerName: string,
    comment?: string
  ) => void;

  // Editor Tasks & Notifications
  addEditorTask: (task: Omit<EditorTask, 'id' | 'createdAt'>) => void;
  updateEditorTaskStatus: (taskId: string, status: EditorTask['status']) => void;
  markEditorNotificationsRead: (editorId: string) => void;
  markCustomerNotificationsRead: (customerId: string) => void;

  // Cloud Storage
  toggleStorageProvider: (id: CloudProviderId) => void;
  syncStorageProvider: (id: CloudProviderId) => void;
  updateStorageProviderConfig: (id: CloudProviderId, patch: Partial<StorageProviderConfig>) => void;
  updateStorageSettings: (patch: Partial<StorageSettings>) => void;

  // WhatsApp Inbox & Agents
  toggleAgentOnline: (agentId: string) => void;
  assignConversationAgent: (conversationId: string, agentId: string) => void;
  autoAssignConversation: (conversationId: string) => WhatsAppAgent | null;
  updateConversationStatus: (conversationId: string, status: WhatsAppConversation['status']) => void;
  toggleConversationLabel: (conversationId: string, label: string) => void;
  addConversationNote: (conversationId: string, author: string, text: string) => void;
  markConversationRead: (conversationId: string) => void;
  sendInboxMessage: (input: {
    conversationId: string;
    choices?:string[];
    campaignId?:string;
    senderName: string;
    senderType: WhatsAppMessage['senderType'];
    messageType: WhatsAppMessage['messageType'];
    body: string;
    mediaFileName?: string;
    productIds?: string[];
    paymentLinkId?: string;
    templateName?: string;
  }) => WhatsAppMessage;
  simulateIncomingCustomerMessage: (conversationId: string, text: string) => WhatsAppMessage;
  submitWidgetInquiry: (input: {
    name: string;
    phone: string;
    topic: string;
    message: string;
  }) => WhatsAppConversation;

  // Payments
  createPaymentLink: (input: {
    wabaId?:string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    orderNumber?: string;
    description: string;
    amount: number;
    expiresAt: string;
    sendViaWhatsapp?: boolean;
  }) => WhatsAppPaymentLink;
  simulatePaymentStatus: (paymentLinkId: string, status: PaymentLinkStatus) => void;

  // Templates & Automations
  createTemplate: (tpl: Omit<WhatsAppTemplate, 'id' | 'usageCount' | 'createdAt' | 'updatedAt'>) => WhatsAppTemplate;
  updateTemplate: (id: string, patch: Partial<WhatsAppTemplate>) => void;
  deleteTemplate: (id: string) => void;
  duplicateTemplate: (id: string) => void;
  simulateTemplateMetaReview: (id: string, nextStatus: TemplateApprovalStatus, reason?: string) => void;
  toggleAutomationRule: (ruleId: string) => void;
  createAutomationRule: (rule: Omit<AutomationRule, 'id' | 'triggerCount'>) => void;
  triggerAutomationEvent: (
    eventKey: AutomationEventKey,
    payload: {
      eventSignature: string;
      customerId?: string;
      customerName: string;
      phone: string;
      orderNumber?: string;
      vars: Record<string, string>;
      forceAllowDuplicate?: boolean;
      runRuleId?:string;
    }
  ) => AutomationExecutionLog[];
  retryAutomationLog: (logId: string) => void;
  simulateWebhookEvent: (eventType: WebhookEventLog['eventType'], wabaId: string, summary: string) => void;

  // CRM
  addCrmContact: (contact: Omit<CrmContact, 'id' | 'lastInteractionAt'>) => void;
  updateCrmContact: (id: string, patch: Partial<CrmContact>) => void;
  importCrmContactsBatch: (contacts: Omit<CrmContact, 'id' | 'lastInteractionAt'>[]) => void;
  addCrmLead: (lead: Omit<CrmLead, 'id' | 'createdAt' | 'updatedAt'>) => void;
  moveCrmLeadStage: (leadId: string, stage: LeadStage) => void;
  createCrmSegment: (seg: Omit<CrmSegment, 'id' | 'isBuiltIn' | 'updatedAt' | 'memberCount'>) => void;
  createCrmTag: (tag: Omit<CrmTag, 'id' | 'usageCount'>) => void;

  // Broadcasts
  createBroadcast: (
    input: Omit<BroadcastCampaign, 'id' | 'sentCount' | 'deliveredCount' | 'readCount' | 'repliedCount' | 'convertedCount' | 'failedCount' | 'revenueGenerated' | 'createdAt'>
  ) => BroadcastCampaign;
  updateBroadcastStatus: (id: string, status: BroadcastCampaign['status']) => void;
  duplicateBroadcast: (id: string) => void;

  // Chatbot & Visual Flows
  updateChatbotConfig: (patch: Partial<ChatbotConfig>) => void;
  toggleChatbotRule: (ruleId: string) => void;
  addChatbotRule: (rule: Omit<ChatbotConfig['rules'][number], 'id'>) => void;
  addChatbotKbEntry: (entry: Omit<ChatbotConfig['knowledgeBase'][number], 'id'>) => void;
  saveVisualFlow: (flow: VisualFlowDefinition) => void;
  createVisualFlow: (input: { name: string; description: string; category: string; triggerKeyword: string }) => VisualFlowDefinition;
  recordVisualFlowExecution: (flowId: string) => void;

  // WABA, Widget, Abandoned Carts, Logistics, Settings
  setDefaultWaba: (wabaId: string) => void;
  toggleWabaStatus: (wabaId: string) => void;
  syncWabaAssets: (wabaId: string, target: 'templates' | 'catalog') => void;
  addWabaAccount: (acc: Omit<WabaAccount, 'id' | 'templatesSyncedAt' | 'catalogSyncedAt'>) => void;
  updateWidgetConfig: (patch: Partial<ChatWidgetConfig>) => void;
  recordAbandonedCart: (input: {
    customerId?: string;
    customerName: string;
    phone: string;
    email: string;
    city: string;
    items: AbandonedCartRecord['items'];
    charges?: AbandonedCartRecord['charges'];
    cartValue: number;
  }) => AbandonedCartRecord;
  sendAbandonedCartReminder: (cartId: string) => void;
  markCartRecovered: (cartId: string) => Order | null;
  updateCartRecoveryStatus: (cartId: string, status: AbandonedCartRecord['recoveryStatus']) => void;

  addDeliveryZone: (zone: Omit<DeliveryZoneRule, 'id'>) => void;
  toggleDeliveryZone: (id: string) => void;
  addPickupLocation: (loc: Omit<PickupLocation, 'id'>) => void;
  toggleIntegration: (id: string) => void;
  testIntegrationConnection: (id: string) => void;
  updateGlobalSettings: (patch: Partial<SystemGlobalSettings>) => void;

  resetEcosystem: () => void;
}

export const useEcosystemStore = create<EcosystemState>()(
  persist<EcosystemState>(
    (set, get) => ({
      editors: SEED_EDITORS,
      activeEditorId: 'usr-editor-1',
      productionJobs: SEED_PRODUCTION_JOBS,
      orderFiles: SEED_ORDER_FILES,
      editorTasks: SEED_EDITOR_TASKS,
      editorNotifications: SEED_EDITOR_NOTIFICATIONS,
      storageProviders: SEED_STORAGE_PROVIDERS,
      storageSettings: SEED_STORAGE_SETTINGS,
      waAgents: SEED_WA_AGENTS,
      wabaAccounts: SEED_WABA_ACCOUNTS,
      conversations: SEED_CONVERSATIONS,
      waMessages: SEED_WA_MESSAGES,
      paymentLinks: SEED_PAYMENT_LINKS,
      waTemplates: SEED_WA_TEMPLATES,
      automationRules: SEED_AUTOMATION_RULES,
      automationLogs: SEED_AUTOMATION_LOGS,
      webhookLogs: SEED_WEBHOOK_LOGS,
      crmLeads: SEED_CRM_LEADS,
      crmContacts: SEED_CRM_CONTACTS,
      crmSegments: SEED_CRM_SEGMENTS,
      crmTags: SEED_CRM_TAGS,
      broadcasts: SEED_BROADCASTS,
      chatbotConfig: SEED_CHATBOT_CONFIG,
      visualFlows: SEED_VISUAL_FLOWS,
      abandonedCarts: SEED_ABANDONED_CARTS,
      widgetConfig: SEED_WIDGET_CONFIG,
      customerNotifications: SEED_CUSTOMER_NOTIFICATIONS,
      deliveryZones: SEED_DELIVERY_ZONES,
      pickupLocations: SEED_PICKUP_LOCATIONS,
      integrations: SEED_INTEGRATIONS,
      globalSettings: SEED_GLOBAL_SETTINGS,

      setActiveEditor: (editorId) => set({ activeEditorId: editorId }),

      submitCustomOrder: (input) => {
        const opsStore = useOperationsStore.getState();
        const customer = opsStore.upsertCustomerFromOrder({
          id: input.customerId,
          name: input.fullName,
          email: input.email,
          phone: input.phone,
          whatsappNumber: input.whatsappNumber,
          whatsappOptIn: input.whatsappOptIn,
          city: input.address.city,
          state: input.address.state,
          orderAmount: input.grandTotal,
        });

        const assignedEditor = get().editors[0];
        const newOrder = opsStore.placeOrder({
          source: 'custom_order',
          customerId: customer.id,
          customerName: input.fullName,
          customerEmail: input.email,
          customerPhone: input.phone,
          whatsappNumber: input.whatsappNumber,
          items: [
            {
              productId: input.productId,
              sku: `CUST-${input.productId.slice(-4).toUpperCase()}`,
              productName: `${input.productName} (${input.variant})`,
              brandName: 'Bombay Batteries Custom Build',
              quantity: input.quantity,
              unitPrice: input.unitPrice,
              withExchange: false,
              exchangeDiscountPerUnit: 0,
              includeInstallation: false,
              installationCharge: input.customizationCharge,
              lineTotal: input.grandTotal,
            },
          ],
          shippingAddress: input.address,
          deliveryMethod: input.deliveryMethod,
          preferredDate: input.preferredDate,
          pickupHub:input.pickupHub,
          preferredSlot: input.preferredSlot || 'Custom Spec Dispatch Window',
          specialInstructions: input.deliveryInstructions || input.specialInstructions,
          paymentMethod: input.paymentMethod,
          paymentStatus: input.paymentMethod === 'cod' ? 'cod_due' : 'paid',
          orderStatus: 'confirmed',
          productionStage: 'order_placed',
          assignedEditorId: assignedEditor.id,
          assignedEditorName: assignedEditor.name,
          shippingStatus: 'pending',
          customOrderDetails: {
            category: input.category,
            productTitle: input.productName,
            variant: input.variant,
            requirements: input.requirements,
            specialInstructions: input.specialInstructions,
            customizationCharge: input.customizationCharge,
            gstRate: get().globalSettings.defaultGstRate,
          },
          installationStatus: 'not_requested',
          exchangeStatus: 'none',
          couponCode: input.couponCode,
          subtotal: input.unitPrice * input.quantity,
          exchangeDiscountTotal: 0,
          couponDiscount: input.couponDiscount,
          deliveryCharges: input.deliveryCharges,
          installationCharges: input.customizationCharge,
          gstAmount: input.gstAmount,
          totalAmount: input.grandTotal,
        });

        const now = new Date().toISOString();
        const due = new Date(Date.now() + get().globalSettings.defaultProductionDueHours * 3600 * 1000).toISOString().slice(0, 10);

        const job: ProductionJob = {
          id: generateId('job').toLowerCase(),
          orderId: newOrder.id,
          orderNumber: newOrder.orderNumber,
          customerId: customer.id,
          customerName: input.fullName,
          customerPhone: input.whatsappNumber || input.phone,
          customerEmail: input.email,
          productName: input.productName,
          variant: input.variant,
          quantity: input.quantity,
          requirements: input.requirements,
          specialInstructions: input.specialInstructions,
          priority: 'high',
          stage: 'order_placed',
          stageEnteredAt: now,
          dueDate: due,
          assignedEditorId: assignedEditor.id,
          assignedEditorName: assignedEditor.name,
          internalNotes: 'Reference package submitted from Custom Order storefront flow.',
          revisionCount: 0,
          customerApprovalStatus: 'pending',
          shippingStatus: 'pending',
          timeline: [
            {
              id: generateId('tl').toLowerCase(),
              stage: 'order_placed',
              title: 'Custom Order Submitted',
              description: `${input.uploadedFiles.length} reference file(s) attached by customer.`,
              actor: input.fullName,
              actorRole: 'Customer',
              timestamp: now,
            },
          ],
          createdAt: now,
          updatedAt: now,
        };

        const fileRecords: OrderFileRecord[] = input.uploadedFiles.map((f) => ({
          id: generateId('file').toLowerCase(),
          blobKey: f.blobKey,
          orderId: newOrder.id,
          orderNumber: newOrder.orderNumber,
          customerId: customer.id,
          customerName: input.fullName,
          fileName: f.fileName,
          fileSize: f.fileSize,
          mimeType: f.mimeType,
          extension: f.extension,
          category: 'reference',
          version: 1,
          uploadedBy: input.fullName,
          uploadedByRole: 'customer',
          uploadedAt: now,
          storageProvider: 'local_indexeddb',
          approvalStatus: 'pending',
        }));

        const editorNotif: EditorNotification = {
          id: generateId('enot').toLowerCase(),
          editorId: assignedEditor.id,
          title: 'New Custom Order Queued',
          message: `${newOrder.orderNumber} from ${input.fullName} (${input.uploadedFiles.length} files).`,
          orderNumber: newOrder.orderNumber,
          read: false,
          createdAt: now,
        };

        set((state) => ({
          productionJobs: [job, ...state.productionJobs],
          orderFiles: [...fileRecords, ...state.orderFiles],
          editorNotifications: [editorNotif, ...state.editorNotifications],
        }));

        get().triggerAutomationEvent('custom_order_submitted', {
          eventSignature: `custom_order_submitted:${newOrder.orderNumber}`,
          customerId: customer.id,
          customerName: input.fullName,
          phone: input.whatsappNumber || input.phone,
          orderNumber: newOrder.orderNumber,
          vars: {
            customer_name: input.fullName,
            order_number: newOrder.orderNumber,
            product_name: input.productName,
            amount: formatINR(input.grandTotal),
          },
        });

        return { order: newOrder, job };
      },

      createChannelOrder: (input) => {
        const opsStore = useOperationsStore.getState();
        const recovery=input.recovery;
        const recoveredLines=recovery?.items.map(i=>({
          productId:i.productId,productName:i.productName,sku:i.sku||i.productId,brandName:i.brandName||'Bombay Batteries',
          quantity:i.quantity,unitPrice:i.price,withExchange:!!i.exchange,exchangeDiscountPerUnit:i.exchange||0,
          includeInstallation:!!i.installation,installationCharge:i.installation||0,
          lineTotal:(i.price-(i.exchange||0)+(i.installation||0))*i.quantity,
        }));
        const subtotal = recoveredLines?.reduce((sum,i)=>sum+i.unitPrice*i.quantity,0) ?? input.unitPrice * input.quantity;
        const total = recovery?.cartValue ?? subtotal;
        const exchangeDiscountTotal=recoveredLines?.reduce((n,i)=>n+i.exchangeDiscountPerUnit*i.quantity,0)||0;
        const installationCharges=recoveredLines?.reduce((n,i)=>n+i.installationCharge*i.quantity,0)||0;
        const customer = opsStore.upsertCustomerFromOrder({
          name: input.customerName,
          email: input.customerEmail,
          phone: input.customerPhone,
          whatsappNumber: input.customerPhone,
          city: input.city,
          state: input.state,
          orderAmount: total,
        });
        const gstAmount = recovery?.charges?.gstAmount ?? Math.round(subtotal - subtotal / 1.28);

        const newOrder = opsStore.placeOrder({
          source: input.source,
          customerId: customer.id,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          whatsappNumber: input.customerPhone,
          items: recoveredLines ?? [
            {
              productId: input.productId,
              sku: input.sku,
              productName: input.productName,
              brandName: input.brandName,
              quantity: input.quantity,
              unitPrice: input.unitPrice,
              withExchange: false,
              exchangeDiscountPerUnit: 0,
              includeInstallation: false,
              installationCharge: 0,
              lineTotal: subtotal,
            },
          ],
          shippingAddress: {
            addressType: 'Home',
            line1: input.line1,
            city: input.city,
            state: input.state,
            pincode: input.pincode,
          },
          deliveryMethod: 'standard',
          preferredDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
          preferredSlot: '10:00 AM – 01:00 PM',
          paymentMethod: input.paymentMethod,
          paymentStatus: input.paymentStatus,
          orderStatus: input.paymentStatus === 'paid' ? 'confirmed' : 'placed',
          shippingStatus: 'pending',
          installationStatus: installationCharges?'scheduled':'not_requested',
          exchangeStatus: exchangeDiscountTotal?'pending_inspection':'none',
          subtotal,
          exchangeDiscountTotal,
          couponDiscount: recovery?.charges?.couponDiscount ?? Math.max(0,subtotal-total),
          deliveryCharges: recovery?.charges?.deliveryCharges ?? Math.max(0,total-subtotal),
          installationCharges,
          gstAmount,
          totalAmount: total,
        });

        let paymentLink: WhatsAppPaymentLink | undefined;
        if (input.sendPaymentLink) {
          paymentLink = get().createPaymentLink({
            customerId: customer.id,
            customerName: input.customerName,
            customerPhone: input.customerPhone,
            orderNumber: newOrder.orderNumber,
            description: newOrder.items.map(i=>i.productName+' × '+i.quantity).join(', '),
            amount: total,
            expiresAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
            sendViaWhatsapp: true,
          });
        }

        return { order: newOrder, paymentLink };
      },

      assignProductionEditor: (jobId, editorId, actorName) => {
        const editor = get().editors.find((e) => e.id === editorId);
        const job = get().productionJobs.find((j) => j.id === jobId);
        if (!editor || !job) return;
        const now = new Date().toISOString();

        useOperationsStore.getState().patchOrder(job.orderId, {
          assignedEditorId: editor.id,
          assignedEditorName: editor.name,
        });

        const entry = {
          id: generateId('tl').toLowerCase(),
          stage: job.stage,
          title: `Editor Assigned: ${editor.name}`,
          description: `Job assigned to ${editor.name} (${editor.specialization}).`,
          actor: actorName,
          actorRole: 'Production Admin',
          timestamp: now,
        };

        const notif: EditorNotification = {
          id: generateId('enot').toLowerCase(),
          editorId: editor.id,
          title: 'Order Assigned to Your Queue',
          message: `${job.orderNumber} (${job.productName}) assigned by ${actorName}.`,
          orderNumber: job.orderNumber,
          read: false,
          createdAt: now,
        };

        set((state) => ({
          productionJobs: state.productionJobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  assignedEditorId: editor.id,
                  assignedEditorName: editor.name,
                  timeline: [...j.timeline, entry],
                  updatedAt: now,
                }
              : j
          ),
          editorNotifications: [notif, ...state.editorNotifications],
        }));

        get().triggerAutomationEvent('editor_assigned', {
          eventSignature: `editor_assigned:${job.orderNumber}:${editor.id}`,
          customerId: job.customerId,
          customerName: job.customerName,
          phone: job.customerPhone,
          orderNumber: job.orderNumber,
          vars: {
            customer_name: job.customerName,
            editor_name: editor.name,
            order_number: job.orderNumber,
          },
        });
      },

      transitionProductionStage: (jobId, targetStage, actorName, actorRole, options) => {
        const job = get().productionJobs.find((j) => j.id === jobId);
        if (!job) return;
        const next = {order_placed:'processing',processing:'review',review:'approved',approved:'dispatched',dispatched:''};
        const revision = job.stage==='review' && targetStage==='processing' && options?.revisionReason;
        if (!revision && next[job.stage]!==targetStage) return;
        if (/editor|customer/i.test(actorRole) && ['approved','dispatched'].includes(targetStage)) return;
        const now = new Date().toISOString();
        const opsStore = useOperationsStore.getState();

        const stageTitles: Record<ProductionStage, string> = {
          order_placed: 'Moved to Order Placed',
          processing: 'Production Processing Started',
          review: 'Submitted for Review & Proof Approval',
          approved: 'Proof Approved for Dispatch',
          dispatched: 'Dispatched to Courier',
        };

        const desc =
          options?.revisionReason
            ? `Returned for revision: ${options.revisionReason}`
            : options?.courierName
              ? `Shipped via ${options.courierName} · Tracking ${options.trackingId || 'Pending'}`
              : `${stageTitles[targetStage]} by ${actorName}.`;

        const orderStatusMap: Record<ProductionStage, Order['orderStatus']> = {
          order_placed: 'confirmed',
          processing: 'processing',
          review: 'processing',
          approved: 'packed',
          dispatched: 'out_for_delivery',
        };

        opsStore.patchOrder(job.orderId, {
          productionStage: targetStage,
          orderStatus: orderStatusMap[targetStage],
          courierName: options?.courierName ?? job.courierName,
          trackingId: options?.trackingId ?? job.trackingId,
          shippingStatus:
            targetStage === 'dispatched'
              ? 'dispatched'
              : targetStage === 'approved'
                ? 'ready_for_dispatch'
                : job.shippingStatus,
        });

        set((state) => ({
          productionJobs: state.productionJobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  stage: targetStage,
                  stageEnteredAt: now,
                  revisionReason: options?.revisionReason ?? j.revisionReason,
                  revisionCount: options?.revisionReason ? j.revisionCount + 1 : j.revisionCount,
                  internalNotes: options?.internalNotes ?? j.internalNotes,
                  courierName: options?.courierName ?? j.courierName,
                  trackingId: options?.trackingId ?? j.trackingId,
                  shippingStatus:
                    targetStage === 'dispatched'
                      ? 'dispatched'
                      : targetStage === 'approved'
                        ? 'ready_for_dispatch'
                        : j.shippingStatus,
                  customerApprovalStatus:
                    targetStage==='review' ? 'pending' : options?.revisionReason ? 'revision_requested' : j.customerApprovalStatus,
                  timeline: [
                    ...j.timeline,
                    {
                      id: generateId('tl').toLowerCase(),
                      stage: targetStage,
                      title: stageTitles[targetStage],
                      description: desc,
                      actor: actorName,
                      actorRole,
                      timestamp: now,
                    },
                  ],
                  updatedAt: now,
                }
              : j
          ),
        }));

        const eventMap: Record<ProductionStage, AutomationEventKey> = {
          order_placed: 'order_status_changed',
          processing: 'processing_started',
          review: 'review_ready',
          approved: 'order_approved',
          dispatched: 'order_dispatched',
        };
        const eventKey: AutomationEventKey = options?.revisionReason
          ? 'revision_requested'
          : eventMap[targetStage];

        get().triggerAutomationEvent(eventKey, {
          eventSignature: `${eventKey}:${job.orderNumber}:${targetStage}:${job.revisionCount}`,
          customerId: job.customerId,
          customerName: job.customerName,
          phone: job.customerPhone,
          orderNumber: job.orderNumber,
          vars: {
            customer_name: job.customerName,
            order_number: job.orderNumber,
            editor_name: job.assignedEditorName || 'Production Editor',
            courier: options?.courierName || job.courierName || 'BlueDart Surface',
            tracking_id: options?.trackingId || job.trackingId || 'TRACK-DEMO',
            reason: options?.revisionReason || 'Updated by reviewer',
          },
        });
      },

      updateJobNotes: (jobId, internalNotes, priority) => {
        const now = new Date().toISOString();
        set((state) => ({
          productionJobs: state.productionJobs.map((j) =>
            j.id === jobId
              ? { ...j, internalNotes, priority: priority ?? j.priority, updatedAt: now }
              : j
          ),
        }));
      },

      updateJobShipping: (jobId, patch, actorName) => {
        const job = get().productionJobs.find((j) => j.id === jobId);
        if (!job || job.stage!=='dispatched') return;
        const now = new Date().toISOString();
        useOperationsStore.getState().patchOrder(job.orderId, {
          shippingStatus: patch.shippingStatus,
          courierName: patch.courierName ?? job.courierName,
          trackingId: patch.trackingId ?? job.trackingId,
          orderStatus:
            patch.shippingStatus === 'delivered'
              ? 'delivered'
              : patch.shippingStatus === 'dispatched' || patch.shippingStatus === 'out_for_delivery'
                ? 'out_for_delivery'
                : useOperationsStore.getState().orders.find(o=>o.id===job.orderId)?.orderStatus,
        });

        set((state) => ({
          productionJobs: state.productionJobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  ...patch,
                  stage: patch.shippingStatus === 'dispatched' ? 'dispatched' : j.stage,
                  timeline: [
                    ...j.timeline,
                    {
                      id: generateId('tl').toLowerCase(),
                      stage: patch.shippingStatus === 'dispatched' ? 'dispatched' : j.stage,
                      title: `Logistics Status: ${patch.shippingStatus.replace(/_/g, ' ')}`,
                      description: `${patch.courierName || j.courierName || 'Courier'} · ${patch.trackingId || j.trackingId || 'No tracking ID'}`,
                      actor: actorName,
                      actorRole: 'Logistics Desk',
                      timestamp: now,
                    },
                  ],
                  updatedAt: now,
                }
              : j
          ),
        }));

        if (patch.shippingStatus === 'dispatched' || patch.shippingStatus === 'delivered') {
          const eventKey = patch.shippingStatus === 'delivered' ? 'order_delivered' : 'order_dispatched';
          get().triggerAutomationEvent(eventKey, {
            eventSignature: `${eventKey}:${job.orderNumber}:${patch.shippingStatus}`,
            customerId: job.customerId,
            customerName: job.customerName,
            phone: job.customerPhone,
            orderNumber: job.orderNumber,
            vars: {
              customer_name: job.customerName,
              order_number: job.orderNumber,
              courier: patch.courierName || job.courierName || 'BlueDart Express',
              tracking_id: patch.trackingId || job.trackingId || 'BD-DEMO',
            },
          });
        }
      },

      addOrderFile: (input) => {
        const now = new Date().toISOString();
        const existingSameCat = get().orderFiles.filter(
          (f) => f.orderNumber === input.orderNumber && f.category === input.category
        );
        const rec: OrderFileRecord = {
          id: generateId('file').toLowerCase(),
          blobKey: input.blobKey,
          orderId: input.orderId,
          orderNumber: input.orderNumber,
          customerId: input.customerId,
          customerName: input.customerName,
          fileName: input.fileName,
          fileSize: input.fileSize,
          mimeType: input.mimeType,
          extension: input.extension,
          category: input.category,
          version: Math.max(0,...existingSameCat.map(f=>f.version)) + 1,
          uploadedBy: input.uploadedBy,
          uploadedByRole: input.uploadedByRole,
          uploadedAt: now,
          storageProvider: input.storageProvider || 'local_indexeddb',
          approvalStatus: input.category === 'final' ? 'pending' : 'approved',
          isSimulatedBlob: input.isSimulatedBlob,
        };

        set((state) => ({
          orderFiles: [rec, ...state.orderFiles],
          customerNotifications: [
            {
              id: generateId('cnot').toLowerCase(),
              customerId: input.customerId,
              channel: 'system',
              title: `${input.category.toUpperCase()} File Uploaded`,
              message: `${input.uploadedBy} uploaded ${input.fileName} (v${rec.version}) for ${input.orderNumber}.`,
              orderNumber: input.orderNumber,
              read: false,
              timestamp: now,
            },
            ...state.customerNotifications,
          ],
        }));
        return rec;
      },

      renameOrderFile: (fileId, newFileName) => {
        const clean = newFileName.trim();
        if (!clean) return;
        set((state) => ({
          orderFiles: state.orderFiles.map((f) =>
            f.id === fileId ? { ...f, fileName: clean } : f
          ),
        }));
      },

      replaceOrderFile: (fileId, next) => {
        const old = get().orderFiles.find(f=>f.id===fileId);
        if(old && old.blobKey!==next.blobKey) void deleteFileBlob(old.blobKey);
        const now = new Date().toISOString();
        set((state) => ({
          orderFiles: state.orderFiles.map((f) =>
            f.id === fileId
              ? {
                  ...f,
                  blobKey: next.blobKey,
                  fileName: next.fileName,
                  fileSize: next.fileSize,
                  mimeType: next.mimeType,
                  extension: next.extension,
                  version: f.version + 1,
                  uploadedAt: now,
                  isSimulatedBlob: false,
                }
              : f
          ),
        }));
      },

      deleteOrderFile: (fileId) => {
        const target = get().orderFiles.find((f) => f.id === fileId);
        if (target) {
          void deleteFileBlob(target.blobKey);
        }
        set((state) => ({
          orderFiles: state.orderFiles.filter((f) => f.id !== fileId),
        }));
      },

      customerRespondToOrderProof: (orderNumber, decision, customerName, comment) => {
        const job = get().productionJobs.find((j) => j.orderNumber === orderNumber);
        if (!job || job.stage!=='review' || job.customerApprovalStatus==='approved') return;
        const now = new Date().toISOString();

        set((state) => ({
          orderFiles: state.orderFiles.map((f) =>
            f.orderNumber === orderNumber && (f.category === 'final' || f.category === 'processed')
              ? { ...f, approvalStatus: decision, customerComment: comment }
              : f
          ),
          productionJobs: state.productionJobs.map((j) =>
            j.id === job.id
              ? {
                  ...j,
                  customerApprovalStatus: decision,
                  customerFeedback: comment || j.customerFeedback,
                  revisionReason: decision === 'revision_requested' ? comment : j.revisionReason,
                }
              : j
          ),
          editorNotifications: [
            {
              id: generateId('enot').toLowerCase(),
              editorId: job.assignedEditorId || 'usr-editor-1',
              title:
                decision === 'approved'
                  ? `Customer Approved ${orderNumber}`
                  : `Revision Requested on ${orderNumber}`,
              message:
                decision === 'approved'
                  ? `${customerName} approved final files for dispatch.`
                  : `${customerName} requested changes: ${comment || 'See feedback notes.'}`,
              orderNumber,
              read: false,
              createdAt: now,
            },
            ...state.editorNotifications,
          ],
        }));

        if(decision==='approved') return;
        get().transitionProductionStage(
          job.id,
          'processing',
          customerName,
          'Customer',
          {
            revisionReason:
              decision === 'revision_requested'
                ? comment || 'Customer requested layout adjustment'
                : undefined,
          }
        );
      },

      addEditorTask: (task) => {
        set((state) => ({
          editorTasks: [
            { ...task, id: generateId('etask').toLowerCase(), createdAt: new Date().toISOString() },
            ...state.editorTasks,
          ],
        }));
      },

      updateEditorTaskStatus: (taskId, status) => {
        set((state) => ({
          editorTasks: state.editorTasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
        }));
      },

      markEditorNotificationsRead: (editorId) => {
        set((state) => ({
          editorNotifications: state.editorNotifications.map((n) =>
            n.editorId === editorId ? { ...n, read: true } : n
          ),
        }));
      },

      markCustomerNotificationsRead: (customerId) => {
        set((state) => ({
          customerNotifications: state.customerNotifications.map((n) =>
            n.customerId === customerId ? { ...n, read: true } : n
          ),
        }));
      },

      toggleStorageProvider: (id) => {
        set((state) => ({
          storageProviders: state.storageProviders.map((p) =>
            p.id === id
              ? {
                  ...p,
                  status: p.status === 'connected' ? 'disconnected' : 'connected',
                  lastSyncAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      syncStorageProvider: (id) => {
        const now = new Date().toISOString();
        set((state) => ({
          storageProviders: state.storageProviders.map((p) =>
            p.id === id ? { ...p, status: 'connected', lastSyncAt: now } : p
          ),
        }));
      },

      updateStorageProviderConfig: (id, patch) => {
        set((state) => ({
          storageProviders: state.storageProviders.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        }));
      },

      updateStorageSettings: (patch) => {
        set((state) => ({ storageSettings: { ...state.storageSettings, ...patch } }));
      },

      toggleAgentOnline: (agentId) => {
        set((state) => ({
          waAgents: state.waAgents.map((a) =>
            a.id === agentId ? { ...a, isOnline: !a.isOnline } : a
          ),
        }));
      },

      assignConversationAgent: (conversationId, agentId) => {
        if(!agentId){
          set(s=>({conversations:s.conversations.map(c=>c.id===conversationId?{...c,assignedAgentId:undefined,assignedAgentName:undefined}:c)}));
          return;
        }
        const agent = get().waAgents.find((a) => a.id === agentId);
        if (!agent) return;
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  assignedAgentId: agent.id,
                  assignedAgentName: agent.name,
                  botHandoffRequested: false,
                  status: c.status === 'bot_active' ? 'open' : c.status,
                }
              : c
          ),
        }));
      },

      autoAssignConversation: (conversationId) => {
        const online = get()
          .waAgents.filter(a=>a.isOnline && a.activeChatsCount<a.maxChats)
          .sort((a,b)=>a.activeChatsCount-b.activeChatsCount);
        const chosen = online[0];
        if (!chosen) return null;
        get().assignConversationAgent(conversationId, chosen.id);
        return chosen;
      },

      updateConversationStatus: (conversationId, status) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, status } : c
          ),
        }));
      },

      toggleConversationLabel: (conversationId, label) => {
        set((state) => ({
          conversations: state.conversations.map((c) => {
            if (c.id !== conversationId) return c;
            const exists = c.labels.includes(label);
            return {
              ...c,
              labels: exists ? c.labels.filter((l) => l !== label) : [...c.labels, label],
            };
          }),
        }));
      },

      addConversationNote: (conversationId, author, text) => {
        const clean = text.trim();
        if (!clean) return;
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  notes: [
                    { id: generateId('cn').toLowerCase(), author, text: clean, createdAt: new Date().toISOString() },
                    ...c.notes,
                  ],
                }
              : c
          ),
        }));
      },

      markConversationRead: (conversationId) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, unreadCount: 0 } : c
          ),
        }));
      },

      sendInboxMessage: (input) => {
        const now = new Date().toISOString();
        const msg: WhatsAppMessage = {
          id: generateId('wamsg').toLowerCase(),
          conversationId: input.conversationId,
          choices:input.choices, campaignId:input.campaignId,
          direction: 'outbound',
          senderName: input.senderName,
          senderType: input.senderType,
          messageType: input.messageType,
          body: input.body,
          status: 'delivered',
          mediaFileName: input.mediaFileName,
          productIds: input.productIds,
          paymentLinkId: input.paymentLinkId,
          templateName: input.templateName,
          timestamp: now,
        };
        set((state) => ({
          waMessages: [...state.waMessages, msg],
          conversations: state.conversations.map((c) =>
            c.id === input.conversationId
              ? {
                  ...c,
                  lastMessageAt: now,
                  lastMessagePreview: input.body.slice(0, 90),
                  unreadCount: input.senderType==='agent'?0:c.unreadCount,
                }
              : c
          ),
        }));
        return msg;
      },

      simulateIncomingCustomerMessage: (conversationId, text) => {
        const conv = get().conversations.find((c) => c.id === conversationId);
        const now = new Date().toISOString();
        const msg: WhatsAppMessage = {
          id: generateId('wamsg').toLowerCase(),
          conversationId,
          direction: 'inbound',
          senderName: conv?.customerName || 'Customer',
          senderType: 'customer',
          messageType: 'text',
          body: text,
          status: 'read',
          timestamp: now,
        };
        const lower = text.toLowerCase();
        const wantsHandoff = get().chatbotConfig.autoHandoffKeywords.some((k) => lower.includes(k));
        set((state) => ({
          waMessages: [...state.waMessages, msg],
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  unreadCount: c.unreadCount + 1,
                  botHandoffRequested: wantsHandoff ? true : c.botHandoffRequested,
                  status: c.status === 'resolved' ? 'open' : c.status,
                  lastMessageAt: now,
                  lastMessagePreview: text.slice(0, 90),
                }
              : c
          ),
          webhookLogs: [
            {
              id: generateId('wh').toLowerCase(),
              wabaId: conv?.wabaId || 'waba-1',
              eventType: 'message.inbound',
              payloadSummary: `Inbound from ${conv?.customerName || 'Customer'}: "${text.slice(0, 60)}"`,
              statusCode: 200,
              receivedAt: now,
            },
            ...state.webhookLogs,
          ],
        }));
        if(conv) incoming(conv,text);
        return msg;
      },

      submitWidgetInquiry: (input) => {
        const conv=ensureChat(input.name,input.phone);
        if(!conv.labels.includes(input.topic)) get().toggleConversationLabel(conv.id,input.topic);
        if(!get().crmLeads.some(l=>normalizePhone(l.phone)===conv.phone)) get().addCrmLead({
          name:input.name,phone:conv.phone,email:'',source:'WhatsApp',stage:'new_lead',estimatedValue:0,
          assignedAgentName:conv.assignedAgentName||'Bot',tags:['Widget',input.topic],notes:input.message,
        });
        get().simulateIncomingCustomerMessage(conv.id,(input.topic==='Talk to Human'?'Human agent: ':'')+input.message);
        return conv;
      },

      createPaymentLink: (input) => {
        const now = new Date().toISOString();
        const code = generateId('VLT-PAY');
        const link: WhatsAppPaymentLink = {
          id: generateId('plink').toLowerCase(),
          linkCode: code,
          url: location.origin+'/pay/'+code,
          customerId: input.customerId,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          orderNumber: input.orderNumber,
          description: input.description,
          amount: input.amount,
          supportedMethods: ['Google Pay', 'PhonePe', 'Paytm', 'WhatsApp Pay', 'UPI', 'Card', 'Net Banking'],
          status: 'pending',
          expiresAt: input.expiresAt,
          createdAt: now,
        };

        set((state) => ({ paymentLinks: [link, ...state.paymentLinks] }));

        if (input.sendViaWhatsapp) {
          const conv = ensureChat(input.customerName,input.customerPhone,input.wabaId,input.customerId);
          if (conv) {
            get().sendInboxMessage({
              conversationId: conv.id,
              senderName: 'Bombay Batteries Billing',
              senderType: 'agent',
              messageType: 'payment_link',
              paymentLinkId: link.id,
              body: `Demo Payment Link (${code}) for ${formatINR(input.amount)}: ${link.url}`,
            });
          }
          get().triggerAutomationEvent('payment_link_sent', {
            eventSignature: `payment_link_sent:${code}`,
            customerId: input.customerId,
            customerName: input.customerName,
            phone: input.customerPhone,
            orderNumber: input.orderNumber,
            vars: {
              customer_name: input.customerName,
              order_number: input.orderNumber || code,
              amount: formatINR(input.amount),
              payment_url: link.url,
            },
          });
        }

        return link;
      },

      simulatePaymentStatus: (paymentLinkId, status) => {
        const link = get().paymentLinks.find((l) => l.id === paymentLinkId);
        if (!link || link.status===status || link.status==='refunded' || link.status==='expired' ||
          (link.status==='paid' && status!=='refunded') || (status==='refunded' && link.status!=='paid') ||
          (status==='paid' && link.expiresAt.slice(0,10)<today())) return;
        const linked = useOperationsStore.getState().orders.find(o=>o.orderNumber===link.orderNumber);
        if(linked && (linked.totalAmount!==link.amount || linked.orderStatus==='cancelled' ||
          (linked.paymentStatus==='paid' && status!=='refunded'))) return;
        get().simulateWebhookEvent('payment.webhook',get().wabaAccounts.find(w=>w.isDefault)?.id||'waba-1',link.linkCode+' · '+status);
        const now = new Date().toISOString();
        const txnRef =
          status === 'paid' ? `DEMO-TXN-${Math.floor(100000 + Math.random() * 899999)}` : link.transactionRef;

        set((state) => ({
          paymentLinks: state.paymentLinks.map((l) =>
            l.id === paymentLinkId
              ? {
                  ...l,
                  status,
                  transactionRef: txnRef,
                  paidAt: status === 'paid' ? now : l.paidAt,
                }
              : l
          ),
        }));

        if (link.orderNumber) {
          const opsStore = useOperationsStore.getState();
          const ord = opsStore.orders.find((o) => o.orderNumber === link.orderNumber);
          if (ord) {
            if(status==='paid' && ord.campaignId) recordCampaign(ord.campaignId,link.customerPhone,'converted',ord);
            opsStore.patchOrder(ord.id, {
              paymentStatus: status === 'paid' ? 'paid' : status === 'refunded' ? 'refunded' : 'pending',
              orderStatus: status === 'paid' && ord.orderStatus === 'placed' ? 'confirmed' : ord.orderStatus,
            });
          }
        }

        if (status === 'paid' || status === 'failed') {
          const eventKey = status === 'paid' ? 'payment_success' : 'payment_failed';
          get().triggerAutomationEvent(eventKey, {
            eventSignature: `${eventKey}:${link.linkCode}`,
            customerId: link.customerId,
            customerName: link.customerName,
            phone: link.customerPhone,
            orderNumber: link.orderNumber,
            vars: {
              customer_name: link.customerName,
              amount: formatINR(link.amount),
              txn_ref: txnRef || link.linkCode,
              order_number: link.orderNumber || link.linkCode,
            },
          });
        }
      },

      createTemplate: (tpl) => {
        const now = new Date().toISOString();
        const created: WhatsAppTemplate = {
          ...tpl,
          id: generateId('tpl').toLowerCase(),
          usageCount: 0,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ waTemplates: [created, ...state.waTemplates] }));
        return created;
      },

      updateTemplate: (id, patch) => {
        set((state) => ({
          waTemplates: state.waTemplates.map((t) =>
            t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
          ),
        }));
      },

      deleteTemplate: (id) => {
        set((state) => ({ waTemplates: state.waTemplates.filter((t) => t.id !== id) }));
      },

      duplicateTemplate: (id) => {
        const src = get().waTemplates.find((t) => t.id === id);
        if (!src) return;
        const now = new Date().toISOString();
        set((state) => ({
          waTemplates: [
            {
              ...src,
              id: generateId('tpl').toLowerCase(),
              name: `${src.name}_copy`,
              status: 'draft',
              usageCount: 0,
              createdAt: now,
              updatedAt: now,
            },
            ...state.waTemplates,
          ],
        }));
      },

      simulateTemplateMetaReview: (id, nextStatus, reason) => {
        set((state) => ({
          waTemplates: state.waTemplates.map((t) =>
            t.id === id
              ? { ...t, status: nextStatus, rejectionReason: reason, updatedAt: new Date().toISOString() }
              : t
          ),
        }));
      },

      toggleAutomationRule: (ruleId) => {
        set((state) => ({
          automationRules: state.automationRules.map((r) =>
            r.id === ruleId ? { ...r, isActive: !r.isActive } : r
          ),
        }));
      },

      createAutomationRule: (rule) => {
        set((state) => ({
          automationRules: [
            { ...rule, id: generateId('auto').toLowerCase(), triggerCount: 0 },
            ...state.automationRules,
          ],
        }));
      },

      triggerAutomationEvent: (eventKey, payload) => {
        const matchingRules = get().automationRules.filter(
          (r) => r.eventKey === eventKey && r.isActive && (!payload.runRuleId || payload.runRuleId===r.id)
        );
        if (!matchingRules.length) return [];

        const now = new Date().toISOString();
        const createdLogs: AutomationExecutionLog[] = [];
        const contact = get().crmContacts.find(
          (c) =>
            normalizePhone(c.whatsappNumber||c.phone) === normalizePhone(payload.phone) ||
            (payload.customerId && c.customerId === payload.customerId)
        );
        const optedOut = contact ? !contact.whatsappOptIn : eventKey==='abandoned_cart_detected';

        for (const rule of matchingRules) {
          const isDuplicate =
            !payload.forceAllowDuplicate &&
            get().automationLogs.some(
              (l) =>
                l.ruleId === rule.id &&
                l.eventSignature === payload.eventSignature &&
                l.status !== 'failed'
            );

          const template = get().waTemplates.find((t) => t.id === rule.templateId);
          const unavailable=template?.status!=='approved'||!get().wabaAccounts.some(w=>w.id===rule.wabaId && w.status==='connected');
          const renderedBody = rule.id==='auto-8' ? 'Your order '+payload.orderNumber+' was approved for dispatch.' :
            rule.id==='auto-3' ? 'Order '+payload.orderNumber+' · '+payload.vars.status :
            rule.id==='auto-15' ? 'Welcome to Bombay Batteries, '+payload.customerName+'!' :
            interpolateBody(template?.body||'', payload.vars);

          // Cart timers are managed by the recovery sequence itself.
          const delay = eventKey==='abandoned_cart_detected'||payload.runRuleId||payload.forceAllowDuplicate ? 0 : rule.delayMinutes;
          const log: AutomationExecutionLog = {
            variables:payload.vars,customerId:payload.customerId,
            dueAt:delay?Date.now()+delay*60000:undefined,
            id: generateId('alog').toLowerCase(),
            ruleId: rule.id,
            ruleName: rule.name,
            eventKey,
            eventSignature: payload.eventSignature,
            customerName: payload.customerName,
            phone: payload.phone,
            orderNumber: payload.orderNumber,
            templateName: rule.templateName,
            status: isDuplicate
              ? 'skipped_duplicate'
              : optedOut
                ? 'skipped_opt_out'
                : delay ? 'queued' : unavailable ? 'failed' : 'delivered',
            retryCount: 0,
            failureReason: optedOut
              ? 'Contact opted out of WhatsApp messages.'
              : isDuplicate
                ? 'Duplicate event signature blocked.'
                : unavailable && !delay ? 'Template not approved or sender disconnected.' : undefined,
            timestamp: now,
          };

          createdLogs.push(log);

          if (log.status === 'delivered') {
            // Sync message into matching conversation & customer notification history
            const conv=ensureChat(payload.customerName,payload.phone,rule.wabaId,payload.customerId);
            if (conv) {
              get().sendInboxMessage({
                conversationId: conv.id,
                senderName: 'Bombay Batteries Automation',
                senderType: 'bot',
                messageType: 'template',
                templateName: rule.templateName,
                body: renderedBody,
              });
            }

            if (payload.customerId) {
              set((state) => ({
                customerNotifications: [
                  {
                    id: generateId('cnot').toLowerCase(),
                    customerId: payload.customerId!,
                    channel: 'whatsapp',
                    title: `WhatsApp Demo: ${rule.name}`,
                    message: renderedBody,
                    orderNumber: payload.orderNumber,
                    read: false,
                    timestamp: now,
                  },
                  ...state.customerNotifications,
                ],
              }));
            }
          }
        }

        set((state) => ({
          automationLogs: [...createdLogs, ...state.automationLogs],
          automationRules: state.automationRules.map((r) =>
            createdLogs.some((l) => l.ruleId === r.id && l.status === 'delivered')
              ? { ...r, triggerCount: r.triggerCount + 1, lastTriggeredAt: now }
              : r
          ),
        }));

        return createdLogs;
      },

      retryAutomationLog: (logId) => {
        const log=get().automationLogs.find(l=>l.id===logId);
        if(!log || !['queued','failed'].includes(log.status))return;
        const order=useOperationsStore.getState().orders.find(o=>o.orderNumber===log.orderNumber);
        const obsolete=log.eventKey==='payment_failed' && (order?.paymentStatus==='paid' ||
          get().paymentLinks.some(link=>log.eventSignature==='payment_failed:'+link.linkCode && link.status==='paid'));
        const [result]=obsolete?[]:get().triggerAutomationEvent(log.eventKey,{
          customerName:log.customerName,phone:log.phone,orderNumber:log.orderNumber,customerId:log.customerId,
          eventSignature:log.eventSignature,runRuleId:log.ruleId,forceAllowDuplicate:true,
          vars:log.variables||{customer_name:log.customerName,order_number:log.orderNumber||'—',amount:formatINR(order?.totalAmount||0)}
        });
        set(s=>({automationLogs:s.automationLogs.filter(l=>l.id!==result?.id).map(l=>l.id===logId?
          {...(result??log),id:logId,status:result?.status??'cancelled',dueAt:undefined,retryCount:l.retryCount+Number(log.status==='failed')}:l)}));
      },

      simulateWebhookEvent: (eventType, wabaId, payloadSummary) => {
        set((state) => ({
          webhookLogs: [
            {
              id: generateId('wh').toLowerCase(),
              wabaId,
              eventType,
              payloadSummary,
              statusCode: 200,
              receivedAt: new Date().toISOString(),
            },
            ...state.webhookLogs,
          ],
        }));
      },

      addCrmContact: (contact) => {
        set((state) => ({
          crmContacts: [
            {
              ...contact,
              id: generateId('crmc').toLowerCase(),
              lastInteractionAt: new Date().toISOString(),
            },
            ...state.crmContacts,
          ],
        }));
      },

      updateCrmContact: (id, patch) => {
        const contact=get().crmContacts.find(c=>c.id===id);
        set((state) => ({
          crmContacts: state.crmContacts.map((c) => (c.id === id ? { ...c, ...patch } : c)),
          ...(contact && patch.whatsappOptIn!==undefined ? {
            conversations:state.conversations.map(c=>normalizePhone(c.phone)===normalizePhone(contact.whatsappNumber||contact.phone)?{...c,optIn:!!patch.whatsappOptIn}:c)
          }:{}),
        }));
        if(contact?.customerId && patch.whatsappOptIn!==undefined){
          const ops=useOperationsStore.getState();
          const linked=ops.customers.find(c=>c.id===contact.customerId);
          if(linked && linked.whatsappOptIn!==patch.whatsappOptIn)ops.updateCustomerPreferences(linked.id,{whatsappOptIn:patch.whatsappOptIn});
        }
      },

      importCrmContactsBatch: (contacts) => {
        const now = new Date().toISOString();
        const rows = contacts.map((c) => ({
          ...c,
          id: generateId('crmc').toLowerCase(),
          lastInteractionAt: now,
        }));
        set((state) => ({ crmContacts: [...rows, ...state.crmContacts] }));
      },

      addCrmLead: (lead) => {
        const now = new Date().toISOString();
        set((state) => ({
          crmLeads: [
            { ...lead, id: generateId('lead').toLowerCase(), createdAt: now, updatedAt: now },
            ...state.crmLeads,
          ],
        }));
      },

      moveCrmLeadStage: (leadId, stage) => {
        set((state) => ({
          crmLeads: state.crmLeads.map((l) =>
            l.id === leadId ? { ...l, stage, updatedAt: new Date().toISOString() } : l
          ),
        }));
      },

      createCrmSegment: (seg) => {
        const matched=matchedContacts(get().crmContacts,seg);

        set((state) => ({
          crmSegments: [
            {
              ...seg,
              id: generateId('seg').toLowerCase(),
              isBuiltIn: false,
              memberCount: matched.length,
              updatedAt: new Date().toISOString().slice(0, 10),
            },
            ...state.crmSegments,
          ],
        }));
      },

      createCrmTag: (tag) => {
        set((state) => ({
          crmTags: [{ ...tag, id: generateId('tag').toLowerCase(), usageCount: 0 }, ...state.crmTags],
        }));
      },

      createBroadcast: (input) => {
        const created:BroadcastCampaign={...input,id:generateId('camp'),createdAt:new Date().toISOString(),
          sentCount:0,deliveredCount:0,readCount:0,repliedCount:0,convertedCount:0,failedCount:0,revenueGenerated:0,
          status:input.status==='completed'?'sending':input.status};
        set(s=>({broadcasts:[created,...s.broadcasts]}));
        if(created.status==='sending') runCampaign(created);
        return get().broadcasts.find(b=>b.id===created.id)!;
      },

      updateBroadcastStatus:(id,status)=>{
        const b=get().broadcasts.find(b=>b.id===id);
        if(!b || ['completed','cancelled'].includes(b.status)) return;
        if(status==='sending'||status==='completed') return runCampaign(b);
        set(s=>({broadcasts:s.broadcasts.map(v=>v.id===id?{...v,status}:v)}));
      },

      duplicateBroadcast: (id) => {
        const src = get().broadcasts.find((b) => b.id === id);
        if (!src) return;
        set((state) => ({
          broadcasts: [
            {
              ...src,
              id: generateId('camp').toLowerCase(),
              name: `${src.name} (Copy)`,
              status: 'draft',
              scheduledFor:undefined, recipients:undefined, clickCount:0,
              sentCount: 0,
              deliveredCount: 0,
              readCount: 0,
              repliedCount: 0,
              convertedCount: 0,
              failedCount: 0,
              revenueGenerated: 0,
              createdAt: new Date().toISOString(),
            },
            ...state.broadcasts,
          ],
        }));
      },

      updateChatbotConfig: (patch) => {
        set((state) => ({ chatbotConfig: { ...state.chatbotConfig, ...patch } }));
      },

      toggleChatbotRule: (ruleId) => {
        set((state) => ({
          chatbotConfig: {
            ...state.chatbotConfig,
            rules: state.chatbotConfig.rules.map((r) =>
              r.id === ruleId ? { ...r, isActive: !r.isActive } : r
            ),
          },
        }));
      },

      addChatbotRule: (rule) => {
        set((state) => ({
          chatbotConfig: {
            ...state.chatbotConfig,
            rules: [{ ...rule, id: generateId('crule').toLowerCase() }, ...state.chatbotConfig.rules],
          },
        }));
      },

      addChatbotKbEntry: (entry) => {
        set((state) => ({
          chatbotConfig: {
            ...state.chatbotConfig,
            knowledgeBase: [
              { ...entry, id: generateId('kb').toLowerCase() },
              ...state.chatbotConfig.knowledgeBase,
            ],
          },
        }));
      },

      saveVisualFlow: (flow) => {
        set((state) => ({
          visualFlows: state.visualFlows.map((f) => (f.id === flow.id ? flow : f)),
        }));
      },

      createVisualFlow: (input) => {
        const id = generateId('flow').toLowerCase();
        const newFlow: VisualFlowDefinition = {
          id,
          name: input.name,
          description: input.description,
          category: input.category,
          triggerKeyword: input.triggerKeyword,
          wabaId:get().wabaAccounts.find(w=>w.isDefault)?.id||'waba-1',
          isActive: true,
          executionCount: 0,
          nodes: [
            {
              id: `${id}-n1`,
              type: 'default',
              position: { x: 100, y: 140 },
              data: {
                label: `Trigger: ${input.triggerKeyword}`,
                nodeType: 'Keyword Match Trigger',
                configSummary: `Keyword "${input.triggerKeyword}"`,
              },
            },
            {
              id: `${id}-n2`,
              type: 'default',
              position: { x: 380, y: 140 },
              data: {
                label: 'Send Welcome Message',
                nodeType: 'Send Message',
                configSummary: 'Hello from Bombay Batteries!',
                messageBody: 'Hello from Bombay Batteries! How can we assist you today?',
              },
            },
          ],
          edges: [{ id: `${id}-e1`, source: `${id}-n1`, target: `${id}-n2` }],
        };
        set((state) => ({ visualFlows: [newFlow, ...state.visualFlows] }));
        return newFlow;
      },

      recordVisualFlowExecution: (flowId) => {
        const now = new Date().toISOString();
        set((state) => ({
          visualFlows: state.visualFlows.map((f) =>
            f.id === flowId
              ? { ...f, executionCount: f.executionCount + 1, lastRunAt: now }
              : f
          ),
        }));
      },

      setDefaultWaba: (wabaId) => {
        set((state) => ({
          wabaAccounts: state.wabaAccounts.map((w) => ({ ...w, isDefault: w.id === wabaId })),
        }));
      },

      toggleWabaStatus: (wabaId) => {
        set((state) => ({
          wabaAccounts: state.wabaAccounts.map((w) =>
            w.id === wabaId
              ? { ...w, status: w.status === 'connected' ? 'disconnected' : 'connected' }
              : w
          ),
        }));
      },

      syncWabaAssets: (wabaId, target) => {
        const now = new Date().toISOString();
        set((state) => ({
          wabaAccounts: state.wabaAccounts.map((w) =>
            w.id === wabaId
              ? {
                  ...w,
                  templatesSyncedAt: target === 'templates' ? now : w.templatesSyncedAt,
                  catalogSyncedAt: target === 'catalog' ? now : w.catalogSyncedAt,
                }
              : w
          ),
        }));
      },

      addWabaAccount: (acc) => {
        const now = new Date().toISOString();
        set((state) => ({
          wabaAccounts: [
            {
              ...acc,
              id: generateId('waba').toLowerCase(),
              templatesSyncedAt: now,
              catalogSyncedAt: now,
            },
            ...state.wabaAccounts,
          ],
        }));
      },

      updateWidgetConfig: (patch) => {
        set((state) => ({ widgetConfig: { ...state.widgetConfig, ...patch } }));
      },

      recordAbandonedCart: (input) => {
        const now = new Date().toISOString();
        const rec: AbandonedCartRecord = {
          id: generateId('ac').toLowerCase(),
          customerId: input.customerId,
          customerName: input.customerName,
          phone: input.phone,
          email: input.email,
          city: input.city,
          items: input.items,
          charges: input.charges,
          cartValue: input.cartValue,
          recoveryStatus: 'not_contacted',
          sequenceStage: '30m',
          abandonedAt: now,
        };
        set((state) => ({ abandonedCarts: [rec, ...state.abandonedCarts] }));
        return rec;
      },

      sendAbandonedCartReminder: (cartId) => {
        const cart = get().abandonedCarts.find((c) => c.id === cartId);
        if (!cart || !['not_contacted','reminder_sent'].includes(cart.recoveryStatus) || cart.sequenceStage==='completed') return;
        const contact=get().crmContacts.find(c=>normalizePhone(c.phone)===normalizePhone(cart.phone));
        if(!contact?.whatsappOptIn){
          get().updateCartRecoveryStatus(cartId,'opted_out');
          return;
        }
        if(!get().automationRules.some(r=>r.eventKey==='abandoned_cart_detected'&&r.isActive))return;
        const now = new Date().toISOString();
        set((state) => ({
          abandonedCarts: state.abandonedCarts.map((c) =>
            c.id === cartId
              ? {
                  ...c,
                  recoveryStatus: 'reminder_sent',
                  sequenceStage:Date.now()-Date.parse(cart.abandonedAt)>=172800000?'completed':c.sequenceStage==='30m'?'24h':c.sequenceStage==='24h'?'48h':'completed',
                  lastReminderAt: now,
                }
              : c
          ),
        }));
        get().triggerAutomationEvent('abandoned_cart_detected', {
          eventSignature: `abandoned_cart_reminder:${cartId}:${now.slice(0, 16)}`,
          customerId: cart.customerId,
          customerName: cart.customerName,
          phone: cart.phone,
          vars: {
            customer_name: cart.customerName,
            product_name: cart.items[0]?.productName || 'Bombay Batteries Battery',
            amount: formatINR(cart.cartValue),
          },
          forceAllowDuplicate: true,
        });
      },

      markCartRecovered: (cartId) => {
        const cart = get().abandonedCarts.find((c) => c.id === cartId);
        if (!cart?.items.length || !['not_contacted','reminder_sent','customer_replied'].includes(cart.recoveryStatus)) return null;
        const first = cart.items[0];
        const address=useOperationsStore.getState().customers.find(c=>c.phone===cart.phone)?.addresses.find(a=>a.city===cart.city);
        const res = get().createChannelOrder({
          recovery:cart,
          source: 'whatsapp',
          customerName: cart.customerName,
          customerEmail: cart.email,
          customerPhone: cart.phone,
          city: cart.city,
          state: address?.state||'',
          pincode: address?.pincode||'',
          line1: address?.line1||'Confirm address with customer before dispatch',
          productId: first.productId,
          productName: first.productName,
          brandName: first.brandName||'Bombay Batteries',
          sku: first.sku||first.productId,
          unitPrice: first.price,
          quantity: first.quantity,
          paymentMethod: 'upi',
          paymentStatus: 'pending',
          sendPaymentLink: get().crmContacts.some(c=>c.phone===cart.phone && c.whatsappOptIn),
        });

        set((state) => ({
          abandonedCarts: state.abandonedCarts.map((c) =>
            c.id === cartId
              ? {
                  ...c,
                  recoveryStatus: 'recovered',
                  sequenceStage: 'completed',
                  recoveredOrderNumber: res.order.orderNumber,
                }
              : c
          ),
        }));
        return res.order;
      },

      updateCartRecoveryStatus: (cartId, recoveryStatus) => {
        set((state) => ({
          abandonedCarts: state.abandonedCarts.map((c) =>
            c.id === cartId ? { ...c, recoveryStatus } : c
          ),
        }));
      },

      addDeliveryZone: (zone) => {
        set((state) => ({
          deliveryZones: [{ ...zone, id: generateId('dz').toLowerCase() }, ...state.deliveryZones],
        }));
      },

      toggleDeliveryZone: (id) => {
        set((state) => ({
          deliveryZones: state.deliveryZones.map((z) =>
            z.id === id ? { ...z, isActive: !z.isActive } : z
          ),
        }));
      },

      addPickupLocation: (loc) => {
        set((state) => ({
          pickupLocations: [{ ...loc, id: generateId('pk').toLowerCase() }, ...state.pickupLocations],
        }));
      },

      toggleIntegration: (id) => {
        set((state) => ({
          integrations: state.integrations.map((intg) =>
            intg.id === id
              ? {
                  ...intg,
                  enabled: !intg.enabled,
                  status: !intg.enabled ? 'demo_active' : 'disconnected',
                  lastCheckedAt: new Date().toISOString(),
                }
              : intg
          ),
        }));
      },

      testIntegrationConnection: (id) => {
        set((state) => ({
          integrations: state.integrations.map((intg) =>
            intg.id === id
              ? {
                  ...intg,
                  enabled: true,
                  status: 'demo_active',
                  lastCheckedAt: new Date().toISOString(),
                }
              : intg
          ),
        }));
      },

      updateGlobalSettings: (patch) => {
        set((state) => ({ globalSettings: { ...state.globalSettings, ...patch } }));
      },

      resetEcosystem: () =>
        set({
          editors: SEED_EDITORS,
          activeEditorId: 'usr-editor-1',
          productionJobs: SEED_PRODUCTION_JOBS,
          orderFiles: SEED_ORDER_FILES,
          editorTasks: SEED_EDITOR_TASKS,
          editorNotifications: SEED_EDITOR_NOTIFICATIONS,
          storageProviders: SEED_STORAGE_PROVIDERS,
          storageSettings: SEED_STORAGE_SETTINGS,
          waAgents: SEED_WA_AGENTS,
          wabaAccounts: SEED_WABA_ACCOUNTS,
          conversations: SEED_CONVERSATIONS,
          waMessages: SEED_WA_MESSAGES,
          paymentLinks: SEED_PAYMENT_LINKS,
          waTemplates: SEED_WA_TEMPLATES,
          automationRules: SEED_AUTOMATION_RULES,
          automationLogs: SEED_AUTOMATION_LOGS,
          webhookLogs: SEED_WEBHOOK_LOGS,
          crmLeads: SEED_CRM_LEADS,
          crmContacts: SEED_CRM_CONTACTS,
          crmSegments: SEED_CRM_SEGMENTS,
          crmTags: SEED_CRM_TAGS,
          broadcasts: SEED_BROADCASTS,
          chatbotConfig: SEED_CHATBOT_CONFIG,
          visualFlows: SEED_VISUAL_FLOWS,
          abandonedCarts: SEED_ABANDONED_CARTS,
          widgetConfig: SEED_WIDGET_CONFIG,
          customerNotifications: SEED_CUSTOMER_NOTIFICATIONS,
          deliveryZones: SEED_DELIVERY_ZONES,
          pickupLocations: SEED_PICKUP_LOCATIONS,
          integrations: SEED_INTEGRATIONS,
          globalSettings: SEED_GLOBAL_SETTINGS,
        }),
    }),
    {
      name: 'voltora-ecosystem-store-v1',
    }
  )
);
