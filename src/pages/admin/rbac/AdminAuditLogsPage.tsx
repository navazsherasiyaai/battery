import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Can } from '@/src/rbac/guards';
import { useAuditLogsQuery } from '@/src/services/api/rbacApi';
import { RbacAuditLog } from '@/src/types/rbac';
import { formatDateTime } from '@/src/utils/formatters';

export const AdminAuditLogsPage: React.FC = () => {
  const { data: logs = [] } = useAuditLogsQuery();

  const [search, setSearch] = useState('');
  const [targetFilter, setTargetFilter] = useState<'all' | 'role' | 'user'>('all');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<RbacAuditLog | null>(null);

  const pageSize = 12;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((log) => {
      if (targetFilter !== 'all' && log.targetType !== targetFilter) return false;
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (
        q &&
        !log.performedBy.toLowerCase().includes(q) &&
        !log.targetName.toLowerCase().includes(q) &&
        !log.previousValue.toLowerCase().includes(q) &&
        !log.newValue.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [logs, targetFilter, actionFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleExportCsv = () => {
    const headers = ['Timestamp', 'Performed By', 'Action', 'Target Type', 'Target', 'Previous Value', 'New Value'];
    const rows = filtered.map((l) => [
      l.timestamp,
      l.performedBy,
      l.action,
      l.targetType,
      l.targetName,
      l.previousValue,
      l.newValue,
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Voltora-RBAC-Audit-Logs.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported RBAC audit history CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">RBAC Role & Permission Audit Log</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Chronological trail of role creations, permission edits, status changes, and user role assignments.
          </p>
        </div>

        <Can permission="roles.audit_logs.export">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" /> Export Audit CSV
          </button>
        </Can>
      </div>

      <div className="bg-brand-50 border border-brand-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-brand-900">
        <ShieldAlert className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
        <span>
          <strong>Demonstration Mode:</strong> These audit entries are stored in browser localStorage for preview. Production audit trails must be generated and tamper-protected on the backend server.
        </span>
      </div>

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
                placeholder="Search actor, target, or change details..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-600"
              />
            </div>

            <select
              value={targetFilter}
              onChange={(e) => {
                setTargetFilter(e.target.value as 'all' | 'role' | 'user');
                setPage(1);
              }}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Targets</option>
              <option value="role">Roles Only</option>
              <option value="user">Users Only</option>
            </select>

            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Actions</option>
              <option value="role_created">Role Created</option>
              <option value="role_updated">Role Updated</option>
              <option value="permissions_updated">Permissions Updated</option>
              <option value="role_duplicated">Role Duplicated</option>
              <option value="role_status_changed">Role Status Changed</option>
              <option value="role_deleted">Role Deleted</option>
              <option value="user_created">User Created</option>
              <option value="user_updated">User Updated</option>
              <option value="user_role_assigned">User Role Assigned</option>
              <option value="user_status_changed">User Status Changed</option>
            </select>
          </div>

          <span className="text-xs text-slate-500 tabular-nums">{filtered.length} entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Date & Time</th>
                <th className="px-4 py-3 font-semibold">Performed By</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Target Role / User</th>
                <th className="px-4 py-3 font-semibold">Previous Value</th>
                <th className="px-4 py-3 font-semibold">New Value</th>
                <th className="px-4 py-3 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-500">
                    No matching audit entries found.
                  </td>
                </tr>
              ) : (
                pageRows.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td data-label="Date & Time" className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td data-label="Performed By" className="px-4 py-3 font-semibold text-slate-900">{log.performedBy}</td>
                    <td data-label="Action" className="px-4 py-3 font-mono text-brand-600">
                      {log.action.replace(/_/g, ' ')}
                    </td>
                    <td data-label="Target Role / User" className="px-4 py-3">
                      <span className="font-semibold text-slate-900">{log.targetName}</span>
                      <span className="text-[11px] text-slate-500 ml-1.5 uppercase">
                        ({log.targetType})
                      </span>
                    </td>
                    <td data-label="Previous Value" className="px-4 py-3 text-slate-600 max-w-[200px] truncate">
                      {log.previousValue}
                    </td>
                    <td data-label="New Value" className="px-4 py-3 text-slate-900 max-w-[220px] truncate">
                      {log.newValue}
                    </td>
                    <td data-label="Details" className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(log)}
                        className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                        title="Inspect Change Detail"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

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

      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="text-[11px] font-mono uppercase text-brand-600 font-bold">
                  Audit Event Detail
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {selectedLog.action.replace(/_/g, ' ')} — {selectedLog.targetName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Performed By</span>
                <strong className="text-slate-900">{selectedLog.performedBy}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Timestamp</span>
                <strong className="text-slate-900">{formatDateTime(selectedLog.timestamp)}</strong>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Previous Value</div>
                <div className="text-slate-800">{selectedLog.previousValue}</div>
              </div>
              <div className="bg-brand-50/60 border border-brand-200 rounded-xl p-3 space-y-1">
                <div className="text-[11px] font-bold text-brand-700 uppercase">New Value</div>
                <div className="text-slate-900 font-medium">{selectedLog.newValue}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
