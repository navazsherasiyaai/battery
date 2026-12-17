import { today, quoteShipping, validCoupon, configureProduct } from '@/src/utils/commerce';
import { usePickup, PickupFields } from '@/src/components/storefront/PickupFields';
import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileArchive,
  FileText,
  Image as ImageIcon,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { SEOHead } from '@/src/components/common/SEOHead';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { deleteFileBlob, saveFileBlob } from '@/src/utils/fileBlobDb';
import { formatINR, generateId } from '@/src/utils/formatters';
import { Order, PaymentMethod } from '@/src/types';

interface StagedUpload {
  localId: string;
  blobKey: string;
  file: File;
  fileName: string;
  fileSize: number;
  mimeType: string;
  extension: string;
  previewUrl?: string;
  progress: number;
  status: 'uploading' | 'completed' | 'failed' | 'cancelled';
  errorMsg?: string;
}


function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const CustomOrderPage: React.FC = () => {
  const customerProfile = useAuthStore((s) => s.customerProfile);
  const consent=useEcosystemStore(s=>s.crmContacts.find(c=>c.customerId===customerProfile.id)?.whatsappOptIn);
  const [updates,setUpdates]=useState(consent??false);
  const categories = useCatalogueStore((s) => s.categories);
  const products = useCatalogueStore((s) => s.products);
  const coupons = useOperationsStore((s) => s.coupons);
  const submitCustomOrder = useEcosystemStore((s) => s.submitCustomOrder);
  const storageSettings = useEcosystemStore((s) => s.storageSettings);
  const globalSettings = useEcosystemStore((s) => s.globalSettings);
  const ACCEPTED_EXTENSIONS = storageSettings.allowedExtensions;
  const zones = useEcosystemStore(s=>s.deliveryZones);
  const cities = useOperationsStore(s=>s.serviceCities);

  const defaultAddress = customerProfile.addresses[0];

  const [fullName, setFullName] = useState(customerProfile.name);
  const [email, setEmail] = useState(customerProfile.email);
  const [phone, setPhone] = useState(customerProfile.phone);
  const [whatsappNumber, setWhatsappNumber] = useState(
    customerProfile.whatsappNumber || customerProfile.phone
  );
  const [addressLine1, setAddressLine1] = useState(
    defaultAddress?.line1 || '42 Titanium Residency, SG Highway'
  );
  const [city, setCity] = useState(defaultAddress?.city || customerProfile.city || 'Ahmedabad');
  const [stateName, setStateName] = useState(
    defaultAddress?.state || customerProfile.state || 'Gujarat'
  );
  const [pincode, setPincode] = useState(defaultAddress?.pincode || '380054');

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === 'published'),
    [products]
  );

  const [selectedCategory, setSelectedCategory] = useState(
    categories[0]?.name || 'Car & SUV Batteries'
  );
  const filteredProducts = useMemo(() => {
    const match = publishedProducts.filter((p) => p.categoryName === selectedCategory);
    return match.length ? match : publishedProducts;
  }, [publishedProducts, selectedCategory]);

  const [selectedProductId, setSelectedProductId] = useState(filteredProducts[0]?.id || '');
  const [configuration, setConfiguration] = useState('');
  const base = filteredProducts.find(p=>p.id===selectedProductId) || filteredProducts[0];
  const activeProduct = base && configureProduct(base, configuration);

  const [variant, setVariant] = useState('Custom Busbar + 1.8m Heavy Duty Terminal Pack');
  const [quantity, setQuantity] = useState(1);
  const [requirements, setRequirements] = useState(
    'Custom polarity layout, lug terminal sizing 10mm, and serialized QR warranty plate.'
  );
  const [specialInstructions, setSpecialInstructions] = useState(
    'Please upload final wiring schematic for online approval before physical dispatch.'
  );

  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'store_pickup'>('standard');
  const [preferredDate, setPreferredDate] = useState(today(2));
  const pickup = usePickup(city);
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);

  const [stagedFiles, setStagedFiles] = useState<StagedUpload[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceTargetRef = useRef<string | null>(null);
  const timersRef = useRef<Record<string, number>>({});
  const temporary = useRef(new Map<string,string|undefined>());
  React.useEffect(()=>()=>{
    Object.values(timersRef.current).forEach(t=>window.clearInterval(t));
    for(const [key,url] of temporary.current){
      if(url) URL.revokeObjectURL(url);
      void deleteFileBlob(key);
    }
    temporary.current.clear();
  },[]);
  const discard = (key:string)=>{
    const url=temporary.current.get(key);
    if(url) URL.revokeObjectURL(url);
    temporary.current.delete(key);
    void deleteFileBlob(key);
  };

  const maxBytes = (storageSettings.maxFileSizeMb || 25) * 1024 * 1024;

  const startSimulatedUpload = (localId: string, file: File, blobKey: string) => {
    let pct = 15;
    if (timersRef.current[localId]) {
      window.clearInterval(timersRef.current[localId]);
    }
    const timer = window.setInterval(async () => {
      pct = Math.min(100, pct + 28);
      if (pct >= 100) {
        window.clearInterval(timer);
        delete timersRef.current[localId];
        const ok = await saveFileBlob(blobKey, file, storageSettings);
        if(!temporary.current.has(blobKey)){
          if(ok) void deleteFileBlob(blobKey);
          return;
        }
        setStagedFiles((prev) =>
          prev.map((item) =>
            item.blobKey !== blobKey || item.status !== 'uploading' ? item :
              ok ? { ...item, progress: 100, status: 'completed' } :
                { ...item, status: 'failed', errorMsg: 'Save failed. Retry or remove this file.' }
          )
        );
      } else {
        setStagedFiles((prev) =>
          prev.map((item) => (item.localId === localId ? { ...item, progress: pct } : item))
        );
      }
    }, 180);
    timersRef.current[localId] = timer;
  };

  const ingestFiles = (files: FileList | null) => {
    if (!files || !files.length) return;

    const replacingId = replaceTargetRef.current;
    replaceTargetRef.current = null;

    Array.from(files).slice(0,replacingId?1:files.length).forEach((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const validExt = ACCEPTED_EXTENSIONS.includes(ext);
      const validSize = file.size > 0 && file.size <= maxBytes;

      if (!validExt) {
        toast.error(
          `Unsupported file "${file.name}". Allowed: ${ACCEPTED_EXTENSIONS.join(', ').toUpperCase()}`
        );
        return;
      }

      const localId = replacingId || generateId('up').toLowerCase();
      const blobKey = generateId('blob').toLowerCase();
      const isImage = file.type.startsWith('image/') && !['psd', 'tiff'].includes(ext);
      const previewUrl = isImage ? URL.createObjectURL(file) : undefined;
      const old=stagedFiles.find(f=>f.localId===replacingId);
      if(old)discard(old.blobKey);
      temporary.current.set(blobKey,previewUrl);

      const entry: StagedUpload = {
        localId,
        blobKey,
        file,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || `application/${ext}`,
        extension: ext,
        previewUrl,
        progress: validSize ? 12 : 0,
        status: validSize ? 'uploading' : 'failed',
        errorMsg: validSize
          ? undefined
          : !file.size ? 'Empty or unreadable file. Choose a different file.'
          : `Exceeds max file size limit of ${storageSettings.maxFileSizeMb} MB.`,
      };

      setStagedFiles((prev) => {
        if (replacingId) {
          return prev.map((item) => (item.localId === replacingId ? entry : item));
        }
        return [entry, ...prev];
      });

      if (validSize) {
        startSimulatedUpload(localId, file, blobKey);
      }
    });
  };

  const handleCancelUpload = (localId: string) => {
    if (timersRef.current[localId]) {
      window.clearInterval(timersRef.current[localId]);
      delete timersRef.current[localId];
    }
    setStagedFiles((prev) =>
      prev.map((item) =>
        item.localId === localId ? { ...item, status: 'cancelled', errorMsg: 'Cancelled by user' } : item
      )
    );
  };

  const handleRetryUpload = (item: StagedUpload) => {
    if (!item.fileSize) return toast.error('Replace this empty file with a readable copy.');
    if (item.fileSize > maxBytes) {
      toast.error(`File exceeds configured ${storageSettings.maxFileSizeMb} MB limit.`);
      return;
    }
    setStagedFiles((prev) =>
      prev.map((f) =>
        f.localId === item.localId ? { ...f, status: 'uploading', progress: 15, errorMsg: undefined } : f
      )
    );
    startSimulatedUpload(item.localId, item.file, item.blobKey);
  };

  const handleRemoveFile = (localId: string) => {
    if (timersRef.current[localId]) {
      window.clearInterval(timersRef.current[localId]);
      delete timersRef.current[localId];
    }
    const target=stagedFiles.find(f=>f.localId===localId);
    if(target)discard(target.blobKey);
    setStagedFiles(prev=>prev.filter(f=>f.localId!==localId));
  };

  const unitPrice = activeProduct?.sellingPrice || 5490;
  const productSubtotal = unitPrice * quantity;
  const customizationCharge = globalSettings.customizationBaseFee;

  const couponDiscount = useMemo(() => {
    if (!appliedCouponCode) return 0;
    const c = coupons.find((x) => x.code === appliedCouponCode && x.isActive);
    if (!c || !validCoupon(c,[activeProduct.categorySlug]) || productSubtotal<c.minOrderAmount) return 0;
    if (c.discountType === 'flat') return Math.min(c.discountValue, productSubtotal);
    const pct = Math.round((productSubtotal * c.discountValue) / 100);
    return c.maxDiscount ? Math.min(pct, c.maxDiscount) : pct;
  }, [appliedCouponCode, coupons, productSubtotal, activeProduct?.categorySlug]);
  const quote = quoteShipping(city, productSubtotal-couponDiscount, zones, cities);
  const deliveryCharges = quote[deliveryMethod];

  const taxableBase = Math.max(0, productSubtotal + customizationCharge - couponDiscount);
  const productRate=activeProduct?.gstPercentage??globalSettings.defaultGstRate;
  const gstAmount = Math.round((productSubtotal-couponDiscount)*productRate/(100+productRate)
    + customizationCharge*globalSettings.defaultGstRate/(100+globalSettings.defaultGstRate));
  const grandTotal = taxableBase + deliveryCharges;

  const handleApplyCoupon = () => {
    const clean = couponInput.trim().toUpperCase();
    const matched = coupons.find((c) => c.code === clean && c.isActive);
    if (!matched || !validCoupon(matched,[activeProduct.categorySlug]) || productSubtotal<matched.minOrderAmount) {
      toast.error('Coupon is invalid or not eligible for this order.');
      return;
    }
    setAppliedCouponCode(matched.code);
    toast.success(`Coupon ${matched.code} applied to custom order!`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.includes('@') || !/^[6-9]\d{9}$/.test(phone) || !/^[6-9]\d{9}$/.test(whatsappNumber)) {
      toast.error('Please enter valid customer name, email, and 10-digit mobile number.');
      return;
    }
    if (!activeProduct) {
      toast.error('Please select a base battery product.');
      return;
    }
    if (!preferredDate || preferredDate < today() || !/^\d{6}$/.test(pincode) || !addressLine1.trim()) return toast.error('Check address, pincode and date.');
    if (deliveryMethod==='store_pickup' ? !pickup.slot : !quote.available) return toast.error('Select an available delivery city or pickup hub.');
    if (!Number.isInteger(quantity) || quantity>activeProduct.stock) return toast.error('Check the available stock and quantity.');
    if (stagedFiles.some(f=>f.status==='failed'||f.status==='cancelled')) return toast.error('Retry or remove unfinished files.');
    const uploading = stagedFiles.some((f) => f.status === 'uploading');
    if (uploading) {
      toast.error('Please wait for file uploads to complete before submitting.');
      return;
    }

    const completedFiles = stagedFiles.filter((f) => f.status === 'completed');

    const { order } = submitCustomOrder({
      customerId: useAuthStore.getState().isCustomerAuthenticated ? customerProfile.id : undefined,
      whatsappOptIn:updates,
      pickupHub: deliveryMethod==='store_pickup' ? pickup.description : undefined,
      preferredSlot: deliveryMethod==='store_pickup' ? pickup.slot : undefined,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      whatsappNumber: whatsappNumber.trim() || phone.trim(),
      address: {
        addressType: 'Home',
        line1: addressLine1.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
      },
      category: selectedCategory,
      productId: activeProduct.id,
      productName: activeProduct.name,
      variant,
      quantity,
      requirements: requirements.trim(),
      specialInstructions: specialInstructions.trim(),
      deliveryMethod,
      preferredDate,
      deliveryInstructions,
      paymentMethod,
      unitPrice,
      customizationCharge,
      deliveryCharges,
      gstAmount,
      couponCode: appliedCouponCode || undefined,
      couponDiscount,
      grandTotal,
      uploadedFiles: completedFiles.map((f) => ({
        blobKey: f.blobKey,
        fileName: f.fileName,
        fileSize: f.fileSize,
        mimeType: f.mimeType,
        extension: f.extension,
      })),
    });

    for(const file of completedFiles){
      temporary.current.delete(file.blobKey);
      if(file.previewUrl)URL.revokeObjectURL(file.previewUrl);
    }
    sessionStorage.setItem('lastOrder',order.orderNumber);
    setSubmittedOrder(order);
    window.scrollTo(0,0);
    toast.success(
      `Custom Order ${order.orderNumber} logged & synced across Customer, Production & WhatsApp!`
    );
  };

  if (submittedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <SEOHead title="Custom Order Confirmed" noindex />
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Demonstration Custom Order Placed
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">
                {submittedOrder.orderNumber}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Your custom battery specification & reference files have been synchronized to your Customer Account, the Admin Production Queue, Editor Portal, and WhatsApp Automation Logs.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-slate-900">Specification Summary</div>
              <p className="text-slate-600">{submittedOrder.customOrderDetails?.productTitle}</p>
              <p className="text-slate-600">Variant: {submittedOrder.customOrderDetails?.variant}</p>
              <p className="text-slate-600">Assigned Editor: {submittedOrder.assignedEditorName}</p>
              <p className="text-slate-600">Stage: Order Placed (Production Queue)</p>
            </div>
            <div className="space-y-1">
              <div className="font-bold text-slate-900">Delivery & Payment</div>
              <p className="text-slate-600">
                {submittedOrder.customerName} · {submittedOrder.customerPhone}
              </p>
              <p className="text-slate-600">
                {submittedOrder.shippingAddress.line1}, {submittedOrder.shippingAddress.city} -{' '}
                {submittedOrder.shippingAddress.pincode}
              </p>
              <p className="text-slate-900 font-bold tabular-nums pt-1">
                Grand Total: {formatINR(submittedOrder.totalAmount)} ({submittedOrder.paymentMethod.toUpperCase()} · Demo)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/account/custom-orders"
              className="px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold hover:bg-lime-hover"
            >
              View in Customer Dashboard
            </Link>
            <Link
              to="/admin/production"
              className="px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold hover:bg-lime-hover"
            >
              Open Production Kanban
            </Link>
            <Link
              to="/editor/dashboard"
              className="inline-flex items-center justify-center text-center px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50"
            >
              Open Editor Portal
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedOrder(null);
                setStagedFiles([]);
              }}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50"
            >
              Create Another Custom Order
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <SEOHead
        title="Custom Battery Pack & Spec Order"
        description="Submit custom battery terminal layouts, solar bank configurations, and reference schematics with online proof approval."
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Custom Build & File Intake (Demo)
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Custom Battery & Fabrication Order
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Upload rack schematics, wiring layouts, or label specifications. Review processed editor proofs directly in your account before dispatch.
          </p>
        </div>
        <div className="text-xs text-slate-600 flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Demo Uploader · IndexedDB Local Vault (Max {storageSettings.maxFileSizeMb} MB/file)</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Intake */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: Customer Information */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">1. Customer & Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mobile Number</label>
                <input
                  type="tel"
                  maxLength={10}
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  WhatsApp Number (for Proof & Tracking Alerts)
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  required
                  value={whatsappNumber}
                  onChange={(e) => {setWhatsappNumber(e.target.value.replace(/\D/g, ''));setUpdates(false)}}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="flex gap-2 items-center mb-3">
                  <input type="checkbox" checked={updates} onChange={e=>setUpdates(e.target.checked)}/>
                  Receive WhatsApp updates and reminders for this number
                </label>
                <label className="block font-semibold text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-3 gap-3 sm:col-span-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Pincode</label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Product & Custom Requirements */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">2. Product & Custom Specification</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Battery Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    const nextFirst = publishedProducts.find((p) => p.categoryName === e.target.value);
                    if (nextFirst) setSelectedProductId(nextFirst.id);
                    setConfiguration('');
                  }}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Base Battery Model</label>
                <select
                  value={activeProduct?.id || ''}
                  onChange={e=>{setConfiguration('');setSelectedProductId(e.target.value)}}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {filteredProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatINR(p.sellingPrice)}
                    </option>
                  ))}
                </select>
              </div>
              {!!base?.options?.length && <label>Product configuration
                <select className="block w-full p-2 border rounded-lg" value={configuration} onChange={e=>setConfiguration(e.target.value)}>
                  <option value="">Standard</option>{base.options.map(o=><option key={o.label} value={o.label}>{o.label} · {formatINR(o.price)}</option>)}
                </select>
              </label>}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Custom Variant / Configuration</label>
                <select
                  value={variant}
                  onChange={(e) => setVariant(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option>Custom Busbar + 1.8m Heavy Duty Terminal Pack</option>
                  <option>Parallel Rack Harness + Anderson SB50 Connector</option>
                  <option>Reverse Polarity Adapter + Digital Serial Plate</option>
                  <option>Solar C10 Bank Interconnect Kit + Custom Branding</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quantity</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Custom Requirements</label>
                <textarea
                  rows={3}
                  required
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Describe cable lengths, terminal orientation, busbar spacing, or branding stickers..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Special Instructions for Editor</label>
                <textarea
                  rows={2}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Reference File Uploader */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3. Reference File Uploader (Multi-File)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Supported: {ACCEPTED_EXTENSIONS.join(', ')} · Max {storageSettings.maxFileSizeMb} MB per file
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  replaceTargetRef.current = null;
                  fileInputRef.current?.click();
                }}
                className="px-3.5 py-2 rounded-lg bg-brand-lime text-brand-dark text-xs font-semibold hover:bg-lime-hover"
              >
                Select Files
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_EXTENSIONS.map(x=>'.'+x).join(',')}
              onChange={(e) => {
                ingestFiles(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                ingestFiles(e.dataTransfer.files);
              }}
              onClick={() => {
                replaceTargetRef.current = null;
                fileInputRef.current?.click();
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  replaceTargetRef.current = null;
                  fileInputRef.current?.click();
                }
              }}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-brand-600 bg-brand-50/70'
                  : 'border-slate-300 bg-slate-50 hover:border-brand-500'
              }`}
            >
              <UploadCloud className="w-8 h-8 text-brand-600 mx-auto mb-2" />
              <div className="text-sm font-semibold text-slate-900">
                Drag and drop reference schematics, photos, or ZIP packages here
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Files stay locally in your browser IndexedDB vault for immediate preview across Customer, Editor & Admin.
              </div>
            </div>

            {stagedFiles.length > 0 && (
              <div className="space-y-2.5">
                {stagedFiles.map((item) => (
                  <div
                    key={item.localId}
                    className="border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {item.previewUrl ? (
                        <img
                          src={item.previewUrl}
                          alt={item.fileName}
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                          {item.extension === 'zip' ? (
                            <FileArchive className="w-5 h-5" />
                          ) : ['psd', 'tiff'].includes(item.extension) ? (
                            <ImageIcon className="w-5 h-5" />
                          ) : (
                            <FileText className="w-5 h-5" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">{item.fileName}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {formatBytes(item.fileSize)} · {item.extension.toUpperCase()} ·{' '}
                          <span
                            className={
                              item.status === 'completed'
                                ? 'text-emerald-700 font-semibold'
                                : item.status === 'failed' || item.status === 'cancelled'
                                  ? 'text-red-600 font-semibold'
                                  : 'text-brand-600 font-semibold'
                            }
                          >
                            {item.status === 'uploading'
                              ? `Uploading ${item.progress}%`
                              : item.status === 'completed'
                                ? 'Ready'
                                : item.errorMsg || item.status}
                          </span>
                        </div>
                        {item.status === 'uploading' && (
                          <div className="w-full h-1.5 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
                            <div
                              className="h-full bg-brand-600 transition-all"
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 text-xs">
                      {item.status === 'uploading' && (
                        <button
                          type="button"
                          onClick={() => handleCancelUpload(item.localId)}
                          className="p-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-white"
                          title="Cancel Upload"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {(item.status === 'failed' || item.status === 'cancelled') && (
                        <button
                          type="button"
                          onClick={() => handleRetryUpload(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-lime text-brand-dark font-semibold"
                        >
                          <RotateCcw className="w-3 h-3" /> Retry
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          replaceTargetRef.current = item.localId;
                          fileInputRef.current?.click();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-semibold"
                        title="Replace File"
                      >
                        <RefreshCw className="w-3 h-3" /> Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(item.localId)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                        title="Remove File"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {stagedFiles.some((f) => f.status === 'failed') && (
              <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>One or more files failed validation or were cancelled. Replace or remove failed items.</span>
              </div>
            )}
          </section>

          {/* Section 4: Delivery & Simulated Payment */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">4. Delivery & Payment Method (Demo)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <button
                type="button"
                onClick={() => setDeliveryMethod('standard')}
                className={`p-4 rounded-xl border text-left ${
                  deliveryMethod === 'standard' ? 'border-brand-600 bg-brand-50/70' : 'border-slate-200'
                }`}
              >
                <div className="text-sm font-bold text-slate-900">Doorstep Delivery</div>
                <div className="text-slate-500 mt-1">Courier dispatch after customer proof approval</div>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod('store_pickup')}
                className={`p-4 rounded-xl border text-left ${
                  deliveryMethod === 'store_pickup' ? 'border-brand-600 bg-brand-50/70' : 'border-slate-200'
                }`}
              >
                <div className="text-sm font-bold text-slate-900">Local Store Pickup (Free)</div>
                <div className="text-slate-500 mt-1">Choose a hub and collection time</div>
              </button>
            </div>
            {deliveryMethod==='store_pickup' ? <PickupFields pickup={pickup}/> : !quote.available && <p className="text-red-600">Delivery unavailable here. Choose pickup or change city.</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Preferred Target Date</label>
                <input
                  type="date" min={today()} required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Demo Payment Preference</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="upi">UPI / WhatsApp Pay (Demo)</option>
                  <option value="credit_card">Credit / Debit Card (Demo)</option>
                  <option value="net_banking">Net Banking (Demo)</option>
                  <option value="cod">Pay Upon Approval / COD (Demo)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Delivery Instructions</label>
                <input
                  type="text"
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Optional gate access, dock hours, or contact person..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Order Summary */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5 sticky top-28">
          <h2 className="text-base font-bold text-slate-900">Custom Order Cost Breakdown</h2>

          <div className="text-xs space-y-2 border-b border-slate-200 pb-4">
            <div className="font-bold text-slate-900">{activeProduct?.name || 'Battery Pack'}</div>
            <div className="text-slate-500">{variant}</div>
            <div className="text-slate-500">
              Qty: {quantity} × {formatINR(unitPrice)} · Attached Files: {stagedFiles.filter((f) => f.status === 'completed').length}
            </div>
          </div>

          {/* Coupon Box */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Apply Promo Coupon</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="e.g. WELCOME250"
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono uppercase"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
              >
                Apply
              </button>
            </div>
          </div>

          <div className="space-y-2.5 text-xs text-slate-600 tabular-nums pt-2 border-t border-slate-200">
            <div className="flex justify-between">
              <span>Base Product Price ({quantity} unit)</span>
              <span>{formatINR(productSubtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Customization & Proof Fabrication</span>
              <span>{formatINR(customizationCharge)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery ({deliveryMethod === 'store_pickup' ? 'Store Pickup' : 'Doorstep'})</span>
              <span>{deliveryCharges === 0 ? 'Free' : formatINR(deliveryCharges)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Coupon Discount ({appliedCouponCode})</span>
                <span>−{formatINR(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Included GST · product &amp; fabrication</span>
              <span>{formatINR(gstAmount)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900 pt-3 border-t border-slate-200">
              <span>Grand Total</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-brand-lime hover:bg-lime-hover text-brand-dark text-sm font-bold transition-colors"
          >
            Submit Custom Order (Demo)
          </button>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Submitting creates a synchronized demonstration order across Customer Dashboard, Production Kanban, Cloud Files, Editor Portal, and WhatsApp Automations.
          </p>
        </aside>
      </form>
    </div>
  );
};
