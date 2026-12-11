import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BRAND_CONFIG } from '@/src/config/brand.config';
import { MODULE_REGISTRY } from '@/src/rbac/moduleRegistry';
import { resolveEffectivePermissions } from '@/src/rbac/permissions';
import { httpClient } from '@/src/services/api/httpClient';
import { useRbacStore } from '@/src/stores/useRbacStore';
import {
  AdminUser,
  ModuleDefinition,
  RbacAuditLog,
  Role,
  RoleStatus,
} from '@/src/types/rbac';

export class RbacApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export const RBAC_QUERY_KEYS = {
  modules: ['rbac', 'modules'] as const,
  roles: ['rbac', 'roles'] as const,
  role: (id: string) => ['rbac', 'roles', id] as const,
  users: ['rbac', 'users'] as const,
  me: ['rbac', 'auth', 'me'] as const,
  permissions: ['rbac', 'auth', 'permissions'] as const,
  auditLogs: ['rbac', 'audit-logs'] as const,
};

const useMock = () => BRAND_CONFIG.api.useMockApi;

export const rbacApi = {
  // GET /api/modules
  async getModules(): Promise<ModuleDefinition[]> {
    if (!useMock()) {
      return httpClient.request<ModuleDefinition[]>('/api/modules');
    }
    return MODULE_REGISTRY;
  },

  // GET /api/roles
  async getRoles(): Promise<Role[]> {
    if (!useMock()) {
      return httpClient.request<Role[]>('/api/roles');
    }
    return useRbacStore.getState().roles;
  },

  // GET /api/roles/:id
  async getRoleById(id: string): Promise<Role> {
    if (!useMock()) {
      return httpClient.request<Role>(`/api/roles/${id}`);
    }
    const role = useRbacStore.getState().roles.find((r) => r.id === id);
    if (!role) throw new RbacApiError(404, 'Role not found');
    return role;
  },

  // POST /api/roles
  async createRole(payload: {
    name: string;
    code?: string;
    description: string;
    status: RoleStatus;
    permissions: string[];
  }): Promise<Role> {
    if (!useMock()) {
      return httpClient.request<Role>('/api/roles', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    const res = useRbacStore.getState().createRole(payload);
    if (!res.ok || !res.role) throw new RbacApiError(422, res.error || 'Failed to create role');
    return res.role;
  },

  // PATCH /api/roles/:id
  async updateRole(
    id: string,
    patch: Partial<Pick<Role, 'name' | 'code' | 'description' | 'status' | 'permissions'>>
  ): Promise<Role> {
    if (!useMock()) {
      return httpClient.request<Role>(`/api/roles/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    }
    const res = useRbacStore.getState().updateRole(id, patch);
    if (!res.ok) throw new RbacApiError(422, res.error || 'Failed to update role');
    return useRbacStore.getState().roles.find((r) => r.id === id)!;
  },

  // DELETE /api/roles/:id
  async deleteRole(id: string): Promise<void> {
    if (!useMock()) {
      await httpClient.request(`/api/roles/${id}`, { method: 'DELETE' });
      return;
    }
    const res = useRbacStore.getState().deleteRole(id);
    if (!res.ok) throw new RbacApiError(422, res.error || 'Cannot delete role');
  },

  // PUT /api/roles/:id/permissions
  async updateRolePermissions(id: string, permissions: string[]): Promise<Role> {
    if (!useMock()) {
      return httpClient.request<Role>(`/api/roles/${id}/permissions`, {
        method: 'PUT',
        body: JSON.stringify({ permissions }),
      });
    }
    const res = useRbacStore.getState().updateRolePermissions(id, permissions);
    if (!res.ok) throw new RbacApiError(403, res.error || 'Cannot modify permissions');
    return useRbacStore.getState().roles.find((r) => r.id === id)!;
  },

  // PATCH /api/roles/:id/status
  async updateRoleStatus(id: string, status: RoleStatus): Promise<Role> {
    if (!useMock()) {
      return httpClient.request<Role>(`/api/roles/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    }
    const res = useRbacStore.getState().setRoleStatus(id, status);
    if (!res.ok) throw new RbacApiError(403, res.error || 'Cannot update role status');
    return useRbacStore.getState().roles.find((r) => r.id === id)!;
  },

  // GET /api/users
  async getUsers(): Promise<AdminUser[]> {
    if (!useMock()) {
      return httpClient.request<AdminUser[]>('/api/users');
    }
    return useRbacStore.getState().users;
  },

  // POST /api/users
  async createUser(
    payload: Omit<AdminUser, 'id' | 'createdAt' | 'updatedAt' | 'lastLoginAt'>
  ): Promise<AdminUser> {
    if (!useMock()) {
      return httpClient.request<AdminUser>('/api/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    const res = useRbacStore.getState().createUser(payload);
    if (!res.ok || !res.user) throw new RbacApiError(422, res.error || 'Failed to create user');
    return res.user;
  },

  // PATCH /api/users/:id
  async updateUser(
    id: string,
    patch: Partial<Omit<AdminUser, 'id' | 'createdAt'>>
  ): Promise<AdminUser> {
    if (!useMock()) {
      return httpClient.request<AdminUser>(`/api/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    }
    const res = useRbacStore.getState().updateUser(id, patch);
    if (!res.ok) throw new RbacApiError(422, res.error || 'Failed to update user');
    return useRbacStore.getState().users.find((u) => u.id === id)!;
  },

  // PUT /api/users/:id/role
  async assignUserRole(userId: string, roleId: string): Promise<AdminUser> {
    if (!useMock()) {
      return httpClient.request<AdminUser>(`/api/users/${userId}/role`, {
        method: 'PUT',
        body: JSON.stringify({ roleId }),
      });
    }
    const res = useRbacStore.getState().assignUserRole(userId, roleId);
    if (!res.ok) throw new RbacApiError(422, res.error || 'Failed to assign role');
    return useRbacStore.getState().users.find((u) => u.id === userId)!;
  },

  // GET /api/auth/me
  async getCurrentUser(): Promise<AdminUser | null> {
    if (!useMock()) {
      return httpClient.request<AdminUser>('/api/auth/me');
    }
    const { users, currentUserId } = useRbacStore.getState();
    return users.find((u) => u.id === currentUserId) || null;
  },

  // GET /api/auth/permissions
  async getCurrentUserPermissions(): Promise<string[]> {
    if (!useMock()) {
      return httpClient.request<string[]>('/api/auth/permissions');
    }
    const { users, roles, currentUserId } = useRbacStore.getState();
    const user = users.find((u) => u.id === currentUserId);
    if (!user || user.status !== 'active') return [];
    const role = roles.find((r) => r.id === user.roleId);
    return resolveEffectivePermissions(role);
  },

  // GET /api/audit-logs
  async getAuditLogs(): Promise<RbacAuditLog[]> {
    if (!useMock()) {
      return httpClient.request<RbacAuditLog[]>('/api/audit-logs');
    }
    return useRbacStore.getState().auditLogs;
  },
};

export function useModulesQuery() {
  return useQuery({
    queryKey: RBAC_QUERY_KEYS.modules,
    queryFn: rbacApi.getModules,
    staleTime: Infinity,
  });
}

export function useRolesQuery() {
  const storeRoles = useRbacStore((s) => s.roles);
  return useQuery({
    queryKey: [...RBAC_QUERY_KEYS.roles, storeRoles.length],
    queryFn: rbacApi.getRoles,
    initialData: storeRoles,
  });
}

export function useUsersQuery() {
  const storeUsers = useRbacStore((s) => s.users);
  return useQuery({
    queryKey: [...RBAC_QUERY_KEYS.users, storeUsers.length],
    queryFn: rbacApi.getUsers,
    initialData: storeUsers,
  });
}

export function useAuditLogsQuery() {
  const storeLogs = useRbacStore((s) => s.auditLogs);
  return useQuery({
    queryKey: [...RBAC_QUERY_KEYS.auditLogs, storeLogs.length],
    queryFn: rbacApi.getAuditLogs,
    initialData: storeLogs,
  });
}

export function useInvalidateRbacQueries() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['rbac'] });
  };
}

export function useSaveRoleMutation() {
  const invalidate = useInvalidateRbacQueries();
  return useMutation({
    mutationFn: async (params: {
      id?: string;
      name: string;
      code?: string;
      description: string;
      status: RoleStatus;
      permissions: string[];
    }) => {
      if (params.id) {
        return rbacApi.updateRole(params.id, {
          name: params.name,
          description: params.description,
          status: params.status,
          permissions: params.permissions,
        });
      }
      return rbacApi.createRole(params);
    },
    onSuccess: invalidate,
  });
}
