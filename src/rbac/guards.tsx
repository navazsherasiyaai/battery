import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, usePermissions } from '@/src/rbac/hooks';
import { AccessDeniedPage } from '@/src/pages/admin/rbac/AccessDeniedPage';

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { isAuthenticated, isActiveSession } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isActiveSession) {
    return <AccessDeniedPage mode="deactivated" />;
  }

  return <>{children}</>;
};

interface PermissionGuardProps {
  permission?: string;
  anyOf?: string[];
  allOf?: string[];
  redirectIfMissing?: boolean;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  anyOf,
  allOf,
  redirectIfMissing = false,
  children,
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, firstAuthorizedRoute } =
    usePermissions();

  let allowed = true;
  if (permission) allowed = allowed && hasPermission(permission);
  if (anyOf && anyOf.length) allowed = allowed && hasAnyPermission(anyOf);
  if (allOf && allOf.length) allowed = allowed && hasAllPermissions(allOf);

  if (allowed) return <>{children}</>;

  if (redirectIfMissing && firstAuthorizedRoute) {
    return <Navigate to={firstAuthorizedRoute} replace />;
  }

  if (!firstAuthorizedRoute) {
    return <AccessDeniedPage mode="no_access" requiredPermission={permission} />;
  }

  return (
    <AccessDeniedPage
      mode="forbidden"
      requiredPermission={permission || anyOf?.[0] || allOf?.[0]}
    />
  );
};

interface ProtectedRouteProps {
  permission?: string;
  anyOf?: string[];
  allOf?: string[];
  redirectIfMissing?: boolean;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  permission,
  anyOf,
  allOf,
  redirectIfMissing,
  children,
}) => {
  return (
    <AuthGuard>
      <PermissionGuard
        permission={permission}
        anyOf={anyOf}
        allOf={allOf}
        redirectIfMissing={redirectIfMissing}
      >
        {children}
      </PermissionGuard>
    </AuthGuard>
  );
};

interface CanProps {
  permission?: string;
  anyOf?: string[];
  allOf?: string[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const Can: React.FC<CanProps> = ({
  permission,
  anyOf,
  allOf,
  fallback = null,
  children,
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();

  let allowed = true;
  if (permission) allowed = allowed && hasPermission(permission);
  if (anyOf && anyOf.length) allowed = allowed && hasAnyPermission(anyOf);
  if (allOf && allOf.length) allowed = allowed && hasAllPermissions(allOf);

  return allowed ? <>{children}</> : <>{fallback}</>;
};
