import { useOperationsStore } from '@/src/stores/useOperationsStore';
import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Cloud,
  Download,
  Edit3,
  Eye,
  FolderOpen,
  Grid,
  List,
  RefreshCw,
  Replace,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { FileCategory, OrderFileRecord } from '@/src/types/ecosystem';
import { Can } from '@/src/rbac/guards';
import { usePermissions } from '@/src/rbac/hooks';
import { formatDate, formatFileSize } from '@/src/utils/formatters';
import {
  downloadVaultFile,
  resolveFileObjectUrl,
  saveFileBlob,
} from '@/src/utils/fileBlobDb';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';

interface Props {
  defaultTab?: 'files' | 'storage';
}

export const AdminFilesStoragePage: React.FC<Props> = ({ defaultTab = 'files' }) => {
  const { hasPermission } = usePermissions();
  const canEditFiles = hasPermission('files.edit');
  const canDeleteFiles = hasPermission('files.delete');
  const canDownloadFiles = hasPermission('files.download');
  const canEditStorage = hasPermission('files.storage.edit') || hasPermission('files.edit');

  const orderFiles = useEcosystemStore((s) => s.orderFiles);
  const storageProviders = useEcosystemStore((s) => s.storageProviders);
  const storageSettings = useEcosystemStore((s) => s.storageSettings);
  const addOrderFile = useEcosystemStore((s) => s.addOrderFile);
  const renameOrderFile = useEcosystemStore((s) => s.renameOrderFile);
  const replaceOrderFile = useEcosystemStore((s) => s.replaceOrderFile);
  const deleteOrderFile = useEcosystemStore((s) => s.deleteOrderFile);
  const toggleStorageProvider = useEcosystemStore((s) => s.toggleStorageProvider);
  const syncStorageProvider = useEcosystemStore((s) => s.syncStorageProvider);
  const updateStorageSettings = useEcosystemStore((s) => s.updateStorageSettings);

  const [activeTab, setActiveTab] = useState<'files' | 'storage'>(defaultTab);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FileCategory>('all');
  const [orderFolderFilter, setOrderFolderFilter] = useState('all');

  const [previewModal, setPreviewModal] = useState<{ name: string; url: string; mime: string } | null>(null);
  const [renameTarget, setRenameTarget] = useState<OrderFileRecord | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<OrderFileRecord | null>(null);

  const [uploadQueue, setUploadQueue] = useState<
    { id: string; name: string; status: 'uploading' | 'failed' | 'done'; progress: number }[]
  >([]);

  const orders = useOperationsStore(s=>s.orders);
  const uniqueOrders = Array.from(new Set([...orders.map(o=>o.orderNumber),...orderFiles.map(f=>f.orderNumber)]));

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orderFiles
      .filter((f) => (categoryFilter === 'all' ? true : f.category === categoryFilter))
      .filter((f) => (orderFolderFilter === 'all' ? true : f.orderNumber === orderFolderFilter))
      .filter((f) =>
        q
          ? f.fileName.toLowerCase().includes(q) ||
            f.orderNumber.toLowerCase().includes(q) ||
            f.customerName.toLowerCase().includes(q)
          : true
      );
  }, [orderFiles, categoryFilter, orderFolderFilter, search]);

  const storageChartData = useMemo(
    () =>
      storageProviders.map((p) => ({
        name: p.name.replace(' (Mock)', ''),
        usedGb: p.usedGb,
        freeGb: Number(Math.max(0, p.quotaGb - p.usedGb).toFixed(2)),
      })),
    [storageProviders]
  );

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

  const handleReplaceFile = async (
    target: OrderFileRecord,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const blobKey = `blob-rep-${Date.now()}`;
    if (!await saveFileBlob(blobKey, file, storageSettings)) return;
    replaceOrderFile(target.id, {
      blobKey,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || 'application/octet-stream',
      extension: ext,
    });
    toast.success(`Replaced ${target.fileName} with v${target.version + 1}`);
    e.target.value = '';
  };

  const handleSimulatedUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const order = orders.find(o=>o.orderNumber===orderFolderFilter);
    if (!order) return toast.error('Select an order folder before uploading.');
    const queueId = `q-${Date.now()}`;
    setUploadQueue((prev) => [{ id: queueId, name: file.name, status: 'uploading', progress: 45 }, ...prev]);

    const blobKey = `blob-adm-${Date.now()}`;
    if (!await saveFileBlob(blobKey, file, storageSettings)) {
      setUploadQueue(prev=>prev.map(q=>q.id===queueId?{...q,status:'failed'}:q));
      return;
    }
    const ext = (file.name.split('.').pop() || '').toLowerCase();

    setTimeout(() => {
      addOrderFile({
        blobKey,
        orderId: order.id, orderNumber: order.orderNumber,
        customerId: order.customerId, customerName: order.customerName,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || 'application/octet-stream',
        extension: ext,
        category: 'processed',
        uploadedBy: 'Admin Vault',
        uploadedByRole: 'admin',
        storageProvider: 'local_indexeddb',
      });
      setUploadQueue((prev) =>
        prev.map((q) => (q.id === queueId ? { ...q, status: 'done', progress: 100 } : q))
      );
      toast.success(`Uploaded ${file.name} to Demo Cloud Vault`);
    }, 500);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Cloud Files Vault & Storage Providers
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Order-wise file repository (IndexedDB binary vault) & simulated cloud provider synchronization (Demo).
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('files')}
            className={`px-3.5 py-1.5 rounded-lg ${
              activeTab === 'files' ? 'bg-brand-dark text-white' : 'text-slate-600'
            }`}
          >
            Order Files ({orderFiles.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('storage')}
            className={`px-3.5 py-1.5 rounded-lg ${
              activeTab === 'storage' ? 'bg-brand-dark text-white' : 'text-slate-600'
            }`}
          >
            Cloud Providers & Rules
          </button>
        </div>
      </div>

      {activeTab === 'files' ? (
        <>
          {/* Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search file name, order #, customer..."
                className="px-3 py-2 border border-slate-300 rounded-lg min-w-[220px]"
              />
              <select
                value={orderFolderFilter}
                onChange={(e) => setOrderFolderFilter(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg bg-white font-mono"
              >
                <option value="all">All Order Folders ({uniqueOrders.length})</option>
                {uniqueOrders.map((num) => (
                  <option key={num} value={num}>
                    /{num}
                  </option>
                ))}
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | FileCategory)}
                className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="all">All Categories</option>
                <option value="reference">Original Reference</option>
                <option value="processed">Processed Proof</option>
                <option value="final">Approved Final</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex border border-slate-200 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}
                  aria-label="List view"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}
                  aria-label="Grid view"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
              </div>
              <Can permission="files.create">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-dark text-white font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload Asset
                  <input type="file" onChange={handleSimulatedUpload} className="hidden" />
                </label>
              </Can>
            </div>
          </div>

          {uploadQueue.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">
              <div className="font-bold text-slate-900">Upload Queue (Demo)</div>
              {uploadQueue.map((q) => (
                <div key={q.id} className="flex items-center justify-between gap-4">
                  <span className="truncate font-medium">{q.name}</span>
                  <span className="font-mono text-emerald-700">
                    {q.status === 'done' ? '100% Synced' : `${q.progress}%`}
                  </span>
                </div>
              ))}
            </div>
          )}

          {viewMode === 'list' ? (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-4 py-3">File Name</th>
                      <th className="px-4 py-3">Order / Customer</th>
                      <th className="px-4 py-3">Folder</th>
                      <th className="px-4 py-3">Provider & Ver</th>
                      <th className="px-4 py-3">Size</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {filteredFiles.map((f) => (
                      <tr key={f.id}>
                        <td data-label="File Name" className="px-4 py-3">
                          <div className="font-bold text-slate-900">{f.fileName}</div>
                          <div className="text-[11px] text-slate-500">
                            By {f.uploadedBy} · {formatDate(f.uploadedAt)}
                          </div>
                        </td>
                        <td data-label="Order / Customer" className="px-4 py-3">
                          <div className="font-mono font-bold text-brand-600">{f.orderNumber}</div>
                          <div className="text-[11px] text-slate-500">{f.customerName}</div>
                        </td>
                        <td data-label="Folder" className="px-4 py-3 capitalize font-medium">{f.category}</td>
                        <td data-label="Provider & Ver" className="px-4 py-3">
                          <span className="font-mono text-[11px]">{f.storageProvider}</span> · v{f.version}
                        </td>
                        <td data-label="Size" className="px-4 py-3">{formatFileSize(f.fileSize)}</td>
                        <td data-label="Actions" className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(f)}
                              className="p-1.5 rounded border border-slate-200 hover:bg-slate-50"
                              title="Preview"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {canDownloadFiles && (
                              <button
                                type="button"
                                onClick={() =>
                                  downloadVaultFile(f.blobKey, f.fileName, f.mimeType, f.orderNumber)
                                }
                                className="p-1.5 rounded border border-slate-200 hover:bg-slate-50"
                                title="Download"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canEditFiles && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenameTarget(f);
                                    setRenameValue(f.fileName);
                                  }}
                                  className="p-1.5 rounded border border-slate-200 hover:bg-slate-50"
                                  title="Rename"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <label
                                  className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 cursor-pointer"
                                  title="Replace (Bump Version)"
                                >
                                  <Replace className="w-3.5 h-3.5" />
                                  <input
                                    type="file"
                                    onChange={(ev) => handleReplaceFile(f, ev)}
                                    className="hidden"
                                  />
                                </label>
                              </>
                            )}
                            {canDeleteFiles && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(f)}
                                className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFiles.map((f) => (
                <div
                  key={f.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FolderOpen className="w-4 h-4 text-brand-600 shrink-0" />
                      <span className="font-bold text-slate-900 truncate">{f.fileName}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">v{f.version}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {f.orderNumber} · {f.customerName} · {formatFileSize(f.fileSize)}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleOpenPreview(f)}
                      className="text-brand-600 font-semibold hover:underline"
                    >
                      Preview File
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadVaultFile(f.blobKey, f.fileName, f.mimeType, f.orderNumber)
                      }
                      className="text-slate-700 font-semibold hover:underline"
                    >
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-6">
          {/* Cloud Providers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {storageProviders.map((provider) => {
              const pct = Math.min(100, Math.round((provider.usedGb / provider.quotaGb) * 100));
              return (
                <div
                  key={provider.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Cloud className="w-5 h-5 text-brand-600" />
                      <div>
                        <div className="font-bold text-slate-900 text-sm">{provider.name}</div>
                        <div className="text-[11px] text-slate-500">{provider.bucketOrFolder}</div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                        provider.status === 'connected'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {provider.status}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between tabular-nums text-[11px] text-slate-600">
                      <span>Used: {provider.usedGb} GB</span>
                      <span>Quota: {provider.quotaGb} GB ({pct}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-brand-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 space-y-0.5">
                    <div>Region/Account: {provider.regionOrAccount}</div>
                    <div>Credential: <span className="font-mono">{provider.maskedCredential}</span></div>
                    <div>Last Sync: {formatDate(provider.lastSyncAt)}</div>
                  </div>

                  {canEditStorage && (
                    <div className="flex gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          toggleStorageProvider(provider.id);
                          toast.info(`Updated connection state for ${provider.name} (Demo)`);
                        }}
                        className="flex-1 py-2 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50"
                      >
                        {provider.status === 'connected' ? 'Disconnect' : 'Connect'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          syncStorageProvider(provider.id);
                          toast.success(`Simulated cloud sync completed for ${provider.name}`);
                        }}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-brand-dark text-white font-semibold"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Sync Now
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900">Storage Usage Breakdown (GB)</h2>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={storageChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="usedGb" name="Used GB" fill="#12843D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
              <h2 className="text-base font-bold text-slate-900">Upload Limits & Retention Rules</h2>
              <fieldset disabled={!canEditStorage} className="flex flex-wrap gap-3">
                <legend className="mb-2 font-semibold">Allowed file types</legend>
                {['jpg','jpeg','png','webp','pdf','zip','psd','tiff','tif','heic','ai','eps','dxf'].map(ext=>{
                  const checked=storageSettings.allowedExtensions.includes(ext);
                  return <label key={ext} className="uppercase">
                    <input type="checkbox" checked={checked} disabled={checked&&storageSettings.allowedExtensions.length===1}
                      onChange={()=>updateStorageSettings({allowedExtensions:checked?storageSettings.allowedExtensions.filter(x=>x!==ext):[...storageSettings.allowedExtensions,ext]})}/> {ext}
                  </label>
                })}
              </fieldset>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Max Upload Size (MB)
                  </label>
                  <input
                    type="number"
                    disabled={!canEditStorage}
                    value={storageSettings.maxFileSizeMb}
                    onChange={(e) =>
                      updateStorageSettings({ maxFileSizeMb: Math.max(5, Number(e.target.value)) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Retention Period (Days)
                  </label>
                  <input
                    type="number"
                    disabled={!canEditStorage}
                    value={storageSettings.retentionDays}
                    onChange={(e) =>
                      updateStorageSettings({ retentionDays: Math.max(30, Number(e.target.value)) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 font-medium text-slate-700">
                <input
                  type="checkbox"
                  disabled={!canEditStorage}
                  checked={storageSettings.autoCreateOrderFolders}
                  onChange={(e) =>
                    updateStorageSettings({ autoCreateOrderFolders: e.target.checked })
                  }
                />
                Automatically partition folders by Order # (Reference / Processed / Final)
              </label>
              <label className="flex items-center gap-2 font-medium text-slate-700">
                <input
                  type="checkbox"
                  disabled={!canEditStorage}
                  checked={storageSettings.enablePublicPreviewLinks}
                  onChange={(e) =>
                    updateStorageSettings({ enablePublicPreviewLinks: e.target.checked })
                  }
                />
                Generate time-limited preview links in customer dashboard (Demo)
              </label>
            </section>
          </div>
        </div>
      )}

      {/* Preview Modal */}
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
              >
                <X className="w-4 h-4 text-slate-500" />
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

      {/* Rename Modal */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <h3 className="text-base font-bold text-slate-900">Rename File</h3>
            <input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
            <div className="flex justify-end gap-2 font-bold">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (renameValue.trim()) {
                    renameOrderFile(renameTarget.id, renameValue.trim());
                    toast.success('File renamed');
                    setRenameTarget(null);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-brand-dark text-white"
              >
                Save Name
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.fileName || 'file'}?`}
        description="This removes the file metadata and clears its client-side IndexedDB binary record."
        variant="danger"
        confirmLabel="Delete File"
        onConfirm={() => {
          if (deleteTarget) {
            deleteOrderFile(deleteTarget.id);
            toast.success(`Deleted ${deleteTarget.fileName}`);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
