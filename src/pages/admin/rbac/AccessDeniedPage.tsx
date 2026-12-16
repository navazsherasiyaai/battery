import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldAlert, UserX } from 'lucide-react';
import { useAuth, usePermissions } from '@/src/rbac/hooks';

interface AccessDeniedPageProps {
  mode?: 'forbidden' | 'no_access' | 'deactivated';
  requiredPermission?: string;
}

export const AccessDeniedPage: React.FC<AccessDeniedPageProps> = ({
  mode = 'forbidden',
  requiredPermission,
}) => {
  const { currentUser, currentRole, isUserActive, isRoleActive } = useAuth();
  const { firstAuthorizedRoute } = usePermissions();

  const effectiveMode = !isUserActive || !isRoleActive ? 'deactivated' : mode;

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-8 text-center space-y-4">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${
            effectiveMode === 'deactivated'
              ? 'bg-red-50 text-red-600'
              : 'bg-amber-50 text-amber-600'
          }`}
        >
          {effectiveMode === 'deactivated' ? (
            <UserX className="w-6 h-6" />
          ) : effectiveMode === 'no_access' ? (
            <Lock className="w-6 h-6" />
          ) : (
            <ShieldAlert className="w-6 h-6" />
          )}
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
            {effectiveMode === 'deactivated'
              ? 'Account or Role Inactive'
              : effectiveMode === 'no_access'
                ? '403 · No Modules Assigned'
                : '403 · Access Denied'}
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {effectiveMode === 'deactivated'
              ? !isUserActive
                ? 'Your User Account Is Deactivated'
                : 'Your Assigned Role Is Inactive'
              : effectiveMode === 'no_access'
                ? 'No Access Permissions Assigned'
                : 'You Do Not Have Permission to View This Page'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {effectiveMode === 'deactivated' ? (
              <>
                The active user <strong>{currentUser?.fullName}</strong> ({currentRole?.name || 'No Role'}) cannot access administrative modules while their account or assigned role is inactive. Switch to an active demonstration user from the sidebar switcher.
              </>
            ) : effectiveMode === 'no_access' ? (
              <>
                <strong>{currentUser?.fullName}</strong> ({currentRole?.name}) currently has no enabled module permissions. Contact a Super Admin or switch demo user in the left sidebar.
              </>
            ) : (
              <>
                <strong>{currentUser?.fullName}</strong> ({currentRole?.name}) lacks the required permission
                {requiredPermission ? (
                  <>
                    {' '}
                    (<span className="font-mono text-slate-800">{requiredPermission}</span>)
                  </>
                ) : null}{' '}
                to open this route.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {effectiveMode !== 'deactivated' && firstAuthorizedRoute && (
            <Link
              to={firstAuthorizedRoute}
              className="px-4 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold hover:bg-slate-800"
            >
              Go to Authorized Module
            </Link>
          )}
          <Link
            to="/"
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Return to Public Storefront
          </Link>
        </div>
      </div>
    </div>
  );
};
