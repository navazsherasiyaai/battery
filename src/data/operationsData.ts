import {
  BlogPost,
  CatalogueActivityLog,
  CatalogueWorkOrder,
  Coupon,
  Customer,
  ExchangeRequest,
  FAQItem,
  InstallationRequest,
  Order,
  OrderStatus,
  PaymentMethod,
  ProductReview,
  ServiceCity,
  StockAdjustment,
  SupportTicket,
} from '@/src/types';
import { MOCK_PRODUCTS } from './products';

export const MOCK_SERVICE_CITIES: ServiceCity[] = [
  {
    id: 'city-amd',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincodes: ['380001', '380009', '380015', '380054', '380058', '382481'],
    standardDeliveryEta: 'Same Day (4–6 Hrs)',
    expressDeliveryEta: 'Express 90 Mins',
    deliveryCharge: 0,
    freeDeliveryAbove: 1500,
    installationAvailable: true,
    storePickupAddress: 'Bombay Batteries Experience Center, SG Highway, Bodakdev, Ahmedabad',
    isActive: true,
  },
  {
    id: 'city-raj',
    city: 'Rajkot',
    state: 'Gujarat',
    pincodes: ['360001', '360002', '360004', '360005', '360007'],
    standardDeliveryEta: 'Same Day (6–8 Hrs)',
    expressDeliveryEta: 'Express 3 Hours',
    deliveryCharge: 0,
    freeDeliveryAbove: 2000,
    installationAvailable: true,
    storePickupAddress: '150 Feet Ring Road Power Point, Rajkot',
    isActive: true,
  },
  {
    id: 'city-srt',
    city: 'Surat',
    state: 'Gujarat',
    pincodes: ['395001', '395002', '395007', '395009', '395017'],
    standardDeliveryEta: 'Same Day (5–7 Hrs)',
    expressDeliveryEta: 'Express 2 Hours',
    deliveryCharge: 0,
    freeDeliveryAbove: 2000,
    installationAvailable: true,
    storePickupAddress: 'Vesu Canal Road Auto Power Hub, Surat',
    isActive: true,
  },
  {
    id: 'city-vad',
    city: 'Vadodara',
    state: 'Gujarat',
    pincodes: ['390001', '390007', '390011', '390015', '390020'],
    standardDeliveryEta: 'Same Day (5–8 Hrs)',
    expressDeliveryEta: 'Express 3 Hours',
    deliveryCharge: 99,
    freeDeliveryAbove: 2500,
    installationAvailable: true,
    storePickupAddress: 'Alkapuri R.C. Dutt Road Center, Vadodara',
    isActive: true,
  },
  {
    id: 'city-mum',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincodes: ['400001', '400014', '400050', '400053', '400076', '400093'],
    standardDeliveryEta: 'Same Day (4–6 Hrs)',
    expressDeliveryEta: 'Express 2 Hours',
    deliveryCharge: 0,
    freeDeliveryAbove: 2000,
    installationAvailable: true,
    storePickupAddress: 'Andheri East MIDC Battery Lounge, Mumbai',
    isActive: true,
  },
  {
    id: 'city-pun',
    city: 'Pune',
    state: 'Maharashtra',
    pincodes: ['411001', '411004', '411014', '411038', '411045'],
    standardDeliveryEta: 'Same Day (6 Hrs)',
    expressDeliveryEta: 'Express 3 Hours',
    deliveryCharge: 0,
    freeDeliveryAbove: 2000,
    installationAvailable: true,
    storePickupAddress: 'Baner Road Auto Energy Hub, Pune',
    isActive: true,
  },
  {
    id: 'city-del',
    city: 'Delhi',
    state: 'Delhi',
    pincodes: ['110001', '110017', '110020', '110048', '110075'],
    standardDeliveryEta: 'Same Day (5–7 Hrs)',
    expressDeliveryEta: 'Express 2 Hours',
    deliveryCharge: 0,
    freeDeliveryAbove: 2000,
    installationAvailable: true,
    storePickupAddress: 'Okhla Phase III Service Depot, New Delhi',
    isActive: true,
  },
  {
    id: 'city-blr',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincodes: ['560001', '560034', '560038', '560066', '560102'],
    standardDeliveryEta: 'Same Day (4–6 Hrs)',
    expressDeliveryEta: 'Express 2 Hours',
    deliveryCharge: 0,
    freeDeliveryAbove: 2000,
    installationAvailable: true,
    storePickupAddress: 'Indiranagar 100ft Road Power Center, Bengaluru',
    isActive: true,
  },
  {
    id: 'city-hyd',
    city: 'Hyderabad',
    state: 'Telangana',
    pincodes: ['500001', '500032', '500034', '500081', '500084'],
    standardDeliveryEta: 'Next Day / 8 Hrs',
    expressDeliveryEta: 'Express 3 Hours',
    deliveryCharge: 99,
    freeDeliveryAbove: 2500,
    installationAvailable: true,
    storePickupAddress: 'Madhapur Hi-Tech City Hub, Hyderabad',
    isActive: true,
  },
  {
    id: 'city-jpr',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincodes: ['302001', '302015', '302017', '302021'],
    standardDeliveryEta: 'Next Day Delivery',
    expressDeliveryEta: 'Same Day (8 Hrs)',
    deliveryCharge: 149,
    freeDeliveryAbove: 3000,
    installationAvailable: true,
    storePickupAddress: 'MI Road Battery Express Point, Jaipur',
    isActive: true,
  },
];

