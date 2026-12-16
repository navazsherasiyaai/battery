export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'export'
  | 'import'
  | 'download'
  | 'print'
  | 'approve'
  | 'reject'
  | 'assign'
  | 'publish'
  | 'cancel'
  | 'refund'
  | 'update_status'
  | 'assign_role'
  | 'manage_permissions'
  | 'duplicate';

export interface SubmoduleDefinition {
  id: string;
  name: string;
  description: string;
  route?: string;
  supportedActions: PermissionAction[];
}

export interface ModuleDefinition {
  id: string;
  name: string;
  description: string;
  group:
    | 'Overview'
    | 'Catalogue'
    | 'Operations'
    | 'Production & Files'
    | 'WhatsApp Commerce'
    | 'CRM'
    | 'Growth & Content'
    | 'Genmax Services'
    | 'Access & System';
  route: string;
  iconName: string;
  supportedActions: PermissionAction[];
  submodules: SubmoduleDefinition[];
}

export type RoleStatus = 'active' | 'inactive';

export interface Role {
  id: string;
  name: string;
  code: string;
  description: string;
  status: RoleStatus;
  isSystem: boolean;
  permissions: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type AdminUserStatus = 'active' | 'inactive';

/**
 * Non-sensitive demonstration user record.
 * Passwords and secrets must NEVER be persisted in this interface or localStorage.
 */
export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  username: string;
  department: string;
  organization: 'Bombay Batteries' | 'Genmax IT Solution';
  roleId: string;
  status: AdminUserStatus;
  passwordResetRequired?: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type RbacAuditAction =
  | 'role_created'
  | 'role_updated'
  | 'role_duplicated'
  | 'role_status_changed'
  | 'role_deleted'
  | 'permissions_updated'
  | 'user_created'
  | 'user_updated'
  | 'user_role_assigned'
  | 'user_status_changed'
  | 'user_password_reset_initiated'
  | 'user_deleted';

export interface RbacAuditLog {
  id: string;
  performedBy: string;
  performedByUserId: string;
  action: RbacAuditAction;
  targetType: 'role' | 'user';
  targetId: string;
  targetName: string;
  previousValue: string;
  newValue: string;
  timestamp: string;
}
