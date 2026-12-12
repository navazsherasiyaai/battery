import React, { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BatteryCharging,
  Bot,
  Boxes,
  Briefcase,
  Car,
  ChevronDown,
  ChevronRight,
  Cloud,
  Contact,
  CreditCard,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Filter,
  FolderOpen,
  FolderTree,
  GitBranch,
  History,
  Inbox,
  Kanban,
  LayoutDashboard,
  MapPin,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sliders,
  Tag,
  UserCog,
  Users,
  Webhook,
  Workflow,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { SEOHead } from '@/src/components/common/SEOHead';
import { Can } from '@/src/rbac/guards';
import { useAuth, usePermissions } from '@/src/rbac/hooks';
import { useInvalidateRbacQueries } from '@/src/services/api/rbacApi';

interface NavLinkItem {
  to: string;
  label: string;
  group:
    | 'Overview'
    | 'Catalogue'
    | 'Production & Files'
    | 'WhatsApp Commerce'
    | 'CRM'
    | 'Operations'
    | 'Growth & Content'
    | 'Genmax Services'
    | 'Access & System';
  permission?: string;
  anyOf?: string[];
  icon: React.FC<{ className?: string }>;
}

const ADMIN_NAV: NavLinkItem[] = [
  { to: '/admin', label: 'Dashboard', group: 'Overview', permission: 'dashboard.view', icon: LayoutDashboard },
  { to: '/admin/products', label: 'All Products', group: 'Catalogue', anyOf: ['products.view', 'products.list.view'], icon: Package },
  { to: '/admin/products/add', label: 'Add Product', group: 'Catalogue', anyOf: ['products.create', 'products.editor.create'], icon: Tag },
  { to: '/admin/products/import', label: 'Bulk Import / Export', group: 'Catalogue', anyOf: ['products.import', 'products.bulk_import.view'], icon: FileSpreadsheet },
  { to: '/admin/categories', label: 'Categories & Brands', group: 'Catalogue', anyOf: ['categories.view', 'brands.view'], icon: FolderTree },
  { to: '/admin/vehicles', label: 'Vehicle Compatibility', group: 'Catalogue', permission: 'vehicles.view', icon: Car },

  { to: '/admin/production', label: 'Production Kanban', group: 'Production & Files', anyOf: ['production.view', 'production.kanban.view'], icon: Workflow },
  { to: '/admin/files', label: 'Cloud File Vault', group: 'Production & Files', anyOf: ['files.view', 'files.vault.view'], icon: FolderOpen },
  { to: '/admin/storage', label: 'Storage Providers', group: 'Production & Files', anyOf: ['files.storage.view', 'files.view'], icon: Cloud },

  { to: '/admin/whatsapp/dashboard', label: 'WhatsApp Overview', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.dashboard.view'], icon: MessageSquare },
  { to: '/admin/whatsapp/inbox', label: 'Shared Inbox', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.inbox.view'], icon: Inbox },
  { to: '/admin/whatsapp/catalog', label: 'WA Catalog & Cart', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.catalog.view'], icon: ShoppingBag },
  { to: '/admin/whatsapp/orders', label: 'WhatsApp Orders', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.catalog.view'], icon: Package },
  { to: '/admin/whatsapp/payments', label: 'WA Payment Links', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.payments.view'], icon: CreditCard },
  { to: '/admin/whatsapp/templates', label: 'Message Templates', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.templates.view'], icon: FileText },
  { to: '/admin/whatsapp/broadcasts', label: 'Broadcast Campaigns', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.broadcasts.view'], icon: Send },
  { to: '/admin/whatsapp/automation', label: 'Event Automations', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.automation.view'], icon: Zap },
  { to: '/admin/whatsapp/webhooks', label: 'Webhook Simulator', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.automation.view'], icon: Webhook },
  { to: '/admin/whatsapp/chatbot', label: 'AI & Rule Chatbot', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.chatbot.view'], icon: Bot },
  { to: '/admin/whatsapp/flows', label: 'Visual Flow Builder', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.flows.view'], icon: GitBranch },
  { to: '/admin/whatsapp/abandoned-carts', label: 'Abandoned Carts', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.abandoned_carts.view'], icon: ShoppingCart },
  { to: '/admin/whatsapp/analytics', label: 'WA Analytics', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.dashboard.view'], icon: BarChart3 },
  { to: '/admin/whatsapp/settings', label: 'WABA & Widget', group: 'WhatsApp Commerce', anyOf: ['whatsapp.view', 'whatsapp.settings.view'], icon: Sliders },

  { to: '/admin/crm/dashboard', label: 'CRM Overview', group: 'CRM', permission: 'crm.view', icon: Contact },
  { to: '/admin/crm/contacts', label: 'Contacts Directory', group: 'CRM', anyOf: ['crm.view', 'crm.contacts.view'], icon: Users },
  { to: '/admin/crm/leads', label: '7-Stage Lead Pipeline', group: 'CRM', anyOf: ['crm.view', 'crm.leads.view'], icon: Kanban },
  { to: '/admin/crm/segments', label: 'Audience Segments', group: 'CRM', anyOf: ['crm.view', 'crm.segments.view'], icon: Filter },
  { to: '/admin/crm/tags', label: 'CRM Tags', group: 'CRM', anyOf: ['crm.view', 'crm.contacts.view'], icon: Tag },

  { to: '/admin/inventory', label: 'Inventory & Warehouses', group: 'Operations', permission: 'inventory.view', icon: Boxes },
  { to: '/admin/orders', label: 'Orders & Invoices', group: 'Operations', permission: 'orders.view', icon: ShoppingBag },
  { to: '/admin/exchange', label: 'Exchange Requests', group: 'Operations', permission: 'exchange.view', icon: RefreshCw },
  { to: '/admin/installations', label: 'Installations', group: 'Operations', permission: 'installation.view', icon: Wrench },
  { to: '/admin/delivery', label: 'Delivery & Logistics', group: 'Operations', permission: 'delivery.view', icon: MapPin },
  { to: '/admin/customers', label: 'Customers & Tickets', group: 'Operations', permission: 'customers.view', icon: Users },
  { to: '/admin/marketing', label: 'Marketing & Coupons', group: 'Growth & Content', permission: 'marketing.view', icon: Megaphone },
  { to: '/admin/content', label: 'Content & SEO', group: 'Growth & Content', permission: 'content.view', icon: FileText },
  { to: '/admin/catalogue-services', label: 'Genmax Catalogue Services', group: 'Genmax Services', permission: 'catalogue_services.view', icon: Briefcase },
  { to: '/admin/reports', label: 'Reports & Analytics', group: 'Genmax Services', permission: 'reports.view', icon: BarChart3 },
  { to: '/admin/users', label: 'User Management', group: 'Access & System', permission: 'users.view', icon: UserCog },
  { to: '/admin/roles', label: 'Roles & Permissions', group: 'Access & System', permission: 'roles.view', icon: ShieldCheck },
  { to: '/admin/audit-logs', label: 'RBAC Audit Logs', group: 'Access & System', permission: 'roles.audit_logs.view', icon: History },
  { to: '/admin/settings', label: 'Settings & Integrations', group: 'Access & System', permission: 'settings.view', icon: Settings },
];

const NAV_GROUPS: NavLinkItem['group'][] = [
  'Overview',
  'Production & Files',
  'WhatsApp Commerce',
  'CRM',
  'Catalogue',
  'Operations',
  'Growth & Content',
  'Genmax Services',
  'Access & System',
];

export const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const invalidate = useInvalidateRbacQueries();

  const { currentUser, currentRole, users, roles, switchDemoUser } = useAuth();
  const { hasPermission, hasAnyPermission } = usePermissions();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const visibleNav = useMemo(() => {
    return ADMIN_NAV.filter((item) => {
      if (item.permission) return hasPermission(item.permission);
      if (item.anyOf) return hasAnyPermission(item.anyOf);
      return true;
    });
  }, [hasPermission, hasAnyPermission]);

  const groupedNav = useMemo(() => {
    return NAV_GROUPS.map((group) => ({
      group,
      items: visibleNav.filter((item) => item.group === group),
    })).filter((g) => g.items.length > 0);
  }, [visibleNav]);

  const quickSearchResults = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return [];
    return visibleNav.filter((item) => item.label.toLowerCase().includes(q));
  }, [quickSearch, visibleNav]);

  const currentNavItem = useMemo(() => {
    const exact = ADMIN_NAV.find((n) => n.to === location.pathname);
    if (exact) return exact;
    const prefix = ADMIN_NAV.slice()
      .reverse()
      .find((n) => location.pathname.startsWith(n.to) && n.to !== '/admin');
    if (prefix) return prefix;
    return { label: 'Access Control' };
  }, [location.pathname]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1220] text-slate-300">
      <div className="px-5 h-16 flex items-center justify-between border-b border-slate-800 shrink-0">
        <Link to="/admin" className="flex items-center gap-2.5 text-white">
          <span className="w-8 h-8 rounded-lg bg-slate-800 text-[#B9F227] flex items-center justify-center">
            <BatteryCharging className="w-4 h-4" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-extrabold">{BRAND_CONFIG.shortName} Admin</div>
            <div className="text-[10px] text-slate-400">Operations Console</div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Development-Only Demo User Switcher */}
      <div className="p-3 border-b border-slate-800 bg-slate-900/60 space-y-1.5">
        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          Dev Demo User Switcher
        </label>
        <select
          value={currentUser?.id || ''}
          onChange={(e) => {
            const targetId = e.target.value;
            const targetUser = users.find((u) => u.id === targetId);
            const targetRole = roles.find((r) => r.id === targetUser?.roleId);
            switchDemoUser(targetId);
            invalidate();
            toast.info(`Demo session: ${targetUser?.fullName} (${targetRole?.name || 'No Role'})`);
          }}
          className="w-full px-2.5 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white font-medium"
        >
          {users.map((u) => {
            const r = roles.find((role) => role.id === u.roleId);
            return (
              <option key={u.id} value={u.id}>
                {u.fullName} — {r?.name || 'Unassigned'} {u.status !== 'active' ? '(Inactive)' : ''}
              </option>
            );
          })}
        </select>
        <p className="text-[10px] text-slate-400 leading-snug">
          Preview-only switcher. Production enforces JWT + server RBAC.
        </p>
      </div>

      {/* Dynamic Permission-Filtered Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-3">
        {groupedNav.length === 0 ? (
          <div className="px-3 py-4 text-xs text-slate-400">
            No administrative modules enabled for this user&apos;s role.
          </div>
        ) : (
          groupedNav.map(({ group, items }) => {
            const isCollapsible = group === 'WhatsApp Commerce' || group === 'CRM';
            const isCollapsed = Boolean(collapsedGroups[group]);
            return (
              <div key={group} className="space-y-1">
                {isCollapsible ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedGroups((prev) => ({ ...prev, [group]: !prev[group] }))
                    }
                    className="w-full px-3 py-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-white"
                  >
                    <span>{group}</span>
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                ) : (
                  <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {group}
                  </div>
                )}

                {!isCollapsed &&
                  items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.to === '/admin'
                        ? location.pathname === '/admin'
                        : location.pathname === item.to ||
                          (item.to !== '/admin/products' &&
                            !item.to.startsWith('/admin/whatsapp') &&
                            !item.to.startsWith('/admin/crm') &&
                            location.pathname.startsWith(item.to));
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#2563EB] text-white'
                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
              </div>
            );
          })
        )}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-2 text-xs">
        <Link
          to="/editor/dashboard"
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 text-slate-200 hover:bg-slate-800"
        >
          <span>Open Editor Portal</span>
          <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
        </Link>
        <Link
          to="/"
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800/80 text-white hover:bg-slate-800"
        >
          <span>View Public Storefront</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#B9F227]" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex">
      <SEOHead title={`Admin — ${currentNavItem.label}`} noindex />

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs sm:text-sm text-slate-500 truncate">
              <Link to={visibleNav[0]?.to || '/admin'} className="hover:text-slate-900">
                Admin
              </Link>
              <span className="mx-2">/</span>
              <span className="font-semibold text-slate-900">{currentNavItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 text-xs">
            {/* Permission-filtered Global Module Quick Search */}
            <div className="relative hidden md:block w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Jump to permitted module..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600"
              />
              {quickSearchResults.length > 0 && (
                <div className="absolute right-0 left-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-40 max-h-72 overflow-y-auto">
                  {quickSearchResults.map((item) => (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => {
                        setQuickSearch('');
                        navigate(item.to);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <item.icon className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden sm:block text-right">
              <div className="font-bold text-slate-900">{currentUser?.fullName || 'Admin User'}</div>
              <div className="text-[11px] text-slate-500">
                {currentRole?.name || 'No Role'} · {currentUser?.organization || 'Voltora Power'}
              </div>
            </div>

            <Can anyOf={['products.create', 'products.editor.create']}>
              <Link
                to="/admin/products/add"
                className="px-3.5 py-2 rounded-lg bg-[#0B1220] text-white font-semibold hover:bg-slate-800 whitespace-nowrap"
              >
                + Add Product
              </Link>
            </Can>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