export const MOCK_COUPONS: Coupon[] = [
  { id: 'cpn-1', code: 'VOLT500', title: 'Flat ₹500 Off Car & SUV Batteries', description: 'Applicable on orders above ₹4,500 across car batteries.', discountType: 'flat', discountValue: 500, minOrderAmount: 4500, applicableCategory: 'car-batteries', validUntil: '2026-12-31', isActive: true },
  { id: 'cpn-2', code: 'POWER10', title: '10% Off Inverter Batteries', description: 'Save 10% up to ₹1,200 on tall & jumbo tubular batteries.', discountType: 'percentage', discountValue: 10, minOrderAmount: 10000, maxDiscount: 1200, applicableCategory: 'inverter-batteries', validUntil: '2026-12-31', isActive: true },
  { id: 'cpn-3', code: 'SOLAR1500', title: '₹1,500 Off Solar C10 & LFP', description: 'Valid on solar storage orders above ₹14,000.', discountType: 'flat', discountValue: 1500, minOrderAmount: 14000, applicableCategory: 'solar-batteries', validUntil: '2026-12-31', isActive: true },
  { id: 'cpn-4', code: 'BIKE150', title: '₹150 Off Two-Wheeler Batteries', description: 'Valid on scooter and motorcycle VRLA batteries above ₹1,000.', discountType: 'flat', discountValue: 150, minOrderAmount: 1000, applicableCategory: 'bike-batteries', validUntil: '2026-12-31', isActive: true },
  { id: 'cpn-5', code: 'WELCOME250', title: '₹250 Welcome Bonus', description: 'Flat ₹250 off your first demonstration checkout above ₹2,000.', discountType: 'flat', discountValue: 250, minOrderAmount: 2000, applicableCategory: 'all', validUntil: '2026-12-31', isActive: true },
  { id: 'cpn-6', code: 'FLEET8', title: '8% Off Commercial Batteries', description: 'Up to ₹2,000 savings on truck, bus, and tractor batteries.', discountType: 'percentage', discountValue: 8, minOrderAmount: 8000, maxDiscount: 2000, applicableCategory: 'truck-batteries', validUntil: '2026-12-31', isActive: true },
  { id: 'cpn-7', code: 'UPS200', title: '₹200 Off Home & Server UPS', description: 'Applicable on orders above ₹1,800.', discountType: 'flat', discountValue: 200, minOrderAmount: 1800, applicableCategory: 'ups-batteries', validUntil: '2026-12-31', isActive: true },
  { id: 'cpn-8', code: 'EVBOOST1000', title: '₹1,000 Off EV Traction Packs', description: 'Valid on EV batteries above ₹10,000.', discountType: 'flat', discountValue: 1000, minOrderAmount: 10000, applicableCategory: 'ev-batteries', validUntil: '2026-12-31', isActive: true },
  { id: 'cpn-9', code: 'MONSOON5', title: '5% Seasonal Power Check Offer', description: '5% instant off up to ₹750 sitewide.', discountType: 'percentage', discountValue: 5, minOrderAmount: 3000, maxDiscount: 750, applicableCategory: 'all', validUntil: '2026-12-31', isActive: true },
  { id: 'cpn-10', code: 'INSTALLFREE', title: '₹249 Installation Fee Waiver', description: 'Saves ₹249 on orders above ₹5,000.', discountType: 'flat', discountValue: 249, minOrderAmount: 5000, applicableCategory: 'all', validUntil: '2026-12-31', isActive: true },
];

const CUSTOMER_NAMES = [
  ['Aarav Mehta', 'Ahmedabad', 'Gujarat', '380054'],
  ['Priya Deshmukh', 'Pune', 'Maharashtra', '411038'],
  ['Rohan Sharma', 'Delhi', 'Delhi', '110017'],
  ['Kavita Iyer', 'Bengaluru', 'Karnataka', '560038'],
  ['Hardik Patel', 'Surat', 'Gujarat', '395007'],
  ['Sneha Kulkarni', 'Mumbai', 'Maharashtra', '400050'],
  ['Vivek Reddy', 'Hyderabad', 'Telangana', '500081'],
  ['Neha Joshi', 'Vadodara', 'Gujarat', '390007'],
  ['Karanveer Singh', 'Jaipur', 'Rajasthan', '302015'],
  ['Meera Nair', 'Mumbai', 'Maharashtra', '400076'],
  ['Siddharth Jadeja', 'Rajkot', 'Gujarat', '360005'],
  ['Anjali Verma', 'Delhi', 'Delhi', '110048'],
  ['Pranav Rao', 'Bengaluru', 'Karnataka', '560102'],
  ['Devansh Shah', 'Ahmedabad', 'Gujarat', '380015'],
  ['Pooja Choudhary', 'Pune', 'Maharashtra', '411045'],
];

export const MOCK_CUSTOMERS: Customer[] = CUSTOMER_NAMES.map(([name, city, state, pin], i) => {
  const email = `${name.toLowerCase().replace(/\s+/g, '.')}@demo.voltorapower.in`;
  const phone = `98${String(11000000 + i * 73519).slice(0, 8)}`;
  return {
    id: `cust-${String(i + 1).padStart(2, '0')}`,
    name,
    email,
    phone,
    whatsappNumber: phone,
    whatsappOptIn: i % 5 !== 4,
    emailOptIn: true,
    smsOptIn: true,
    city,
    state,
    joinedAt: `2026-0${(i % 8) + 1}-${String((i % 25) + 1).padStart(2, '0')}T10:15:00Z`,
    totalOrders: (i % 4) + 1,
    totalSpent: ((i % 4) + 1) * 8450,
    vehicles: [
      {
        id: `veh-${i + 1}-a`,
        vehicleType: i % 3 === 0 ? 'Bike' : 'Car',
        manufacturer: i % 3 === 0 ? 'Honda' : i % 2 === 0 ? 'Maruti Suzuki' : 'Hyundai',
        model: i % 3 === 0 ? 'Activa 6G' : i % 2 === 0 ? 'Swift' : 'Creta',
        year: 2021 + (i % 4),
        fuelType: i % 4 === 1 ? 'Diesel' : 'Petrol',
        variant: i % 3 === 0 ? 'DLX' : i % 2 === 0 ? 'ZXi' : 'SX(O)',
        registrationNo: `GJ01AB${1020 + i * 17}`,
      },
    ],
    addresses: [
      {
        id: `addr-${i + 1}-1`,
        fullName: name,
        phone,
        addressType: 'Home',
        line1: `${12 + i * 3}, Green Park Residency`,
        line2: 'Near Main Ring Road',
        landmark: 'Opposite Metro Pillar',
        city,
        state,
        pincode: pin,
        isDefault: true,
      },
    ],
  };
});

