import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StorefrontLayout } from '@/src/layouts/StorefrontLayout';
import { AdminLayout } from '@/src/layouts/AdminLayout';
import { ProtectedRoute } from '@/src/rbac/guards';

const HomePage = lazy(() =>
  import('@/src/pages/storefront/HomePage').then((m) => ({ default: m.HomePage }))
);
const ShopPage = lazy(() =>
  import('@/src/pages/storefront/ShopPage').then((m) => ({ default: m.ShopPage }))
);
const ProductDetailPage = lazy(() =>
  import('@/src/pages/storefront/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  }))
);
const ComparePage = lazy(() =>
  import('@/src/pages/storefront/ComparePage').then((m) => ({ default: m.ComparePage }))
);
const CartPage = lazy(() =>
  import('@/src/pages/storefront/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('@/src/pages/storefront/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const TrackOrderPage = lazy(() =>
  import('@/src/pages/storefront/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage }))
);

const BrandsDirectoryPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.BrandsDirectoryPage }))
);
const CategoriesDirectoryPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.CategoriesDirectoryPage }))
);
const BatteryFinderPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.BatteryFinderPage }))
);
const BatteryExchangePage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.BatteryExchangePage }))
);
const InstallationServicesPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({
    default: m.InstallationServicesPage,
  }))
);
const LocationsAndStoresPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.LocationsAndStoresPage }))
);
const OffersPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.OffersPage }))
);
const BlogListPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.BlogListPage }))
);
const BlogDetailPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.BlogDetailPage }))
);
const FAQsAndHelpPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.FAQsAndHelpPage }))
);
const AboutPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.AboutPage }))
);
const InquiryFormPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.InquiryFormPage }))
);
const PolicyDraftPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.PolicyDraftPage }))
);
const NotFoundPage = lazy(() =>
  import('@/src/pages/storefront/InfoPages').then((m) => ({ default: m.NotFoundPage }))
);

const CustomerAuthPage = lazy(() =>
  import('@/src/pages/customer/CustomerAuthPage').then((m) => ({ default: m.CustomerAuthPage }))
);
const CustomerDashboardPage = lazy(() =>
  import('@/src/pages/customer/CustomerDashboardPage').then((m) => ({
    default: m.CustomerDashboardPage,
  }))
);

const AdminDashboardPage = lazy(() =>
  import('@/src/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('@/src/pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminProductFormPage = lazy(() =>
  import('@/src/pages/admin/AdminProductFormPage').then((m) => ({
    default: m.AdminProductFormPage,
  }))
);
const AdminBulkImportPage = lazy(() =>
  import('@/src/pages/admin/AdminBulkImportPage').then((m) => ({ default: m.AdminBulkImportPage }))
);
const AdminCatalogueServicesPage = lazy(() =>
  import('@/src/pages/admin/AdminCatalogueServicesPage').then((m) => ({
    default: m.AdminCatalogueServicesPage,
  }))
);
const AdminCategoriesBrandsPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({
    default: m.AdminCategoriesBrandsPage,
  }))
);
const AdminVehiclesPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminVehiclesPage }))
);
const AdminInventoryPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminInventoryPage }))
);
const AdminOrdersPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminExchangePage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminExchangePage }))
);
const AdminInstallationsPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({
    default: m.AdminInstallationsPage,
  }))
);
const AdminDeliveryPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminDeliveryPage }))
);
const AdminCustomersPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminMarketingPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminMarketingPage }))
);
const AdminContentPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminContentPage }))
);
const AdminReportsPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('@/src/pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminSettingsPage }))
);

