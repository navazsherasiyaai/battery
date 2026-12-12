import React, { useMemo, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  BatteryCharging,
  Bell,
  CheckSquare,
  ClipboardList,
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { SEOHead } from '@/src/components/common/SEOHead';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';

const EDITOR_NAV = [
  { to: '/editor/dashboard', label: 'Editor Dashboard', icon: LayoutDashboard },
  { to: '/editor/orders', label: 'Assigned Orders', icon: ClipboardList },
  { to: '/editor/files', label: 'Order Files Vault', icon: FolderOpen },
  { to: '/editor/tasks', label: 'Tasks Checklist', icon: CheckSquare },
  { to: '/editor/notifications', label: 'Notifications', icon: Bell },
  { to: '/editor/profile', label: 'Editor Profile', icon: UserCircle2 },
];

export const EditorLayout: React.FC = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const editors = useEcosystemStore((s) => s.editors);
  const activeEditorId = useEcosystemStore((s) => s.activeEditorId);
  const setActiveEditor = useEcosystemStore((s) => s.setActiveEditor);
  const editorNotifications = useEcosystemStore((s) => s.editorNotifications);
  const productionJobs = useEcosystemStore((s) => s.productionJobs);

  const activeEditor = useMemo(
    () => editors.find((e) => e.id === activeEditorId) || editors[0],
    [editors, activeEditorId]
  );

  const unreadCount = useMemo(
    () => editorNotifications.filter((n) => n.editorId === activeEditor?.id && !n.read).length,
    [editorNotifications, activeEditor]
  );

  const assignedCount = useMemo(
    () => productionJobs.filter((j) => j.assignedEditorId === activeEditor?.id).length,
    [productionJobs, activeEditor]
  );

  const currentLabel = useMemo(() => {
    const exact = EDITOR_NAV.find((n) => location.pathname === n.to);
    if (exact) return exact.label;
    if (location.pathname.startsWith('/editor/orders/')) return 'Order Production Detail';
    return 'Editor Workspace';
  }, [location.pathname]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1220] text-slate-300">
      <div className="px-5 h-16 flex items-center justify-between border-b border-slate-800 shrink-0">
        <Link to="/editor/dashboard" className="flex items-center gap-2.5 text-white">
          <span className="w-8 h-8 rounded-lg bg-slate-800 text-[#B9F227] flex items-center justify-center">
            <BatteryCharging className="w-4 h-4" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-extrabold">{BRAND_CONFIG.shortName} Editor</div>
            <div className="text-[10px] text-slate-400">Production Workspace</div>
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

      {/* Active Editor Account Switcher */}
      <div className="p-3 border-b border-slate-800 bg-slate-900/60 space-y-1.5">
        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          Active Editor Session (Demo)
        </label>
        <select
          value={activeEditor?.id || ''}
          onChange={(e) => {
            const target = editors.find((ed) => ed.id === e.target.value);
            setActiveEditor(e.target.value);
            if (target) toast.info(`Switched Editor session to ${target.name}`);
          }}
          className="w-full px-2.5 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white font-medium"
        >
          {editors.map((ed) => (
            <option key={ed.id} value={ed.id}>
              {ed.name} ({ed.city})
            </option>
          ))}
        </select>
        <p className="text-[10px] text-slate-400 leading-snug">
          Scoped to assigned production orders only. No financial or admin controls exposed.
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {EDITOR_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            location.pathname === item.to ||
            (item.to === '/editor/orders' && location.pathname.startsWith('/editor/orders/'));
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.to === '/editor/orders' && (
                <span className="text-[11px] font-mono tabular-nums opacity-80">{assignedCount}</span>
              )}
              {item.to === '/editor/notifications' && unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-[#B9F227] text-[#0B1220] text-[10px] font-bold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-2 text-xs">
        <Link
          to="/editor/login"
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <span>Switch Editor / Login</span>
          <LogOut className="w-3.5 h-3.5" />
        </Link>
        <Link
          to="/"
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800/80 text-white hover:bg-slate-800"
        >
          <span>Storefront</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#B9F227]" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex">
      <SEOHead title={`Editor Portal — ${currentLabel}`} noindex />

      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64 h-full">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open editor sidebar"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs sm:text-sm text-slate-500 truncate">
              <Link to="/editor/dashboard" className="hover:text-slate-900">
                Editor Portal
              </Link>
              <span className="mx-2">/</span>
              <span className="font-semibold text-slate-900">{currentLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link
              to="/editor/notifications"
              className="relative p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Editor notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>
            <div className="hidden sm:block text-right">
              <div className="font-bold text-slate-900">{activeEditor?.name}</div>
              <div className="text-[11px] text-slate-500">{activeEditor?.specialization}</div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1500px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