const ORDER_STATUSES: OrderStatus[] = [
  'placed',
  'confirmed',
  'processing',
  'packed',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

const PAYMENT_METHODS: PaymentMethod[] = ['upi', 'credit_card', 'debit_card', 'net_banking', 'cod'];

const SEED_PRODUCTION_STAGES = [
  'order_placed',
  'processing',
  'review',
  'approved',
  'dispatched',
] as const;

export const MOCK_ORDERS: Order[] = Array.from({ length: 30 }, (_, idx) => {
  const customer = MOCK_CUSTOMERS[idx % MOCK_CUSTOMERS.length];
  const product = MOCK_PRODUCTS[(idx * 2) % MOCK_PRODUCTS.length];
  const qty = idx % 7 === 0 ? 2 : 1;
  const withExchange = product.exchangeAvailable && idx % 3 !== 2;
  const includeInstallation = product.installationAvailable && idx % 2 === 0;
  const unitPrice = product.sellingPrice;
  const exchangePerUnit = withExchange ? product.exchangeDiscount : 0;
  const installCharge = includeInstallation ? product.installationCharge : 0;
  const deliveryCharge = product.sellingPrice >= 3500 ? 0 : product.deliveryCharge;
  const subtotal = unitPrice * qty;
  const exchangeTotal = exchangePerUnit * qty;
  const netProduct = subtotal - exchangeTotal;
  const totalAmount = netProduct + installCharge + deliveryCharge;
  const gstAmount = Math.round(netProduct - netProduct / (1 + product.gstPercentage / 100));
  const status = ORDER_STATUSES[idx % ORDER_STATUSES.length];
  const paymentMethod = PAYMENT_METHODS[idx % PAYMENT_METHODS.length];
  const day = String(Math.max(1, 28 - (idx % 27))).padStart(2, '0');
  const month = idx < 18 ? '11' : '10';
  const source =
    idx < 5
      ? 'custom_order'
      : idx < 10
        ? 'whatsapp'
        : idx < 12
          ? 'manual_order'
          : 'website';
  const prodStage = idx < 5 ? SEED_PRODUCTION_STAGES[idx] : undefined;
  const shippingStatus =
    status === 'delivered'
      ? 'delivered'
      : status === 'out_for_delivery'
        ? 'out_for_delivery'
        : status === 'packed'
          ? 'ready_for_dispatch'
          : status === 'cancelled'
            ? 'returned'
            : 'pending';

  return {
    id: `ord-${String(idx + 1).padStart(3, '0')}`,
    orderNumber: `VLT-2026-${1040 + idx}`,
    source,
    customerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    customerPhone: customer.phone,
    whatsappNumber: customer.whatsappNumber || customer.phone,
    items: [
      {
        productId: product.id,
        sku: product.sku,
        productName: product.name,
        brandName: product.brandName,
        quantity: qty,
        unitPrice,
        withExchange,
        exchangeDiscountPerUnit: exchangePerUnit,
        includeInstallation,
        installationCharge: installCharge,
        lineTotal: netProduct + installCharge,
      },
    ],
    shippingAddress: {
      addressType: customer.addresses[0].addressType,
      line1: customer.addresses[0].line1,
      line2: customer.addresses[0].line2,
      landmark: customer.addresses[0].landmark,
      city: customer.city,
      state: customer.state,
      pincode: customer.addresses[0].pincode,
    },
    deliveryMethod: idx % 5 === 0 ? 'express' : 'standard',
    preferredDate: `2026-${month}-${day}`,
    preferredSlot: idx % 2 === 0 ? '10:00 AM – 01:00 PM' : '02:00 PM – 05:00 PM',
    paymentMethod,
    paymentStatus: status === 'cancelled' ? 'refunded' : paymentMethod === 'cod' && status !== 'delivered' ? 'cod_due' : 'paid',
    orderStatus: status,
    productionStage: prodStage,
    assignedEditorId: idx < 5 ? `usr-editor-${(idx % 4) + 1}` : undefined,
    assignedEditorName:
      idx < 5
        ? ['Nikhil Chauhan', 'Pooja Nair', 'Harshvardhan Jadeja', 'Sana Sheikh'][idx % 4]
        : undefined,
    shippingStatus,
    courierName: status === 'delivered' || status === 'out_for_delivery' ? 'BlueDart Surface Heavy' : undefined,
    trackingId:
      status === 'delivered' || status === 'out_for_delivery'
        ? `BD-${994120 + idx * 13}`
        : undefined,
    customOrderDetails:
      source === 'custom_order'
        ? {
            category: product.categoryName,
            productTitle: product.name,
            variant: `${product.capacityAh}Ah · Custom Busbar & Terminal Pack`,
            requirements: 'Custom rack cable harness length 1.8m, DIN polarity label & serialized QC sheet.',
            specialInstructions: 'Share terminal layout drawing before dispatch.',
            customizationCharge: 450,
            gstRate: product.gstPercentage,
          }
        : undefined,
    installationStatus: !includeInstallation
      ? 'not_requested'
      : status === 'delivered'
        ? 'completed'
        : status === 'out_for_delivery'
          ? 'assigned'
          : 'scheduled',
    exchangeStatus: !withExchange
      ? 'none'
      : status === 'delivered'
        ? 'completed'
        : 'pending_inspection',
    subtotal,
    exchangeDiscountTotal: exchangeTotal,
    couponDiscount: 0,
    deliveryCharges: deliveryCharge,
    installationCharges: installCharge,
    gstAmount,
    totalAmount,
    createdAt: `2026-${month}-${day}T11:20:00Z`,
    updatedAt: `2026-${month}-${day}T16:45:00Z`,
  };
});

export const MOCK_INSTALLATION_REQUESTS: InstallationRequest[] = Array.from({ length: 15 }, (_, i) => {
  const order = MOCK_ORDERS[i * 2];
  const techs = ['Mahesh Solanki', 'Ramesh Yadav', 'Suresh Chauhan', 'Imran Shaikh', 'Deepak Verma'];
  const statuses: InstallationRequest['status'][] = ['pending', 'scheduled', 'in_progress', 'completed', 'scheduled'];
  return {
    id: `inst-${String(i + 1).padStart(2, '0')}`,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    city: order.shippingAddress.city,
    pincode: order.shippingAddress.pincode,
    address: `${order.shippingAddress.line1}, ${order.shippingAddress.city}`,
    productName: order.items[0].productName,
    vehicleOrSystem: i % 3 === 0 ? 'Home Inverter System' : i % 2 === 0 ? 'Maruti Suzuki Swift' : 'Hyundai Creta Diesel',
    preferredDate: order.preferredDate || '2026-12-03',
    preferredSlot: order.preferredSlot || '10:00 AM – 01:00 PM',
    technicianName: techs[i % techs.length],
    charge: order.items[0].installationCharge || 249,
    status: statuses[i % statuses.length],
    createdAt: order.createdAt,
  };
});

export const MOCK_EXCHANGE_REQUESTS: ExchangeRequest[] = Array.from({ length: 10 }, (_, i) => {
  const order = MOCK_ORDERS[i];
  const statuses: ExchangeRequest['inspectionStatus'][] = ['pending', 'inspected_pass', 'inspected_pass', 'adjusted', 'pending'];
  const est = order.items[0].exchangeDiscountPerUnit || 950;
  const status = statuses[i % statuses.length];
  return {
    id: `exch-${String(i + 1).padStart(2, '0')}`,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    city: order.shippingAddress.city,
    oldBatteryType: i % 3 === 0 ? '150Ah Tall Tubular' : 'Automotive Lead-Acid',
    oldBatteryBrand: i % 2 === 0 ? 'Exide (Old)' : 'Amaron (Old)',
    oldBatteryAh: i % 3 === 0 ? 150 : 45,
    newProductName: order.items[0].productName,
    estimatedDiscount: est,
    finalDiscount: status === 'adjusted' ? Math.round(est * 0.85) : est,
    inspectionStatus: status,
    inspectorNotes:
      status === 'adjusted'
        ? 'Lower capacity old casing (35Ah vs 45Ah); adjusted per slab.'
        : 'Lead plates intact and casing sealed; eligible for full exchange slab.',
    createdAt: order.createdAt,
  };
});

export const MOCK_WORK_ORDERS: CatalogueWorkOrder[] = [
  {
    id: 'wo-01',
    workOrderNumber: 'GMX-WO-2026-001',
    title: 'Phase 1 Automotive & SUV Battery Onboarding (Exide + Amaron)',
    clientDataReceivedDate: '2026-10-05',
    assignedManager: 'Nikhil Parmar (Genmax)',
    uploadType: 'seo_entry',
    productsRequested: 25,
    productsCompleted: 25,
    productsPending: 0,
    productsRejected: 0,
    imagesProcessed: 50,
    compatibilityMappingsCount: 25,
    ratePerProduct: 80,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 25 * 80 + 50 * 30 + 25 * 30,
    paymentStatus: 'paid',
    workStatus: 'completed',
    startDate: '2026-10-06',
    completionDate: '2026-10-12',
    clientApprovalStatus: 'approved',
    internalNotes: 'All 25 automotive SKUs published with DIN/JIS dimensions and Maruti/Hyundai fitment.',
  },
  {
    id: 'wo-02',
    workOrderNumber: 'GMX-WO-2026-002',
    title: 'Inverter & Tall Tubular Summer Catalogue Prep',
    clientDataReceivedDate: '2026-10-15',
    assignedManager: 'Nikhil Parmar (Genmax)',
    uploadType: 'detailed_entry',
    productsRequested: 18,
    productsCompleted: 18,
    productsPending: 0,
    productsRejected: 0,
    imagesProcessed: 36,
    compatibilityMappingsCount: 0,
    ratePerProduct: 50,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 18 * 50 + 36 * 30,
    paymentStatus: 'paid',
    workStatus: 'completed',
    startDate: '2026-10-16',
    completionDate: '2026-10-21',
    clientApprovalStatus: 'approved',
    internalNotes: 'Luminous, Exide, Livguard, and Okaya inverter batteries verified.',
  },
  {
    id: 'wo-03',
    workOrderNumber: 'GMX-WO-2026-003',
    title: 'Two-Wheeler VRLA Bulk Excel Sheet Normalization',
    clientDataReceivedDate: '2026-10-24',
    assignedManager: 'Riya Trivedi (Genmax)',
    uploadType: 'bulk_excel_import',
    productsRequested: 40,
    productsCompleted: 36,
    productsPending: 2,
    productsRejected: 2,
    imagesProcessed: 40,
    compatibilityMappingsCount: 36,
    ratePerProduct: 10,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 36 * 10 + 40 * 30 + 36 * 30,
    paymentStatus: 'paid',
    workStatus: 'completed',
    startDate: '2026-10-25',
    completionDate: '2026-10-29',
    clientApprovalStatus: 'approved',
    internalNotes: '2 discontinued SKUs rejected due to missing manufacturer warranty PDFs.',
  },
  {
    id: 'wo-04',
    workOrderNumber: 'GMX-WO-2026-004',
    title: 'Solar C10 & LiFePO4 Battery Spec Enrichment',
    clientDataReceivedDate: '2026-11-02',
    assignedManager: 'Nikhil Parmar (Genmax)',
    uploadType: 'seo_entry',
    productsRequested: 12,
    productsCompleted: 10,
    productsPending: 2,
    productsRejected: 0,
    imagesProcessed: 24,
    compatibilityMappingsCount: 0,
    ratePerProduct: 80,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 12 * 80 + 24 * 30,
    paymentStatus: 'partially_paid',
    workStatus: 'review',
    startDate: '2026-11-03',
    clientApprovalStatus: 'pending',
    internalNotes: 'Pending final approval on 48V 100Ah LFP meta tags.',
  },
  {
    id: 'wo-05',
    workOrderNumber: 'GMX-WO-2026-005',
    title: 'Commercial Truck & Tractor Compatibility Mapping',
    clientDataReceivedDate: '2026-11-08',
    assignedManager: 'Riya Trivedi (Genmax)',
    uploadType: 'compatibility_mapping',
    productsRequested: 20,
    productsCompleted: 14,
    productsPending: 6,
    productsRejected: 0,
    imagesProcessed: 10,
    compatibilityMappingsCount: 20,
    ratePerProduct: 30,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 20 * 30 + 10 * 30 + 20 * 30,
    paymentStatus: 'unpaid',
    workStatus: 'in_progress',
    startDate: '2026-11-09',
    clientApprovalStatus: 'pending',
    internalNotes: 'Mapping Tata Ace, Ashok Leyland Dost+, and Eicher Pro 2049 variants.',
  },
  {
    id: 'wo-06',
    workOrderNumber: 'GMX-WO-2026-006',
    title: 'EV Two-Wheeler & E-Rickshaw Catalogue Entry',
    clientDataReceivedDate: '2026-11-12',
    assignedManager: 'Nikhil Parmar (Genmax)',
    uploadType: 'detailed_entry',
    productsRequested: 15,
    productsCompleted: 9,
    productsPending: 6,
    productsRejected: 0,
    imagesProcessed: 18,
    compatibilityMappingsCount: 9,
    ratePerProduct: 50,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 15 * 50 + 18 * 30 + 9 * 30,
    paymentStatus: 'unpaid',
    workStatus: 'in_progress',
    startDate: '2026-11-13',
    clientApprovalStatus: 'pending',
    internalNotes: 'Okaya and Eastman EV traction battery packs.',
  },
  {
    id: 'wo-07',
    workOrderNumber: 'GMX-WO-2026-007',
    title: 'UPS SMF VRLA Office & Data Center Entry',
    clientDataReceivedDate: '2026-11-16',
    assignedManager: 'Riya Trivedi (Genmax)',
    uploadType: 'basic_entry',
    productsRequested: 16,
    productsCompleted: 16,
    productsPending: 0,
    productsRejected: 0,
    imagesProcessed: 16,
    compatibilityMappingsCount: 0,
    ratePerProduct: 25,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 16 * 25 + 16 * 30,
    paymentStatus: 'paid',
    workStatus: 'completed',
    startDate: '2026-11-17',
    completionDate: '2026-11-19',
    clientApprovalStatus: 'approved',
    internalNotes: '7Ah to 100Ah Exide Powersafe & Amaron Quanta SKUs live.',
  },
  {
    id: 'wo-08',
    workOrderNumber: 'GMX-WO-2026-008',
    title: 'Tata Green & SF Sonic Festive Refresh',
    clientDataReceivedDate: '2026-11-20',
    assignedManager: 'Nikhil Parmar (Genmax)',
    uploadType: 'seo_entry',
    productsRequested: 10,
    productsCompleted: 4,
    productsPending: 5,
    productsRejected: 1,
    imagesProcessed: 10,
    compatibilityMappingsCount: 10,
    ratePerProduct: 80,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 10 * 80 + 10 * 30 + 10 * 30,
    paymentStatus: 'partially_paid',
    workStatus: 'in_progress',
    startDate: '2026-11-21',
    clientApprovalStatus: 'pending',
    internalNotes: '1 duplicate SKU flagged during CSV pre-check.',
  },
  {
    id: 'wo-09',
    workOrderNumber: 'GMX-WO-2026-009',
    title: 'Industrial Forklift & DG Set Catalogue Setup',
    clientDataReceivedDate: '2026-11-25',
    assignedManager: 'Riya Trivedi (Genmax)',
    uploadType: 'detailed_entry',
    productsRequested: 8,
    productsCompleted: 0,
    productsPending: 8,
    productsRejected: 0,
    imagesProcessed: 0,
    compatibilityMappingsCount: 0,
    ratePerProduct: 50,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 8 * 50,
    paymentStatus: 'unpaid',
    workStatus: 'pending',
    startDate: '2026-11-27',
    clientApprovalStatus: 'pending',
    internalNotes: 'Awaiting client technical datasheet PDFs for 2V modular cells.',
  },
  {
    id: 'wo-10',
    workOrderNumber: 'GMX-WO-2026-010',
    title: 'PowerZone Value Line Bulk Import & Image Cleanup',
    clientDataReceivedDate: '2026-11-28',
    assignedManager: 'Nikhil Parmar (Genmax)',
    uploadType: 'bulk_excel_import',
    productsRequested: 22,
    productsCompleted: 22,
    productsPending: 0,
    productsRejected: 0,
    imagesProcessed: 22,
    compatibilityMappingsCount: 12,
    ratePerProduct: 10,
    imageEditingRate: 30,
    compatibilityRate: 30,
    totalServiceCharges: 22 * 10 + 22 * 30 + 12 * 30,
    paymentStatus: 'unpaid',
    workStatus: 'review',
    startDate: '2026-11-29',
    clientApprovalStatus: 'pending',
    internalNotes: 'Ready for client sign-off and publishing.',
  },
];

export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'How to Choose the Right Car Battery: Ah, CCA & DIN Explained',
    slug: 'how-to-choose-right-car-battery',
    category: 'Car Care',
    readTime: '5 min read',
    publishedAt: '2026-11-18',
    author: 'Bombay Batteries Technical Desk',
    excerpt: 'Understand capacity (Ah), Cold Cranking Amps (CCA), terminal polarity, and DIN vs JIS footprints before ordering your next car battery.',
    content: [
      'Selecting a replacement car battery involves more than matching brand preference. Every vehicle electrical system is engineered around a specific Cold Cranking Amps (CCA) output, reserve capacity, and physical tray footprint (DIN or JIS standard).',
      'Petrol hatchbacks typically require 35Ah to 45Ah batteries, while diesel SUVs and start-stop vehicles demand 60Ah to 80Ah EFB or AGM batteries with higher cranking current.',
      'Always verify terminal orientation (Left Positive vs Right Positive) so factory wiring harnesses connect cleanly without tension.'
    ],
    tags: ['Car Battery', 'CCA', 'Buying Guide'],
  },
  {
    id: 'blog-2',
    title: '7 Warning Signs It Is Time to Replace Your Car Battery',
    slug: 'when-to-replace-car-battery',
    category: 'Diagnostics',
    readTime: '4 min read',
    publishedAt: '2026-11-12',
    author: 'Bombay Batteries Service Engineering',
    excerpt: 'Slow morning cranking, dimming cabin lights, and swollen casings are early indicators before a complete no-start breakdown.',
    content: [
      'Most automotive lead-acid batteries deliver 3.5 to 5 years of reliable service in Indian heat conditions. Recognizing early decline prevents inconvenient roadside stalls.',
      'Watch for sluggish engine turnover during cold mornings, rapid voltage drop when headlights are switched on with the engine off, or corrosion buildup around terminals.',
      'During doorstep installation, technicians test alternator charging voltage (13.8V–14.4V) to ensure your charging system is healthy.'
    ],
    tags: ['Maintenance', 'Car Battery', 'Diagnostics'],
  },
  {
    id: 'blog-3',
    title: 'Inverter Battery Buying Guide: Tall Tubular vs Short Tubular vs Flat Plate',
    slug: 'inverter-battery-buying-guide',
    category: 'Home Backup',
    readTime: '6 min read',
    publishedAt: '2026-11-05',
    author: 'Bombay Batteries Labs',
    excerpt: 'Match your inverter VA rating and daily outage hours with the right 120Ah–220Ah tubular architecture.',
    content: [
      'Tall tubular batteries use thick gauntlet-armoured positive plates that handle frequent deep discharges and deliver 1,500+ cycles—ideal for areas with regular 3–6 hour outages.',
      'Short tubular models offer similar tubular endurance in a lower-height casing built for compact modular inverter trolleys.',
      'Use our backup formula: Backup Hours ≈ (Battery Ah × 12V × 0.85 Efficiency) ÷ Connected Load in Watts.'
    ],
    tags: ['Inverter', 'Tall Tubular', 'Backup Math'],
  },
  {
    id: 'blog-4',
    title: 'Practical Battery Maintenance Tips for Peak Summer & Monsoon Reliability',
    slug: 'battery-maintenance-tips',
    category: 'Maintenance',
    readTime: '4 min read',
    publishedAt: '2026-10-28',
    author: 'Bombay Batteries Technical Desk',
    excerpt: 'Simple distilled water checks for tubular cells and terminal cleaning habits that add months to battery service life.',
    content: [
      'High ambient heat accelerates electrolyte evaporation in flooded tubular inverter batteries. Check float indicators every 45–60 days and top up strictly with distilled water—never tap or RO water.',
      'Keep automotive battery terminals clean and coated with petroleum jelly or dielectric spray to avoid sulfation resistance.',
      'If a vehicle sits parked for over 3 weeks, start it for 15 minutes weekly or use a smart trickle maintainer.'
    ],
    tags: ['Maintenance', 'Distilled Water', 'Longevity'],
  },
  {
    id: 'blog-5',
    title: 'Free Replacement vs Pro-Rata Warranty Explained Clearly',
    slug: 'battery-warranty-explained',
    category: 'Warranty',
    readTime: '4 min read',
    publishedAt: '2026-10-20',
    author: 'Bombay Batteries Customer Care',
    excerpt: 'Know exactly what "36M Free + 24M Pro-Rata" means on your warranty card and how claims are calculated.',
    content: [
      'A 60-month warranty often consists of two phases: an initial Free Replacement period (e.g., 36 months) where a verified manufacturing defect entitles you to a new unit at zero cost.',
      'During the remaining Pro-Rata period (months 37–60), manufacturers provide a tiered discount percentage off the current prevailing MRP of the replacement battery.',
      'Always register your battery serial number and retain your GST invoice for frictionless service across India.'
    ],
    tags: ['Warranty', 'Pro-Rata', 'Consumer Guide'],
  },
  {
    id: 'blog-6',
    title: 'Why Old Battery Exchange Saves Money and Protects the Environment',
    slug: 'benefits-of-old-battery-exchange',
    category: 'Sustainability',
    readTime: '3 min read',
    publishedAt: '2026-10-14',
    author: 'Bombay Batteries Green Initiative',
    excerpt: 'Over 95% of lead and polypropylene in scrap batteries can be safely recovered through authorized smelters.',
    content: [
      'Trading in your dead battery cuts 15% to 25% off the price of a new battery right at checkout.',
      'More importantly, authorized reverse-logistics channels ensure lead plates, acid electrolyte, and ABS/PP casings are recycled in compliance with Battery Waste Management Rules rather than dumped.',
      'Final exchange rebates are confirmed upon physical inspection of capacity and casing condition.'
    ],
    tags: ['Exchange', 'Recycling', 'Savings'],
  },
  {
    id: 'blog-7',
    title: 'C10 Solar Tubular vs LiFePO4 Lithium Batteries for Rooftop Solar',
    slug: 'solar-c10-vs-lifepo4',
    category: 'Solar Storage',
    readTime: '6 min read',
    publishedAt: '2026-10-08',
    author: 'Bombay Batteries Solar Engineering',
    excerpt: 'Compare upfront cost, cycle life, charging speed, and space requirements for home solar energy storage.',
    content: [
      'C10-rated solar tubular batteries are built for slow, steady solar charge/discharge cycles and remain the most budget-friendly choice for 1kW–5kW hybrid systems.',
      'Lithium Iron Phosphate (LiFePO4) packs cost more initially but deliver 4,000+ cycles, 95% round-trip efficiency, zero maintenance, and compact wall-mount installation.',
      'Consider daily Depth of Discharge (DoD) and roof generation size before choosing your storage bank.'
    ],
    tags: ['Solar', 'LiFePO4', 'C10'],
  },
  {
    id: 'blog-8',
    title: 'Understanding EV Traction Batteries & Smart BMS Protection',
    slug: 'ev-traction-batteries-bms',
    category: 'Electric Mobility',
    readTime: '5 min read',
    publishedAt: '2026-09-29',
    author: 'Bombay Batteries EV Mobility Team',
    excerpt: 'How Battery Management Systems balance cell voltages, prevent thermal runaway, and extend 2W/3W EV range.',
    content: [
      'Modern 48V and 60V LFP packs pair thermally stable chemistry with an active Battery Management System (BMS) that monitors per-cell voltage, current draw, and temperature.',
      'For commercial e-rickshaws running daily 80–100 km shifts, high-density EV tubular sets provide economical per-kilometer operating costs.',
      'Always pair EV packs with manufacturer-specified CC/CV chargers to maximize cycle retention.'
    ],
    tags: ['EV', 'BMS', 'LiFePO4'],
  },
];

