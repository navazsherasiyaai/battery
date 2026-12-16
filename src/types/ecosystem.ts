import { ProductionStage, ShippingStatus } from './index';

export type FileCategory = 'reference' | 'processed' | 'final';

export interface OrderFileRecord {
  id: string;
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
  version: number;
  uploadedBy: string;
  uploadedByRole: 'customer' | 'editor' | 'admin';
  uploadedAt: string;
  storageProvider: 'local_indexeddb' | 'google_drive' | 'dropbox' | 'aws_s3';
  approvalStatus: 'pending' | 'approved' | 'revision_requested';
  customerComment?: string;
  isSimulatedBlob?: boolean;
}

export interface ProductionTimelineEntry {
  id: string;
  stage: ProductionStage;
  title: string;
  description: string;
  actor: string;
  actorRole: string;
  timestamp: string;
}

export type JobPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface ProductionJob {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  productName: string;
  variant: string;
  quantity: number;
  requirements: string;
  specialInstructions?: string;
  priority: JobPriority;
  stage: ProductionStage;
  stageEnteredAt: string;
  dueDate: string;
  assignedEditorId?: string;
  assignedEditorName?: string;
  internalNotes: string;
  revisionReason?: string;
  revisionCount: number;
  customerApprovalStatus: 'pending' | 'approved' | 'revision_requested';
  customerFeedback?: string;
  shippingStatus: ShippingStatus;
  courierName?: string;
  trackingId?: string;
  estimatedDelivery?: string;
  dispatchNotes?: string;
  timeline: ProductionTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface EditorTask {
  id: string;
  editorId: string;
  editorName: string;
  orderNumber?: string;
  title: string;
  description: string;
  priority: JobPriority;
  status: 'todo' | 'in_progress' | 'done';
  dueDate: string;
  createdAt: string;
}

export interface EditorNotification {
  id: string;
  editorId: string;
  title: string;
  message: string;
  orderNumber?: string;
  read: boolean;
  createdAt: string;
}

export type CloudProviderId = 'google_drive' | 'dropbox' | 'aws_s3';

export interface StorageProviderConfig {
  id: CloudProviderId;
  name: string;
  status: 'connected' | 'disconnected' | 'syncing';
  bucketOrFolder: string;
  regionOrAccount: string;
  maskedCredential: string;
  usedGb: number;
  quotaGb: number;
  lastSyncAt: string;
  autoSync: boolean;
}

export interface StorageSettings {
  maxFileSizeMb: number;
  allowedExtensions: string[];
  retentionDays: number;
  autoCreateOrderFolders: boolean;
  enablePublicPreviewLinks: boolean;
}

export interface WhatsAppAgent {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  isOnline: boolean;
  activeChatsCount: number;
  maxChats: number;
  avgResponseSec: number;
  resolvedToday: number;
}

export interface ConversationNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface WhatsAppConversation {
  flow?: {id:string; node:string; wakeAt?:number; branches?:{label:string;target:string}[]};
  reminderAt?:number;
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  wabaId: string;
  assignedAgentId?: string;
  assignedAgentName?: string;
  status: 'open' | 'pending' | 'resolved' | 'bot_active';
  unreadCount: number;
  labels: string[];
  botHandoffRequested: boolean;
  optIn: boolean;
  lastMessageAt: string;
  lastMessagePreview: string;
  notes: ConversationNote[];
}

export type WaMessageDirection = 'inbound' | 'outbound';
export type WaMessageStatus = 'queued' | 'sent' | 'delivered' | 'read' | 'failed';
export type WaMessageType =
  | 'text'
  | 'image'
  | 'document'
  | 'product'
  | 'product_carousel'
  | 'payment_link'
  | 'template';

export interface WhatsAppMessage {
  choices?:string[];
  campaignId?:string;
  id: string;
  conversationId: string;
  direction: WaMessageDirection;
  senderName: string;
  senderType: 'customer' | 'agent' | 'bot' | 'system';
  messageType: WaMessageType;
  body: string;
  status: WaMessageStatus;
  mediaFileName?: string;
  productIds?: string[];
  paymentLinkId?: string;
  templateName?: string;
  timestamp: string;
}

export interface WhatsAppTemplateButton {
  type: 'QUICK_REPLY' | 'URL' | 'PHONE';
  text: string;
  value?: string;
}

export type TemplateApprovalStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'paused';

export interface WhatsAppTemplate {
  id: string;
  name: string;
  category: 'UTILITY' | 'MARKETING' | 'AUTHENTICATION';
  language: string;
  headerType: 'NONE' | 'TEXT' | 'IMAGE' | 'DOCUMENT';
  headerText?: string;
  body: string;
  footer?: string;
  buttons: WhatsAppTemplateButton[];
  variables: string[];
  status: TemplateApprovalStatus;
  rejectionReason?: string;
  wabaId: string;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export type PaymentLinkStatus =
  | 'pending'
  | 'processing'
  | 'paid'
  | 'failed'
  | 'expired'
  | 'refunded';

export interface WhatsAppPaymentLink {
  id: string;
  linkCode: string;
  url: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  orderNumber?: string;
  description: string;
  amount: number;
  supportedMethods: string[];
  status: PaymentLinkStatus;
  transactionRef?: string;
  expiresAt: string;
  createdAt: string;
  paidAt?: string;
}

export type AutomationEventKey =
  | 'order_placed'
  | 'custom_order_submitted'
  | 'order_status_changed'
  | 'editor_assigned'
  | 'processing_started'
  | 'review_ready'
  | 'revision_requested'
  | 'order_approved'
  | 'order_dispatched'
  | 'order_delivered'
  | 'payment_link_sent'
  | 'payment_success'
  | 'payment_failed'
  | 'abandoned_cart_detected'
  | 'customer_registered';

export interface AutomationRule {
  id: string;
  name: string;
  eventKey: AutomationEventKey;
  conditionSummary: string;
  targetSegment: string;
  templateId: string;
  templateName: string;
  wabaId: string;
  delayMinutes: number;
  scheduleWindow: string;
  isActive: boolean;
  triggerCount: number;
  lastTriggeredAt?: string;
}

export interface AutomationExecutionLog {
  variables?:Record<string,string>;
  customerId?:string;
  dueAt?:number;
  id: string;
  ruleId: string;
  ruleName: string;
  eventKey: AutomationEventKey;
  eventSignature: string;
  customerName: string;
  phone: string;
  orderNumber?: string;
  templateName: string;
  status: 'queued' | 'cancelled' | 'sent' | 'delivered' | 'failed' | 'skipped_duplicate' | 'skipped_opt_out';
  retryCount: number;
  failureReason?: string;
  timestamp: string;
}

export interface WebhookEventLog {
  id: string;
  wabaId: string;
  eventType: 'message.inbound' | 'message.status' | 'payment.webhook' | 'template.status';
  payloadSummary: string;
  statusCode: 200 | 400 | 500;
  receivedAt: string;
}

export type LeadStage =
  | 'new_lead'
  | 'contacted'
  | 'qualified'
  | 'proposal_sent'
  | 'negotiation'
  | 'won'
  | 'lost';

export interface CrmLead {
  id: string;
  name: string;
  company?: string;
  phone: string;
  email: string;
  source: 'Website' | 'WhatsApp' | 'Custom Order' | 'Referral' | 'Dealer Form';
  stage: LeadStage;
  estimatedValue: number;
  assignedAgentName: string;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrmContact {
  id: string;
  customerId?: string;
  name: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  city: string;
  tags: string[];
  leadSource: string;
  lifetimeValue: number;
  totalOrders: number;
  assignedAgentName: string;
  whatsappOptIn: boolean;
  emailOptIn: boolean;
  lastInteractionAt: string;
  notes: string;
}

export interface SegmentCondition {
  field: 'lifetimeValue' | 'totalOrders' | 'city' | 'whatsappOptIn' | 'tag';
  operator: 'gt' | 'lt' | 'equals' | 'contains';
  value: string;
}

export interface CrmSegment {
  id: string;
  name: string;
  description: string;
  isBuiltIn: boolean;
  logic: 'AND' | 'OR';
  conditions: SegmentCondition[];
  memberCount: number;
  updatedAt: string;
}

export interface CrmTag {
  id: string;
  name: string;
  color: string;
  description: string;
  usageCount: number;
}

export interface BroadcastCampaign {
  followUpOf?:string;
  productIds?:string[];
  targetIds?:string[];
  recipients?: {contactId:string; conversationId:string; read?:boolean; replied?:boolean; clicked?:boolean; orderNumber?:string; amount?:number}[];
  clickCount?:number;
  id: string;
  name: string;
  segmentId: string;
  segmentName: string;
  templateId: string;
  templateName: string;
  wabaId: string;
  status: 'draft' | 'scheduled' | 'sending' | 'completed' | 'paused' | 'cancelled';
  scheduledFor?: string;
  totalAudience: number;
  optedOutExcluded: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  repliedCount: number;
  convertedCount: number;
  failedCount: number;
  revenueGenerated: number;
  retargetingCohort?: string;
  createdAt: string;
}

export interface ChatbotRule {
  id: string;
  name: string;
  keywords: string[];
  intent: string;
  responseText: string;
  triggerFlowId?: string;
  handoffToHuman: boolean;
  isActive: boolean;
}

export interface ChatbotKbEntry {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export interface ChatbotConfig {
  mode: 'ai' | 'rule_based' | 'hybrid';
  botName: string;
  welcomeMessage: string;
  fallbackMessage: string;
  offlineMessage: string;
  businessHoursStart: string;
  businessHoursEnd: string;
  workingDays: string;
  autoHandoffKeywords: string[];
  confidenceThreshold: number;
  rules: ChatbotRule[];
  knowledgeBase: ChatbotKbEntry[];
}

export interface FlowNodeData {
  label: string;
  nodeType: string;
  configSummary: string;
  messageBody?: string;
  conditionExpr?: string;
  delaySeconds?: number;
  tagValue?: string;
  agentName?: string;
  templateName?: string;
  apiEndpoint?: string;
}

export interface VisualFlowDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  triggerKeyword: string;
  wabaId: string;
  isActive: boolean;
  nodes: {
    id: string;
    type?: string;
    position: { x: number; y: number };
    data: FlowNodeData;
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    label?: string;
  }[];
  executionCount: number;
  lastRunAt?: string;
}

export interface WabaAccount {
  id: string;
  displayName: string;
  phoneNumber: string;
  phoneNumberId: string;
  businessAccountId: string;
  maskedToken: string;
  qualityRating: 'GREEN' | 'YELLOW' | 'RED';
  dailyMessagingLimit: string;
  status: 'connected' | 'disconnected' | 'pending_verification';
  isDefault: boolean;
  templatesSyncedAt: string;
  catalogSyncedAt: string;
}

export interface AbandonedCartRecord {
  id: string;
  customerId?: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  items: { productId: string; productName: string; price: number; quantity: number; sku?:string; brandName?:string; exchange?:number; installation?:number }[];
  charges?: { deliveryCharges:number; couponDiscount:number; gstAmount:number };
  cartValue: number;
  recoveryStatus:
    | 'not_contacted'
    | 'reminder_sent'
    | 'customer_replied'
    | 'recovered'
    | 'expired'
    | 'opted_out';
  sequenceStage: '30m' | '24h' | '48h' | 'completed';
  abandonedAt: string;
  lastReminderAt?: string;
  recoveredOrderNumber?: string;
}

export interface ChatWidgetConfig {
  enabled: boolean;
  position: 'bottom-right' | 'bottom-left';
  greetingText: string;
  buttonLabel: string;
  supportPhoneDisplay: string;
  showQuickActions: boolean;
  autoOpenAfterSec: number;
}

export interface CustomerNotificationItem {
  id: string;
  customerId: string;
  channel: 'whatsapp' | 'system' | 'email';
  title: string;
  message: string;
  orderNumber?: string;
  read: boolean;
  timestamp: string;
}

export interface SystemIntegrationItem {
  id: string;
  name: string;
  category: 'Messaging' | 'Payments' | 'Cloud Storage' | 'AI Engine' | 'Logistics';
  description: string;
  status: 'connected' | 'disconnected' | 'demo_active';
  maskedKey: string;
  endpointOrAccount: string;
  lastCheckedAt: string;
  enabled: boolean;
}

export interface DeliveryZoneRule {
  id: string;
  zoneName: string;
  cities: string[];
  pincodesSample: string;
  standardFee: number;
  expressFee: number;
  freeAbove: number;
  etaHours: string;
  isActive: boolean;
}

export interface PickupLocation {
  id: string;
  hubName: string;
  city: string;
  address: string;
  slots: string[];
  phone: string;
  isActive: boolean;
}

export interface SystemGlobalSettings {
  companyName: string;
  supportEmail: string;
  supportPhone: string;
  gstNumber: string;
  defaultGstRate: number;
  customizationBaseFee: number;
  defaultProductionDueHours: number;
  whatsappOptInByDefault: boolean;
}
