import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bell,
  Car,
  CheckCircle2,
  CreditCard,
  Download,
  EllipsisVertical,
  Eye,
  FileText,
  FolderOpen,
  Heart,
  LifeBuoy,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sliders,
  Trash2,
  User,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { Order, VehicleType } from '@/src/types';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useCartStore } from '@/src/stores/useCartStore';
import { useCatalogueServiceStore } from '@/src/stores/useCatalogueServiceStore';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { SEOHead } from '@/src/components/common/SEOHead';
import { ProductCard } from '@/src/components/ecommerce/ProductCard';
import { downloadDemoOrderInvoice } from '@/src/utils/invoiceGenerator';
import { downloadVaultFile, resolveFileObjectUrl } from '@/src/utils/fileBlobDb';
import { formatDate, formatINR } from '@/src/utils/formatters';

type AccountTab =
  | 'overview'
  | 'profile'
  | 'orders'
  | 'custom-orders'
  | 'files'
  | 'payments'
  | 'whatsapp-history'
  | 'preferences'
  | 'wishlist'
  | 'addresses'
  | 'vehicles'
  | 'installations'
  | 'warranty'
  | 'returns'
  | 'tickets'
  | 'notifications'
  | 'settings';

export const CustomerDashboardPage: React.FC = () => {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();

  const isAuthenticated = useAuthStore((s) => s.isCustomerAuthenticated);
  const profile = useAuthStore((s) => s.customerProfile);
  const updateProfile = useAuthStore((s) => s.updateCustomerProfile);
  const addVehicle = useAuthStore((s) => s.addCustomerVehicle);
  const removeVehicle = useAuthStore((s) => s.removeCustomerVehicle);
  const addAddress = useAuthStore((s) => s.addCustomerAddress);
  const removeAddress = useAuthStore((s) => s.removeCustomerAddress);
  const setDefaultAddress = useAuthStore((s) => s.setDefaultAddress);
  const logout = useAuthStore((s) => s.logoutCustomer);
  const resetAuth = useAuthStore((s) => s.resetAuth);

  const orders = useOperationsStore((s) => s.orders);
  const customers = useOperationsStore((s) => s.customers);
  const updateCustomerPreferences = useOperationsStore((s) => s.updateCustomerPreferences);
  const installations = useOperationsStore((s) => s.installationRequests);
  const tickets = useOperationsStore((s) => s.tickets);
  const addTicket = useOperationsStore((s) => s.addTicket);
  const resetOperations = useOperationsStore((s) => s.resetOperations);

  const products = useCatalogueStore((s) => s.products);
  const resetCatalogue = useCatalogueStore((s) => s.resetCatalogue);
  const wishlistIds = useCartStore((s) => s.wishlistIds);
  const resetStorefrontState = useCartStore((s) => s.resetStorefrontState);
  const resetCatalogueServices = useCatalogueServiceStore((s) => s.resetCatalogueServices);

  const productionJobs = useEcosystemStore((s) => s.productionJobs);
  const orderFiles = useEcosystemStore((s) => s.orderFiles);
  const paymentLinks = useEcosystemStore((s) => s.paymentLinks);
  const customerNotifications = useEcosystemStore((s) => s.customerNotifications);
  const customerRespondToOrderProof = useEcosystemStore((s) => s.customerRespondToOrderProof);
  const markCustomerNotificationsRead = useEcosystemStore((s) => s.markCustomerNotificationsRead);
  const simulatePaymentStatus = useEcosystemStore((s) => s.simulatePaymentStatus);
  const resetEcosystem = useEcosystemStore((s) => s.resetEcosystem);

  const activeTab: AccountTab = (section as AccountTab) || 'overview';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [activeTab]);

  useEffect(() => {
    if (!menuOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => setMenuOpen(false);
    document.addEventListener('pointerdown', dismiss);
    desktop.addEventListener('change', close);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      desktop.removeEventListener('change', close);
    };
  }, [menuOpen]);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [revisionComments, setRevisionComments] = useState<Record<string, string>>({});
  const [previewModal, setPreviewModal] = useState<{
    title: string;
    url: string;
    isImage: boolean;
  } | null>(null);

  const [profileForm, setProfileForm] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    city: profile.city,
    state: profile.state,
  });

  const [vehForm, setVehForm] = useState({
    vehicleType: 'Car' as VehicleType,
    manufacturer: 'Hyundai',
    model: 'Creta',
    year: 2023,
    fuelType: 'Petrol' as 'Petrol' | 'Diesel' | 'CNG' | 'Hybrid' | 'Electric',
    variant: 'SX(O)',
    registrationNo: '',
  });

  const [addrForm, setAddrForm] = useState({
    addressType: 'Home' as 'Home' | 'Office' | 'Fleet Yard',
    line1: '',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '380054',
  });

  const [ticketForm, setTicketForm] = useState({
    subject: '',
    category: 'Warranty',
    orderNumber: '',
  });

  const liveCustomerRecord =
    customers.find(c => c.id === profile.id) || profile;

  const customerOrders = useMemo(
    () =>
      orders.filter(o=>o.customerId===profile.id),
    [orders, profile]
  );

  const displayOrders = customerOrders;
  const customOrders = displayOrders.filter((o) => o.source === 'custom_order');

  const myJobs = useMemo(
    () =>
      productionJobs.filter(
        (j) =>
          j.customerId === profile.id
      ),
    [productionJobs, profile, customOrders]
  );

  const myFiles = useMemo(
    () =>
      orderFiles.filter(
        (f) =>
          f.customerId === profile.id ||
          myJobs.some((j) => j.orderNumber === f.orderNumber) ||
          displayOrders.some((o) => o.orderNumber === f.orderNumber)
      ),
    [orderFiles, profile.id, myJobs, displayOrders]
  );

  const myPayments = useMemo(
    () =>
      paymentLinks.filter(
        (pl) => pl.customerId === profile.id || (!!profile.phone && pl.customerPhone === profile.phone)
      ),
    [paymentLinks, profile]
  );

  const myWaNotifications = useMemo(
    () =>
      customerNotifications.filter(
        (n) => n.customerId === profile.id || n.customerId === liveCustomerRecord.id
      ),
    [customerNotifications, profile.id, liveCustomerRecord.id]
  );

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <SEOHead title="Customer Account" noindex />
        <h1 className="text-2xl font-bold text-slate-900">Signed Out of Customer Account</h1>
        <p className="text-sm text-slate-600">
          Sign in via our frontend demonstration auth screen to access your dashboard.
        </p>
        <Link
          to="/login"
          className="inline-block px-6 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  const navItems: { key: AccountTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { key: 'overview', label: 'Dashboard Overview', icon: User },
    { key: 'custom-orders', label: 'My Custom Orders & Proofs', icon: FileText },
    { key: 'files', label: 'My Uploaded & Final Files', icon: FolderOpen },
    { key: 'orders', label: 'All Orders & Tracking', icon: Package },
    { key: 'payments', label: 'Payment History & Links', icon: CreditCard },
    { key: 'whatsapp-history', label: 'WhatsApp Alerts Log', icon: MessageSquare },
    { key: 'preferences', label: 'Communication Opt-in', icon: Sliders },
    { key: 'profile', label: 'My Profile', icon: User },
    { key: 'wishlist', label: 'Wishlist', icon: Heart },
    { key: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { key: 'vehicles', label: 'My Vehicles', icon: Car },
    { key: 'installations', label: 'Installation Bookings', icon: Wrench },
    { key: 'warranty', label: 'Warranty Information', icon: ShieldCheck },
    { key: 'returns', label: 'Returns & Replacement', icon: RefreshCw },
    { key: 'tickets', label: 'Support Tickets', icon: LifeBuoy },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'settings', label: 'Account Settings', icon: Settings },
  ];

  const currentItem = navItems.find((item) => item.key === activeTab) ?? navItems[0];

  const handleOpenPreview = async (file: typeof orderFiles[number]) => {
    const url = await resolveFileObjectUrl(
      file.blobKey,
      file.fileName,
      file.mimeType,
      `Order ${file.orderNumber} · ${file.fileName}`
    );
    if (!url) return;
    setPreviewModal({
      title: `${file.fileName} (v${file.version})`,
      url,
      isImage: file.mimeType.startsWith('image/'),
    });
  };

  const handleResetAllDemo = () => {
    resetCatalogue();
    resetStorefrontState();
    resetOperations();
    resetCatalogueServices();
    resetEcosystem();
    resetAuth();
    toast.success('All demonstration data reset to initial defaults');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <SEOHead title="Customer Dashboard" noindex />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
        {/* Sidebar */}
        <aside
          ref={menuRef}
          className="account-menu min-w-0 lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-2.5 lg:p-4"
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
          }}
          onKeyDown={(event) => {
            if (menuOpen && event.key === 'Escape') {
              setMenuOpen(false);
              menuButton.current?.focus();
            }
          }}
        >
          <div className="hidden lg:block px-3 py-3 border-b border-slate-100 mb-2">
            <div className="text-sm font-bold text-slate-900">{profile.name}</div>
            <div className="text-xs text-slate-500 truncate">{profile.email}</div>
          </div>

          <button
            type="button"
            ref={menuButton}
            className="lg:hidden flex items-center w-full gap-2.5 rounded-xl bg-slate-100 px-3 py-2.5 text-left text-[13px] font-bold text-brand-900"
            aria-controls="account-links"
            aria-expanded={menuOpen}
            aria-label={`Account menu, ${currentItem.label}`}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <currentItem.icon className="w-4 h-4 shrink-0 text-brand-600" />
            <span>{currentItem.label}</span>
            <EllipsisVertical className="ml-auto w-5 h-5 shrink-0" aria-hidden="true" />
          </button>
          <nav
            id="account-links"
            aria-label="Account sections"
            className={`space-y-1 lg:block ${menuOpen ? 'block' : 'hidden'}`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <Link
                  key={item.key}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                  to={item.key === 'overview' ? '/account' : `/account/${item.key}`}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    active ? 'bg-brand-dark text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => {
                logout();
                toast.info('Signed out of demonstration customer account');
                navigate('/login');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 mt-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="account-content min-w-0 lg:col-span-9 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Welcome back, {profile.name}</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Demonstration customer account · Synced with Production, Files & WhatsApp
                  </p>
                </div>
                <Link
                  to="/custom-order"
                  className="px-4 py-2 rounded-xl bg-brand-lime text-brand-dark text-xs font-semibold hover:bg-lime-hover"
                >
                  + New Custom Battery Order
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
                {[
                  ['Total Orders', String(displayOrders.length)],
                  ['Custom Build Jobs', String(myJobs.length)],
                  ['Uploaded & Final Files', String(myFiles.length)],
                  ['WhatsApp Alerts', String(myWaNotifications.length)],
                ].map(([lbl, val]) => (
                  <div key={lbl} className="p-4 rounded-xl bg-white border border-slate-200">
                    <div className="text-xs text-slate-500">{lbl}</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">{val}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">Recent Orders & Production Status</h2>
                  <Link to="/account/custom-orders" className="text-xs font-semibold text-brand-600 hover:underline">
                    Manage Custom Proofs →
                  </Link>
                </div>
                <div className="divide-y divide-slate-100">
                  {displayOrders.slice(0, 4).map((ord) => (
                    <div key={ord.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div>
                        <div className="font-bold text-slate-900 font-mono">
                          {ord.orderNumber}{' '}
                          {ord.source && (
                            <span className="text-[11px] font-sans uppercase text-slate-500 ml-2">
                              {ord.source.replace(/_/g, ' ')}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {ord.items[0]?.productName} · {formatDate(ord.createdAt)}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold uppercase text-brand-700">
                          {(ord.productionStage || ord.orderStatus).replace(/_/g, ' ')}
                        </span>
                        <span className="font-bold tabular-nums">{formatINR(ord.totalAmount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'custom-orders' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">My Custom Orders, Timeline & Final Proof Approval</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Track production stages, inspect editor uploads, approve deliverables, or request revisions.
                  </p>
                </div>
                <Link
                  to="/custom-order"
                  className="px-4 py-2 rounded-xl bg-brand-lime text-brand-dark text-xs font-semibold"
                >
                  + New Custom Order
                </Link>
              </div>

              {myJobs.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
                  <p className="text-sm text-slate-600">No custom orders logged for this account yet.</p>
                  <Link
                    to="/custom-order"
                    className="inline-block px-4 py-2 rounded-xl bg-brand-lime text-brand-dark text-xs font-semibold"
                  >
                    Create Your First Custom Order
                  </Link>
                </div>
              ) : (
                myJobs.map((job) => {
                  const filesForJob = orderFiles.filter((f) => f.orderNumber === job.orderNumber);
                  const finalOrProcessed = filesForJob.filter(
                    (f) => f.category === 'final' || f.category === 'processed'
                  );
                  const canApproveOrRevise =
                    job.stage === 'review' || finalOrProcessed.length > 0;

                  return (
                    <div
                      key={job.id}
                      className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-base text-slate-900">
                              {job.orderNumber}
                            </span>
                            <span className="text-xs font-semibold uppercase text-brand-700">
                              Stage: {job.stage.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-slate-800 mt-1">
                            {job.productName} ({job.variant})
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Assigned Editor: {job.assignedEditorName || 'Queue'} · Courier:{' '}
                            {job.courierName ? `${job.courierName} (${job.trackingId})` : 'Pending dispatch'}
                          </div>
                        </div>
                        <div className="text-right text-xs">
                          <div className="text-slate-500">Approval Status</div>
                          <div
                            className={`font-bold uppercase mt-0.5 ${
                              job.customerApprovalStatus === 'approved'
                                ? 'text-emerald-700'
                                : job.customerApprovalStatus === 'revision_requested'
                                  ? 'text-amber-700'
                                  : 'text-brand-700'
                            }`}
                          >
                            {job.customerApprovalStatus.replace(/_/g, ' ')}
                          </div>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-700">Order & Production Timeline</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                          {job.timeline.map((step) => (
                            <div
                              key={step.id}
                              className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5"
                            >
                              <div className="font-bold text-slate-900">{step.title}</div>
                              <div className="text-slate-600">{step.description}</div>
                              <div className="text-[11px] text-slate-400">
                                {step.actor} · {formatDate(step.timestamp)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Files & Final Proof Preview */}
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-700">
                          Attached Reference & Processed Deliverables ({filesForJob.length})
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                          {filesForJob.map((file) => (
                            <div
                              key={file.id}
                              className="p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div className="min-w-0 flex-auto">
                                <div className="font-semibold text-slate-900">
                                  {file.fileName}
                                </div>
                                <div className="text-[11px] text-slate-500 uppercase">
                                  {file.category} · v{file.version} · {file.uploadedBy}
                                </div>
                              </div>
                              <div className="flex flex-wrap items-stretch gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenPreview(file)}
                                  className="px-2.5 py-1 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50 inline-flex items-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Preview
                                </button>
                                {(file.approvalStatus === 'approved' || file.category === 'reference') && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      downloadVaultFile(
                                        file.blobKey,
                                        file.fileName,
                                        file.mimeType,
                                        `Order ${file.orderNumber}`
                                      )
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-brand-lime text-brand-dark font-semibold inline-flex items-center gap-1"
                                  >
                                    <Download className="w-3.5 h-3.5" /> Download
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Approval & Revision Request Actions */}
                      {canApproveOrRevise && job.stage === 'review' && job.customerApprovalStatus !== 'approved' && (
                        <div className="pt-3 border-t border-slate-100 space-y-3">
                          <div className="text-xs font-bold text-slate-800">
                            Proof Sign-Off / Revision Feedback
                          </div>
                          <textarea
                            rows={2}
                            value={revisionComments[job.id] || ''}
                            onChange={(e) =>
                              setRevisionComments((prev) => ({
                                ...prev,
                                [job.id]: e.target.value,
                              }))
                            }
                            placeholder="Optional revision request notes (required if requesting revision)..."
                            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                          />
                          <div className="flex flex-wrap gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                customerRespondToOrderProof(
                                  job.orderNumber,
                                  'approved',
                                  profile.name,
                                  revisionComments[job.id] || 'Approved for dispatch.'
                                );
                                toast.success(
                  `${job.orderNumber} proof accepted. Awaiting admin approval.`
                                );
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                            >
                              <CheckCircle2 className="w-4 h-4" /> Approve Final Files
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const note = (revisionComments[job.id] || '').trim();
                                if (!note) {
                                  toast.error('Please enter revision instructions in the box above.');
                                  return;
                                }
                                customerRespondToOrderProof(
                                  job.orderNumber,
                                  'revision_requested',
                                  profile.name,
                                  note
                                );
                                toast.info(
                                  `Revision request sent to ${job.assignedEditorName || 'editor'}.`
                                );
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold"
                            >
                              <RotateCcw className="w-4 h-4" /> Request Revision
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'files' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  My Uploaded & Approved Files ({myFiles.length})
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Download reference files or customer-approved final engineering deliverables.
                </p>
              </div>
              <div className="account-files">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-4 py-3">File Name</th>
                      <th className="px-4 py-3">Order #</th>
                      <th className="px-4 py-3">Folder</th>
                      <th className="px-4 py-3">Version</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {myFiles.map((file) => (
                      <tr key={file.id}>
                        <td data-label="File Name" className="px-4 py-3 font-semibold text-slate-900">{file.fileName}</td>
                        <td data-label="Order #" className="px-4 py-3 font-mono">{file.orderNumber}</td>
                        <td data-label="Folder" className="px-4 py-3 uppercase text-slate-600">{file.category}</td>
                        <td data-label="Version" className="px-4 py-3 font-mono">v{file.version}</td>
                        <td data-label="Status" className="px-4 py-3 capitalize font-semibold text-brand-700">
                          {file.approvalStatus.replace(/_/g, ' ')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(file)}
                              className="px-2.5 py-1 rounded border border-slate-300 font-semibold hover:bg-slate-50"
                            >
                              Preview
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                downloadVaultFile(
                                  file.blobKey,
                                  file.fileName,
                                  file.mimeType,
                                  `Order ${file.orderNumber}`
                                )
                              }
                              className="px-2.5 py-1 rounded bg-brand-lime text-brand-dark font-semibold"
                            >
                              Download
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <h1 className="text-xl font-bold text-slate-900">All My Orders & Tracking</h1>
              <div className="space-y-3">
                {displayOrders.map((ord) => (
                  <div key={ord.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="font-mono font-bold text-slate-900">{ord.orderNumber}</span>
                        <span className="text-xs text-slate-500 ml-3">{formatDate(ord.createdAt)}</span>
                        {ord.source && (
                          <span className="text-[11px] font-semibold uppercase text-slate-500 ml-2">
                            · {ord.source.replace(/_/g, ' ')}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-semibold uppercase text-brand-700">
                          {ord.orderStatus.replace(/_/g, ' ')}
                        </span>
                        <span className="text-base font-extrabold text-slate-900 tabular-nums">
                          {formatINR(ord.totalAmount)}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-slate-600">
                      {ord.items.map((i) => `${i.productName} × ${i.quantity}`).join(', ')}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(selectedOrder?.id === ord.id ? null : ord)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                      >
                        {selectedOrder?.id === ord.id ? 'Hide Details' : 'Order Details'}
                      </button>
                      <Link
                        to={`/track-order?order=${ord.orderNumber}`}
                        className="px-3 py-1.5 rounded-lg bg-brand-lime text-brand-dark text-xs font-semibold hover:bg-lime-hover"
                      >
                        Track Order
                      </Link>
                      <button
                        type="button"
                        onClick={() => downloadDemoOrderInvoice(ord)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                      >
                        <Download className="w-3.5 h-3.5" /> Invoice
                      </button>
                    </div>
                    {selectedOrder?.id === ord.id && (
                      <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600 space-y-1">
                        <div>
                          Delivery Address: {ord.shippingAddress.line1}, {ord.shippingAddress.city} -{' '}
                          {ord.shippingAddress.pincode}
                        </div>
                        <div>
                          Payment: {ord.paymentMethod.toUpperCase()} ({ord.paymentStatus}) · Shipping:{' '}
                          {(ord.shippingStatus || 'pending').replace(/_/g, ' ')}
                          {ord.trackingId ? ` · Tracking ${ord.trackingId}` : ''}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900">Payment History & WhatsApp Payment Links</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Simulated demonstration payments across Storefront Checkout and WhatsApp Payment Links.
                </p>
              </div>

              {myPayments.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-slate-700">WhatsApp Payment Links</div>
                  {myPayments.map((pl) => (
                    <div
                      key={pl.id}
                      className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-mono font-bold text-slate-900">
                          {pl.linkCode} · {pl.orderNumber || 'Custom Payment'}
                        </div>
                        <div className="text-slate-600 mt-0.5">{pl.description}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Expires {pl.expiresAt} {pl.transactionRef ? `· Ref ${pl.transactionRef}` : ''}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-extrabold text-sm tabular-nums">{formatINR(pl.amount)}</span>
                        <span className="font-semibold uppercase text-brand-700">{pl.status}</span>
                        {['pending','failed'].includes(pl.status) && <Link className="rounded-lg px-3 py-2 bg-emerald-600 text-white" to={'/pay/'+pl.linkCode}>Pay now (demo)</Link>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-700">Order Invoices & Settlements</div>
                {displayOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-900">{ord.orderNumber}</span>
                      <span className="text-slate-500 ml-2">
                        {formatDate(ord.createdAt)} · {ord.paymentMethod.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 tabular-nums">
                      <span className="uppercase font-semibold text-emerald-700">{ord.paymentStatus}</span>
                      <span className="font-bold">{formatINR(ord.totalAmount)}</span>
                      <button
                        type="button"
                        onClick={() => downloadDemoOrderInvoice(ord)}
                        className="px-2.5 py-1 rounded border border-slate-300 font-semibold"
                      >
                        GST Invoice
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'whatsapp-history' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    WhatsApp Notification History (Demo)
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Simulated WhatsApp messages triggered by order placements, proof reviews, payments & dispatches.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    markCustomerNotificationsRead(profile.id);
                    toast.success('All notifications marked read');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                >
                  Mark All Read
                </button>
              </div>
              {myWaNotifications.length === 0 ? (
                <p className="text-sm text-slate-500">No simulated WhatsApp alerts yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {myWaNotifications.map((item) => (
                    <div
                      key={item.id}
                      className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900">
                          {item.title}{' '}
                          {item.orderNumber && (
                            <span className="font-mono text-brand-600 ml-1">({item.orderNumber})</span>
                          )}
                        </div>
                        <p className="text-slate-700">{item.message}</p>
                      </div>
                      <span className="text-slate-400 tabular-nums shrink-0">
                        {formatDate(item.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Communication Preferences & WhatsApp Opt-In
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Toggling WhatsApp Opt-Out immediately prevents automated promotional broadcasts and triggers opt-out compliance logs.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                {[
                  {
                    key: 'whatsappOptIn' as const,
                    title: 'WhatsApp Updates & Transactional Alerts (Demo)',
                    desc: 'Receive order confirmations, proof review links, payment links & dispatch tracking on WhatsApp.',
                    checked: liveCustomerRecord.whatsappOptIn ?? true,
                  },
                  {
                    key: 'emailOptIn' as const,
                    title: 'Email Invoices & Monthly Battery Health Tips',
                    desc: 'Receive downloadable GST tax invoices and seasonal battery care bulletins.',
                    checked: liveCustomerRecord.emailOptIn ?? true,
                  },
                  {
                    key: 'smsOptIn' as const,
                    title: 'SMS Technician Arrival Alerts',
                    desc: 'Short text alerts when doorstep technician is en route.',
                    checked: liveCustomerRecord.smsOptIn ?? true,
                  },
                ].map((pref) => (
                  <label
                    key={pref.key}
                    className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">{pref.title}</div>
                      <div className="text-slate-600 mt-0.5">{pref.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={pref.checked}
                      onChange={(e) => {
                        updateCustomerPreferences(liveCustomerRecord.id, {
                          [pref.key]: e.target.checked,
                        });
                        toast.success(`Updated ${pref.title}`);
                      }}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <h1 className="text-xl font-bold text-slate-900">My Profile</h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfile(profileForm);
                  toast.success('Profile updated in local storage (Demo)');
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                  <input
                    type="text"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <h1 className="text-xl font-bold text-slate-900">
                Saved Wishlist ({wishlistProducts.length})
              </h1>
              {wishlistProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Your wishlist is empty. Save batteries while browsing the shop.
                </p>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <h1 className="text-xl font-bold text-slate-900">Saved Addresses</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.addresses.map((addr) => (
                  <div key={addr.id} className="border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        {addr.addressType} {addr.isDefault ? '· Default' : ''}
                      </span>
                      <div className="flex gap-2">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => setDefaultAddress(addr.id)}
                            className="text-brand-600 font-semibold"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeAddress(addr.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-600">
                      {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addAddress({
                    fullName: profile.name,
                    phone: profile.phone,
                    addressType: addrForm.addressType,
                    line1: addrForm.line1,
                    city: addrForm.city,
                    state: addrForm.state,
                    pincode: addrForm.pincode,
                    isDefault: false,
                  });
                  setAddrForm({ ...addrForm, line1: '' });
                  toast.success('Address added');
                }}
                className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Street / Society Line 1"
                  value={addrForm.line1}
                  onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-brand-lime text-brand-dark text-xs font-semibold inline-flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Address
                </button>
              </form>
            </div>
          )}

          {activeTab === 'vehicles' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <h1 className="text-xl font-bold text-slate-900">My Saved Vehicles</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.vehicles.map((v) => (
                  <div
                    key={v.id}
                    className="border border-slate-200 rounded-xl p-4 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        {v.manufacturer} {v.model} ({v.year})
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {v.vehicleType} · {v.fuelType} · {v.variant}{' '}
                        {v.registrationNo ? `· ${v.registrationNo}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeVehicle(v.id)}
                      className="text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addVehicle(vehForm);
                  toast.success('Vehicle saved to garage');
                }}
                className="pt-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3"
              >
                <select
                  value={vehForm.vehicleType}
                  onChange={(e) =>
                    setVehForm({ ...vehForm, vehicleType: e.target.value as VehicleType })
                  }
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Car">Car</option>
                  <option value="Bike">Bike</option>
                  <option value="Commercial">Commercial</option>
                  <option value="EV">EV</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Manufacturer"
                  value={vehForm.manufacturer}
                  onChange={(e) => setVehForm({ ...vehForm, manufacturer: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="Model"
                  value={vehForm.model}
                  onChange={(e) => setVehForm({ ...vehForm, model: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-brand-lime text-brand-dark text-xs font-semibold"
                >
                  + Save Vehicle
                </button>
              </form>
            </div>
          )}

          {activeTab === 'installations' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h1 className="text-xl font-bold text-slate-900">Installation Bookings</h1>
              <div className="divide-y divide-slate-100 text-sm">
                {installations.filter(inst=>displayOrders.some(o=>o.orderNumber===inst.orderNumber)).map((inst) => (
                  <div key={inst.id} className="py-3 flex flex-wrap justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900">{inst.productName}</div>
                      <div className="text-xs text-slate-500">
                        Order {inst.orderNumber} · {inst.preferredDate} ({inst.preferredSlot}) · Tech:{' '}
                        {inst.technicianName}
                      </div>
                    </div>
                    <span className="text-xs font-semibold uppercase text-brand-700">
                      {inst.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'warranty' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h1 className="text-xl font-bold text-slate-900">
                Registered Warranty Information (Demo)
              </h1>
              {displayOrders.slice(0, 3).map((ord) => (
                <div
                  key={ord.id}
                  className="border border-slate-200 rounded-xl p-4 flex flex-wrap justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900 text-sm">
                      {ord.items[0]?.productName}
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      Invoice #{ord.orderNumber} · Purchased {formatDate(ord.createdAt)} · Warranty Active
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadDemoOrderInvoice(ord)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold"
                  >
                    Download Warranty Invoice
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h1 className="text-xl font-bold text-slate-900">Return & Replacement Requests</h1>
              <p className="text-sm text-slate-600">
                No active return requests. Need a fitment exchange or warranty claim? Raise a support ticket below.
              </p>
              <Link
                to="/account/tickets"
                className="inline-block px-4 py-2 rounded-lg bg-brand-lime text-brand-dark text-xs font-semibold"
              >
                Raise Support Request
              </Link>
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <h1 className="text-xl font-bold text-slate-900">Support Tickets</h1>
              <div className="space-y-2.5">
                {tickets.filter(t=>profile.email && t.customerEmail===profile.email).map((t) => (
                  <div
                    key={t.id}
                    className="border border-slate-200 rounded-xl p-4 flex justify-between items-center text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {t.ticketNumber} · {t.subject}
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {t.category} · Updated {t.lastUpdate}
                      </div>
                    </div>
                    <span className="font-semibold uppercase text-brand-700">
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addTicket({
                    customerName: profile.name,
                    customerEmail: profile.email,
                    subject: ticketForm.subject,
                    category: ticketForm.category,
                    orderNumber: ticketForm.orderNumber || undefined,
                    priority: 'medium',
                  });
                  setTicketForm({ subject: '', category: 'Warranty', orderNumber: '' });
                  toast.success('Support ticket logged (Demo)');
                }}
                className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Describe your issue..."
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-brand-lime text-brand-dark text-xs font-semibold"
                >
                  Submit Ticket
                </button>
              </form>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h1 className="text-xl font-bold text-slate-900">System & Order Notifications</h1>
              {myWaNotifications.map((n) => (
                <div key={n.id} className="border border-slate-200 rounded-xl p-4 text-xs text-slate-700">
                  <div className="font-bold text-slate-900">{n.title}</div>
                  <div className="mt-1">{n.message}</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h1 className="text-xl font-bold text-slate-900">Account & Demonstration Settings</h1>
              <p className="text-sm text-slate-600">
                Reset all locally persisted carts, custom orders, production jobs, WhatsApp messages, and Genmax work orders back to the original seed dataset.
              </p>
              <button
                type="button"
                onClick={handleResetAllDemo}
                className="px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
              >
                Reset All Demonstration Data
              </button>
            </div>
          )}
        </div>
      </div>

      {/* File Preview Modal */}
      {previewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-3xl w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">{previewModal.title}</h3>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewModal.url);
                  setPreviewModal(null);
                }}
                className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-semibold"
              >
                Close
              </button>
            </div>
            {previewModal.isImage ? (
              <img
                src={previewModal.url}
                alt={previewModal.title}
                className="w-full max-h-[65vh] object-contain rounded-xl bg-slate-950"
              />
            ) : (
              <iframe
                src={previewModal.url}
                title={previewModal.title}
                className="w-full h-[60vh] rounded-xl border border-slate-200"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