export const MOCK_FAQS: FAQItem[] = [
  { id: 'faq-1', category: 'Delivery', question: 'How fast is battery delivery in serviceable cities?', answer: 'In demonstration metro hubs like Ahmedabad, Mumbai, Delhi, Bengaluru, Surat, and Pune, standard delivery is targeted within 4–8 hours and express delivery within 90–180 minutes (subject to stock and serviceable pincode verification).' },
  { id: 'faq-2', category: 'Delivery', question: 'Are there any delivery charges?', answer: 'Standard delivery is complimentary on demonstration orders above ₹3,500 across most serviceable hubs. Below ₹3,500 or in extended zones, a nominal delivery fee of ₹99–₹149 applies and is itemized in your cart.' },
  { id: 'faq-3', category: 'Delivery', question: 'Can I pick up a battery from a local store?', answer: 'Yes. Select "Store Pickup" during Step 3 of Checkout to view available demonstration pickup hubs in your city.' },
  { id: 'faq-4', category: 'Installation', question: 'Do you provide doorstep battery installation?', answer: 'Yes! Doorstep installation is available across automotive, bike, inverter, and home UPS batteries. You can opt in per item in your cart and pick a preferred date and time slot at checkout.' },
  { id: 'faq-5', category: 'Installation', question: 'What does a technician check during car battery installation?', answer: 'Our demonstration installation workflow covers old battery removal, terminal cleaning, new battery fitment, anti-corrosion gel application, and alternator/cranking voltage verification.' },
  { id: 'faq-6', category: 'Installation', question: 'Are installation charges separate from product prices?', answer: 'Yes, installation charges (₹99 for bikes, ₹149 for UPS, ₹249 for cars/inverters) are transparently itemized in the cart and checkout summary.' },
  { id: 'faq-7', category: 'Exchange', question: 'How does the Old Battery Exchange discount work?', answer: 'When you select "With Old Battery Exchange" on a product page, the estimated rebate for your scrap battery is deducted upfront from the subtotal. Our delivery technician collects the old battery upon delivery.' },
  { id: 'faq-8', category: 'Exchange', question: 'Is the exchange price guaranteed?', answer: 'The shown exchange value is an estimate assuming a matching capacity (Ah) battery with an intact casing. Final exchange eligibility and rebate amount are subject to physical inspection by the technician.' },
  { id: 'faq-9', category: 'Exchange', question: 'What if my old battery is of a smaller capacity or different type?', answer: 'If the old battery capacity is lower than the selected tier (for example, returning a 35Ah battery against a 65Ah purchase), the technician adjusts the rebate according to the actual scrap weight/Ah slab.' },
  { id: 'faq-10', category: 'Warranty', question: 'Are batteries covered by official manufacturer warranty?', answer: 'Yes. All demonstration listings represent genuine OEM-sealed units carrying official brand warranty cards (Free Replacement + Pro-Rata) honored across authorized brand service centers.' },
  { id: 'faq-11', category: 'Warranty', question: 'How do I claim warranty if a battery develops a fault?', answer: 'You can track your warranty period inside the Customer Dashboard ("Warranty Information") and raise a support ticket or visit the brand’s authorized service center with your GST invoice and serial number.' },
  { id: 'faq-12', category: 'Warranty', question: 'What is the difference between Free Replacement and Pro-Rata warranty?', answer: 'During the Free Replacement window, defective batteries are replaced at ₹0 cost. During the subsequent Pro-Rata period, you receive a percentage discount on the prevailing MRP of a new battery.' },
  { id: 'faq-13', category: 'Payments', question: 'What payment methods are supported in this demonstration?', answer: 'The checkout demonstrates UPI, Credit Card, Debit Card, Net Banking, and Cash on Delivery (COD). No real payment credentials, CVV, or UPI PINs are collected or processed.' },
  { id: 'faq-14', category: 'Payments', question: 'Can businesses get a GST tax invoice?', answer: 'Yes. In Step 2 of Checkout, enter your company GSTIN to include business tax details on your downloadable demonstration GST invoice.' },
  { id: 'faq-15', category: 'Payments', question: 'Is GST already included in product prices?', answer: 'Yes, all listed MRP and selling prices are inclusive of applicable GST (28% for lead-acid automotive/inverter batteries, 18% for solar/EV lithium), and the tax breakdown is shown cleanly in your cart without double counting.' },
  { id: 'faq-16', category: 'Returns', question: 'What is the return and replacement policy?', answer: 'Unused, sealed batteries in original packaging are eligible for return/exchange within 7 days if an incorrect fitment was ordered, subject to inspection. Refer to our draft Return & Refund Policy for complete terms.' },
  { id: 'faq-17', category: 'Returns', question: 'What if the battery delivered does not fit my vehicle?', answer: 'If our Battery Finder recommended an incompatible size for your registered variant, we arrange a priority replacement with the exact matching DIN/JIS footprint at no extra pickup charge.' },
  { id: 'faq-18', category: 'Compatibility', question: 'How do I find the exact battery for my car or bike?', answer: 'Use the Interactive Battery Finder on the homepage or `/battery-finder`. Select your vehicle type, manufacturer, model, year, fuel type, and variant to filter verified compatible batteries.' },
  { id: 'faq-19', category: 'Compatibility', question: 'How do I pick the right inverter battery capacity for my home?', answer: 'Switch to the "Inverter" tab in the Battery Finder, enter your backup hours requirement and load budget, and we recommend 120Ah to 220Ah tubular models matched to your usage.' },
  { id: 'faq-20', category: 'Compatibility', question: 'Can I save multiple vehicles in my account?', answer: 'Yes! Once logged into the demonstration Customer Dashboard, navigate to "My Vehicles" to save your cars, bikes, or commercial fleet vehicles for one-click compatibility checks.' },
];

