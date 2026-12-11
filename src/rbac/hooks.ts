import { useMemo } from 'react';
import { useRbacStore } from '@/src/stores/useRbacStore';
import {
  getFirstAuthorizedRoute,
  hasAllPermissions as checkAll,
  hasAnyPermission as checkAny,
  hasPermission as checkOne,
  resolveEffectivePermissions,
} from '@/src/rbac/permissions';

export function useAuth() {
  const users = useRbacStore((s) => s.users);
  const roles = useRbacStore((s) => s.roles);
  const currentUserId = useRbacStore((s) => s.currentUserId);
  const switchDemoUser = useRbacStore((s) => s.switchDemoUser);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const currentRole = useMemo(
    () => (currentUser ? roles.find((r) => r.id === currentUser.roleId) || null : null),
    [currentUser, roles]
  );

  const isAuthenticated = Boolean(currentUser);
  const isUserActive = currentUser?.status === 'active';
  const isRoleActive = currentRole?.status === 'active';
  const isActiveSession = Boolean(isAuthenticated && isUserActive && isRoleActive);

  const isSuperAdmin = Boolean(
    isActiveSession && currentRole?.isSystem && currentRole.code === 'super_admin'
  );

  return {
    currentUser,
    currentRole,
    users,
    roles,
    isAuthenticated,
    isUserActive,
    isRoleActive,
    isActiveSession,
    isSuperAdmin,
    switchDemoUser,
  };
}

export function usePermissions() {
  const { currentUser, currentRole, isActiveSession, isSuperAdmin } = useAuth();

  const effectivePermissions = useMemo(() => {
    if (!isActiveSession || !currentUser || !currentRole) return [];
    return resolveEffectivePermissions(currentRole);
  }, [isActiveSession, currentUser, currentRole]);

  const hasPermission = (permissionKey: string) =>
    checkOne(effectivePermissions, permissionKey, isSuperAdmin);

  const hasAnyPermission = (permissionKeys: string[]) =>
    checkAny(effectivePermissions, permissionKeys, isSuperAdmin);

  const hasAllPermissions = (permissionKeys: string[]) =>
    checkAll(effectivePermissions, permissionKeys, isSuperAdmin);

  const canAccessModule = (moduleId: string) =>
    hasPermission(`${moduleId}.view`);

  const firstAuthorizedRoute = useMemo(
    () => getFirstAuthorizedRoute(effectivePermissions, isSuperAdmin),
    [effectivePermissions, isSuperAdmin]
  );

  return {
    permissions: effectivePermissions,
    isSuperAdmin,
    isActiveSession,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccessModule,
    firstAuthorizedRoute,
  };
}
