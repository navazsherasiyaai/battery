import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StorefrontLayout } from '@/src/layouts/StorefrontLayout';
import { AdminLayout } from '@/src/layouts/AdminLayout';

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
          {/* Public Storefront & Customer Routes */}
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

          {/* Enterprise Admin Console */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/add" element={<AdminProductFormPage />} />
            <Route path="products/edit/:id" element={<AdminProductFormPage />} />
            <Route path="products/import" element={<AdminBulkImportPage />} />
            <Route path="categories" element={<AdminCategoriesBrandsPage />} />
            <Route path="brands" element={<AdminCategoriesBrandsPage />} />
            <Route path="vehicles" element={<AdminVehiclesPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="exchange" element={<AdminExchangePage />} />
            <Route path="installations" element={<AdminInstallationsPage />} />
            <Route path="delivery" element={<AdminDeliveryPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="marketing" element={<AdminMarketingPage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="catalogue-services" element={<AdminCatalogueServicesPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