export const MOCK_REVIEWS: ProductReview[] = [
  { id: 'rev-1', productId: 'prod-car-01', customerName: 'Aarav Mehta', city: 'Ahmedabad', rating: 5, title: 'Instant morning crank & smooth exchange', comment: 'Ordered the Amaron 35Ah for my Swift ZXi. Technician arrived within 4 hours, inspected my old battery, and completed installation in 15 minutes.', verifiedDemoPurchase: true, createdAt: '2026-11-22' },
  { id: 'rev-2', productId: 'prod-inv-01', customerName: 'Priya Deshmukh', city: 'Pune', rating: 5, title: 'Reliable 4.5-hour backup during grid maintenance', comment: 'Paired Luminous RC 18000 with our existing 900VA inverter. Transparent pricing and zero hidden installation charges.', verifiedDemoPurchase: true, createdAt: '2026-11-19' },
  { id: 'rev-3', productId: 'prod-car-03', customerName: 'Rohan Sharma', city: 'Delhi', rating: 5, title: 'Best price with old battery rebate', comment: 'The Battery Finder matched my Creta Petrol immediately. Exchanged my 4-year-old OEM unit and saved ₹1,100.', verifiedDemoPurchase: true, createdAt: '2026-11-15' },
  { id: 'rev-4', productId: 'prod-bike-01', customerName: 'Kavita Iyer', city: 'Bengaluru', rating: 5, title: 'Factory charged and ready in 10 minutes', comment: 'Installed in my Activa 6G. Self-start works effortlessly even after cool mornings.', verifiedDemoPurchase: true, createdAt: '2026-11-10' },
  { id: 'rev-5', productId: 'prod-sol-01', customerName: 'Hardik Patel', city: 'Surat', rating: 5, title: 'C10 solar tubular performs reliably', comment: 'Using two Luminous LPTT12150H units on a 2kW solar setup. Fast daytime charging and consistent night load.', verifiedDemoPurchase: true, createdAt: '2026-11-04' },
];

