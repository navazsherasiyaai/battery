import { BrandLogo } from '@/src/components/common/BrandLogo';
import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Eye,
  FileCheck2,
  FolderOpen,
  Kanban,
  LayoutList,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { OrderFileRecord, ProductionJob } from '@/src/types/ecosystem';
import { ProductionStage } from '@/src/types';
import { formatDate, formatFileSize } from '@/src/utils/formatters';
import {
  downloadVaultFile,
  resolveFileObjectUrl,
  saveFileBlob,
} from '@/src/utils/fileBlobDb';

const STAGE_LABEL: Record<ProductionStage, string> = {
  order_placed: 'Order Placed',
  processing: 'Processing',
  review: 'In Review',
  approved: 'Approved',
  dispatched: 'Dispatched',
};

const STAGE_CLASS: Record<ProductionStage, string> = {
  order_placed: 'bg-slate-100 text-slate-700',
  processing: 'bg-brand-50 text-brand-700',
  review: 'bg-amber-50 text-amber-800',
  approved: 'bg-emerald-50 text-emerald-700',
  dispatched: 'bg-brand-50 text-brand-700',
};

/* 1. Editor Login Page */
export const EditorLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const editors = useEcosystemStore((s) => s.editors);
  const activeEditorId = useEcosystemStore((s) => s.activeEditorId);
  const setActiveEditor = useEcosystemStore((s) => s.setActiveEditor);

  const [selectedId, setSelectedId] = useState(activeEditorId || editors[0]?.id || 'usr-editor-1');
  const [passcode, setPasscode] = useState('EditorDemo@2026');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode !== 'EditorDemo@2026') return toast.error('Invalid demo passcode');
    sessionStorage.setItem('editorSession', selectedId);
    setActiveEditor(selectedId);
    const ed = editors.find((item) => item.id === selectedId);
    toast.success(`Signed into Editor Portal as ${ed?.name || 'Editor'} (Demo)`);
    navigate('/editor/dashboard');
  };

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col gap-4 items-center justify-center p-4">
      <Link to="/"><BrandLogo /></Link>
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xl space-y-6">
        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
            Bombay Batteries · Production Workspace
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Editor Portal Sign In</h1>
          <p className="text-xs text-slate-500">
            Dedicated scoped workspace for production specialists. Only assigned jobs and project files are accessible.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Demo Editor Account
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
            >
              {editors.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.name} — {ed.specialization}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Demo Passcode
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-brand-dark text-white text-sm font-bold hover:bg-slate-800"
          >
            Enter Editor Workspace (Demo)
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
          <Link to="/" className="hover:text-brand-600 font-medium">
            ← Back to Storefront
          </Link>
          <Link to="/admin" className="hover:text-brand-600 font-medium">
            Admin Console →
          </Link>
        </div>
      </div>
    </div>
  );
};

