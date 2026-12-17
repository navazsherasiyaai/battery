import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Eye,
  KeyRound,
  Lock,
  Plus,
  Power,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { PermissionMatrix } from '@/src/components/rbac/PermissionMatrix';
import { Can } from '@/src/rbac/guards';
import { getAllRegisteredPermissionKeys, MODULE_REGISTRY } from '@/src/rbac/moduleRegistry';
import { resolveEffectivePermissions } from '@/src/rbac/permissions';
import { useRolesQuery, useUsersQuery, useInvalidateRbacQueries } from '@/src/services/api/rbacApi';
import { useRbacStore } from '@/src/stores/useRbacStore';
import { Role } from '@/src/types/rbac';
import { formatDate } from '@/src/utils/formatters';

type SortField = 'name' | 'users' | 'modules' | 'permissions' | 'createdAt' | 'updatedAt';

export const AdminRolesPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: roles = [], isLoading, isError, refetch } = useRolesQuery();
  const { data: users = [] } = useUsersQuery();
  const invalidate = useInvalidateRbacQueries();

  const duplicateRole = useRbacStore((s) => s.duplicateRole);
  const setRoleStatus = useRbacStore((s) => s.setRoleStatus);
  const deleteRole = useRbacStore((s) => s.deleteRole);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [simulateLoading, setSimulateLoading] = useState(false);
  const [simulateError, setSimulateError] = useState(false);
  const [drawerRole, setDrawerRole] = useState<Role | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);

  const allKeys = useMemo(() => getAllRegisteredPermissionKeys(), []);

  const enrichedRoles = useMemo(() => {
    return roles.map((role) => {
      const effectivePerms =
        role.isSystem && role.code === 'super_admin' ? allKeys : role.permissions;
      const assignedUsersCount = users.filter((u) => u.roleId === role.id).length;
      const allowedModulesCount = MODULE_REGISTRY.filter((m) =>
        effectivePerms.includes(`${m.id}.view`)
      ).length;
      return {
        ...role,
        effectivePerms,
        assignedUsersCount,
        allowedModulesCount,
        permissionsCount: effectivePerms.length,
      };
    });
  }, [roles, users, allKeys]);

  const metrics = useMemo(() => {
    return {
      totalRoles: roles.length,
      activeRoles: roles.filter((r) => r.status === 'active').length,
      inactiveRoles: roles.filter((r) => r.status === 'inactive').length,
      assignedUsers: users.filter((u) => roles.some((r) => r.id === u.roleId)).length,
    };
  }, [roles, users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = enrichedRoles.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (
        q &&
        !r.name.toLowerCase().includes(q) &&
        !r.code.toLowerCase().includes(q) &&
        !r.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      let va: string | number = a.name;
      let vb: string | number = b.name;
      if (sortField === 'users') {
        va = a.assignedUsersCount;
        vb = b.assignedUsersCount;
      } else if (sortField === 'modules') {
        va = a.allowedModulesCount;
        vb = b.allowedModulesCount;
      } else if (sortField === 'permissions') {
        va = a.permissionsCount;
        vb = b.permissionsCount;
      } else if (sortField === 'createdAt') {
        va = a.createdAt;
        vb = b.createdAt;
      } else if (sortField === 'updatedAt') {
        va = a.updatedAt;
        vb = b.updatedAt;
      }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [enrichedRoles, search, statusFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleDuplicate = (role: Role) => {
    const res = duplicateRole(role.id);
    if (res.ok && res.role) {
      invalidate();
      toast.success(`Duplicated "${role.name}" into "${res.role.name}"`);
    } else {
      toast.error(res.error || 'Could not duplicate role.');
    }
  };

  const handleToggleStatus = (role: Role) => {
    const next = role.status === 'active' ? 'inactive' : 'active';
    const res = setRoleStatus(role.id, next);
    if (res.ok) {
      invalidate();
      toast.success(`Role "${role.name}" marked as ${next}`);
    } else {
      toast.error(res.error || 'Cannot modify role status.');
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const res = deleteRole(deleteTarget.id);
    if (res.ok) {
      invalidate();
      toast.success(`Deleted role "${deleteTarget.name}"`);
      setDeleteTarget(null);
    } else {
      toast.error(res.error || 'Cannot delete role.');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Roles & Permissions Management</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Create unlimited custom roles, configure granular module & action permissions, and audit access assignments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSimulateLoading(true);
              setTimeout(() => setSimulateLoading(false), 500);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${simulateLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Can permission="roles.audit_logs.view">
            <Link
              to="/admin/audit-logs"
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Audit History
            </Link>
          </Can>
          <Can permission="roles.create">
            <Link
              to="/admin/roles/add"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold hover:bg-slate-800"
            >
              <Plus className="w-4 h-4 text-brand-lime" />
              Add Role
            </Link>
          </Can>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total Roles</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{metrics.totalRoles}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Including protected Super Admin</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Active Roles</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{metrics.activeRoles}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Available for user assignment</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Inactive Roles</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">{metrics.inactiveRoles}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Assigned access suspended</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Assigned Users</div>
          <div className="text-2xl font-extrabold text-brand-600 mt-1">{metrics.assignedUsers}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Staff mapped to dynamic roles</div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search roles by name, code, description..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-600"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | 'active' | 'inactive');
                setPage(1);
              }}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>

          <div className="text-xs text-slate-500 tabular-nums">{filtered.length} roles</div>
        </div>

        {/* Loading Skeleton */}
        {isLoading || simulateLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : isError || simulateError ? (
          <div className="p-10 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-red-600 mx-auto" />
            <div className="text-sm font-bold text-slate-900">Failed to load roles</div>
            <button
              type="button"
              onClick={() => {
                setSimulateError(false);
                refetch();
              }}
              className="px-4 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : pageRows.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <ShieldCheck className="w-9 h-9 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-900">No roles found</div>
            <p className="text-xs text-slate-500">
              Try clearing your search filter or create a new custom role.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">
                    <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 hover:text-slate-900">
                      Role Name <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">
                    <button type="button" onClick={() => toggleSort('users')} className="inline-flex items-center gap-1 hover:text-slate-900">
                      Users <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    <button type="button" onClick={() => toggleSort('modules')} className="inline-flex items-center gap-1 hover:text-slate-900">
                      Modules <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    <button type="button" onClick={() => toggleSort('permissions')} className="inline-flex items-center gap-1 hover:text-slate-900">
                      Permissions <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Created By</th>
                  <th className="px-4 py-3 font-semibold">
                    <button type="button" onClick={() => toggleSort('createdAt')} className="inline-flex items-center gap-1 hover:text-slate-900">
                      Created <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    <button type="button" onClick={() => toggleSort('updatedAt')} className="inline-flex items-center gap-1 hover:text-slate-900">
                      Updated <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {pageRows.map((role) => (
                  <tr key={role.id} className="hover:bg-slate-50/70">
                    <td data-label="Role Name" className="px-4 py-3">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        {role.isSystem && <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                        <span>{role.name}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">{role.code}</div>
                    </td>
                    <td data-label="Description" className="px-4 py-3 max-w-[240px]">
                      <p className="text-slate-600 line-clamp-2">{role.description || '—'}</p>
                    </td>
                    <td data-label="Users" className="px-4 py-3 font-semibold text-slate-800">
                      {role.assignedUsersCount}
                    </td>
                    <td data-label="Modules" className="px-4 py-3 font-semibold text-slate-800">
                      {role.allowedModulesCount} / {MODULE_REGISTRY.length}
                    </td>
                    <td data-label="Permissions" className="px-4 py-3 font-semibold text-brand-600">
                      {role.permissionsCount}
                    </td>
                    <td data-label="Status" className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded font-semibold ${
                          role.status === 'active'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {role.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td data-label="Created By" className="px-4 py-3 text-slate-600">{role.createdBy}</td>
                    <td data-label="Created" className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {formatDate(role.createdAt)}
                    </td>
                    <td data-label="Updated" className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {formatDate(role.updatedAt)}
                    </td>
                    <td data-label="Actions" className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          title="View Role & Permission Preview"
                          onClick={() => setDrawerRole(role)}
                          className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <Can permission="roles.edit">
                          <button
                            type="button"
                            title="Edit Role"
                            onClick={() => navigate(`/admin/roles/edit/${role.id}`)}
                            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </Can>
                        <Can permission="roles.manage_permissions">
                          <button
                            type="button"
                            title="Manage Permissions"
                            onClick={() => navigate(`/admin/roles/${role.id}/permissions`)}
                            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 hover:text-brand-600"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                        </Can>
                        <Can permission="roles.duplicate">
                          <button
                            type="button"
                            title="Duplicate Role"
                            onClick={() => handleDuplicate(role)}
                            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </Can>
                        {!role.isSystem && (
                          <>
                            <Can permission="roles.update_status">
                              <button
                                type="button"
                                title={role.status === 'active' ? 'Deactivate Role' : 'Activate Role'}
                                onClick={() => handleToggleStatus(role)}
                                className={`p-1.5 rounded-md hover:bg-slate-100 ${
                                  role.status === 'active' ? 'text-amber-600' : 'text-emerald-700'
                                }`}
                              >
                                <Power className="w-4 h-4" />
                              </button>
                            </Can>
                            <Can permission="roles.delete">
                              <button
                                type="button"
                                title="Delete Role"
                                onClick={() => {
                                  if (role.assignedUsersCount > 0) {
                                    toast.error(
                                      `Cannot delete "${role.name}" while ${role.assignedUsersCount} user(s) are assigned. Reassign those users first.`
                                    );
                                    return;
                                  }
                                  setDeleteTarget(role);
                                }}
                                className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </Can>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span className="tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Role Details & Permission Preview Slide-over Drawer */}
      {drawerRole && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50">
          <div className="bg-white w-full max-w-3xl h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-[11px] font-mono uppercase text-brand-600 font-bold">
                  Role Details & Permission Preview
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2 mt-0.5">
                  {drawerRole.isSystem && <Lock className="w-4 h-4 text-amber-600" />}
                  {drawerRole.name}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Code: <span className="font-mono">{drawerRole.code}</span> · Status:{' '}
                  <strong className="uppercase">{drawerRole.status}</strong> · Created by{' '}
                  {drawerRole.createdBy}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerRole(null)}
                aria-label="Close drawer"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {drawerRole.description && (
              <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4">
                {drawerRole.description}
              </p>
            )}

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700 uppercase">
                Assigned Users ({users.filter((u) => u.roleId === drawerRole.id).length})
              </div>
              <div className="flex flex-wrap gap-2">
                {users
                  .filter((u) => u.roleId === drawerRole.id)
                  .map((u) => (
                    <div
                      key={u.id}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs"
                    >
                      <span className="font-semibold text-slate-900">{u.fullName}</span>
                      <span className="text-slate-500 ml-1.5">({u.email})</span>
                    </div>
                  ))}
                {users.filter((u) => u.roleId === drawerRole.id).length === 0 && (
                  <span className="text-xs text-slate-500">No users currently assigned to this role.</span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700 uppercase">Permission Matrix Preview</div>
              <PermissionMatrix
                selectedPermissions={resolveEffectivePermissions({
                  ...drawerRole,
                  status: 'active',
                })}
                onChange={() => {}}
                readOnly
                lockedReason={
                  drawerRole.isSystem
                    ? 'Protected Super Admin role holds full unrestricted system permissions.'
                    : 'Read-only preview. Click Manage Permissions to modify.'
                }
              />
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setDrawerRole(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Close
              </button>
              <Can permission="roles.manage_permissions">
                {!drawerRole.isSystem && (
                  <button
                    type="button"
                    onClick={() => {
                      const id = drawerRole.id;
                      setDrawerRole(null);
                      navigate(`/admin/roles/${id}/permissions`);
                    }}
                    className="px-4 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold"
                  >
                    Edit Permissions
                  </button>
                )}
              </Can>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete role "${deleteTarget?.name}"?`}
        description="This permanently removes the custom role definition from demonstration storage."
        variant="danger"
        confirmLabel="Delete Role"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