export const MOCK_TICKETS: SupportTicket[] = [
  { id: 'tkt-1', ticketNumber: 'SUP-2026-410', customerName: 'Aarav Mehta', customerEmail: 'aarav.mehta@demo.voltorapower.in', orderNumber: 'VLT-2026-1040', subject: 'Need GST invoice PDF copy with company GSTIN', category: 'Billing & Invoice', priority: 'medium', status: 'resolved', createdAt: '2026-11-20', lastUpdate: '2026-11-21' },
  { id: 'tkt-2', ticketNumber: 'SUP-2026-411', customerName: 'Rohan Sharma', customerEmail: 'rohan.sharma@demo.voltorapower.in', orderNumber: 'VLT-2026-1042', subject: 'Reschedule doorstep installation slot to evening', category: 'Installation', priority: 'high', status: 'in_progress', createdAt: '2026-11-26', lastUpdate: '2026-11-27' },
  { id: 'tkt-3', ticketNumber: 'SUP-2026-412', customerName: 'Kavita Iyer', customerEmail: 'kavita.iyer@demo.voltorapower.in', subject: 'Verify compatibility for 2023 Hyundai Creta SX(O) Diesel', category: 'Compatibility', priority: 'low', status: 'open', createdAt: '2026-11-28', lastUpdate: '2026-11-28' },
];