/* 2. Editor Dashboard */
export const EditorDashboardPage: React.FC = () => {
  const editors = useEcosystemStore((s) => s.editors);
  const activeEditorId = useEcosystemStore((s) => s.activeEditorId);
  const productionJobs = useEcosystemStore((s) => s.productionJobs);
  const editorTasks = useEcosystemStore((s) => s.editorTasks);

  const activeEditor = useMemo(
    () => editors.find((e) => e.id === activeEditorId) || editors[0],
    [editors, activeEditorId]
  );

  const myJobs = useMemo(
    () => productionJobs.filter((j) => j.assignedEditorId === activeEditor?.id),
    [productionJobs, activeEditor]
  );

  const todayStr = new Date().toISOString().slice(0, 10);

  const metrics = useMemo(() => {
    return {
      totalAssigned: myJobs.length,
      pending: myJobs.filter((j) => j.stage === 'order_placed').length,
      inProgress: myJobs.filter((j) => j.stage === 'processing').length,
      inReview: myJobs.filter((j) => j.stage === 'review').length,
      completed: myJobs.filter((j) => j.stage === 'approved' || j.stage === 'dispatched').length,
      revisions: myJobs.filter(
        (j) => j.customerApprovalStatus === 'revision_requested' || j.revisionCount > 0
      ).length,
      overdue: myJobs.filter((j) => j.dueDate < todayStr && j.stage !== 'dispatched').length,
      todayDeadlines: myJobs.filter((j) => j.dueDate === todayStr).length,
    };
  }, [myJobs, todayStr]);

  const myTasks = useMemo(
    () => editorTasks.filter((t) => t.editorId === activeEditor?.id && t.status !== 'done'),
    [editorTasks, activeEditor]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome back, {activeEditor?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {activeEditor?.specialization} · {activeEditor?.city} Hub · Turnaround Avg{' '}
            {activeEditor?.avgTurnaroundHours}h
          </p>
        </div>
        <Link
          to="/editor/orders"
          className="px-4 py-2 rounded-xl bg-brand-dark text-white text-xs font-bold hover:bg-slate-800"
        >
          Open Assigned Orders ({myJobs.length})
        </Link>
      </div>

      {/* 8 Requested KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Assigned Orders', value: metrics.totalAssigned, tone: 'text-slate-900' },
          { label: 'Pending Orders', value: metrics.pending, tone: 'text-slate-700' },
          { label: 'In Progress Orders', value: metrics.inProgress, tone: 'text-brand-600' },
          { label: 'In Review Orders', value: metrics.inReview, tone: 'text-amber-600' },
          { label: 'Completed Orders', value: metrics.completed, tone: 'text-emerald-600' },
          { label: 'Revisions Requested', value: metrics.revisions, tone: 'text-rose-600' },
          { label: 'Overdue Orders', value: metrics.overdue, tone: 'text-red-600' },
          { label: "Today's Deadlines", value: metrics.todayDeadlines, tone: 'text-brand-600' },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1"
          >
            <div className="text-xs text-slate-500 font-medium">{card.label}</div>
            <div className={`text-2xl font-extrabold tabular-nums ${card.tone}`}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Active Production Queue</h2>
            <Link to="/editor/orders" className="text-xs font-semibold text-brand-600 hover:underline">
              View All →
            </Link>
          </div>
          {myJobs.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No custom orders assigned to this editor yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {myJobs.slice(0, 6).map((job) => (
                <div
                  key={job.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{job.orderNumber}</span>
                      <span className={`px-2 py-0.5 rounded font-semibold ${STAGE_CLASS[job.stage]}`}>
                        {STAGE_LABEL[job.stage]}
                      </span>
                      {job.customerApprovalStatus === 'revision_requested' && (
                        <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-semibold">
                          Revision Requested
                        </span>
                      )}
                    </div>
                    <div className="text-slate-600 mt-1 font-medium">
                      {job.productName} ({job.variant}) · Qty {job.quantity}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Customer: {job.customerName} · Due {job.dueDate}
                    </div>
                  </div>
                  <Link
                    to={`/editor/orders/${job.id}`}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Open Workspace
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Pending Checklist Tasks</h2>
            <Link to="/editor/tasks" className="text-xs font-semibold text-brand-600 hover:underline">
              Manage →
            </Link>
          </div>
          {myTasks.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">All tasks completed.</div>
          ) : (
            <div className="space-y-2.5">
              {myTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <div className="font-bold text-slate-900">{task.title}</div>
                  <div className="text-slate-500 mt-0.5 line-clamp-2">{task.description}</div>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500 tabular-nums">
                    <span className="font-mono">{task.orderNumber || 'General'}</span>
                    <span>Due {task.dueDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

/* 3. Editor Orders List & Board */
export const EditorOrdersPage: React.FC = () => {
  const activeEditorId = useEcosystemStore((s) => s.activeEditorId);
  const productionJobs = useEcosystemStore((s) => s.productionJobs);
  const transitionProductionStage = useEcosystemStore((s) => s.transitionProductionStage);
  const editors = useEcosystemStore((s) => s.editors);

  const activeEditor = editors.find((e) => e.id === activeEditorId) || editors[0];

  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | ProductionStage>('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dueFilter, setDueFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const myJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return productionJobs
      .filter((j) => j.assignedEditorId === activeEditor?.id)
      .filter((j) => (stageFilter === 'all' ? true : j.stage === stageFilter))
      .filter((j) => (priorityFilter === 'all' ? true : j.priority === priorityFilter))
      .filter((j) => (dueFilter ? j.dueDate <= dueFilter : true))
      .filter((j) =>
        q
          ? j.orderNumber.toLowerCase().includes(q) ||
            j.customerName.toLowerCase().includes(q) ||
            j.productName.toLowerCase().includes(q)
          : true
      );
  }, [productionJobs, activeEditor, stageFilter, priorityFilter, dueFilter, search]);

  const totalPages = Math.max(1, Math.ceil(myJobs.length / pageSize));
  const pagedJobs = myJobs.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Assigned Production Orders ({myJobs.length})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Scoped strictly to orders assigned to {activeEditor?.name}.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${
              viewMode === 'list' ? 'bg-brand-dark text-white' : 'text-slate-600'
            }`}
          >
            <LayoutList className="w-3.5 h-3.5" /> List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${
              viewMode === 'kanban' ? 'bg-brand-dark text-white' : 'text-slate-600'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" /> Kanban Board
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search order #, customer, build..."
            className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <select
          value={stageFilter}
          onChange={(e) => {
            setStageFilter(e.target.value as 'all' | ProductionStage);
            setPage(1);
          }}
          className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
        >
          <option value="all">All Stages</option>
          {(Object.keys(STAGE_LABEL) as ProductionStage[]).map((st) => (
            <option key={st} value={st}>
              {STAGE_LABEL[st]}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
        >
          <option value="all">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <input
          type="date"
          value={dueFilter}
          onChange={(e) => setDueFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg"
          aria-label="Filter due by date"
        />
      </div>

      {viewMode === 'list' ? (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Build & Specs</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Priority & Due</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {pagedJobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No assigned production jobs match your filters.
                    </td>
                  </tr>
                ) : (
                  pagedJobs.map((job) => (
                    <tr key={job.id}>
                      <td data-label="Order #" className="px-4 py-3">
                        <div className="font-mono font-bold text-slate-900">{job.orderNumber}</div>
                        <div className="text-[11px] text-slate-500">Qty {job.quantity}</div>
                      </td>
                      <td data-label="Build & Specs" className="px-4 py-3 max-w-xs">
                        <div className="font-semibold text-slate-900">{job.productName}</div>
                        <div className="text-[11px] text-slate-500 truncate">{job.requirements}</div>
                      </td>
                      <td data-label="Customer" className="px-4 py-3">
                        <div className="font-medium text-slate-800">{job.customerName}</div>
                        <div className="text-[11px] text-slate-500">
                          Approval: {job.customerApprovalStatus.replace('_', ' ')}
                        </div>
                      </td>
                      <td data-label="Priority & Due" className="px-4 py-3">
                        <div className="font-bold uppercase text-[11px] text-slate-700">{job.priority}</div>
                        <div className="text-[11px] text-slate-500">Due {job.dueDate}</div>
                      </td>
                      <td data-label="Stage" className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded font-semibold ${STAGE_CLASS[job.stage]}`}>
                          {STAGE_LABEL[job.stage]}
                        </span>
                      </td>
                      <td data-label="Actions" className="px-4 py-3 text-right">
                        <Link
                          to={`/editor/orders/${job.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-dark text-white font-semibold hover:bg-slate-800"
                        >
                          Open Order
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1 rounded border border-slate-300 disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1 rounded border border-slate-300 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {(['order_placed', 'processing', 'review', 'approved', 'dispatched'] as ProductionStage[]).map(
            (stage) => {
              const colJobs = myJobs.filter((j) => j.stage === stage);
              return (
                <div
                  key={stage}
                  className="bg-slate-100/80 border border-slate-200 rounded-2xl p-3 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>{STAGE_LABEL[stage]}</span>
                    <span className="font-mono text-slate-500">{colJobs.length}</span>
                  </div>
                  <div className="space-y-2.5">
                    {colJobs.map((job) => (
                      <div
                        key={job.id}
                        className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-slate-900">
                            {job.orderNumber}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-slate-500">
                            {job.priority}
                          </span>
                        </div>
                        <div className="font-semibold text-slate-800">{job.productName}</div>
                        <div className="text-[11px] text-slate-500">Due {job.dueDate}</div>
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                          <Link
                            to={`/editor/orders/${job.id}`}
                            className="text-brand-600 font-semibold hover:underline"
                          >
                            Open
                          </Link>
                          {stage === 'order_placed' && (
                            <button
                              type="button"
                              onClick={() => {
                                transitionProductionStage(
                                  job.id,
                                  'processing',
                                  activeEditor?.name || 'Editor',
                                  'Editor'
                                );
                                toast.success(`Started processing ${job.orderNumber}`);
                              }}
                              className="px-2 py-1 rounded bg-brand-600 text-white text-[11px] font-semibold"
                            >
                              Start
                            </button>
                          )}
                          {stage === 'processing' && (
                            <button
                              type="button"
                              onClick={() => {
                                transitionProductionStage(
                                  job.id,
                                  'review',
                                  activeEditor?.name || 'Editor',
                                  'Editor'
                                );
                                toast.success(`Submitted ${job.orderNumber} for Review`);
                              }}
                              className="px-2 py-1 rounded bg-amber-600 text-white text-[11px] font-semibold"
                            >
                              Send Review
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
          )}
        </div>
      )}
    </div>
  );
};

/* 4. Editor Order Detail & Proof Uploader */
export const EditorOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const editors = useEcosystemStore((s) => s.editors);
  const activeEditorId = useEcosystemStore((s) => s.activeEditorId);
  const productionJobs = useEcosystemStore((s) => s.productionJobs);
  const orderFiles = useEcosystemStore((s) => s.orderFiles);
  const addOrderFile = useEcosystemStore((s) => s.addOrderFile);
  const transitionProductionStage = useEcosystemStore((s) => s.transitionProductionStage);
  const updateJobNotes = useEcosystemStore((s) => s.updateJobNotes);
  const storageSettings = useEcosystemStore((s) => s.storageSettings);

  const activeEditor = editors.find((e) => e.id === activeEditorId) || editors[0];
  const job: ProductionJob | undefined = productionJobs.find(
    (j) => j.assignedEditorId === activeEditorId && (j.id === id || j.orderId === id || j.orderNumber === id)
  );

  const [notes, setNotes] = useState(job?.internalNotes || '');
  const [uploadCategory, setUploadCategory] = useState<'processed' | 'final'>('processed');
  const [previewModal, setPreviewModal] = useState<{ name: string; url: string; mime: string } | null>(null);

  if (!job) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
        <div className="text-lg font-bold text-slate-900">Production Order Not Found</div>
        <Link to="/editor/orders" className="text-xs font-semibold text-brand-600 hover:underline">
          ← Return to Assigned Orders
        </Link>
      </div>
    );
  }

  const jobFiles = orderFiles.filter((f) => f.orderNumber === job.orderNumber);
  const referenceFiles = jobFiles.filter((f) => f.category === 'reference');
  const deliverables = jobFiles.filter((f) => f.category !== 'reference');

  const handleOpenPreview = async (file: OrderFileRecord) => {
    const url = await resolveFileObjectUrl(
      file.blobKey,
      file.fileName,
      file.mimeType,
      `${file.orderNumber} · ${file.category} · v${file.version}`
    );
    if (!url) return;
    setPreviewModal({ name: file.fileName, url, mime: file.mimeType });
  };

  const handleUploadDeliverables = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const maxBytes = storageSettings.maxFileSizeMb * 1024 * 1024;
    for (const file of files) {
      if (file.size > maxBytes) {
        toast.error(`${file.name} exceeds max file limit (${storageSettings.maxFileSizeMb} MB).`);
        continue;
      }
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      const blobKey = `blob-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      if (!await saveFileBlob(blobKey, file, storageSettings)) continue;
      addOrderFile({
        blobKey,
        orderId: job.orderId,
        orderNumber: job.orderNumber,
        customerId: job.customerId,
        customerName: job.customerName,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || 'application/octet-stream',
        extension: ext,
        category: uploadCategory,
        uploadedBy: activeEditor?.name || 'Editor',
        uploadedByRole: 'editor',
        storageProvider: 'local_indexeddb',
      });
      toast.success(`Uploaded ${uploadCategory} file: ${file.name}`);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/editor/orders"
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-extrabold font-mono text-slate-900">
                {job.orderNumber}
              </h1>
              <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${STAGE_CLASS[job.stage]}`}>
                {STAGE_LABEL[job.stage]}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {job.productName} ({job.variant}) · Qty {job.quantity} · Due {job.dueDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-bold">
          {job.stage === 'order_placed' && (
            <button
              type="button"
              onClick={() => {
                transitionProductionStage(
                  job.id,
                  'processing',
                  activeEditor?.name || 'Editor',
                  'Editor'
                );
                toast.success('Order moved to Processing');
              }}
              className="px-4 py-2 rounded-xl bg-brand-600 text-white hover:bg-brand-700"
            >
              Start Processing
            </button>
          )}
          {job.stage === 'processing' && (
            <button
              type="button"
              onClick={() => {
                transitionProductionStage(
                  job.id,
                  'review',
                  activeEditor?.name || 'Editor',
                  'Editor'
                );
                toast.success('Submitted deliverable for Admin & Customer Review');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white hover:bg-amber-700"
            >
              <Send className="w-3.5 h-3.5" /> Submit for Review
            </button>
          )}
        </div>
      </div>

      {job.customerApprovalStatus === 'revision_requested' && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-rose-900">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Revision Requested ({job.revisionCount} total)</div>
            <p className="mt-0.5">
              {job.customerFeedback || job.revisionReason || 'Please adjust specification diagram and re-upload.'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Custom Requirements */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="text-base font-bold text-slate-900">Build Requirements & Customer Specs</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>
                <div className="text-slate-500">Customer</div>
                <div className="font-bold text-slate-900">{job.customerName}</div>
                <div className="text-slate-500">{job.customerPhone}</div>
              </div>
              <div>
                <div className="text-slate-500">Variant & Quantity</div>
                <div className="font-bold text-slate-900">{job.variant}</div>
                <div className="text-slate-500">{job.quantity} unit(s)</div>
              </div>
            </div>
            <div>
              <div className="font-semibold text-slate-700 mb-1">Technical Requirements</div>
              <p className="text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {job.requirements}
              </p>
            </div>
            {job.specialInstructions && (
              <div>
                <div className="font-semibold text-slate-700 mb-1">Special Instructions</div>
                <p className="text-slate-600">{job.specialInstructions}</p>
              </div>
            )}
          </section>

          {/* Customer Reference Files */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Customer Reference Files ({referenceFiles.length})
            </h2>
            {referenceFiles.length === 0 ? (
              <div className="text-xs text-slate-500 py-4">No reference files uploaded by customer.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {referenceFiles.map((file) => (
                  <div
                    key={file.id}
                    className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{file.fileName}</div>
                      <div className="text-[11px] text-slate-500">
                        {formatFileSize(file.fileSize)} · v{file.version} · {formatDate(file.uploadedAt)}
                      </div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(file)}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                        title="Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadVaultFile(file.blobKey, file.fileName, file.mimeType, file.orderNumber)
                        }
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                        title="Download"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Upload Processed / Final Files */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Upload Processed & Final Proofs ({deliverables.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Stored safely in browser IndexedDB vault for review and customer sign-off (Demo).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as 'processed' | 'final')}
                  className="px-2.5 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                >
                  <option value="processed">Processed Proof</option>
                  <option value="final">Approved Final Deliverable</option>
                </select>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-dark text-white font-semibold cursor-pointer hover:bg-slate-800">
                  <Upload className="w-3.5 h-3.5" /> Upload File
                  <input type="file" multiple onChange={handleUploadDeliverables} className="hidden" />
                </label>
              </div>
            </div>

            {deliverables.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
                No processed or final deliverables uploaded yet. Upload a proof before submitting for review.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {deliverables.map((file) => (
                  <div
                    key={file.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <FileCheck2 className="w-4 h-4 text-brand-600" />
                        <span className="font-bold text-slate-900">{file.fileName}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold uppercase text-[10px]">
                          {file.category} · v{file.version}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {formatFileSize(file.fileSize)} · Uploaded by {file.uploadedBy} · Status:{' '}
                        {file.approvalStatus.replace('_', ' ')}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(file)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 font-semibold hover:bg-slate-50"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadVaultFile(file.blobKey, file.fileName, file.mimeType, file.orderNumber)
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 font-semibold hover:bg-slate-50"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Notes & Timeline */}
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="text-base font-bold text-slate-900">Internal Production Notes</h2>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Log wiring harness, BMS tolerance, or QA notes..."
              className="w-full p-3 border border-slate-300 rounded-xl text-xs"
            />
            <button
              type="button"
              onClick={() => {
                updateJobNotes(job.id, notes);
                toast.success('Internal production notes saved');
              }}
              className="w-full py-2 rounded-lg bg-brand-dark text-white font-semibold hover:bg-slate-800"
            >
              Save Notes
            </button>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Production Activity Log</h2>
            <div className="space-y-3 text-xs">
              {job.timeline.map((entry) => (
                <div key={entry.id} className="border-l-2 border-brand-200 pl-3 space-y-0.5">
                  <div className="font-bold text-slate-900">{entry.title}</div>
                  <div className="text-slate-600">{entry.description}</div>
                  <div className="text-[11px] text-slate-400">
                    {entry.actor} ({entry.actorRole}) · {formatDate(entry.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {previewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="font-bold text-slate-900 text-sm">{previewModal.name}</div>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewModal.url);
                  setPreviewModal(null);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 max-h-[65vh] flex items-center justify-center">
              {previewModal.mime.startsWith('image/') || previewModal.mime.includes('svg') ? (
                <img src={previewModal.url} alt={previewModal.name} className="max-h-[60vh] object-contain" />
              ) : (
                <iframe src={previewModal.url} title={previewModal.name} className="w-full h-[55vh]" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 5. Editor Scoped Files Page */
export const EditorFilesPage: React.FC = () => {
  const activeEditorId = useEcosystemStore((s) => s.activeEditorId);
  const productionJobs = useEcosystemStore((s) => s.productionJobs);
  const orderFiles = useEcosystemStore((s) => s.orderFiles);
  const [search, setSearch] = useState('');

  const myOrderNums = useMemo(
    () =>
      new Set(
        productionJobs
          .filter((j) => j.assignedEditorId === activeEditorId)
          .map((j) => j.orderNumber)
      ),
    [productionJobs, activeEditorId]
  );

  const visibleFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orderFiles
      .filter((f) => myOrderNums.has(f.orderNumber))
      .filter((f) =>
        q
          ? f.fileName.toLowerCase().includes(q) || f.orderNumber.toLowerCase().includes(q)
          : true
      );
  }, [orderFiles, myOrderNums, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Assigned Order Files ({visibleFiles.length})
        </h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search file or order #..."
          className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white w-64"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">File Name</th>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Size & Version</th>
              <th className="px-4 py-3 text-right">Download</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums">
            {visibleFiles.map((f) => (
              <tr key={f.id}>
                <td data-label="File Name" className="px-4 py-3 font-bold text-slate-900">{f.fileName}</td>
                <td data-label="Order #" className="px-4 py-3 font-mono text-brand-600">{f.orderNumber}</td>
                <td data-label="Category" className="px-4 py-3 capitalize">{f.category}</td>
                <td data-label="Size & Version" className="px-4 py-3">
                  {formatFileSize(f.fileSize)} · v{f.version}
                </td>
                <td data-label="Download" className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => downloadVaultFile(f.blobKey, f.fileName, f.mimeType, f.orderNumber)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* 6. Editor Tasks Page */
export const EditorTasksPage: React.FC = () => {
  const editors = useEcosystemStore((s) => s.editors);
  const activeEditorId = useEcosystemStore((s) => s.activeEditorId);
  const editorTasks = useEcosystemStore((s) => s.editorTasks);
  const addEditorTask = useEcosystemStore((s) => s.addEditorTask);
  const updateEditorTaskStatus = useEcosystemStore((s) => s.updateEditorTaskStatus);

  const activeEditor = editors.find((e) => e.id === activeEditorId) || editors[0];
  const myTasks = editorTasks.filter((t) => t.editorId === activeEditor?.id);

  const [title, setTitle] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !activeEditor) return;
    addEditorTask({
      editorId: activeEditor.id,
      editorName: activeEditor.name,
      orderNumber: orderNumber.trim() || undefined,
      title: title.trim(),
      description: 'Editor production checklist item',
      priority: 'medium',
      status: 'todo',
      dueDate,
    });
    setTitle('');
    setOrderNumber('');
    toast.success('Added production checklist task');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        Editor Tasks & Checklists ({myTasks.length})
      </h1>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-xs"
      >
        <div className="sm:col-span-2">
          <label className="block font-semibold text-slate-700 mb-1">Task Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Verify BMS discharge harness gauge..."
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Order # (Optional)</label>
          <input
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="VP-2026-1001"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
          />
        </div>
        <div className="flex gap-2">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="px-2.5 py-2 border border-slate-300 rounded-lg flex-1"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-brand-dark text-white font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {myTasks.map((task) => (
          <div
            key={task.id}
            className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
          >
            <div>
              <div className="font-bold text-slate-900 text-sm">{task.title}</div>
              <div className="text-slate-500 mt-0.5">
                {task.orderNumber ? `${task.orderNumber} · ` : ''}Due {task.dueDate} · Priority:{' '}
                <span className="uppercase font-semibold">{task.priority}</span>
              </div>
            </div>
            <select
              value={task.status}
              onChange={(e) =>
                updateEditorTaskStatus(task.id, e.target.value as typeof task.status)
              }
              className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 7. Editor Notifications Page */
export const EditorNotificationsPage: React.FC = () => {
  const activeEditorId = useEcosystemStore((s) => s.activeEditorId);
  const editorNotifications = useEcosystemStore((s) => s.editorNotifications);
  const markEditorNotificationsRead = useEcosystemStore((s) => s.markEditorNotificationsRead);

  const list = editorNotifications.filter((n) => n.editorId === activeEditorId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Editor Notifications ({list.length})
        </h1>
        <button
          type="button"
          onClick={() => {
            markEditorNotificationsRead(activeEditorId);
            toast.success('Marked all notifications as read');
          }}
          className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
        >
          Mark All Read
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {list.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No notifications yet.</div>
        ) : (
          list.map((n) => (
            <div key={n.id} className="p-4 flex items-start justify-between gap-4 text-xs">
              <div className="flex items-start gap-3">
                <Bell className={`w-4 h-4 mt-0.5 ${n.read ? 'text-slate-400' : 'text-brand-600'}`} />
                <div>
                  <div className="font-bold text-slate-900">{n.title}</div>
                  <div className="text-slate-600 mt-0.5">{n.message}</div>
                  {n.orderNumber && (
                    <div className="text-[11px] font-mono text-brand-600 mt-1">{n.orderNumber}</div>
                  )}
                </div>
              </div>
              <span className="text-slate-400 whitespace-nowrap">{formatDate(n.createdAt)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* 8. Editor Profile Page */
export const EditorProfilePage: React.FC = () => {
  const editors = useEcosystemStore((s) => s.editors);
  const activeEditorId = useEcosystemStore((s) => s.activeEditorId);
  const productionJobs = useEcosystemStore((s) => s.productionJobs);

  const editor = editors.find((e) => e.id === activeEditorId) || editors[0];
  const myJobs = productionJobs.filter((j) => j.assignedEditorId === editor?.id);

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Editor Profile</h1>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-dark text-brand-lime flex items-center justify-center font-extrabold text-lg">
            {editor?.name
              .split(' ')
              .map((w) => w[0])
              .join('')}
          </div>
          <div>
            <div className="text-base font-extrabold text-slate-900">{editor?.name}</div>
            <div className="text-slate-500">{editor?.email}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <div>
            <div className="text-slate-500">Specialization</div>
            <div className="font-bold text-slate-900 mt-0.5">{editor?.specialization}</div>
          </div>
          <div>
            <div className="text-slate-500">Hub City</div>
            <div className="font-bold text-slate-900 mt-0.5">{editor?.city}</div>
          </div>
          <div>
            <div className="text-slate-500">Approval Rating</div>
            <div className="font-bold text-emerald-700 mt-0.5">{editor?.approvalRate}%</div>
          </div>
          <div>
            <div className="text-slate-500">Assigned Queue</div>
            <div className="font-bold text-slate-900 mt-0.5">{myJobs.length} order(s)</div>
          </div>
        </div>
      </div>
    </div>
  );
};
