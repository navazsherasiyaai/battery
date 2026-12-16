import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  Send,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { ProductionJob } from '@/src/types/ecosystem';
import { ProductionStage } from '@/src/types';
import { downloadVaultFile } from '@/src/utils/fileBlobDb';
import { Can } from '@/src/rbac/guards';
import { useAuth, usePermissions } from '@/src/rbac/hooks';
import { formatDate } from '@/src/utils/formatters';

const STAGES: { key: ProductionStage; label: string; headerTint: string }[] = [
  { key: 'order_placed', label: '1. Order Placed', headerTint: 'border-slate-300' },
  { key: 'processing', label: '2. Processing', headerTint: 'border-brand-500' },
  { key: 'review', label: '3. Review', headerTint: 'border-amber-500' },
  { key: 'approved', label: '4. Approved', headerTint: 'border-emerald-500' },
  { key: 'dispatched', label: '5. Dispatched', headerTint: 'border-brand-500' },
];

function getTimeInStageLabel(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const hrs = Math.floor(diffMs / 3600000);
  if (hrs < 1) return '<1h in stage';
  if (hrs < 24) return `${hrs}h in stage`;
  return `${Math.floor(hrs / 24)}d in stage`;
}

export const AdminProductionPage: React.FC = () => {
  const { currentUser, currentRole } = useAuth();
  const { hasPermission } = usePermissions();

  const productionJobs = useEcosystemStore((s) => s.productionJobs);
  const editors = useEcosystemStore((s) => s.editors);
  const orderFiles = useEcosystemStore((s) => s.orderFiles);
  const assignProductionEditor = useEcosystemStore((s) => s.assignProductionEditor);
  const transitionProductionStage = useEcosystemStore((s) => s.transitionProductionStage);

  const canAssign = hasPermission('production.assign');
  const canUpdateStatus = hasPermission('production.update_status');
  const canApprove = hasPermission('production.approve');
  const canReject = hasPermission('production.reject');

  const [search, setSearch] = useState('');
  const [editorFilter, setEditorFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);

  const [selectedJob, setSelectedJob] = useState<ProductionJob | null>(null);
  const [reviewModalJob, setReviewModalJob] = useState<ProductionJob | null>(null);
  const [revisionReason, setRevisionReason] = useState('');

  const [dispatchModalJob, setDispatchModalJob] = useState<ProductionJob | null>(null);
  const [courierName, setCourierName] = useState('Delhivery Heavy Surface');
  const [trackingId, setTrackingId] = useState('');

  const actorName = currentUser?.fullName || 'Operations Admin';
  const actorRole = currentRole?.name || 'Admin';

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return productionJobs
      .filter((j) => (editorFilter === 'all' ? true : j.assignedEditorId === editorFilter))
      .filter((j) => (priorityFilter === 'all' ? true : j.priority === priorityFilter))
      .filter((j) =>
        q
          ? j.orderNumber.toLowerCase().includes(q) ||
            j.customerName.toLowerCase().includes(q) ||
            j.productName.toLowerCase().includes(q)
          : true
      );
  }, [productionJobs, editorFilter, priorityFilter, search]);

  const handleStageTransition = (job: ProductionJob, targetStage: ProductionStage) => {
    if (job.stage === targetStage) return;
    if (!canUpdateStatus || STAGES.findIndex(s=>s.key===targetStage)!==STAGES.findIndex(s=>s.key===job.stage)+1)
      return toast.error('Move through production one stage at a time.');
    if(targetStage==='approved'){
      if(!canApprove) return toast.error('Approval permission required.');
      setReviewModalJob(job);
      return;
    }
    if (targetStage === 'dispatched') {
      setDispatchModalJob(job);
      setTrackingId(`TRK-${job.orderNumber.slice(-4)}-${Math.floor(100 + Math.random() * 899)}`);
      return;
    }
    transitionProductionStage(job.id, targetStage, actorName, actorRole);
    toast.success(`Moved ${job.orderNumber} to ${targetStage.replace('_', ' ')}`);
  };

  const handleApproveReview = (job: ProductionJob) => {
    transitionProductionStage(job.id, 'approved', actorName, actorRole, {
      internalNotes: 'Approved by Admin QA for dispatch',
    });
    setReviewModalJob(null);
    toast.success(`Approved ${job.orderNumber} — Customer notified on WhatsApp (Demo)`);
  };

  const handleRequestRevision = (job: ProductionJob) => {
    if (!revisionReason.trim()) {
      toast.error('Please enter a mandatory revision reason.');
      return;
    }
    transitionProductionStage(job.id, 'processing', actorName, actorRole, {
      revisionReason: revisionReason.trim(),
    });
    setRevisionReason('');
    setReviewModalJob(null);
    toast.info(`Revision requested for ${job.orderNumber}. Editor notified.`);
  };

  const handleConfirmDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchModalJob) return;
    transitionProductionStage(dispatchModalJob.id, 'dispatched', actorName, actorRole, {
      courierName: courierName.trim() || 'BlueDart Express',
      trackingId: trackingId.trim() || `TRK-${Date.now().toString().slice(-6)}`,
    });
    toast.success(`Dispatched ${dispatchModalJob.orderNumber} & triggered tracking alert (Demo)`);
    setDispatchModalJob(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Production Workflow Board ({filteredJobs.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Drag and drop cards or use stage dropdowns to move custom orders through the 5-stage production lifecycle.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order #, customer, product..."
          className="px-3 py-2 border border-slate-300 rounded-lg"
        />
        <select
          value={editorFilter}
          onChange={(e) => setEditorFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
        >
          <option value="all">All Assigned Editors</option>
          {editors.map((ed) => (
            <option key={ed.id} value={ed.id}>
              {ed.name}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
        >
          <option value="all">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* 5-Stage Kanban */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
        {STAGES.map((stage) => {
          const cards = filteredJobs.filter((j) => j.stage === stage.key);
          return (
            <div
              key={stage.key}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (!canUpdateStatus || !draggedJobId) return;
                const dragged = productionJobs.find((j) => j.id === draggedJobId);
                if (dragged) handleStageTransition(dragged, stage.key);
                setDraggedJobId(null);
              }}
              className={`bg-slate-100/80 border border-slate-200 border-t-2 ${stage.headerTint} rounded-2xl p-3 space-y-3 min-h-[360px]`}
            >
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-900 px-1">
                <span>{stage.label}</span>
                <span className="font-mono text-slate-500">{cards.length}</span>
              </div>

              <div className="space-y-3">
                {cards.length === 0 ? (
                  <div className="py-8 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-xl">
                    Drop order here
                  </div>
                ) : (
                  cards.map((job) => {
                    const filesCount = orderFiles.filter(
                      (f) => f.orderNumber === job.orderNumber
                    ).length;
                    return (
                      <div
                        key={job.id}
                        draggable={canUpdateStatus}
                        onDragStart={() => setDraggedJobId(job.id)}
                        className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5 text-xs shadow-xs cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-slate-900">
                            {job.orderNumber}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-slate-500">
                            {job.priority}
                          </span>
                        </div>

                        <div>
                          <div className="font-bold text-slate-900 line-clamp-1">
                            {job.productName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {job.customerName} · Qty {job.quantity}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {getTimeInStageLabel(job.stageEnteredAt)}
                          </span>
                          <span>{filesCount} files</span>
                        </div>

                        {job.customerApprovalStatus === 'revision_requested' && (
                          <div className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-1 rounded">
                            Customer requested revision
                          </div>
                        )}

                        {canAssign ? (
                          <div>
                            <select
                              value={job.assignedEditorId || ''}
                              onChange={(e) => {
                                assignProductionEditor(job.id, e.target.value, actorName);
                                toast.success(`Assigned editor to ${job.orderNumber}`);
                              }}
                              className="w-full px-2 py-1.5 text-[11px] border border-slate-200 rounded-lg bg-slate-50"
                            >
                              <option value="">Assign Editor...</option>
                              {editors.map((ed) => (
                                <option key={ed.id} value={ed.id}>
                                  {ed.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-500">
                            Editor: {job.assignedEditorName || 'Unassigned'}
                          </div>
                        )}

                        {canUpdateStatus && (
                          <select
                            value={job.stage}
                            aria-label={`Stage for ${job.orderNumber}`}
                            onChange={(e) =>
                              handleStageTransition(job, e.target.value as ProductionStage)
                            }
                            className="w-full px-2 py-1 text-[11px] font-semibold border border-slate-200 rounded-lg bg-white"
                          >
                            {STAGES.map((st) => (
                              <option key={st.key} value={st.key} disabled={st.key!==job.stage && (STAGES.indexOf(st)!==STAGES.findIndex(s=>s.key===job.stage)+1 || (st.key==='approved'&&!canApprove))}>
                                Move to: {st.label}
                              </option>
                            ))}
                          </select>
                        )}

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedJob(job)}
                            className="text-brand-600 font-semibold hover:underline inline-flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" /> Timeline
                          </button>

                          {job.stage === 'review' && (canApprove || canReject) && (
                            <button
                              type="button"
                              onClick={() => setReviewModalJob(job)}
                              className="px-2.5 py-1 rounded bg-amber-600 text-white font-semibold text-[11px]"
                            >
                              Review QA
                            </button>
                          )}

                          {job.stage === 'approved' && canUpdateStatus && (
                            <button
                              type="button"
                              onClick={() => handleStageTransition(job, 'dispatched')}
                              className="px-2.5 py-1 rounded bg-brand-600 text-white font-semibold text-[11px] inline-flex items-center gap-1"
                            >
                              <Truck className="w-3 h-3" /> Dispatch
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Review Decision Modal */}
      {reviewModalJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                QA Review — {reviewModalJob.orderNumber}
              </h2>
              <button type="button" onClick={() => setReviewModalJob(null)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              {reviewModalJob.productName} ({reviewModalJob.variant}) assigned to{' '}
              <strong>{reviewModalJob.assignedEditorName}</strong>.
            </p>
            <div className="space-y-2 text-xs max-h-40 overflow-auto">
              <p>Customer proof · {reviewModalJob.customerApprovalStatus.replaceAll('_',' ')}</p>
              {reviewModalJob.customerFeedback && <p>{reviewModalJob.customerFeedback}</p>}
              {hasPermission('files.download') && orderFiles.filter(f=>f.orderNumber===reviewModalJob.orderNumber).map(f=>
                <button type="button" className="block text-brand-700 underline" key={f.id} onClick={()=>downloadVaultFile(f.blobKey,f.fileName,f.mimeType,f.orderNumber)}>
                  {f.category} · {f.fileName} · v{f.version}
                </button>)}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Revision Reason (required if requesting changes)
              </label>
              <textarea
                rows={3}
                value={revisionReason}
                onChange={(e) => setRevisionReason(e.target.value)}
                placeholder="Specify terminal layout adjustment or proof correction..."
                className="w-full p-3 text-xs border border-slate-300 rounded-xl"
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2 text-xs font-bold">
              {canReject && (
                <button
                  type="button"
                  onClick={() => handleRequestRevision(reviewModalJob)}
                  className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50"
                >
                  Request Revision
                </button>
              )}
              {canApprove && (
                <button
                  type="button"
                  onClick={() => handleApproveReview(reviewModalJob)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="w-4 h-4" /> Approve Final
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dispatch Modal */}
      {dispatchModalJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmDispatch}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                Dispatch Order {dispatchModalJob.orderNumber}
              </h2>
              <button type="button" onClick={() => setDispatchModalJob(null)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Courier Partner</label>
                <input
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tracking ID</label>
                <input
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setDispatchModalJob(null)}
                className="px-4 py-2 rounded-xl border border-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-brand-600 text-white hover:bg-brand-700"
              >
                Confirm Dispatch & Notify (Demo)
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Timeline Drawer Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="font-mono font-bold text-slate-900">{selectedJob.orderNumber}</div>
                <div className="text-xs text-slate-500">{selectedJob.productName}</div>
              </div>
              <button type="button" onClick={() => setSelectedJob(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div>
                  <strong>Customer:</strong> {selectedJob.customerName} ({selectedJob.customerPhone})
                </div>
                <div>
                  <strong>Shipping Status:</strong> {selectedJob.shippingStatus.replace(/_/g, ' ')}
                </div>
                {selectedJob.courierName && (
                  <div>
                    <strong>Courier:</strong> {selectedJob.courierName} · {selectedJob.trackingId}
                  </div>
                )}
              </div>
              <div className="font-bold text-slate-900">Production Timeline</div>
              <div className="space-y-3">
                {selectedJob.timeline.map((t) => (
                  <div key={t.id} className="border-l-2 border-brand-200 pl-3">
                    <div className="font-bold text-slate-900">{t.title}</div>
                    <div className="text-slate-600">{t.description}</div>
                    <div className="text-[11px] text-slate-400">
                      {t.actor} · {formatDate(t.timestamp)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