const AdminRolesPage = lazy(() =>
  import('@/src/pages/admin/rbac/AdminRolesPage').then((m) => ({ default: m.AdminRolesPage }))
);
const AdminRoleFormPage = lazy(() =>
  import('@/src/pages/admin/rbac/AdminRoleFormPage').then((m) => ({ default: m.AdminRoleFormPage }))
);
const AdminUsersPage = lazy(() =>
  import('@/src/pages/admin/rbac/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminAuditLogsPage = lazy(() =>
  import('@/src/pages/admin/rbac/AdminAuditLogsPage').then((m) => ({
    default: m.AdminAuditLogsPage,
  }))
);
const AccessDeniedPage = lazy(() =>
  import('@/src/pages/admin/rbac/AccessDeniedPage').then((m) => ({ default: m.AccessDeniedPage }))
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageLoader: React.FC = () => (
  <div className="min-h-[50vh] flex items-center justify-center p-12 text-xs font-medium text-slate-500">
    Loading Voltora module...
  </div>
);

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Storefront & Customer Routes (No Admin RBAC applied) */}
          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/batteries/:categorySlug" element={<ShopPage />} />
            <Route path="/categories" element={<CategoriesDirectoryPage />} />
            <Route path="/brands" element={<BrandsDirectoryPage />} />
            <Route path="/brands/:brandSlug" element={<ShopPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/battery-finder" element={<BatteryFinderPage />} />
            <Route path="/battery-exchange" element={<BatteryExchangePage />} />
            <Route path="/installation-services" element={<InstallationServicesPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/faqs" element={<FAQsAndHelpPage />} />
            <Route path="/help-center" element={<FAQsAndHelpPage isHelpCenter />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<InquiryFormPage variant="contact" />} />
            <Route path="/bulk-inquiry" element={<InquiryFormPage variant="bulk" />} />
            <Route path="/b2b-inquiry" element={<InquiryFormPage variant="b2b" />} />
            <Route path="/dealer-inquiry" element={<InquiryFormPage variant="dealer" />} />
            <Route path="/store-locator" element={<LocationsAndStoresPage mode="stores" />} />
            <Route
              path="/serviceable-locations"
              element={<LocationsAndStoresPage mode="locations" />}
            />
            <Route path="/warranty-policy" element={<PolicyDraftPage policyType="warranty" />} />
            <Route path="/shipping-policy" element={<PolicyDraftPage policyType="shipping" />} />
            <Route path="/return-policy" element={<PolicyDraftPage policyType="return" />} />
            <Route path="/privacy-policy" element={<PolicyDraftPage policyType="privacy" />} />
            <Route path="/terms" element={<PolicyDraftPage policyType="terms" />} />

            {/* Customer Authentication & Portal */}
            <Route path="/login" element={<CustomerAuthPage />} />
            <Route path="/register" element={<CustomerAuthPage />} />
            <Route path="/forgot-password" element={<CustomerAuthPage />} />
            <Route path="/reset-password" element={<CustomerAuthPage />} />
            <Route path="/verify-email" element={<CustomerAuthPage />} />
            <Route path="/account" element={<CustomerDashboardPage />} />
            <Route path="/account/:section" element={<CustomerDashboardPage />} />
            <Route path="/account/:section/:orderId" element={<CustomerDashboardPage />} />

            {/* Fallback 404 inside Storefront Chrome */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Enterprise Admin Console (Centralized Route-Level RBAC Protection) */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={
                <ProtectedRoute permission="dashboard.view" redirectIfMissing>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="products"
              element={
                <ProtectedRoute anyOf={['products.view', 'products.list.view']}>
                  <AdminProductsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="products/add"
              element={
                <ProtectedRoute anyOf={['products.create', 'products.editor.create']}>
                  <AdminProductFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="products/edit/:id"
              element={
                <ProtectedRoute anyOf={['products.edit', 'products.editor.edit']}>
                  <AdminProductFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="products/import"
              element={
                <ProtectedRoute anyOf={['products.import', 'products.bulk_import.view']}>
                  <AdminBulkImportPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="categories"
              element={
                <ProtectedRoute anyOf={['categories.view', 'brands.view']}>
                  <AdminCategoriesBrandsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="brands"
              element={
                <ProtectedRoute anyOf={['brands.view', 'categories.view']}>
                  <AdminCategoriesBrandsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="vehicles"
              element={
                <ProtectedRoute permission="vehicles.view">
                  <AdminVehiclesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="inventory"
              element={
                <ProtectedRoute permission="inventory.view">
                  <AdminInventoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="orders"
              element={
                <ProtectedRoute permission="orders.view">
                  <AdminOrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="exchange"
              element={
                <ProtectedRoute permission="exchange.view">
                  <AdminExchangePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="installations"
              element={
                <ProtectedRoute permission="installation.view">
                  <AdminInstallationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="delivery"
              element={
                <ProtectedRoute permission="delivery.view">
                  <AdminDeliveryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="customers"
              element={
                <ProtectedRoute permission="customers.view">
                  <AdminCustomersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="marketing"
              element={
                <ProtectedRoute permission="marketing.view">
                  <AdminMarketingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="content"
              element={
                <ProtectedRoute permission="content.view">
                  <AdminContentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="catalogue-services"
              element={
                <ProtectedRoute permission="catalogue_services.view">
                  <AdminCatalogueServicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="reports"
              element={
                <ProtectedRoute permission="reports.view">
                  <AdminReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="users"
              element={
                <ProtectedRoute permission="users.view">
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="roles"
              element={
                <ProtectedRoute permission="roles.view">
                  <AdminRolesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="roles/add"
              element={
                <ProtectedRoute permission="roles.create">
                  <AdminRoleFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="roles/edit/:id"
              element={
                <ProtectedRoute permission="roles.edit">
                  <AdminRoleFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="roles/:id/permissions"
              element={
                <ProtectedRoute permission="roles.manage_permissions">
                  <AdminRoleFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="audit-logs"
              element={
                <ProtectedRoute permission="roles.audit_logs.view">
                  <AdminAuditLogsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="settings"
              element={
                <ProtectedRoute permission="settings.view">
                  <AdminSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="*"
              element={
                <ProtectedRoute>
                  <AccessDeniedPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
