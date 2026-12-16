import { ModuleDefinition, PermissionAction } from '@/src/types/rbac';

export const ACTION_LABELS: Record<PermissionAction, string> = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  delete: 'Delete',
  export: 'Export',
  import: 'Import',
  download: 'Download',
  print: 'Print',
  approve: 'Approve',
  reject: 'Reject',
  assign: 'Assign',
  publish: 'Publish',
  cancel: 'Cancel',
  refund: 'Refund',
  update_status: 'Update Status',
  assign_role: 'Assign Role',
  manage_permissions: 'Manage Permissions',
  duplicate: 'Duplicate',
};

/**
 * Centralized immutable registry of every administrative module, submodule,
 * route, and supported action present in the Bombay Batteries application.
 */
export const MODULE_REGISTRY: ModuleDefinition[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    description: 'Executive operations overview, KPI metrics, revenue charts, and service queues.',
    group: 'Overview',
    route: '/admin',
    iconName: 'LayoutDashboard',
    supportedActions: ['view', 'export'],
    submodules: [
      {
        id: 'revenue_kpis',
        name: 'Revenue & Order Analytics',
        description: 'View storefront revenue totals, revenue trend bar chart, and order pie chart.',
        supportedActions: ['view'],
      },
      {
        id: 'catalogue_health',
        name: 'Catalogue & Inventory Summary',
        description: 'View SKU counts, top-selling batteries, stock alerts, and catalogue activity.',
        supportedActions: ['view'],
      },
    ],
  },
  {
    id: 'products',
    name: 'Products Catalogue',
    description: 'Battery SKUs, pricing, technical specifications, compatibility, and bulk Excel/CSV import.',
    group: 'Catalogue',
    route: '/admin/products',
    iconName: 'Package',
    supportedActions: ['view', 'create', 'edit', 'delete', 'publish', 'duplicate', 'import', 'export'],
    submodules: [
      {
        id: 'list',
        name: 'All Products Directory',
        description: 'Search, filter, change status, duplicate, export, and remove products.',
        route: '/admin/products',
        supportedActions: ['view', 'publish', 'duplicate', 'delete', 'export'],
      },
      {
        id: 'editor',
        name: 'Add & Edit Product Form',
        description: 'Create new battery SKUs or modify specifications, pricing, SEO, and compatibility.',
        route: '/admin/products/add',
        supportedActions: ['view', 'create', 'edit', 'publish'],
      },
      {
        id: 'bulk_import',
        name: 'Bulk Excel & CSV Import / Export',
        description: 'Download templates, validate spreadsheets, batch import, and export catalogue sheets.',
        route: '/admin/products/import',
        supportedActions: ['view', 'import', 'export', 'download'],
      },
    ],
  },
  {
    id: 'categories',
    name: 'Categories',
    description: 'Battery product categories and subcategory taxonomies.',
    group: 'Catalogue',
    route: '/admin/categories',
    iconName: 'FolderTree',
    supportedActions: ['view', 'create', 'edit', 'delete'],
    submodules: [],
  },
  {
    id: 'brands',
    name: 'Brands',
    description: 'Battery partner manufacturers, warranty highlights, and brand directory.',
    group: 'Catalogue',
    route: '/admin/brands',
    iconName: 'Award',
    supportedActions: ['view', 'create', 'edit', 'delete'],
    submodules: [],
  },
  {
    id: 'vehicles',
    name: 'Vehicle Compatibility',
    description: 'Vehicle makes, models, fuel types, and battery fitment mappings.',
    group: 'Catalogue',
    route: '/admin/vehicles',
    iconName: 'Car',
    supportedActions: ['view', 'create', 'edit', 'delete'],
    submodules: [
      {
        id: 'fitment_mapping',
        name: 'SKU Fitment Mapping',
        description: 'Attach or remove compatible vehicle models for specific battery SKUs.',
        supportedActions: ['view', 'create', 'delete'],
      },
      {
        id: 'vehicle_directory',
        name: 'Vehicle Models Master List',
        description: 'View and register new vehicle manufacturers and models.',
        supportedActions: ['view', 'create'],
      },
    ],
  },
  {
    id: 'inventory',
    name: 'Inventory & Warehouses',
    description: 'Hub capacity, low/out-of-stock alerts, manual stock adjustments, and history.',
    group: 'Operations',
    route: '/admin/inventory',
    iconName: 'Boxes',
    supportedActions: ['view', 'edit', 'export'],
    submodules: [
      {
        id: 'stock_control',
        name: 'Warehouse Stock Control',
        description: 'View stock levels and execute manual stock adjustments.',
        supportedActions: ['view', 'edit'],
      },
      {
        id: 'adjustment_history',
        name: 'Adjustment Ledger',
        description: 'Audit warehouse replenishment and checkout deductions.',
        supportedActions: ['view', 'export'],
      },
    ],
  },
  {
    id: 'orders',
    name: 'Orders & Invoices',
    description: 'Customer order fulfillment lifecycle, GST invoice downloads, and status tracking.',
    group: 'Operations',
    route: '/admin/orders',
    iconName: 'ShoppingBag',
    supportedActions: ['view', 'update_status', 'download', 'print', 'cancel', 'refund', 'export'],
    submodules: [],
  },
  {
    id: 'exchange',
    name: 'Exchange Requests',
    description: 'Old battery trade-in inspection queue, rebate adjustments, and approvals.',
    group: 'Operations',
    route: '/admin/exchange',
    iconName: 'RefreshCw',
    supportedActions: ['view', 'approve', 'reject', 'edit', 'update_status'],
    submodules: [],
  },
  {
    id: 'installation',
    name: 'Doorstep Installations',
    description: 'Technician assignment, appointment slots, and doorstep fitment status.',
    group: 'Operations',
    route: '/admin/installations',
    iconName: 'Wrench',
    supportedActions: ['view', 'assign', 'update_status', 'cancel'],
    submodules: [],
  },
  {
    id: 'delivery',
    name: 'Delivery & Pincodes',
    description: 'Serviceable cities, pincode coverage, express ETAs, and store hubs.',
    group: 'Operations',
    route: '/admin/delivery',
    iconName: 'MapPin',
    supportedActions: ['view', 'create', 'edit'],
    submodules: [],
  },
  {
    id: 'customers',
    name: 'Customers & Tickets',
    description: 'Customer accounts directory and customer support ticket resolution desk.',
    group: 'Operations',
    route: '/admin/customers',
    iconName: 'Users',
    supportedActions: ['view', 'update_status', 'assign', 'export'],
    submodules: [
      {
        id: 'directory',
        name: 'Customer Directory',
        description: 'View registered customers, spending totals, and saved vehicles.',
        supportedActions: ['view', 'export'],
      },
      {
        id: 'tickets',
        name: 'Support Tickets Desk',
        description: 'Review support queries, assign priority, and resolve tickets.',
        supportedActions: ['view', 'update_status', 'assign'],
      },
    ],
  },
  {
    id: 'production',
    name: 'Production Workflow',
    description: '5-stage Kanban board, custom order processing, editor assignment, review approval, and dispatch.',
    group: 'Production & Files',
    route: '/admin/production',
    iconName: 'Workflow',
    supportedActions: ['view', 'assign', 'approve', 'reject', 'update_status', 'edit', 'export'],
    submodules: [
      {
        id: 'kanban',
        name: 'Production Pipeline Board',
        description: 'Move custom orders across Placed, Processing, Review, Approved, and Dispatched stages.',
        route: '/admin/production',
        supportedActions: ['view', 'assign', 'update_status', 'approve', 'reject'],
      },
      {
        id: 'editor_workspace',
        name: 'Editor Queue & Uploads',
        description: 'Upload processed/final files and track assigned tasks in the Editor Portal.',
        route: '/editor/dashboard',
        supportedActions: ['view', 'create', 'edit', 'update_status'],
      },
    ],
  },
  {
    id: 'files',
    name: 'Cloud Files & Storage',
    description: 'Order-wise reference/processed/final files, version history, Google Drive, Dropbox & S3 sync.',
    group: 'Production & Files',
    route: '/admin/files',
    iconName: 'FolderOpen',
    supportedActions: ['view', 'create', 'edit', 'delete', 'download', 'export'],
    submodules: [
      {
        id: 'vault',
        name: 'Order File Explorer',
        description: 'Preview, download, rename, replace, and audit customer/editor file versions.',
        route: '/admin/files',
        supportedActions: ['view', 'create', 'edit', 'delete', 'download'],
      },
      {
        id: 'storage',
        name: 'Cloud Storage Providers',
        description: 'Configure mock Drive, Dropbox & S3 sync buckets and retention policies.',
        route: '/admin/storage',
        supportedActions: ['view', 'edit'],
      },
    ],
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Commerce',
    description: 'Multi-WABA shared inbox, catalog cart, payments, templates, broadcasts, automation, chatbot, flows & cart recovery.',
    group: 'WhatsApp Commerce',
    route: '/admin/whatsapp/dashboard',
    iconName: 'MessageSquare',
    supportedActions: ['view', 'create', 'edit', 'delete', 'assign', 'approve', 'update_status', 'export'],
    submodules: [
      {
        id: 'dashboard',
        name: 'WhatsApp KPI Dashboard',
        description: 'View conversation trends, delivery funnel, WA revenue, and agent performance.',
        route: '/admin/whatsapp/dashboard',
        supportedActions: ['view', 'export'],
      },
      {
        id: 'inbox',
        name: 'Shared Multi-Agent Inbox',
        description: 'Reply to chats, assign agents, send product/payment cards, and manage bot handoff.',
        route: '/admin/whatsapp/inbox',
        supportedActions: ['view', 'create', 'assign', 'update_status'],
      },
      {
        id: 'catalog',
        name: 'WhatsApp Product Catalog & Orders',
        description: 'Sync products, share interactive catalog carousels, and build WhatsApp orders.',
        route: '/admin/whatsapp/catalog',
        supportedActions: ['view', 'create', 'edit'],
      },
      {
        id: 'payments',
        name: 'WhatsApp Payment Links',
        description: 'Generate demo payment links, track settlements, and simulate paid/failed webhooks.',
        route: '/admin/whatsapp/payments',
        supportedActions: ['view', 'create', 'update_status', 'refund'],
      },
      {
        id: 'templates',
        name: 'Message Templates',
        description: 'Create utility/marketing templates, preview variables, and simulate Meta approvals.',
        route: '/admin/whatsapp/templates',
        supportedActions: ['view', 'create', 'edit', 'delete', 'duplicate', 'approve'],
      },
      {
        id: 'broadcasts',
        name: 'Broadcast Campaigns',
        description: 'Schedule bulk WhatsApp broadcasts, target segments, and inspect retargeting metrics.',
        route: '/admin/whatsapp/broadcasts',
        supportedActions: ['view', 'create', 'edit', 'duplicate', 'cancel'],
      },
      {
        id: 'automation',
        name: 'Event Automation & Webhooks',
        description: 'Configure 15 order/payment triggers, view delivery retries, and simulate webhooks.',
        route: '/admin/whatsapp/automation',
        supportedActions: ['view', 'create', 'edit', 'update_status'],
      },
      {
        id: 'chatbot',
        name: 'AI & Rule Chatbot',
        description: 'Manage hybrid chatbot rules, FAQ knowledge base, business hours & test playground.',
        route: '/admin/whatsapp/chatbot',
        supportedActions: ['view', 'create', 'edit'],
      },
      {
        id: 'flows',
        name: 'No-Code Visual Flow Builder',
        description: 'Build drag-and-drop React Flow automations, validate branches, and run test logs.',
        route: '/admin/whatsapp/flows',
        supportedActions: ['view', 'create', 'edit', 'import', 'export'],
      },
      {
        id: 'abandoned_carts',
        name: 'Abandoned Cart Recovery',
        description: 'Track checkout drop-offs, trigger 30m/24h/48h WhatsApp nudges, and recover orders.',
        route: '/admin/whatsapp/abandoned-carts',
        supportedActions: ['view', 'create', 'update_status'],
      },
      {
        id: 'settings',
        name: 'Multi-WABA & Widget Settings',
        description: 'Switch WABA numbers, sync catalogs/templates, and configure storefront WhatsApp widget.',
        route: '/admin/whatsapp/settings',
        supportedActions: ['view', 'create', 'edit'],
      },
    ],
  },
  {
    id: 'crm',
    name: 'Customer CRM & Pipeline',
    description: 'Customer profiles, 7-stage lead pipeline, tags, and dynamic AND/OR segmentation.',
    group: 'CRM',
    route: '/admin/crm/dashboard',
    iconName: 'Contact',
    supportedActions: ['view', 'create', 'edit', 'delete', 'import', 'export', 'assign'],
    submodules: [
      {
        id: 'contacts',
        name: 'Contacts & Tags Directory',
        description: 'Manage customer opt-ins, LTV history, CSV import preview, and tags.',
        route: '/admin/crm/contacts',
        supportedActions: ['view', 'create', 'edit', 'import', 'export'],
      },
      {
        id: 'leads',
        name: '7-Stage Lead Pipeline',
        description: 'Drag-and-drop leads across New Lead through Won/Lost deal stages.',
        route: '/admin/crm/leads',
        supportedActions: ['view', 'create', 'edit', 'update_status', 'assign'],
      },
      {
        id: 'segments',
        name: 'Dynamic Audience Segments',
        description: 'Use built-in cohorts or build custom AND/OR condition segments.',
        route: '/admin/crm/segments',
        supportedActions: ['view', 'create', 'edit', 'delete'],
      },
    ],
  },
  {
    id: 'marketing',
    name: 'Marketing & Coupons',
    description: 'Promotional discount coupons, newsletter subscribers, and product reviews.',
    group: 'Growth & Content',
    route: '/admin/marketing',
    iconName: 'Megaphone',
    supportedActions: ['view', 'create', 'edit', 'update_status', 'approve', 'export'],
    submodules: [
      {
        id: 'coupons',
        name: 'Promo Coupons',
        description: 'Create promo codes and toggle active status.',
        supportedActions: ['view', 'create', 'update_status'],
      },
      {
        id: 'engagement',
        name: 'Subscribers & Reviews',
        description: 'Monitor newsletter signups and moderate product reviews.',
        supportedActions: ['view', 'approve', 'export'],
      },
    ],
  },
  {
    id: 'content',
    name: 'Content & SEO',
    description: 'Educational battery guides, FAQ knowledge base, and SEO metadata.',
    group: 'Growth & Content',
    route: '/admin/content',
    iconName: 'FileText',
    supportedActions: ['view', 'create', 'edit', 'publish'],
    submodules: [
      {
        id: 'blogs',
        name: 'Blog & Care Guides',
        description: 'Manage published battery buyer guides and technical articles.',
        supportedActions: ['view', 'create', 'edit', 'publish'],
      },
      {
        id: 'faqs',
        name: 'FAQ Knowledge Base',
        description: 'Manage storefront frequently asked questions.',
        supportedActions: ['view', 'create', 'edit'],
      },
    ],
  },
  {
    id: 'catalogue_services',
    name: 'Genmax Catalogue Services',
    description: 'Chargeable Genmax IT Solution catalogue work orders, rate cards, estimates, and invoices.',
    group: 'Genmax Services',
    route: '/admin/catalogue-services',
    iconName: 'Briefcase',
    supportedActions: ['view', 'create', 'edit', 'delete', 'approve', 'reject', 'download', 'export'],
    submodules: [
      {
        id: 'work_orders',
        name: 'Catalogue Work Orders',
        description: 'Create, track, approve, invoice, and export catalogue entry batches.',
        supportedActions: ['view', 'create', 'edit', 'delete', 'approve', 'reject', 'download', 'export'],
      },
      {
        id: 'rates',
        name: 'Service Rate Configurator',
        description: 'View and modify per-SKU, image editing, and compatibility billing rates.',
        supportedActions: ['view', 'edit'],
      },
    ],
  },
  {
    id: 'reports',
    name: 'Reports & Analytics',
    description: '9-tab analytics suite covering e-commerce, production, WhatsApp, CRM, payments, delivery & storage.',
    group: 'Genmax Services',
    route: '/admin/reports',
    iconName: 'BarChart3',
    supportedActions: ['view', 'export', 'download', 'print'],
    submodules: [],
  },
  {
    id: 'users',
    name: 'User Management',
    description: 'Manage administrative staff accounts, assign dynamic roles, and toggle account status.',
    group: 'Access & System',
    route: '/admin/users',
    iconName: 'UserCog',
    supportedActions: ['view', 'create', 'edit', 'delete', 'assign_role', 'update_status'],
    submodules: [],
  },
  {
    id: 'roles',
    name: 'Roles & Permissions',
    description: 'Create custom roles, configure granular module/submodule permissions, and inspect audit logs.',
    group: 'Access & System',
    route: '/admin/roles',
    iconName: 'ShieldCheck',
    supportedActions: ['view', 'create', 'edit', 'delete', 'duplicate', 'update_status', 'manage_permissions', 'export'],
    submodules: [
      {
        id: 'directory',
        name: 'Role Management & Matrix',
        description: 'Manage roles, duplicate presets, activate/deactivate, and edit permission matrices.',
        route: '/admin/roles',
        supportedActions: ['view', 'create', 'edit', 'delete', 'duplicate', 'update_status', 'manage_permissions'],
      },
      {
        id: 'audit_logs',
        name: 'RBAC Audit Logs',
        description: 'Inspect permission, role, and user assignment change history.',
        route: '/admin/audit-logs',
        supportedActions: ['view', 'export'],
      },
    ],
  },
  {
    id: 'settings',
    name: 'System Settings & Integrations',
    description: 'Integration center (WhatsApp, Razorpay, Stripe, Drive, Dropbox, S3, OpenAI, Gemini, Courier) and preferences.',
    group: 'Access & System',
    route: '/admin/settings',
    iconName: 'Settings',
    supportedActions: ['view', 'edit'],
    submodules: [],
  },
];

