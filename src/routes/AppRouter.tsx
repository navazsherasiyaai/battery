import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { DemoPayment } from '@/src/components/storefront/Conversation';
import { StorefrontLayout } from '@/src/layouts/StorefrontLayout';
import { AdminLayout } from '@/src/layouts/AdminLayout';
import { EditorLayout } from '@/src/layouts/EditorLayout';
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

const CustomOrderPage = lazy(() =>
  import('@/src/pages/storefront/CustomOrderPage').then((m) => ({ default: m.CustomOrderPage }))
);

const EditorLoginPage = lazy(() =>
  import('@/src/pages/editor/EditorPortalPages').then((m) => ({ default: m.EditorLoginPage }))
);
const EditorDashboardPage = lazy(() =>
  import('@/src/pages/editor/EditorPortalPages').then((m) => ({ default: m.EditorDashboardPage }))
);
const EditorOrdersPage = lazy(() =>
  import('@/src/pages/editor/EditorPortalPages').then((m) => ({ default: m.EditorOrdersPage }))
);
const EditorOrderDetailPage = lazy(() =>
  import('@/src/pages/editor/EditorPortalPages').then((m) => ({ default: m.EditorOrderDetailPage }))
);
const EditorFilesPage = lazy(() =>
  import('@/src/pages/editor/EditorPortalPages').then((m) => ({ default: m.EditorFilesPage }))
);
const EditorTasksPage = lazy(() =>
  import('@/src/pages/editor/EditorPortalPages').then((m) => ({ default: m.EditorTasksPage }))
);
const EditorNotificationsPage = lazy(() =>
  import('@/src/pages/editor/EditorPortalPages').then((m) => ({
    default: m.EditorNotificationsPage,
  }))
);
const EditorProfilePage = lazy(() =>
  import('@/src/pages/editor/EditorPortalPages').then((m) => ({ default: m.EditorProfilePage }))
);

const AdminProductionPage = lazy(() =>
  import('@/src/pages/admin/AdminProductionPage').then((m) => ({ default: m.AdminProductionPage }))
);
const AdminFilesStoragePage = lazy(() =>
  import('@/src/pages/admin/AdminFilesStoragePage').then((m) => ({
    default: m.AdminFilesStoragePage,
  }))
);

const WhatsAppDashboardPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppCorePages').then((m) => ({
    default: m.WhatsAppDashboardPage,
  }))
);
const WhatsAppInboxPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppCorePages').then((m) => ({
    default: m.WhatsAppInboxPage,
  }))
);
const WhatsAppCatalogOrdersPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppCorePages').then((m) => ({
    default: m.WhatsAppCatalogOrdersPage,
  }))
);
const WhatsAppPaymentsPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppEngagementPages').then((m) => ({
    default: m.WhatsAppPaymentsPage,
  }))
);
const WhatsAppTemplatesPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppEngagementPages').then((m) => ({
    default: m.WhatsAppTemplatesPage,
  }))
);
const WhatsAppBroadcastsPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppEngagementPages').then((m) => ({
    default: m.WhatsAppBroadcastsPage,
  }))
);
const WhatsAppAutomationPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppEngagementPages').then((m) => ({
    default: m.WhatsAppAutomationPage,
  }))
);
const WhatsAppChatbotPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppBotAndFlowsPages').then((m) => ({
    default: m.WhatsAppChatbotPage,
  }))
);
const WhatsAppFlowBuilderPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppBotAndFlowsPages').then((m) => ({
    default: m.WhatsAppFlowBuilderPage,
  }))
);
const WhatsAppAbandonedCartsPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppOperationsPages').then((m) => ({
    default: m.WhatsAppAbandonedCartsPage,
  }))
);
const WhatsAppAnalyticsPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppOperationsPages').then((m) => ({
    default: m.WhatsAppAnalyticsPage,
  }))
);
const WhatsAppWabaSettingsPage = lazy(() =>
  import('@/src/pages/admin/whatsapp/WhatsAppOperationsPages').then((m) => ({
    default: m.WhatsAppWabaSettingsPage,
  }))
);

