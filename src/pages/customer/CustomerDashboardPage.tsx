import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bell,
  Car,
  Download,
  Heart,
  LifeBuoy,
  LogOut,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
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
import { SEOHead } from '@/src/components/common/SEOHead';
import { ProductCard } from '@/src/components/ecommerce/ProductCard';
import { downloadDemoOrderInvoice } from '@/src/utils/invoiceGenerator';
import { formatDate, formatINR } from '@/src/utils/formatters';

type AccountTab =
  | 'overview'
  | 'profile'
  | 'orders'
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
  const installations = useOperationsStore((s) => s.installationRequests);
  const tickets = useOperationsStore((s) => s.tickets);
  const addTicket = useOperationsStore((s) => s.addTicket);
  const resetOperations = useOperationsStore((s) => s.resetOperations);

  const products = useCatalogueStore((s) => s.products);
  const resetCatalogue = useCatalogueStore((s) => s.resetCatalogue);
  const wishlistIds = useCartStore((s) => s.wishlistIds);
  const resetStorefrontState = useCartStore((s) => s.resetStorefrontState);
  const resetCatalogueServices = useCatalogueServiceStore((s) => s.resetCatalogueServices);

  const activeTab: AccountTab = (section as AccountTab) || 'overview';

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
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

  const customerOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.customerId === profile.id ||
          o.customerEmail.toLowerCase() === profile.email.toLowerCase() ||
          o.customerName === profile.name
      ),
    [orders, profile]
  );

  const displayOrders = customerOrders.length > 0 ? customerOrders : orders.slice(0, 5);
  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <SEOHead title="Customer Account" noindex />
        <h1 className="text-2xl font-bold text-slate-900">Signed Out of Customer Account</h1>
        <p className="text-sm text-slate-600">Sign in via our frontend demonstration auth screen to access your dashboard.</p>
        <Link to="/login" className="inline-block px-6 py-2.5 rounded-xl bg-[#0B1220] text-white text-sm font-semibold">
          Go to Login
        </Link>
      </div>
    );
  }

  const navItems: { key: AccountTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { key: 'overview', label: 'Dashboard Overview', icon: User },
    { key: 'profile', label: 'My Profile', icon: User },
    { key: 'orders', label: 'My Orders', icon: Package },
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

  const handleResetAllDemo = () => {
    resetCatalogue();
    resetStorefrontState();
    resetOperations();
    resetCatalogueServices();
    resetAuth();
    toast.success('All demonstration data reset to initial defaults');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <SEOHead title="Customer Dashboard" noindex />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
          <div className="px-3 py-3 border-b border-slate-100 mb-2">
            <div className="text-sm font-bold text-slate-900">{profile.name}</div>
            <div className="text-xs text-slate-500 truncate">{profile.email}</div>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <Link
                key={item.key}
                to={item.key === 'overview' ? '/account' : `/account/${item.key}`}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                  active ? 'bg-[#0B1220] text-white' : 'text-slate-700 hover:bg-slate-100'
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
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-red-600 hover:bg-red-50 mt-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h1 className="text-xl font-bold text-slate-900">Welcome back, {profile.name}</h1>
                <p className="text-xs text-slate-500 mt-1">Demonstration customer account dashboard</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 tabular-nums">
                  {[
                    ['Total Orders', String(displayOrders.length)],
                    ['Saved Vehicles', String(profile.vehicles.length)],
                    ['Wishlist Items', String(wishlistProducts.length)],
                    ['Saved Addresses', String(profile.addresses.length)],
                  ].map(([lbl, val]) => (
                    <div key={lbl} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500">{lbl}</div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">{val}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
                  <Link to="/account/orders" className="text-xs font-semibold text-blue-600 hover:underline">
                    View All →
                  </Link>
                </div>
                <div className="divide-y divide-slate-100">
                  {displayOrders.slice(0, 3).map((ord) => (
                    <div key={ord.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div>
                        <div className="font-bold text-slate-900 font-mono">{ord.orderNumber}</div>
                        <div className="text-xs text-slate-500">
                          {ord.items[0]?.productName} · {formatDate(ord.createdAt)}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold uppercase text-blue-700">
                          {ord.orderStatus.replace(/_/g, ' ')}
                        </span>
                        <span className="font-bold tabular-nums">{formatINR(ord.totalAmount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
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
                  <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0B1220] text-white text-sm font-semibold">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <h1 className="text-xl font-bold text-slate-900">My Orders</h1>
              <div className="space-y-3">
                {displayOrders.map((ord) => (
                  <div key={ord.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="font-mono font-bold text-slate-900">{ord.orderNumber}</span>
                        <span className="text-xs text-slate-500 ml-3">{formatDate(ord.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-semibold uppercase text-blue-700">{ord.orderStatus.replace(/_/g, ' ')}</span>
                        <span className="text-base font-extrabold text-slate-900 tabular-nums">{formatINR(ord.totalAmount)}</span>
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
                        className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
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
                        <div>Delivery Address: {ord.shippingAddress.line1}, {ord.shippingAddress.city} - {ord.shippingAddress.pincode}</div>
                        <div>Payment: {ord.paymentMethod.toUpperCase()} ({ord.paymentStatus}) · Installation: {ord.installationStatus} · Exchange: {ord.exchangeStatus}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <h1 className="text-xl font-bold text-slate-900">Saved Wishlist ({wishlistProducts.length})</h1>
              {wishlistProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">Your wishlist is empty. Save batteries while browsing the shop.</p>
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
                          <button type="button" onClick={() => setDefaultAddress(addr.id)} className="text-blue-600 font-semibold">
                            Set Default
                          </button>
                        )}
                        <button type="button" onClick={() => removeAddress(addr.id)} className="text-red-600">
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
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold inline-flex items-center justify-center gap-1">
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
                  <div key={v.id} className="border border-slate-200 rounded-xl p-4 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        {v.manufacturer} {v.model} ({v.year})
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {v.vehicleType} · {v.fuelType} · {v.variant} {v.registrationNo ? `· ${v.registrationNo}` : ''}
                      </div>
                    </div>
                    <button type="button" onClick={() => removeVehicle(v.id)} className="text-red-600 p-1">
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
                  onChange={(e) => setVehForm({ ...vehForm, vehicleType: e.target.value as VehicleType })}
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
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold">
                  + Save Vehicle
                </button>
              </form>
            </div>
          )}

          {activeTab === 'installations' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h1 className="text-xl font-bold text-slate-900">Installation Bookings</h1>
              <div className="divide-y divide-slate-100 text-sm">
                {installations.slice(0, 5).map((inst) => (
                  <div key={inst.id} className="py-3 flex flex-wrap justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900">{inst.productName}</div>
                      <div className="text-xs text-slate-500">
                        Order {inst.orderNumber} · {inst.preferredDate} ({inst.preferredSlot}) · Tech: {inst.technicianName}
                      </div>
                    </div>
                    <span className="text-xs font-semibold uppercase text-blue-700">{inst.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'warranty' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h1 className="text-xl font-bold text-slate-900">Registered Warranty Information (Demo)</h1>
              {displayOrders.slice(0, 3).map((ord) => (
                <div key={ord.id} className="border border-slate-200 rounded-xl p-4 flex flex-wrap justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{ord.items[0]?.productName}</div>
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
              <Link to="/account/tickets" className="inline-block px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold">
                Raise Support Request
              </Link>
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <h1 className="text-xl font-bold text-slate-900">Support Tickets</h1>
              <div className="space-y-2.5">
                {tickets.map((t) => (
                  <div key={t.id} className="border border-slate-200 rounded-xl p-4 flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{t.ticketNumber} · {t.subject}</div>
                      <div className="text-slate-500 mt-0.5">{t.category} · Updated {t.lastUpdate}</div>
                    </div>
                    <span className="font-semibold uppercase text-blue-700">{t.status.replace('_', ' ')}</span>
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
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold">
                  Submit Ticket
                </button>
              </form>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h1 className="text-xl font-bold text-slate-900">Notifications</h1>
              <div className="border border-slate-200 rounded-xl p-4 text-xs text-slate-700">
                Order updates, technician arrival alerts, and seasonal battery checkup reminders appear here in production.
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h1 className="text-xl font-bold text-slate-900">Account & Demonstration Settings</h1>
              <p className="text-sm text-slate-600">
                Reset all locally persisted carts, orders, custom products, and Genmax work orders back to the original seed dataset.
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
    </div>
  );
};
