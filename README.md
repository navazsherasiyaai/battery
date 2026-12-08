# Voltora Power — Battery & Power Solutions E-Commerce Platform

A frontend-only, production-oriented React + TypeScript + Tailwind CSS battery e-commerce platform, customer portal, and enterprise catalogue/operations admin suite designed and developed by **Genmax IT Solution** (`https://genmaxitsolution.com/`).

## Features Implemented

- **Public Storefront**: Responsive navigation with instant SKU/capacity search, 7-tab Advanced Battery Finder (Car, Bike, Truck/Commercial, Inverter, UPS, Solar, EV), Product Listing with multi-filters & Grid/List view, Product Detail Page with interactive old-battery exchange pricing, pincode delivery/installation checker, compatibility verifier, up-to-4-product Comparison matrix, Cart Drawer & Cart Page, 5-step Checkout with downloadable Demo HTML GST Invoice, and 8-stage Order Tracker.
- **Customer Portal (`/account`)**: Demonstration Password & OTP login (`/login`), Profile management, Orders & Demo Invoice downloads, Wishlist, Saved Addresses, My Vehicles garage, Doorstep Installation bookings, Warranty status, Support Tickets, and state persistence in `localStorage`.
- **Enterprise Admin Panel (`/admin`)**:
  - **7-Role Demonstration RBAC Switcher**: Super Admin, Business Owner, Genmax IT Solution Catalogue Manager, Genmax IT Solution Catalogue Service Manager, Order Manager, Inventory Manager, and Support Executive.
  - **Full Product CRUD**: Multi-section product creation & editing form (Specs, Pricing/Exchange/GST, Multi-Warehouse Stock, Vehicle Compatibility Mapper, Local Drag-and-Drop Media Preview, SEO, Publishing controls).
  - **Real Client-Side Excel (`.xlsx`) & CSV Bulk Import/Export**: Powered by SheetJS (`xlsx`) and `papaparse` with downloadable templates, column mapping, SKU deduplication/validation, error CSV report export, and instant storefront synchronization.
  - **Genmax IT Solution Catalogue Service Billing (`/admin/catalogue-services`)**: Separate Work Order management, dynamic per-product/image/mapping service rate configurator, live estimate generator, and downloadable Demo Service Invoice — strictly isolated from customer product sales revenue.
  - **Operations & Analytics**: Interactive Recharts revenue/category charts, Warehouse Inventory Adjustments, Exchange Inspection Queue, Doorstep Installation Dispatch, Serviceable Cities/Pincodes, Coupons, and Reset Demo Data control.

## Running Locally

```bash
npm install
npm run dev
```

## Production Build & Type Check

```bash
npm run lint
npm run build
```

## SEO Note & Future Backend Architecture

- This SPA sets dynamic `<title>`, meta descriptions, OpenGraph tags, canonical links, and JSON-LD structured data on client navigation (`src/components/common/SEOHead.tsx`), paired with `/public/robots.txt`. For crawler indexing at scale, pair this frontend with SSR or build-time prerendering.
- All domain contracts and HTTP client scaffolding reside in `src/services/api/contracts.ts` and `src/services/api/httpClient.ts` (`VITE_USE_MOCK_API=true` by default). Set `VITE_API_BASE_URL` and `VITE_USE_MOCK_API=false` when wiring to a NestJS / Express + PostgreSQL + Prisma + JWT RBAC backend.