/**
 * Computes every valid permission key declared across the entire module & submodule registry.
 */
export function getAllRegisteredPermissionKeys(): string[] {
  const keys: string[] = [];
  for (const mod of MODULE_REGISTRY) {
    for (const action of mod.supportedActions) {
      keys.push(`${mod.id}.${action}`);
    }
    for (const sub of mod.submodules) {
      for (const action of sub.supportedActions) {
        keys.push(`${mod.id}.${sub.id}.${action}`);
      }
    }
  }
  return Array.from(new Set(keys));
}

export function getModulePermissionKeys(moduleId: string): string[] {
  const mod = MODULE_REGISTRY.find((m) => m.id === moduleId);
  if (!mod) return [];
  const keys: string[] = mod.supportedActions.map((a) => `${mod.id}.${a}`);
  for (const sub of mod.submodules) {
    for (const a of sub.supportedActions) {
      keys.push(`${mod.id}.${sub.id}.${a}`);
    }
  }
  return Array.from(new Set(keys));
}

export function getSubmodulePermissionKeys(moduleId: string, submoduleId: string): string[] {
  const mod = MODULE_REGISTRY.find((m) => m.id === moduleId);
  const sub = mod?.submodules.find((s) => s.id === submoduleId);
  if (!mod || !sub) return [];
  return sub.supportedActions.map((a) => `${mod.id}.${sub.id}.${a}`);
}
