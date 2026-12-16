import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, Save } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { PermissionMatrix } from '@/src/components/rbac/PermissionMatrix';
import { getAllRegisteredPermissionKeys } from '@/src/rbac/moduleRegistry';
import { useInvalidateRbacQueries } from '@/src/services/api/rbacApi';
import { useRbacStore } from '@/src/stores/useRbacStore';
import { RoleStatus } from '@/src/types/rbac';
import { slugify } from '@/src/utils/formatters';

export const AdminRoleFormPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const invalidate = useInvalidateRbacQueries();

  const roles = useRbacStore((s) => s.roles);
  const createRole = useRbacStore((s) => s.createRole);
  const updateRole = useRbacStore((s) => s.updateRole);

  const existingRole = id ? roles.find((r) => r.id === id) : undefined;
  const isEdit = Boolean(existingRole);
  const isPermissionsOnly = location.pathname.endsWith('/permissions');
  const isProtectedSystem = Boolean(existingRole?.isSystem);

  const allKeys = useMemo(() => getAllRegisteredPermissionKeys(), []);

  const [name, setName] = useState(existingRole?.name || '');
  const [code, setCode] = useState(existingRole?.code || '');
  const [codeManuallyEdited, setCodeManuallyEdited] = useState(isEdit);
  const [description, setDescription] = useState(existingRole?.description || '');
  const [status, setStatus] = useState<RoleStatus>(existingRole?.status || 'active');
  const [permissions, setPermissions] = useState<string[]>(
    existingRole
      ? existingRole.isSystem
        ? allKeys
        : existingRole.permissions
      : ['dashboard.view']
  );

  const [nameError, setNameError] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  useEffect(() => {
    if (!isEdit && !codeManuallyEdited) {
      setCode(slugify(name).replace(/-/g, '_'));
    }
  }, [name, isEdit, codeManuallyEdited]);

  const validate = (): boolean => {
    const clean = name.trim();
    if (clean.length < 2) {
      setNameError('Role name must be at least 2 characters.');
      return false;
    }
    const duplicate = roles.some(
      (r) => r.id !== existingRole?.id && r.name.toLowerCase() === clean.toLowerCase()
    );
    if (duplicate) {
      setNameError(`A role named "${clean}" already exists.`);
      return false;
    }
    setNameError('');
    return true;
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the validation errors before saving.');
      return;
    }

    if (isEdit && existingRole) {
      const res = updateRole(
        existingRole.id,
        isProtectedSystem
          ? { name, description }
          : { name, description, status, permissions }
      );
      if (!res.ok) {
        toast.error(res.error || 'Could not update role.');
        return;
      }
      invalidate();
      toast.success(`Saved changes to "${name}"`);
      navigate('/admin/roles');
    } else {
      const res = createRole({
        name,
        code,
        description,
        status,
        permissions,
      });
      if (!res.ok) {
        toast.error(res.error || 'Could not create role.');
        return;
      }
      invalidate();
      toast.success(`Created role "${res.role?.name}"`);
      navigate('/admin/roles');
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      setCancelConfirmOpen(true);
    } else {
      navigate('/admin/roles');
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="p-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {isEdit
                ? isPermissionsOnly
                  ? `Manage Permissions — ${existingRole?.name}`
                  : `Edit Role — ${existingRole?.name}`
                : 'Create Custom Role'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure module visibility, submodule actions, and deny-by-default permissions.
            </p>
          </div>
        </div>
      </div>

      {isProtectedSystem && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 text-xs text-amber-900">
          <Lock className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            <strong>Protected System Role:</strong> Super Admin status and full permission set are locked to prevent accidental lockout. Only display name or description can be refined.
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Role Identity & Status
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Role Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setIsDirty(true);
                  if (nameError) setNameError('');
                }}
                placeholder="e.g. Regional Sales Manager"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-brand-600"
              />
              {nameError && <p className="text-xs text-red-600 mt-1">{nameError}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Role Code (Auto-generated Identifier)
              </label>
              <input
                type="text"
                value={code}
                disabled={isEdit}
                onChange={(e) => {
                  setCodeManuallyEdited(true);
                  setCode(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'));
                  setIsDirty(true);
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono bg-slate-50 disabled:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                disabled={isProtectedSystem}
                onChange={(e) => {
                  setStatus(e.target.value as RoleStatus);
                  setIsDirty(true);
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive (Suspends role access)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setIsDirty(true);
              }}
              placeholder="Summarize responsibilities and scope for this role..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              Module & Submodule Permission Matrix
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Selecting any action automatically enables required View permission. Unchecking View revokes dependent module actions.
            </p>
          </div>

          <PermissionMatrix
            selectedPermissions={permissions}
            onChange={(next) => {
              setPermissions(next);
              setIsDirty(true);
            }}
            readOnly={isProtectedSystem}
            lockedReason={
              isProtectedSystem
                ? 'Super Admin permissions are system-protected and cannot be restricted.'
                : undefined
            }
          />
        </section>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 sticky bottom-4 shadow-lg">
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/roles"
              className="hidden sm:inline-block text-xs text-slate-500 hover:text-slate-800 mr-2"
            >
              {permissions.length} permission(s) selected
            </Link>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-brand-dark text-white text-xs font-bold hover:bg-slate-800"
            >
              {isEdit ? (
                <>
                  <Save className="w-4 h-4 text-brand-lime" /> Save Changes
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-brand-lime" /> Save Role
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={cancelConfirmOpen}
        title="Discard unsaved role changes?"
        description="You have unsaved changes to this role or its permissions. Leave without saving?"
        variant="danger"
        confirmLabel="Discard Changes"
        onConfirm={() => navigate('/admin/roles')}
        onCancel={() => setCancelConfirmOpen(false)}
      />
    </div>
  );
};