const CrmDashboardPage = lazy(() =>
  import('@/src/pages/admin/crm/CrmPages').then((m) => ({ default: m.CrmDashboardPage }))
);
const CrmContactsPage = lazy(() =>
  import('@/src/pages/admin/crm/CrmPages').then((m) => ({ default: m.CrmContactsPage }))
);
const CrmLeadsPipelinePage = lazy(() =>
  import('@/src/pages/admin/crm/CrmPages').then((m) => ({ default: m.CrmLeadsPipelinePage }))
);
const CrmSegmentsPage = lazy(() =>
  import('@/src/pages/admin/crm/CrmPages').then((m) => ({ default: m.CrmSegmentsPage }))
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageLoader: React.FC = () => (
  <div role="status" className="min-h-[50vh] flex flex-col items-center justify-center gap-3 p-8 text-sm font-medium text-slate-600">
    <img src="/brand/icon-192.png" width="52" height="52" className="rounded-xl animate-pulse" alt="" />
    Loading Bombay Batteries…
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
            <Route path="/pay/:code" element={<DemoPayment/>}/>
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

            {/* Custom Order Intake & Customer Portal */}
            <Route path="/custom-order" element={<CustomOrderPage />} />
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

          {/* Dedicated Scoped Editor Portal */}
          <Route path="/editor/login" element={<EditorLoginPage />} />
          <Route path="/editor" element={<EditorLayout />}>
            <Route index element={<EditorDashboardPage />} />
            <Route path="dashboard" element={<EditorDashboardPage />} />
            <Route path="orders" element={<EditorOrdersPage />} />
            <Route path="orders/:id" element={<EditorOrderDetailPage />} />
            <Route path="files" element={<EditorFilesPage />} />
            <Route path="tasks" element={<EditorTasksPage />} />
            <Route path="notifications" element={<EditorNotificationsPage />} />
            <Route path="profile" element={<EditorProfilePage />} />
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
              path="production"
              element={
                <ProtectedRoute anyOf={['production.view', 'production.kanban.view']}>
                  <AdminProductionPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="files"
              element={
                <ProtectedRoute anyOf={['files.view', 'files.vault.view']}>
                  <AdminFilesStoragePage defaultTab="files" />
                </ProtectedRoute>
              }
            />
            <Route
              path="storage"
              element={
                <ProtectedRoute anyOf={['files.storage.view', 'files.view']}>
                  <AdminFilesStoragePage defaultTab="storage" />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/dashboard"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.dashboard.view']}>
                  <WhatsAppDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/inbox"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.inbox.view']}>
                  <WhatsAppInboxPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/catalog"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.catalog.view']}>
                  <WhatsAppCatalogOrdersPage defaultTab="catalog" />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/orders"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.catalog.view']}>
                  <WhatsAppCatalogOrdersPage defaultTab="orders" />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/payments"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.payments.view']}>
                  <WhatsAppPaymentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/templates"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.templates.view']}>
                  <WhatsAppTemplatesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/broadcasts"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.broadcasts.view']}>
                  <WhatsAppBroadcastsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/automation"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.automation.view']}>
                  <WhatsAppAutomationPage defaultTab="rules" />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/webhooks"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.automation.view']}>
                  <WhatsAppAutomationPage defaultTab="webhooks" />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/chatbot"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.chatbot.view']}>
                  <WhatsAppChatbotPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/flows"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.flows.view']}>
                  <WhatsAppFlowBuilderPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/abandoned-carts"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.abandoned_carts.view']}>
                  <WhatsAppAbandonedCartsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/analytics"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.dashboard.view']}>
                  <WhatsAppAnalyticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="whatsapp/settings"
              element={
                <ProtectedRoute anyOf={['whatsapp.view', 'whatsapp.settings.view']}>
                  <WhatsAppWabaSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="crm/dashboard"
              element={
                <ProtectedRoute permission="crm.view">
                  <CrmDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="crm/contacts"
              element={
                <ProtectedRoute anyOf={['crm.view', 'crm.contacts.view']}>
                  <CrmContactsPage defaultTab="contacts" />
                </ProtectedRoute>
              }
            />
            <Route
              path="crm/tags"
              element={
                <ProtectedRoute anyOf={['crm.view', 'crm.contacts.view']}>
                  <CrmContactsPage defaultTab="tags" />
                </ProtectedRoute>
              }
            />
            <Route
              path="crm/leads"
              element={
                <ProtectedRoute anyOf={['crm.view', 'crm.leads.view']}>
                  <CrmLeadsPipelinePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="crm/segments"
              element={
                <ProtectedRoute anyOf={['crm.view', 'crm.segments.view']}>
                  <CrmSegmentsPage />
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
