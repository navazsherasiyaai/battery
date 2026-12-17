import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Eye,
  KeyRound,
  Plus,
  Power,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { PermissionMatrix } from '@/src/components/rbac/PermissionMatrix';
import { Can } from '@/src/rbac/guards';
import { useAuth } from '@/src/rbac/hooks';
import { resolveEffectivePermissions, SUPER_ADMIN_ROLE_ID } from '@/src/rbac/permissions';
import { useInvalidateRbacQueries, useRolesQuery, useUsersQuery } from '@/src/services/api/rbacApi';
import { useRbacStore } from '@/src/stores/useRbacStore';
import { AdminUser, AdminUserStatus } from '@/src/types/rbac';
import { formatDate } from '@/src/utils/formatters';

export const AdminUsersPage: React.FC = () => {
  const { currentUser, isSuperAdmin, switchDemoUser } = useAuth();
  const { data: users = [] } = useUsersQuery();
  const { data: roles = [] } = useRolesQuery();
  const invalidate = useInvalidateRbacQueries();

  const createUser = useRbacStore((s) => s.createUser);
  const updateUser = useRbacStore((s) => s.updateUser);
  const setUserStatus = useRbacStore((s) => s.setUserStatus);
  const initiatePasswordReset = useRbacStore((s) => s.initiatePasswordReset);
  const deleteUser = useRbacStore((s) => s.deleteUser);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [previewUser, setPreviewUser] = useState<AdminUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  // User form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [department, setDepartment] = useState('Operations');
  const [organization, setOrganization] = useState<'Bombay Batteries' | 'Genmax IT Solution'>(
    'Bombay Batteries'
  );
  const [roleId, setRoleId] = useState('');
  const [status, setStatus] = useState<AdminUserStatus>('active');
  // Transient memory-only password inputs (never persisted to localStorage)
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');

  const assignableRoles = useMemo(() => {
    return roles.filter((r) => {
      if (r.status !== 'active') return false;
      if (r.id === SUPER_ADMIN_ROLE_ID && !isSuperAdmin) return false;
      return true;
    });
  }, [roles, isSuperAdmin]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.roleId !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (
        q &&
        !u.fullName.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.username.toLowerCase().includes(q) &&
        !u.department.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [users, roleFilter, statusFilter, search]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setUsername('');
    setDepartment('Commercial Operations');
    setOrganization('Bombay Batteries');
    setRoleId(assignableRoles[0]?.id || '');
    setStatus('active');
    setPassword('');
    setConfirmPassword('');
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (u: AdminUser) => {
    setEditingUser(u);
    setFullName(u.fullName);
    setEmail(u.email);
    setPhone(u.phone);
    setUsername(u.username);
    setDepartment(u.department);
    setOrganization(u.organization);
    setRoleId(u.roleId);
    setStatus(u.status);
    setPassword('');
    setConfirmPassword('');
    setFormError('');
    setFormOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (fullName.trim().length < 2) {
      setFormError('Full name is required.');
      return;
    }
    if (!email.includes('@')) {
      setFormError('Valid email address is required.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setFormError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (!roleId) {
      setFormError('Select an active role.');
      return;
    }

    if (!editingUser) {
      if (password.length < 8) {
        setFormError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Password and Confirm Password do not match.');
        return;
      }

      const res = createUser({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        username: username.trim(),
        department: department.trim(),
        organization,
        roleId,
        status,
      });

      // Immediately clear transient password fields from memory
      setPassword('');
      setConfirmPassword('');

      if (!res.ok) {
        setFormError(res.error || 'Could not create user.');
        return;
      }
      invalidate();
      toast.success(
        `Created user "${fullName.trim()}". (Demo: password validated in-memory only and not persisted.)`
      );
      setFormOpen(false);
    } else {
      const res = updateUser(editingUser.id, {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        username: username.trim(),
        department: department.trim(),
        organization,
        roleId,
        status,
      });
      if (!res.ok) {
        setFormError(res.error || 'Could not update user.');
        return;
      }
      invalidate();
      toast.success(`Updated user "${fullName.trim()}"`);
      setFormOpen(false);
    }
  };

  const handleToggleUserStatus = (u: AdminUser) => {
    const next: AdminUserStatus = u.status === 'active' ? 'inactive' : 'active';
    const res = setUserStatus(u.id, next);
    if (res.ok) {
      invalidate();
      toast.success(`${u.fullName} marked as ${next}`);
    } else {
      toast.error(res.error || 'Status update blocked.');
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const res = deleteUser(deleteTarget.id);
    if (res.ok) {
      invalidate();
      toast.success(`Removed user ${deleteTarget.fullName}`);
    } else {
      toast.error(res.error || 'Cannot delete user.');
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">User & Role Assignment Directory</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Create staff accounts, assign active dynamic roles, inspect effective permissions, and manage account status.
          </p>
        </div>

        <Can permission="users.create">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-dark text-white text-xs font-semibold hover:bg-slate-800"
          >
            <Plus className="w-4 h-4 text-brand-lime" /> Add User
          </button>
        </Can>
      </div>

      {/* Filters & Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, username, department..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-600"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Roles</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <span className="text-xs text-slate-500 tabular-nums">{filteredUsers.length} users</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Department / Org</th>
                <th className="px-4 py-3 font-semibold">Assigned Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Last Updated</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {filteredUsers.map((u) => {
                const role = roles.find((r) => r.id === u.roleId);
                const isCurrent = u.id === currentUser?.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td data-label="User" className="px-4 py-3">
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>{u.fullName}</span>
                        {isCurrent && (
                          <span className="text-[10px] font-mono text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                            CURRENT
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {u.email} · @{u.username} · {u.phone}
                      </div>
                    </td>
                    <td data-label="Department / Org" className="px-4 py-3">
                      <div className="font-medium text-slate-800">{u.department}</div>
                      <div className="text-[11px] text-slate-500">{u.organization}</div>
                    </td>
                    <td data-label="Assigned Role" className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {role?.name || 'Unassigned'}
                      </div>
                      {role && role.status === 'inactive' && (
                        <span className="text-[11px] text-red-600 font-medium">
                          Role Inactive
                        </span>
                      )}
                    </td>
                    <td data-label="Status" className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded font-semibold ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {u.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                      {u.passwordResetRequired && (
                        <div className="text-[10px] text-amber-700 mt-0.5">Reset requested</div>
                      )}
                    </td>
                    <td data-label="Last Updated" className="px-4 py-3 text-slate-500">{formatDate(u.updatedAt)}</td>
                    <td data-label="Actions" className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          title="Preview as This Demo User"
                          onClick={() => {
                            switchDemoUser(u.id);
                            invalidate();
                            toast.info(`Switched demo session to ${u.fullName} (${role?.name})`);
                          }}
                          className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 hover:text-brand-600"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="View Effective Permissions"
                          onClick={() => setPreviewUser(u)}
                          className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <Can permission="users.edit">
                          <button
                            type="button"
                            title="Edit User & Role"
                            onClick={() => openEditModal(u)}
                            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </Can>
                        <Can permission="users.edit">
                          <button
                            type="button"
                            title="Trigger Demo Password Reset Workflow"
                            onClick={() => {
                              const res = initiatePasswordReset(u.id);
                              if (res.ok) {
                                invalidate();
                                toast.success(
                                  `Demo password reset initiated for ${u.email} (no real email dispatched).`
                                );
                              }
                            }}
                            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                        </Can>
                        <Can permission="users.update_status">
                          <button
                            type="button"
                            title={u.status === 'active' ? 'Deactivate User' : 'Activate User'}
                            onClick={() => handleToggleUserStatus(u)}
                            className={`p-1.5 rounded-md hover:bg-slate-100 ${
                              u.status === 'active' ? 'text-amber-600' : 'text-emerald-700'
                            }`}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        </Can>
                        <Can permission="users.delete">
                          <button
                            type="button"
                            title="Delete User"
                            onClick={() => setDeleteTarget(u)}
                            className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </Can>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingUser ? `Edit User — ${editingUser.fullName}` : 'Add Staff User'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Priya Nair"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Username
                  </label>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="priya.nair"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@demo.voltorapower.in"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9825011299"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <input
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Organization
                  </label>
                  <select
                    value={organization}
                    onChange={(e) =>
                      setOrganization(e.target.value as 'Bombay Batteries' | 'Genmax IT Solution')
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Bombay Batteries">Bombay Batteries</option>
                    <option value="Genmax IT Solution">Genmax IT Solution</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assign Role *
                  </label>
                  <select
                    value={roleId}
                    disabled={Boolean(
                      editingUser?.roleId === SUPER_ADMIN_ROLE_ID && !isSuperAdmin
                    )}
                    onChange={(e) => setRoleId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
                  >
                    {assignableRoles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as AdminUserStatus)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                {!editingUser && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 8 characters"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Confirm Password *
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <p className="sm:col-span-2 text-[11px] text-slate-500">
                      Security note: Passwords are validated in browser memory only and are never written to localStorage.
                    </p>
                  </>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-brand-dark text-white text-xs font-bold hover:bg-slate-800"
                >
                  {editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Effective Permissions Preview Drawer */}
      {previewUser && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50">
          <div className="bg-white w-full max-w-3xl h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-[11px] font-mono uppercase text-brand-600 font-bold">
                  Effective User Permissions
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {previewUser.fullName}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Role:{' '}
                  <strong>
                    {roles.find((r) => r.id === previewUser.roleId)?.name || 'Unknown'}
                  </strong>{' '}
                  · Account Status: <strong className="uppercase">{previewUser.status}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewUser(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <PermissionMatrix
              selectedPermissions={
                previewUser.status === 'active'
                  ? resolveEffectivePermissions(
                      roles.find((r) => r.id === previewUser.roleId)
                    )
                  : []
              }
              onChange={() => {}}
              readOnly
              lockedReason={
                previewUser.status !== 'active'
                  ? 'User account is inactive, so effective permissions resolve to zero (deny-by-default).'
                  : 'Computed read-only permission set inherited from the assigned role.'
              }
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete user "${deleteTarget?.fullName}"?`}
        description="This removes the staff user from demonstration storage."
        variant="danger"
        confirmLabel="Delete User"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
