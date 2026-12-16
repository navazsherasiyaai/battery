import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AdminUser, RbacAuditAction, RbacAuditLog, Role, RoleStatus } from '@/src/types/rbac';
import { getAllRegisteredPermissionKeys, MODULE_REGISTRY } from '@/src/rbac/moduleRegistry';
import { SUPER_ADMIN_ROLE_ID } from '@/src/rbac/permissions';
import { generateId, slugify } from '@/src/utils/formatters';

export const RBAC_STORAGE_KEY = 'voltora-rbac-store-v1';

function buildSeedRoles(): Role[] {
  const now = '2026-12-01T09:00:00Z';
  const allKeys = getAllRegisteredPermissionKeys();

  const keysForModules = (moduleIds: string[], excludeKeys: string[] = []): string[] => {
    const out: string[] = [];
    for (const mod of MODULE_REGISTRY) {
      if (!moduleIds.includes(mod.id)) continue;
      mod.supportedActions.forEach((a) => out.push(`${mod.id}.${a}`));
      mod.submodules.forEach((s) =>
        s.supportedActions.forEach((a) => out.push(`${mod.id}.${s.id}.${a}`))
      );
    }
    return out.filter((k) => !excludeKeys.includes(k));
  };

  return [
    {
      id: SUPER_ADMIN_ROLE_ID,
      name: 'Super Admin',
      code: 'super_admin',
      description:
        'Protected system role with unrestricted access to all modules, submodules, actions, role management, and user assignments.',
      status: 'active',
      isSystem: true,
      permissions: allKeys,
      createdBy: 'System Bootstrap',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-business-owner',
      name: 'Business Owner',
      code: 'business_owner',
      description:
        'Full operational visibility across analytics, storefront catalogue, orders, inventory, marketing, and reports.',
      status: 'active',
      isSystem: false,
      permissions: keysForModules(
        [
          'dashboard',
          'products',
          'categories',
          'brands',
          'vehicles',
          'inventory',
          'orders',
          'exchange',
          'installation',
          'delivery',
          'customers',
          'production',
          'files',
          'whatsapp',
          'crm',
          'marketing',
          'content',
          'reports',
          'settings',
        ],
        ['settings.edit']
      ),
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-genmax-catalogue',
      name: 'Genmax Catalogue Manager',
      code: 'genmax_catalogue_manager',
      description:
        'Dedicated catalogue operations role for product creation, editing, bulk Excel/CSV import, and vehicle fitment mapping.',
      status: 'active',
      isSystem: false,
      permissions: [
        'dashboard.view',
        'dashboard.catalogue_health.view',
        ...keysForModules(['products', 'categories', 'brands', 'vehicles']),
        'catalogue_services.view',
        'catalogue_services.work_orders.view',
        'catalogue_services.work_orders.edit',
        'catalogue_services.rates.view',
      ],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-genmax-service',
      name: 'Genmax Service Manager',
      code: 'genmax_service_manager',
      description:
        'Manages chargeable Genmax IT Solution catalogue work orders, service rates, billing estimates, and invoices.',
      status: 'active',
      isSystem: false,
      permissions: [
        'dashboard.view',
        'dashboard.catalogue_health.view',
        'products.view',
        'products.list.view',
        ...keysForModules(['catalogue_services', 'reports']),
      ],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-sales-manager',
      name: 'Sales Manager',
      code: 'sales_manager',
      description:
        'Focused storefront commercial access limited to Dashboard, Products, Orders, and Customers.',
      status: 'active',
      isSystem: false,
      permissions: [
        'dashboard.view',
        'dashboard.revenue_kpis.view',
        'products.view',
        'products.list.view',
        'products.export',
        'products.list.export',
        ...keysForModules(['orders']),
        'customers.view',
        'customers.directory.view',
        'customers.directory.export',
      ],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-inventory-manager',
      name: 'Inventory Manager',
      code: 'inventory_manager',
      description: 'Controls warehouse stock levels, low-stock alerts, and replenishment adjustments.',
      status: 'active',
      isSystem: false,
      permissions: [
        'dashboard.view',
        'dashboard.catalogue_health.view',
        'products.view',
        'products.list.view',
        ...keysForModules(['inventory', 'reports']),
      ],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-support-exec',
      name: 'Support Executive',
      code: 'support_executive',
      description: 'Resolves customer tickets, tracks orders, and coordinates exchange & installation queries.',
      status: 'active',
      isSystem: false,
      permissions: [
        'dashboard.view',
        'orders.view',
        'orders.download',
        'exchange.view',
        'installation.view',
        ...keysForModules(['customers']),
      ],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-editor',
      name: 'Editor',
      code: 'editor',
      description:
        'Restricted production & file processing role. Accesses assigned custom orders, uploads processed/final proofs, and views tasks.',
      status: 'active',
      isSystem: false,
      permissions: [
        'production.view',
        'production.editor_workspace.view',
        'production.editor_workspace.create',
        'production.editor_workspace.edit',
        'production.editor_workspace.update_status',
        'files.view',
        'files.create',
        'files.download',
        'files.vault.view',
        'files.vault.create',
        'files.vault.download',
      ],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-operations-manager',
      name: 'Operations Manager',
      code: 'operations_manager',
      description:
        'Oversees orders, 5-stage production Kanban, file vault, installations, exchange inspections, and dispatch logistics.',
      status: 'active',
      isSystem: false,
      permissions: [
        'dashboard.view',
        'dashboard.catalogue_health.view',
        ...keysForModules(['orders', 'production', 'files', 'delivery', 'installation', 'exchange']),
      ],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-production-reviewer',
      name: 'Production Reviewer',
      code: 'production_reviewer',
      description:
        'Quality control reviewer who inspects editor proofs, approves final deliverables, or triggers revisions.',
      status: 'active',
      isSystem: false,
      permissions: [
        'dashboard.view',
        'production.view',
        'production.approve',
        'production.reject',
        'production.update_status',
        'production.kanban.view',
        'production.kanban.approve',
        'production.kanban.reject',
        'production.kanban.update_status',
        'files.view',
        'files.download',
        'files.vault.view',
        'files.vault.download',
      ],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-whatsapp-agent',
      name: 'WhatsApp Agent',
      code: 'whatsapp_agent',
      description:
        'Frontline WhatsApp shared inbox & CRM support executive. Handles assigned customer chats, payment links, and catalog shares.',
      status: 'active',
      isSystem: false,
      permissions: [
        'whatsapp.view',
        'whatsapp.inbox.view',
        'whatsapp.inbox.create',
        'whatsapp.inbox.update_status',
        'whatsapp.catalog.view',
        'whatsapp.payments.view',
        'whatsapp.payments.create',
        'whatsapp.abandoned_carts.view',
        'crm.view',
        'crm.contacts.view',
        'crm.leads.view',
      ],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-whatsapp-manager',
      name: 'WhatsApp Manager',
      code: 'whatsapp_manager',
      description:
        'Full WhatsApp Commerce administrator covering Multi-WABA settings, templates, broadcasts, automation rules, chatbot & visual flows.',
      status: 'active',
      isSystem: false,
      permissions: ['dashboard.view', ...keysForModules(['whatsapp', 'crm'])],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'role-crm-manager',
      name: 'CRM Manager',
      code: 'crm_manager',
      description:
        'Manages CRM contacts, 7-stage B2B/B2C lead pipeline, dynamic audience segments, tags, and customer analytics.',
      status: 'active',
      isSystem: false,
      permissions: ['dashboard.view', ...keysForModules(['crm', 'customers', 'reports'])],
      createdBy: 'Rohan Deshmukh',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function buildSeedUsers(): AdminUser[] {
  const now = '2026-12-01T09:00:00Z';
  return [
    {
      id: 'usr-super-1',
      fullName: 'Rohan Deshmukh',
      email: 'rohan.deshmukh@demo.voltorapower.in',
      phone: '9825011200',
      username: 'rohan.super',
      department: 'Platform Administration',
      organization: 'Bombay Batteries',
      roleId: SUPER_ADMIN_ROLE_ID,
      status: 'active',
      lastLoginAt: '2026-12-10T01:40:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-owner-1',
      fullName: 'Kavita Shah',
      email: 'kavita.shah@demo.voltorapower.in',
      phone: '9825011201',
      username: 'kavita.owner',
      department: 'Executive Management',
      organization: 'Bombay Batteries',
      roleId: 'role-business-owner',
      status: 'active',
      lastLoginAt: '2026-12-09T18:10:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-genmax-cat-1',
      fullName: 'Riya Trivedi',
      email: 'riya.trivedi@demo.genmaxitsolution.com',
      phone: '9825011202',
      username: 'riya.catalogue',
      department: 'Catalogue Data Ops',
      organization: 'Genmax IT Solution',
      roleId: 'role-genmax-catalogue',
      status: 'active',
      lastLoginAt: '2026-12-10T00:15:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-genmax-srv-1',
      fullName: 'Arjun Patel',
      email: 'arjun.patel@demo.genmaxitsolution.com',
      phone: '9825011203',
      username: 'arjun.service',
      department: 'Client Delivery & Billing',
      organization: 'Genmax IT Solution',
      roleId: 'role-genmax-service',
      status: 'active',
      lastLoginAt: '2026-12-09T16:45:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-sales-1',
      fullName: 'Siddharth Verma',
      email: 'siddharth.verma@demo.voltorapower.in',
      phone: '9825011204',
      username: 'siddharth.sales',
      department: 'Commercial Sales',
      organization: 'Bombay Batteries',
      roleId: 'role-sales-manager',
      status: 'active',
      lastLoginAt: '2026-12-09T14:20:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-inv-1',
      fullName: 'Meera Krishnan',
      email: 'meera.krishnan@demo.voltorapower.in',
      phone: '9825011205',
      username: 'meera.inventory',
      department: 'Warehouse Logistics',
      organization: 'Bombay Batteries',
      roleId: 'role-inventory-manager',
      status: 'active',
      lastLoginAt: '2026-12-08T11:05:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-sup-1',
      fullName: 'Devansh Joshi',
      email: 'devansh.joshi@demo.voltorapower.in',
      phone: '9825011206',
      username: 'devansh.support',
      department: 'Customer Care',
      organization: 'Bombay Batteries',
      roleId: 'role-support-exec',
      status: 'active',
      lastLoginAt: '2026-12-09T10:30:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-editor-1',
      fullName: 'Nikhil Chauhan',
      email: 'nikhil.editor@demo.voltorapower.in',
      phone: '9825011210',
      username: 'nikhil.editor',
      department: 'Custom Production Studio',
      organization: 'Bombay Batteries',
      roleId: 'role-editor',
      status: 'active',
      lastLoginAt: '2026-12-10T08:40:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-ops-mgr-1',
      fullName: 'Vikramaditya Mehta',
      email: 'vikram.ops@demo.voltorapower.in',
      phone: '9825011211',
      username: 'vikram.ops',
      department: 'Production & Logistics',
      organization: 'Bombay Batteries',
      roleId: 'role-operations-manager',
      status: 'active',
      lastLoginAt: '2026-12-10T07:55:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-prod-rev-1',
      fullName: 'Anjali Deshpande',
      email: 'anjali.qa@demo.voltorapower.in',
      phone: '9825011212',
      username: 'anjali.reviewer',
      department: 'Technical QA',
      organization: 'Bombay Batteries',
      roleId: 'role-production-reviewer',
      status: 'active',
      lastLoginAt: '2026-12-09T19:15:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-wa-agent-1',
      fullName: 'Kiran Desai',
      email: 'kiran.wa@demo.voltorapower.in',
      phone: '9825011213',
      username: 'kiran.agent',
      department: 'WhatsApp Support Desk',
      organization: 'Bombay Batteries',
      roleId: 'role-whatsapp-agent',
      status: 'active',
      lastLoginAt: '2026-12-10T09:10:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-wa-mgr-1',
      fullName: 'Neha Bhatia',
      email: 'neha.whatsapp@demo.voltorapower.in',
      phone: '9825011214',
      username: 'neha.wamanager',
      department: 'Conversational Commerce',
      organization: 'Bombay Batteries',
      roleId: 'role-whatsapp-manager',
      status: 'active',
      lastLoginAt: '2026-12-10T09:05:00Z',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'usr-crm-mgr-1',
      fullName: 'Pratik Gokhale',
      email: 'pratik.crm@demo.voltorapower.in',
      phone: '9825011215',
      username: 'pratik.crm',
      department: 'CRM & Retention',
      organization: 'Bombay Batteries',
      roleId: 'role-crm-manager',
      status: 'active',
      lastLoginAt: '2026-12-09T16:40:00Z',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function buildSeedAuditLogs(): RbacAuditLog[] {
  return [
    {
      id: 'rbac-log-1',
      performedBy: 'Rohan Deshmukh',
      performedByUserId: 'usr-super-1',
      action: 'role_created',
      targetType: 'role',
      targetId: 'role-sales-manager',
      targetName: 'Sales Manager',
      previousValue: 'None',
      newValue: 'Active role with Dashboard, Products, Orders & Customers access',
      timestamp: '2026-12-08T10:15:00Z',
    },
    {
      id: 'rbac-log-2',
      performedBy: 'Rohan Deshmukh',
      performedByUserId: 'usr-super-1',
      action: 'user_role_assigned',
      targetType: 'user',
      targetId: 'usr-sales-1',
      targetName: 'Siddharth Verma',
      previousValue: 'Support Executive',
      newValue: 'Sales Manager',
      timestamp: '2026-12-08T10:22:00Z',
    },
    {
      id: 'rbac-log-3',
      performedBy: 'Rohan Deshmukh',
      performedByUserId: 'usr-super-1',
      action: 'permissions_updated',
      targetType: 'role',
      targetId: 'role-genmax-catalogue',
      targetName: 'Genmax Catalogue Manager',
      previousValue: '19 permissions',
      newValue: '24 permissions (Added bulk_import.download & rates.view)',
      timestamp: '2026-12-09T14:05:00Z',
    },
  ];
}

interface RbacMutationResult {
  ok: boolean;
  error?: string;
}

interface RbacState {
  roles: Role[];
  users: AdminUser[];
  currentUserId: string;
  auditLogs: RbacAuditLog[];

  switchDemoUser: (userId: string) => void;

  createRole: (input: {
    name: string;
    code?: string;
    description: string;
    status: RoleStatus;
    permissions: string[];
  }) => RbacMutationResult & { role?: Role };
  updateRole: (
    id: string,
    patch: Partial<Pick<Role, 'name' | 'code' | 'description' | 'status' | 'permissions'>>
  ) => RbacMutationResult;
  updateRolePermissions: (id: string, permissions: string[]) => RbacMutationResult;
  setRoleStatus: (id: string, status: RoleStatus) => RbacMutationResult;
  duplicateRole: (id: string) => RbacMutationResult & { role?: Role };
  deleteRole: (id: string) => RbacMutationResult;

  createUser: (
    input: Omit<AdminUser, 'id' | 'createdAt' | 'updatedAt' | 'lastLoginAt'>
  ) => RbacMutationResult & { user?: AdminUser };
  updateUser: (
    id: string,
    patch: Partial<Omit<AdminUser, 'id' | 'createdAt'>>
  ) => RbacMutationResult;
  assignUserRole: (userId: string, roleId: string) => RbacMutationResult;
  setUserStatus: (userId: string, status: 'active' | 'inactive') => RbacMutationResult;
  initiatePasswordReset: (userId: string) => RbacMutationResult;
  deleteUser: (userId: string) => RbacMutationResult;

  recordAudit: (entry: {
    action: RbacAuditAction;
    targetType: 'role' | 'user';
    targetId: string;
    targetName: string;
    previousValue: string;
    newValue: string;
  }) => void;
  resetRbac: () => void;
}

export const useRbacStore = create<RbacState>()(
  persist(
    (set, get) => ({
      roles: buildSeedRoles(),
      users: buildSeedUsers(),
      currentUserId: 'usr-super-1',
      auditLogs: buildSeedAuditLogs(),

      switchDemoUser: (userId) => {
        const target = get().users.find((u) => u.id === userId);
        if (!target) return;
        set({ currentUserId: userId });
      },

      recordAudit: (entry) => {
        const actor = get().users.find((u) => u.id === get().currentUserId);
        const log: RbacAuditLog = {
          id: generateId('rbac-log').toLowerCase(),
          performedBy: actor?.fullName || 'System Admin',
          performedByUserId: actor?.id || 'system',
          action: entry.action,
          targetType: entry.targetType,
          targetId: entry.targetId,
          targetName: entry.targetName,
          previousValue: entry.previousValue,
          newValue: entry.newValue,
          timestamp: new Date().toISOString(),
        };
        set((state) => ({ auditLogs: [log, ...state.auditLogs] }));
      },

      createRole: (input) => {
        const cleanName = input.name.trim();
        if (!cleanName) return { ok: false, error: 'Role name is required.' };

        const duplicate = get().roles.some(
          (r) => r.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (duplicate) {
          return { ok: false, error: `A role named "${cleanName}" already exists.` };
        }

        const baseCode = slugify(input.code || cleanName).replace(/-/g, '_') || 'custom_role';
        let uniqueCode = baseCode;
        let counter = 2;
        while (get().roles.some((r) => r.code.toLowerCase() === uniqueCode.toLowerCase())) {
          uniqueCode = `${baseCode}_${counter++}`;
        }

        const actor = get().users.find((u) => u.id === get().currentUserId);
        const now = new Date().toISOString();

        const newRole: Role = {
          id: generateId('role').toLowerCase(),
          name: cleanName,
          code: uniqueCode,
          description: input.description.trim(),
          status: input.status,
          isSystem: false,
          permissions: Array.from(new Set(input.permissions)),
          createdBy: actor?.fullName || 'Super Admin',
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({ roles: [newRole, ...state.roles] }));
        get().recordAudit({
          action: 'role_created',
          targetType: 'role',
          targetId: newRole.id,
          targetName: newRole.name,
          previousValue: 'None',
          newValue: `${newRole.status.toUpperCase()} · ${newRole.permissions.length} permissions`,
        });

        return { ok: true, role: newRole };
      },

      updateRole: (id, patch) => {
        const existing = get().roles.find((r) => r.id === id);
        if (!existing) return { ok: false, error: 'Role not found.' };

        if (existing.isSystem) {
          if (patch.status && patch.status !== 'active') {
            return { ok: false, error: 'The protected system Super Admin role cannot be deactivated.' };
          }
          if (patch.permissions) {
            return {
              ok: false,
              error: 'Permissions of the protected system Super Admin role cannot be restricted or modified.',
            };
          }
        }

        if (patch.name !== undefined) {
          const cleanName = patch.name.trim();
          if (!cleanName) return { ok: false, error: 'Role name cannot be empty.' };
          const dup = get().roles.some(
            (r) => r.id !== id && r.name.toLowerCase() === cleanName.toLowerCase()
          );
          if (dup) {
            return { ok: false, error: `Another role named "${cleanName}" already exists.` };
          }
        }

        const now = new Date().toISOString();
        const prevSummary = `${existing.name} (${existing.status}, ${existing.permissions.length} perms)`;

        set((state) => ({
          roles: state.roles.map((r) => {
            if (r.id !== id) return r;
            return {
              ...r,
              name: patch.name !== undefined ? patch.name.trim() : r.name,
              description: patch.description !== undefined ? patch.description.trim() : r.description,
              status: r.isSystem ? 'active' : patch.status ?? r.status,
              permissions: r.isSystem
                ? getAllRegisteredPermissionKeys()
                : patch.permissions
                  ? Array.from(new Set(patch.permissions))
                  : r.permissions,
              updatedAt: now,
            };
          }),
        }));

        const updated = get().roles.find((r) => r.id === id)!;
        get().recordAudit({
          action: 'role_updated',
          targetType: 'role',
          targetId: id,
          targetName: updated.name,
          previousValue: prevSummary,
          newValue: `${updated.name} (${updated.status}, ${updated.permissions.length} perms)`,
        });

        return { ok: true };
      },

      updateRolePermissions: (id, permissions) => {
        const existing = get().roles.find((r) => r.id === id);
        if (!existing) return { ok: false, error: 'Role not found.' };
        if (existing.isSystem) {
          return {
            ok: false,
            error: 'Protected Super Admin permissions are locked to full system access.',
          };
        }

        const uniquePerms = Array.from(new Set(permissions));
        const prevCount = existing.permissions.length;
        const now = new Date().toISOString();

        set((state) => ({
          roles: state.roles.map((r) =>
            r.id === id ? { ...r, permissions: uniquePerms, updatedAt: now } : r
          ),
        }));

        get().recordAudit({
          action: 'permissions_updated',
          targetType: 'role',
          targetId: id,
          targetName: existing.name,
          previousValue: `${prevCount} permissions`,
          newValue: `${uniquePerms.length} permissions`,
        });

        return { ok: true };
      },

      setRoleStatus: (id, status) => {
        const existing = get().roles.find((r) => r.id === id);
        if (!existing) return { ok: false, error: 'Role not found.' };
        if (existing.isSystem) {
          return { ok: false, error: 'System Super Admin role cannot be deactivated.' };
        }

        const now = new Date().toISOString();
        set((state) => ({
          roles: state.roles.map((r) => (r.id === id ? { ...r, status, updatedAt: now } : r)),
        }));

        get().recordAudit({
          action: 'role_status_changed',
          targetType: 'role',
          targetId: id,
          targetName: existing.name,
          previousValue: existing.status,
          newValue: status,
        });

        return { ok: true };
      },

      duplicateRole: (id) => {
        const source = get().roles.find((r) => r.id === id);
        if (!source) return { ok: false, error: 'Role not found.' };

        let candidateName = `${source.name} Copy`;
        let counter = 2;
        while (
          get().roles.some((r) => r.name.toLowerCase() === candidateName.toLowerCase())
        ) {
          candidateName = `${source.name} Copy ${counter++}`;
        }

        const baseCode = slugify(candidateName).replace(/-/g, '_');
        let uniqueCode = baseCode;
        let c2 = 2;
        while (get().roles.some((r) => r.code.toLowerCase() === uniqueCode.toLowerCase())) {
          uniqueCode = `${baseCode}_${c2++}`;
        }

        const actor = get().users.find((u) => u.id === get().currentUserId);
        const now = new Date().toISOString();

        const copy: Role = {
          id: generateId('role').toLowerCase(),
          name: candidateName,
          code: uniqueCode,
          description: source.description,
          status: 'active',
          isSystem: false,
          permissions: source.isSystem
            ? getAllRegisteredPermissionKeys()
            : [...source.permissions],
          createdBy: actor?.fullName || 'Super Admin',
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({ roles: [copy, ...state.roles] }));
        get().recordAudit({
          action: 'role_duplicated',
          targetType: 'role',
          targetId: copy.id,
          targetName: copy.name,
          previousValue: `Cloned from ${source.name}`,
          newValue: `${copy.name} (${copy.permissions.length} permissions)`,
        });

        return { ok: true, role: copy };
      },

      deleteRole: (id) => {
        const existing = get().roles.find((r) => r.id === id);
        if (!existing) return { ok: false, error: 'Role not found.' };
        if (existing.isSystem) {
          return { ok: false, error: 'Protected system Super Admin role cannot be deleted.' };
        }
        const assignedCount = get().users.filter((u) => u.roleId === id).length;
        if (assignedCount > 0) {
          return {
            ok: false,
            error: `Cannot delete "${existing.name}" because ${assignedCount} user(s) are currently assigned to it. Reassign those users first.`,
          };
        }

        set((state) => ({ roles: state.roles.filter((r) => r.id !== id) }));
        get().recordAudit({
          action: 'role_deleted',
          targetType: 'role',
          targetId: existing.id,
          targetName: existing.name,
          previousValue: `${existing.name} (${existing.permissions.length} perms)`,
          newValue: 'Deleted',
        });

        return { ok: true };
      },

      createUser: (input) => {
        const emailClean = input.email.trim().toLowerCase();
        const usernameClean = input.username.trim().toLowerCase();

        if (get().users.some((u) => u.email.toLowerCase() === emailClean)) {
          return { ok: false, error: 'A user with this email address already exists.' };
        }
        if (usernameClean && get().users.some((u) => u.username.toLowerCase() === usernameClean)) {
          return { ok: false, error: 'This username is already taken.' };
        }

        const role = get().roles.find((r) => r.id === input.roleId);
        if (!role || role.status !== 'active') {
          return { ok: false, error: 'Please select an active role.' };
        }

        // Prevent non-Super-Admins from assigning Super Admin role
        const actor = get().users.find((u) => u.id === get().currentUserId);
        const actorRole = get().roles.find((r) => r.id === actor?.roleId);
        const actorIsSuper = Boolean(actorRole?.isSystem && actorRole.code === 'super_admin');
        if (role.isSystem && role.code === 'super_admin' && !actorIsSuper) {
          return { ok: false, error: 'Only a Super Admin can assign the Super Admin role.' };
        }

        const now = new Date().toISOString();
        const created: AdminUser = {
          ...input,
          email: emailClean,
          username: usernameClean || slugify(input.fullName).replace(/-/g, '.'),
          id: generateId('usr').toLowerCase(),
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({ users: [created, ...state.users] }));
        get().recordAudit({
          action: 'user_created',
          targetType: 'user',
          targetId: created.id,
          targetName: created.fullName,
          previousValue: 'None',
          newValue: `${role.name} (${created.status})`,
        });

        return { ok: true, user: created };
      },

      updateUser: (id, patch) => {
        const existing = get().users.find((u) => u.id === id);
        if (!existing) return { ok: false, error: 'User not found.' };

        const roles = get().roles;
        const users = get().users;
        const currentRole = roles.find((r) => r.id === existing.roleId);
        const isExistingSuper = Boolean(currentRole?.isSystem && currentRole.code === 'super_admin');

        const activeSuperAdmins = users.filter((u) => {
          const r = roles.find((role) => role.id === u.roleId);
          return u.status === 'active' && r?.isSystem && r.code === 'super_admin';
        });

        const nextRoleId = patch.roleId ?? existing.roleId;
        const nextStatus = patch.status ?? existing.status;

        if (isExistingSuper && existing.status === 'active') {
          const losingSuper = nextRoleId !== SUPER_ADMIN_ROLE_ID || nextStatus !== 'active';
          if (losingSuper && activeSuperAdmins.length <= 1) {
            return {
              ok: false,
              error: 'Cannot deactivate or downgrade the last active Super Admin.',
            };
          }
        }

        const actor = users.find((u) => u.id === get().currentUserId);
        const actorRole = roles.find((r) => r.id === actor?.roleId);
        const actorIsSuper = Boolean(actorRole?.isSystem && actorRole.code === 'super_admin');
        const nextRole = roles.find((r) => r.id === nextRoleId);
        if (nextRole?.isSystem && nextRole.code === 'super_admin' && !isExistingSuper && !actorIsSuper) {
          return { ok: false, error: 'Only an existing Super Admin can grant Super Admin access.' };
        }

        const now = new Date().toISOString();
        set((state) => ({
          users: state.users.map((u) =>
            u.id === id ? { ...u, ...patch, updatedAt: now } : u
          ),
        }));

        get().recordAudit({
          action: 'user_updated',
          targetType: 'user',
          targetId: id,
          targetName: patch.fullName || existing.fullName,
          previousValue: `${currentRole?.name || existing.roleId} (${existing.status})`,
          newValue: `${nextRole?.name || nextRoleId} (${nextStatus})`,
        });

        return { ok: true };
      },

      assignUserRole: (userId, roleId) => {
        const existing = get().users.find((u) => u.id === userId);
        if (!existing) return { ok: false, error: 'User not found.' };
        const prevRole = get().roles.find((r) => r.id === existing.roleId);
        const targetRole = get().roles.find((r) => r.id === roleId);
        if (!targetRole || targetRole.status !== 'active') {
          return { ok: false, error: 'Target role must exist and be active.' };
        }

        const res = get().updateUser(userId, { roleId });
        if (res.ok) {
          get().recordAudit({
            action: 'user_role_assigned',
            targetType: 'user',
            targetId: userId,
            targetName: existing.fullName,
            previousValue: prevRole?.name || existing.roleId,
            newValue: targetRole.name,
          });
        }
        return res;
      },

      setUserStatus: (userId, status) => {
        const existing = get().users.find((u) => u.id === userId);
        if (!existing) return { ok: false, error: 'User not found.' };
        const res = get().updateUser(userId, { status });
        if (res.ok) {
          get().recordAudit({
            action: 'user_status_changed',
            targetType: 'user',
            targetId: userId,
            targetName: existing.fullName,
            previousValue: existing.status,
            newValue: status,
          });
        }
        return res;
      },

      initiatePasswordReset: (userId) => {
        const existing = get().users.find((u) => u.id === userId);
        if (!existing) return { ok: false, error: 'User not found.' };
        const now = new Date().toISOString();
        set((state) => ({
          users: state.users.map((u) =>
            u.id === userId ? { ...u, passwordResetRequired: true, updatedAt: now } : u
          ),
        }));
        get().recordAudit({
          action: 'user_password_reset_initiated',
          targetType: 'user',
          targetId: userId,
          targetName: existing.fullName,
          previousValue: 'Standard session',
          newValue: 'Password reset link issued (Demo)',
        });
        return { ok: true };
      },

      deleteUser: (userId) => {
        const existing = get().users.find((u) => u.id === userId);
        if (!existing) return { ok: false, error: 'User not found.' };
        if (userId === get().currentUserId) {
          return { ok: false, error: 'You cannot delete the currently active demo account.' };
        }

        const roles = get().roles;
        const users = get().users;
        const role = roles.find((r) => r.id === existing.roleId);
        if (role?.isSystem && role.code === 'super_admin' && existing.status === 'active') {
          const activeSuperCount = users.filter((u) => {
            const ur = roles.find((r) => r.id === u.roleId);
            return u.status === 'active' && ur?.isSystem && ur.code === 'super_admin';
          }).length;
          if (activeSuperCount <= 1) {
            return { ok: false, error: 'Cannot delete the last active Super Admin.' };
          }
        }

        set((state) => ({ users: state.users.filter((u) => u.id !== userId) }));
        get().recordAudit({
          action: 'user_deleted',
          targetType: 'user',
          targetId: existing.id,
          targetName: existing.fullName,
          previousValue: `${role?.name || existing.roleId} (${existing.email})`,
          newValue: 'Deleted',
        });
        return { ok: true };
      },

      resetRbac: () => {
        set({
          roles: buildSeedRoles(),
          users: buildSeedUsers(),
          currentUserId: 'usr-super-1',
          auditLogs: buildSeedAuditLogs(),
        });
      },
    }),
    {
      name: RBAC_STORAGE_KEY,
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const seededRoles = buildSeedRoles();
        const seededUsers = buildSeedUsers();
        const existingRoleIds = new Set(state.roles.map((r) => r.id));
        const missingRoles = seededRoles.filter((r) => !existingRoleIds.has(r.id));
        const existingUserIds = new Set(state.users.map((u) => u.id));
        const missingUsers = seededUsers.filter((u) => !existingUserIds.has(u.id));
        if (missingRoles.length > 0 || missingUsers.length > 0) {
          useRbacStore.setState({
            roles: [
              ...state.roles.map((r) => {
                if (r.id === SUPER_ADMIN_ROLE_ID) {
                  return { ...r, permissions: getAllRegisteredPermissionKeys() };
                }
                if (r.id === 'role-business-owner') {
                  const seedOwner = seededRoles.find((sr) => sr.id === 'role-business-owner');
                  if (seedOwner) {
                    return {
                      ...r,
                      permissions: Array.from(new Set([...r.permissions, ...seedOwner.permissions])),
                    };
                  }
                }
                return r;
              }),
              ...missingRoles,
            ],
            users: [...state.users, ...missingUsers],
          });
        }
      },
    }
  )
);
