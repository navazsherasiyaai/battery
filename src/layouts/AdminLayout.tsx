import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BatteryCharging,
  Boxes,
  Briefcase,
  Car,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderTree,
  LayoutDashboard,
  MapPin,
  Megaphone,
  Menu,
  Package,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Tag,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { ADMIN_ROLES } from '@/src/data/categoriesAndBrands';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { AdminRoleKey } from '@/src/types';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { SEOHead } from '@/src/components/common/SEOHead';

interface NavLinkItem {
  to: string;
  label: string;
  moduleKey: string;
  icon: React.FC<{ className?: string }>;
}

const ADMIN_NAV: NavLinkItem[] = [
  { to: '/admin', label: 'Dashboard', moduleKey: 'dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'All Products', moduleKey: 'products', icon: Package },
  { to: '/admin/products/add', label: 'Add Product', moduleKey: 'products', icon: Tag },
  { to: '/admin/products/import', label: 'Bulk Import / Export', moduleKey: 'products', icon: FileSpreadsheet },
  { to: '/admin/categories', label: 'Categories & Brands', moduleKey: 'categories', icon: FolderTree },
  { to: '/admin/vehicles', label: 'Vehicle Compatibility', moduleKey: 'vehicles', icon: Car },
  { to: '/admin/inventory', label: 'Inventory & Warehouses', moduleKey: 'inventory', icon: Boxes },
  { to: '/admin/orders', label: 'Orders & Invoices', moduleKey: 'orders', icon: ShoppingBag },
  { to: '/admin/exchange', label: 'Exchange Requests', moduleKey: 'exchange', icon: RefreshCw },
  { to: '/admin/installations', label: 'Installations', moduleKey: 'installation', icon: Wrench },
  { to: '/admin/delivery', label: 'Delivery & Pincodes', moduleKey: 'delivery', icon: MapPin },
  { to: '/admin/customers', label: 'Customers & Tickets', moduleKey: 'customers', icon: Users },
  { to: '/admin/marketing', label: 'Marketing & Coupons', moduleKey: 'marketing', icon: Megaphone },
  { to: '/admin/content', label: 'Content & SEO', moduleKey: 'content', icon: FileText },
  { to: '/admin/catalogue-services', label: 'Genmax Catalogue Services', moduleKey: 'catalogue_services', icon: Briefcase },
  { to: '/admin/reports', label: 'Reports & Analytics', moduleKey: 'reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Roles & Settings', moduleKey: 'settings', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const location = useLocation();
  const activeRole = useAuthStore((s) => s.activeAdminRole);
  const setAdminRole = useAuthStore((s) => s.setAdminRole);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const roleDef = ADMIN_ROLES.find((r) => r.key === activeRole) || ADMIN_ROLES[0];
  const visibleNav = ADMIN_NAV.filter((item) => roleDef.allowedModules.includes(item.moduleKey));

  const currentNavItem = ADMIN_NAV.find((n) => n.to === location.pathname) ||
    ADMIN_NAV.slice().reverse().find((n) => location.pathname.startsWith(n.to) && n.to !== '/admin') ||
    ADMIN_NAV[0];

  const isCurrentAllowed = roleDef.allowedModules.includes(currentNavItem.moduleKey);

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

      <div className="p-3 border-b border-slate-800 bg-slate-900/60">
        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
          Demo Role Switcher (RBAC)
        </label>
        <select
          value={activeRole}
          onChange={(e) => setAdminRole(e.target.value as AdminRoleKey)}
          className="w-full px-2.5 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white font-medium"
        >
          {ADMIN_ROLES.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label} ({r.organization === 'Genmax IT Solution' ? 'Genmax' : 'Client'})
            </option>
          ))}
        </select>
        <p className="text-[10px] text-slate-400 mt-1.5 leading-snug">
          Demo RBAC only; production requires backend JWT enforcement.
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active =
            item.to === '/admin'
              ? location.pathname === '/admin'
              : location.pathname === item.to ||
                (item.to !== '/admin/products' && location.pathname.startsWith(item.to));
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
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-2 text-xs">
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
              <Link to="/admin" className="hover:text-slate-900">Admin</Link>
              <span className="mx-2">/</span>
              <span className="font-semibold text-slate-900">{currentNavItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 text-xs">
            <div className="hidden sm:block text-right">
              <div className="font-bold text-slate-900">{roleDef.label}</div>
              <div className="text-[11px] text-slate-500">{roleDef.organization}</div>
            </div>
            <Link
              to="/admin/products/add"
              className="px-3.5 py-2 rounded-lg bg-[#0B1220] text-white font-semibold hover:bg-slate-800 whitespace-nowrap"
            >
              + Add Product
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {isCurrentAllowed ? (
            <Outlet />
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-lg mx-auto my-12 space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Module Restricted for {roleDef.label}</h2>
              <p className="text-sm text-slate-600">
                {roleDef.description} Switch roles in the left sidebar to test other administrative modules.
              </p>
              <Link
                to="/admin"
                className="inline-block px-5 py-2.5 rounded-lg bg-[#0B1220] text-white text-xs font-semibold"
              >
                Return to Permitted Overview
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
