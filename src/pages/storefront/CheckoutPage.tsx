import React, { useState } from 'react';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { usePickup, PickupFields } from '@/src/components/storefront/PickupFields';
import { today, quoteShipping, configureProduct } from '@/src/utils/commerce';
import { saveFileBlob, deleteFileBlob } from '@/src/utils/fileBlobDb';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Download,
  Lock,
  MapPin,
  PackageCheck,
  Truck,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Order, PaymentMethod } from '@/src/types';
import { useCartStore, snapshotCart } from '@/src/stores/useCartStore';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { SEOHead } from '@/src/components/common/SEOHead';
import { formatINR } from '@/src/utils/formatters';
import { downloadDemoOrderInvoice } from '@/src/utils/invoiceGenerator';

export const CheckoutPage: React.FC = () => {
  const items = useCartStore((s) => s.items);
  const appliedCouponCode = useCartStore((s) => s.appliedCouponCode);
  const selectedCity = useCartStore((s) => s.selectedCity);
  const selectedPincode = useCartStore((s) => s.selectedPincode);
  const getSummary = useCartStore((s) => s.getSummary);
  const clearCart = useCartStore((s) => s.clearCart);

  const customerProfile = useAuthStore((s) => s.customerProfile);
  const consent = useEcosystemStore(s=>s.crmContacts.find(c=>c.customerId===customerProfile.id)?.whatsappOptIn);
  const [updates,setUpdates]=useState(consent??false);
  const placeOrder = useOperationsStore((s) => s.placeOrder);
  const zones = useEcosystemStore(s=>s.deliveryZones);
  const cities = useOperationsStore(s=>s.serviceCities);
  const settings = useEcosystemStore(s=>s.storageSettings);
  const [references,setReferences]=useState<File[]>([]);
  const [saving,setSaving]=useState(false);
  const recordAbandonedCart = useEcosystemStore((s) => s.recordAbandonedCart);

  const defaultAddr = customerProfile.addresses[0];

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Step 1: Customer Details
  const [fullName, setFullName] = useState(customerProfile.name);
  const [email, setEmail] = useState(customerProfile.email);
  const [phone, setPhone] = useState(customerProfile.phone);
  const [isGuest, setIsGuest] = useState(!useAuthStore.getState().isCustomerAuthenticated);

  // Step 2: Address
  const [addressType, setAddressType] = useState<'Home' | 'Office' | 'Fleet Yard'>(defaultAddr?.addressType || 'Home');
  const [line1, setLine1] = useState(defaultAddr?.line1 || '42 Titanium Residency, SG Highway');
  const [line2, setLine2] = useState(defaultAddr?.line2 || 'Bodakdev');
  const [landmark, setLandmark] = useState(defaultAddr?.landmark || 'Near Rajpath Club');
  const [city, setCity] = useState(selectedCity || defaultAddr?.city || 'Ahmedabad');
  const [stateName, setStateName] = useState(defaultAddr?.state || 'Gujarat');
  const [pincode, setPincode] = useState(selectedPincode || defaultAddr?.pincode || '380054');
  const [gstNumber, setGstNumber] = useState('');
  const [sameBilling, setSameBilling] = useState(true);
  const [billing,setBilling]=useState('');

  // Step 3: Delivery & Installation
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express' | 'store_pickup'>(items.at(-1)?.deliveryMethod || 'standard');
  const [preferredDate, setPreferredDate] = useState(items.at(-1)?.installationDate || today(1));
  const pickup = usePickup(city);
  const [preferredSlot, setPreferredSlot] = useState(items.at(-1)?.installationSlot || '10:00 AM – 01:00 PM');
  React.useEffect(()=>{window.scrollTo(0,0)},[step]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Step 4: Payment Method (Mock Only - No CVV / PIN / Real Card Data)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');

  const summary = getSummary(deliveryMethod,city);
  const quote = quoteShipping(city,summary.subtotal-summary.couponDiscount-summary.exchangeDiscountTotal,zones,cities);
  const pickupMode = deliveryMethod==='store_pickup';
  const available = pickupMode ? !!pickup.slot : quote.available;

  const validateStep1 = () => {
    if (fullName.trim().length < 2) {
      toast.error('Please enter your full name.');
      return false;
    }
    if (!email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return false;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      toast.error('Please enter a valid 10-digit Indian mobile number.');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if ((!sameBilling && billing.trim().length<5) || line1.trim().length < 5 || city.trim().length < 2 || !/^\d{6}$/.test(pincode.trim())) {
      toast.error('Please enter a valid street address, city, and 6-digit pincode.');
      return false;
    }
    return true;
  };

  const handleConfirmDemoOrder = async () => {
    if(saving || !available || !preferredDate || preferredDate<today()) return toast.error('Check delivery availability and date.');
    for(const i of items){
      const model=useCatalogueStore.getState().products.find(p=>p.id===i.productId && p.status==='published');
      const qty=items.filter(x=>x.productId===i.productId).reduce((n,x)=>n+x.quantity,0);
      if(!model || !Number.isInteger(i.quantity) || i.quantity<1 || model.stock<qty) return toast.error('Check stock and quantity for '+i.product.name);
      const current=configureProduct(model,i.product.selectedOption);
      if(current.selectedOption!==i.product.selectedOption || current.sellingPrice!==i.product.sellingPrice || current.exchangeDiscount!==i.product.exchangeDiscount) return toast.error('Price changed. Re-add '+model.name+' to your cart.');
    }
    setSaving(true);
    const uploads=[];
    for (const file of references) {
      const key=crypto.randomUUID();
      if(!await saveFileBlob(key,file,settings)){
        await Promise.all(uploads.map(u=>deleteFileBlob(u.key)));
        setSaving(false);
        return;
      }
      uploads.push({file,key});
    }
    const customer = useOperationsStore.getState().upsertCustomerFromOrder({
      id:isGuest || !useAuthStore.getState().isCustomerAuthenticated ? undefined : customerProfile.id,
      name:fullName.trim(), email:email.trim(), phone:phone.trim(), city,state:stateName,orderAmount:summary.finalPayable,
      whatsappOptIn:updates,whatsappNumber:phone.trim()
    });
    const orderItems = items.map((i) => {
      const exDiscount = i.withExchange && i.product.exchangeAvailable ? i.product.exchangeDiscount : 0;
      const instFee = i.includeInstallation && i.product.installationAvailable ? i.product.installationCharge : 0;
      const lineTotal = (i.product.sellingPrice - exDiscount + instFee) * i.quantity;
      return {
        productId: i.product.id,
        sku: i.product.sku,
        productName: i.product.name,
        brandName: i.product.brandName,
        quantity: i.quantity,
        unitPrice: i.product.sellingPrice,
        withExchange: i.withExchange && i.product.exchangeAvailable,
        exchangeDiscountPerUnit: exDiscount,
        includeInstallation: i.includeInstallation && i.product.installationAvailable,
        installationCharge: instFee,
        lineTotal,
      };
    });

    const hasInstall = orderItems.some((i) => i.includeInstallation);
    const hasExchange = orderItems.some((i) => i.withExchange);

    const newOrder = placeOrder({
      customerId: customer.id,
      source: 'website',
      pickupHub: pickupMode ? pickup.description : undefined,
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      items: orderItems,
      shippingAddress: {
        addressType,
        line1,
        line2,
        landmark,
        city,
        state: stateName,
        pincode,
        gstNumber: gstNumber.trim() || undefined,
      },
      deliveryMethod,
      preferredDate,
      preferredSlot: pickupMode ? pickup.slot : preferredSlot,
      specialInstructions: [specialInstructions.trim(),sameBilling?'':'Billing address: '+billing.trim()].filter(Boolean).join(' · '),
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'cod_due' : 'paid',
      orderStatus: 'confirmed',
      installationStatus: hasInstall ? 'scheduled' : 'not_requested',
      exchangeStatus: hasExchange ? 'pending_inspection' : 'none',
      couponCode: appliedCouponCode || undefined,
      subtotal: summary.subtotal,
      exchangeDiscountTotal: summary.exchangeDiscountTotal,
      couponDiscount: summary.couponDiscount,
      deliveryCharges: summary.deliveryCharges,
      installationCharges: summary.installationCharges,
      gstAmount: summary.gstBreakdown.totalTax,
      totalAmount: summary.finalPayable,
    });

    for (const {file,key} of uploads) useEcosystemStore.getState().addOrderFile({
      orderId:newOrder.id, orderNumber:newOrder.orderNumber, customerId:customer.id, customerName:fullName, blobKey:key,
      fileName:file.name, fileSize:file.size, mimeType:file.type, extension:file.name.split('.').pop()!.toLowerCase(),
      uploadedBy:fullName,uploadedByRole:'customer',category:'reference'
    });
    sessionStorage.setItem('lastOrder',newOrder.orderNumber);
    setPlacedOrder(newOrder);
    clearCart();
    setStep(5);
    toast.success(`Demo Order ${newOrder.orderNumber} placed and synced with Admin & WhatsApp!`);
  };

  const handleSimulateAbandonedCart = () => {
    if (!validateStep1()) return;
    localStorage.removeItem('voltora-last-cart');
    const crm=useEcosystemStore.getState();
    const contact=crm.crmContacts.find(c=>c.phone===phone.trim());
    if(contact)crm.updateCrmContact(contact.id,{whatsappOptIn:updates});
    else if(updates)crm.addCrmContact({name:fullName.trim(),phone:phone.trim(),whatsappNumber:phone.trim(),
      email:email.trim(),city:city.trim()||selectedCity,leadSource:'Checkout',whatsappOptIn:true,emailOptIn:false,
      tags:['Checkout'],assignedAgentName:'Unassigned',notes:'',totalOrders:0,lifetimeValue:0});
    recordAbandonedCart({
      customerId: isGuest ? undefined : customerProfile.id,
      customerName: fullName.trim() || customerProfile.name,
      phone: phone.trim() || customerProfile.phone,
      email: email.trim() || customerProfile.email,
      city: city.trim() || selectedCity,
      ...snapshotCart(items,summary),
    });
    toast.info(updates?'Cart saved for scheduled recovery (Demo).':'Cart saved without WhatsApp reminders.');
  };

  if (items.length === 0 && step !== 5) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <SEOHead title="Checkout" noindex />
        <h1 className="text-2xl font-bold text-slate-900">No items in cart for checkout</h1>
        <p className="text-sm text-slate-600">Add a battery to your cart before starting checkout.</p>
        <Link to="/shop" className="inline-block px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold">
          Browse Batteries
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5 sm:space-y-8">
      <SEOHead title="Checkout" noindex />

      {/* Progress Steps */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div className="checkout-steps grid grid-cols-5 sm:gap-2 text-center text-xs">
          {[
            [1, 'Customer', UserCheck],
            [2, 'Address', MapPin],
            [3, 'Delivery', Truck],
            [4, 'Payment', CreditCard],
            [5, 'Confirmed', PackageCheck],
          ].map(([num, label, Icon]) => {
            const StepIcon = Icon as React.FC<{ className?: string }>;
            const current = step === num;
            const done = step > (num as number);
            return (
              <div
                key={String(num)}
                aria-current={current ? "step" : undefined}
                className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-semibold ${
                  current
                    ? 'bg-brand-dark text-white'
                    : done
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-500'
                }`}
              >
                <StepIcon className="w-4 h-4 shrink-0" />
                <span className="truncate">{String(label)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {step === 5 && placedOrder ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 max-w-3xl mx-auto space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-semibold text-emerald-700">Demonstration Order Confirmed</div>
              <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                Order #{placedOrder.orderNumber}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Your order has been logged in Customer Orders, Admin Order Management, and Installation/Exchange queues.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1">
            <div>
              <div className="font-bold text-slate-900 mb-1">Delivery & Installation</div>
              <p className="text-slate-600">{placedOrder.customerName} · {placedOrder.customerPhone}</p>
              <p className="text-slate-600">
                {placedOrder.pickupHub || [placedOrder.shippingAddress.line1,placedOrder.shippingAddress.city,placedOrder.shippingAddress.pincode].join(', ')}
              </p>
              <p className="text-slate-600 mt-1">
                Mode: <strong className="uppercase">{placedOrder.deliveryMethod.replace('_', ' ')}</strong> · Slot: {placedOrder.preferredDate} ({placedOrder.preferredSlot})
              </p>
            </div>
            <div>
              <div className="font-bold text-slate-900 mb-1">Payment & Summary</div>
              <p className="text-slate-600">Method: <strong className="uppercase">{placedOrder.paymentMethod.replace('_', ' ')}</strong></p>
              <p className="text-slate-600">Status: <strong className="uppercase">{placedOrder.paymentStatus.replace('_', ' ')}</strong></p>
              <p className="text-slate-900 font-bold text-sm mt-1 tabular-nums">
                Total Paid / Payable: {formatINR(placedOrder.totalAmount)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => downloadDemoOrderInvoice(placedOrder)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold hover:bg-lime-hover"
            >
              <Download className="w-4 h-4" />
              Download Demo GST Invoice
            </button>
            <Link
              to={`/track-order?order=${placedOrder.orderNumber}`}
              className="px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold hover:bg-lime-hover"
            >
              Track Order
            </Link>
            <Link
              to="/shop"
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form Steps */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            {step === 1 && (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-3 items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-900">Step 1: Customer Details</h2>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isGuest}
                      onChange={(e) => setIsGuest(e.target.checked)}
                      className="rounded border-slate-300 text-brand-600"
                    />
                    Guest Checkout
                  </label>
                </div>
                <label className="flex gap-2 text-xs items-center">
                  <input type="checkbox" checked={updates} onChange={e=>setUpdates(e.target.checked)}/>
                  Receive WhatsApp updates and reminders for this number
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mobile Number (10 Digits)</label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => {setPhone(e.target.value.replace(/\D/g, ''));setUpdates(false)}}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => validateStep1() && setStep(2)}
                    className="px-6 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold"
                  >
                    Continue to Address →
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-xl font-bold text-slate-900">Step 2: Delivery & Billing Address</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Address Type</label>
                    <select
                      value={addressType}
                      onChange={(e) => setAddressType(e.target.value as 'Home' | 'Office' | 'Fleet Yard')}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Home">Home</option>
                      <option value="Office">Office</option>
                      <option value="Fleet Yard">Fleet Yard</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Pincode (6 Digits)</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Address Line 1</label>
                    <input
                      type="text"
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Address Line 2 (Optional)</label>
                    <input
                      type="text"
                      value={line2}
                      onChange={(e) => setLine2(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Landmark (Optional)</label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">State</label>
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Business GSTIN (Optional for B2B Tax Invoice)
                    </label>
                    <input
                      type="text"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. 24AAACG1234F1Z5"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameBilling}
                      onChange={(e) => setSameBilling(e.target.checked)}
                      className="rounded border-slate-300 text-brand-600"
                    />
                    Billing address is the same as delivery address
                  </label>
                  {!sameBilling && <textarea className="sm:col-span-2 border p-3 rounded-lg text-sm" placeholder="Full billing address with pincode" value={billing} onChange={e=>setBilling(e.target.value)}/>}
                  <label className="sm:col-span-2 text-xs font-semibold">Reference files (optional) · up to {settings.maxFileSizeMb} MB each
                    <input type="file" multiple accept={settings.allowedExtensions.map(x=>'.'+x).join(',')} className="block w-full mt-2 p-3 rounded-lg border file:font-bold file:mr-3" onChange={e=>setReferences(Array.from(e.target.files||[]))}/>
                    {references.map(f=>f.name).join(', ')}
                  </label>
                </div>

                <div className="flex justify-between pt-2">
                  <button type="button" onClick={() => setStep(1)} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold">
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => validateStep2() && setStep(3)}
                    className="px-6 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-semibold"
                  >
                    Continue to Delivery →
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="text-xl font-bold text-slate-900">Step 3: Delivery & Installation Schedule</h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    ['standard', 'Standard Delivery',formatINR(quote.standard)],
                    ['express', 'Express Delivery','Priority · '+formatINR(quote.express)],
                    ['store_pickup', 'Store Pickup', 'Collect at City Hub · Free'],
                  ].map(([key, title, desc]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDeliveryMethod(key as 'standard' | 'express' | 'store_pickup')}
                      className={`p-4 rounded-xl border text-left ${
                        deliveryMethod === key ? 'border-brand-600 bg-brand-50/70' : 'border-slate-200'
                      }`}
                    >
                      <div className="text-sm font-bold text-slate-900">{title}</div>
                      <div className="text-xs text-slate-500 mt-1">{desc}</div>
                    </button>
                  ))}
                </div>
                {pickupMode ? <PickupFields pickup={pickup}/> : !available && <p className="text-red-600">Delivery unavailable in this city. Select pickup or change city.</p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Date</label>
                    <input
                      type="date" min={today()} required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div hidden={pickupMode}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Time Slot</label>
                    <select
                      value={preferredSlot}
                      onChange={(e) => setPreferredSlot(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option>09:00 AM – 12:00 PM</option>
                      <option>10:00 AM – 01:00 PM</option>
                      <option>02:00 PM – 05:00 PM</option>
                      <option>05:00 PM – 08:00 PM</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Special Instructions (Parking, Gate Access, Vehicle Info)
                    </label>
                    <textarea
                      rows={2}
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      placeholder="Optional delivery or technician instructions..."
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <button type="button" onClick={() => setStep(2)} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold">
                    ← Back
                  </button>
                  <button
                    type="button"
                    disabled={!available || !preferredDate || preferredDate<today()}
                    onClick={() => setStep(4)}
                    className="px-6 py-2.5 rounded-xl bg-brand-dark text-white text-sm font-semibold"
                  >
                    Continue to Payment →
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Step 4: Payment Method (Frontend Demo)</h2>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    Demonstration checkout only — no real card numbers, CVV, or UPI PINs are collected.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {[
                    ['upi', 'UPI (GPay / PhonePe / BHIM — Demo Confirmation)'],
                    ['credit_card', 'Credit Card (Simulated Gateway Redirect — Demo)'],
                    ['debit_card', 'Debit Card (Simulated Gateway Redirect — Demo)'],
                    ['net_banking', 'Net Banking (All Major Indian Banks — Demo)'],
                    ['cod', 'Cash / UPI on Delivery (Pay after installation inspection)'],
                  ].map(([key, label]) => (
                    <label
                      key={key}
                      className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer ${
                        paymentMethod === key ? 'border-brand-600 bg-brand-50/60' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === key}
                        onChange={() => setPaymentMethod(key as PaymentMethod)}
                        className="text-brand-600"
                      />
                      <span className="text-sm font-semibold text-slate-900">{label}</span>
                    </label>
                  ))}
                </div>

                <div className="flex justify-between pt-2">
                  <button type="button" onClick={() => setStep(3)} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold">
                    ← Back
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleConfirmDemoOrder}
                    className="px-6 py-3 rounded-xl bg-brand-lime hover:bg-lime-hover text-brand-dark text-sm font-bold"
                  >
                    {saving?'Saving files…':'Confirm Demo Order'} ({formatINR(summary.finalPayable)})
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Summary */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 sticky top-28">
            <h3 className="text-base font-bold text-slate-900">Checkout Summary ({summary.itemCount} items)</h3>
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {items.map((i) => (
                <div key={i.id} className="py-2.5 flex justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{i.product.name}</div>
                    <div className="text-slate-500">
                      Qty {i.quantity} {i.withExchange ? '· Exchange' : ''} {i.includeInstallation ? '· Install' : ''}
                    </div>
                  </div>
                  <span className="font-bold text-slate-900 tabular-nums shrink-0">
                    {formatINR((i.product.sellingPrice - (i.withExchange ? i.product.exchangeDiscount : 0)) * i.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-slate-600 pt-3 border-t border-slate-200 tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(summary.subtotal)}</span>
              </div>
              {summary.exchangeDiscountTotal > 0 && (
                <div className="flex justify-between text-brand-700">
                  <span>Exchange Rebate</span>
                  <span>−{formatINR(summary.exchangeDiscountTotal)}</span>
                </div>
              )}
              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({appliedCouponCode})</span>
                  <span>−{formatINR(summary.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Installation</span>
                <span>{formatINR(summary.installationCharges)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery ({deliveryMethod.replace('_', ' ')})</span>
                <span>{summary.deliveryCharges === 0 ? 'Free' : formatINR(summary.deliveryCharges)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Included GST</span>
                <span>{formatINR(summary.gstBreakdown.totalTax)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Payable</span>
                <span>{formatINR(summary.finalPayable)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSimulateAbandonedCart}
              className="w-full py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100"
            >
              Simulate Checkout Drop-Off (Log Abandoned Cart)
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};