export const MOCK_CATALOGUE_LOGS: CatalogueActivityLog[] = [
  { id: 'log-1', actorName: 'Nikhil Parmar', actorRole: 'genmax_catalogue_manager', action: 'publish', targetName: 'Exide Epiq EPIQDIN74 74Ah EFB', details: 'Published with DIN74 specs and Diesel SUV compatibility mappings.', timestamp: '2026-11-28T15:10:00Z' },
  { id: 'log-2', actorName: 'Riya Trivedi', actorRole: 'genmax_catalogue_manager', action: 'bulk_import', targetName: 'PowerZone_Q4_Batch.xlsx', details: 'Imported 22 validated SKUs with 0 schema errors.', timestamp: '2026-11-27T11:45:00Z' },
  { id: 'log-3', actorName: 'Nikhil Parmar', actorRole: 'genmax_catalogue_manager', action: 'compatibility_update', targetName: 'Amaron PRO 55B24LS 45Ah', details: 'Added Grand Vitara Hybrid and Honda City ZX variants.', timestamp: '2026-11-26T17:20:00Z' },
  { id: 'log-4', actorName: 'Super Admin', actorRole: 'super_admin', action: 'update', targetName: 'Okaya SolarVault LiFePO4 48V 100Ah', details: 'Updated warehouse allocation across Ahmedabad & Mumbai hubs.', timestamp: '2026-11-25T10:05:00Z' },
];

