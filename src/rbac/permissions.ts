import { Role } from '@/src/types/rbac';
import { getAllRegisteredPermissionKeys, MODULE_REGISTRY } from './moduleRegistry';

export const SUPER_ADMIN_ROLE_ID = 'role-super-admin';

/**
 * Computes the effective permission set for a given role.
 * Deny-by-default: inactive or missing roles receive zero permissions.
 * Protected Super Admin role always receives full unrestricted registry permissions.
 */
export function resolveEffectivePermissions(role: Role | undefined | null): string[] {
  if (!role || role.status !== 'active') return [];
  if (role.isSystem && role.code === 'super_admin') {
    return getAllRegisteredPermissionKeys();
  }
  return Array.from(new Set(role.permissions));
}

export function hasPermission(effectivePermissions: string[], permissionKey: string, isSuperAdmin = false): boolean {
  if (isSuperAdmin) return true;
  return effectivePermissions.includes(permissionKey);
}

export function hasAnyPermission(
  effectivePermissions: string[],
  permissionKeys: string[],
  isSuperAdmin = false
): boolean {
  if (isSuperAdmin) return true;
  if (!permissionKeys.length) return true;
  return permissionKeys.some((k) => effectivePermissions.includes(k));
}

export function hasAllPermissions(
  effectivePermissions: string[],
  permissionKeys: string[],
  isSuperAdmin = false
): boolean {
  if (isSuperAdmin) return true;
  return permissionKeys.every((k) => effectivePermissions.includes(k));
}

/**
 * Returns the first administrative route for which the current user has `<module>.view`,
 * or null if no administrative module is authorized.
 */
export function getFirstAuthorizedRoute(effectivePermissions: string[], isSuperAdmin = false): string | null {
  if (isSuperAdmin) return '/admin';
  for (const mod of MODULE_REGISTRY) {
    if (effectivePermissions.includes(`${mod.id}.view`)) {
      return mod.route;
    }
  }
  return null;
}

/**
 * Applies view-dependency enforcement on permission toggles:
 * - Enabling any non-view action on a module auto-enables `<module>.view`.
 * - Enabling any action on a submodule auto-enables `<module>.<subId>.view` and `<module>.view`.
 * - Disabling `<module>.view` strips all `<module>.*` permissions.
 * - Disabling `<module>.<subId>.view` strips all `<module>.<subId>.*` permissions.
 */
export function togglePermissionWithDependencies(
  currentPermissions: string[],
  permissionKey: string,
  checked: boolean
): string[] {
  const set = new Set(currentPermissions);
  const parts = permissionKey.split('.');
  const modId = parts[0];

  if (checked) {
    set.add(permissionKey);
    if (parts.length === 2 && parts[1] !== 'view') {
      set.add(`${modId}.view`);
    } else if (parts.length === 3) {
      const subId = parts[1];
      set.add(`${modId}.view`);
      if (parts[2] !== 'view') {
        set.add(`${modId}.${subId}.view`);
      }
    }
  } else {
    set.delete(permissionKey);
    if (parts.length === 2 && parts[1] === 'view') {
      // Remove all module and submodule permissions for this module
      for (const key of Array.from(set)) {
        if (key === modId || key.startsWith(`${modId}.`)) {
          set.delete(key);
        }
      }
    } else if (parts.length === 3 && parts[2] === 'view') {
      const subId = parts[1];
      for (const key of Array.from(set)) {
        if (key.startsWith(`${modId}.${subId}.`)) {
          set.delete(key);
        }
      }
    }
  }

  return Array.from(set);
}
