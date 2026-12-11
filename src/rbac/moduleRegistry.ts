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
 * route, and supported action present in the Voltora Power application.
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
    description: 'Category revenue breakdowns, inventory health metrics, and CSV report exports.',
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
    name: 'System Settings',
    description: 'API integration adapter configuration, catalogue audit history, and demo reset controls.',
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