export const MOCK_STOCK_ADJUSTMENTS: StockAdjustment[] = [
  { id: 'adj-1', productId: 'prod-car-01', sku: 'AMR-35AH-FL42L', productName: 'Amaron FLO 38B20L 35Ah Car Battery', warehouse: 'Ahmedabad Central Hub', previousStock: 36, delta: 10, newStock: 46, reason: 'Monthly OEM Restock Batch #A44', actor: 'Inventory Manager', timestamp: '2026-11-27T09:30:00Z' },
  { id: 'adj-2', productId: 'prod-car-12', sku: 'TGR-65AH-65D26R', productName: 'Tata Green Silver SGR65D26R 65Ah SUV Battery', warehouse: 'Mumbai Bhiwandi Depot', previousStock: 9, delta: -5, newStock: 4, reason: 'Fleet Bulk Dispatch #F18', actor: 'Inventory Manager', timestamp: '2026-11-26T14:15:00Z' },
  { id: 'adj-3', productId: 'prod-bike-10', sku: 'PWZ-3AH-PZB4L', productName: 'PowerZone PZB4L 3Ah Scooter Starter Battery', warehouse: 'Delhi NCR Okhla Hub', previousStock: 6, delta: -6, newStock: 0, reason: 'Dealer Fulfillment Allocation', actor: 'Inventory Manager', timestamp: '2026-11-25T16:40:00Z' },
];
