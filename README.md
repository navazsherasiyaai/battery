# Bombay Batteries — Battery & Power Solutions E-Commerce Platform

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

## Reviewing the commerce demo

Use the same origin and browser profile for all roles. Use sample data only. A fresh profile starts with a seeded customer and a Super Admin demo role. Sign out to test registration or a separate customer. The seeded password is `Demo@1234` and the demo OTP is `123456`. At `/editor/login`, select the assigned editor and use `EditorDemo@2026`.

| Area | Steps and expected outcome |
| --- | --- |
| Store | Edit variants under `/admin/products`, homepage content under `/admin/content` and service areas or pickup hubs under `/admin/delivery`. Check the results at `/`, `/shop` and checkout. Check each variant's price, coupon, delivery charge and pickup slot before confirming. |
| Custom work | Attach a nonempty supported file at `/custom-order`. Wait until the attachment count updates. Submit and find the order in `/admin/production` and the file in `/admin/files`. Check file limits under `/admin/storage`. |
| Fulfillment | Start processing as the assigned editor, download the reference and upload a proof. Send for review. Use `/account` to request a revision or accept the proof. Complete approval and dispatch from the admin board. Follow the result at `/track-order`. |
| Chat | Open the storefront widget, enter a demo number and send `menu`. Browse, add products and try checkout, payment failure and retry. Check the matching thread in `/admin/whatsapp/inbox`. Request a human agent and reply from the inbox. |
| Contacts and campaigns | Verify consent at `/admin/crm/contacts`. Select a segment or tags for a campaign under `/admin/whatsapp/broadcasts`. Check the conversation and campaign report under `/admin/whatsapp/analytics`. Reply STOP and check that future outreach is skipped. |
| Automation | Use `/admin/whatsapp/flows` to configure a keyword and branches. Send the keyword to the associated number in the local chat. Inspect order notifications in `/admin/whatsapp/automation`, dropped carts at `/admin/whatsapp/abandoned-carts` and store totals at `/admin/reports`. |

## What runs locally

Zustand stores persist demo records in browser storage. Uploaded files use IndexedDB and are subject to device quotas and site data clearing. The demo checks due work while the app is running and on reopening. A closed browser cannot deliver scheduled jobs. Use one active session for timing tests.

The payment screens, receipts, OTP, provider connections, Meta approvals, webhooks and WhatsApp delivery states are simulations. FAQ matching uses local rules and knowledge entries. Reports combine seeded records and local activity. No live gateway charge, Meta message, external AI request or cloud upload occurs through these demo flows. Browser roles are for testing the UI. Anyone with browser storage access can alter the data.

## Running Locally

```bash
npm install
npm run dev
```

## Production Build & Type Check

```bash
npm run lint
npm run test
npm run build
```

## SEO Note & Future Backend Architecture

- This SPA sets dynamic `<title>`, meta descriptions, OpenGraph tags, canonical links, and JSON-LD structured data on client navigation (`src/components/common/SEOHead.tsx`), paired with `/public/robots.txt`. For crawler indexing at scale, pair this frontend with SSR or build-time prerendering.
- HTTP scaffolding lives in `src/services/api/contracts.ts` and `src/services/api/httpClient.ts`. Changing environment variables alone cannot connect the local stores to a backend.
- For production, move identity, permissions, pricing, order transitions and consent checks to a server. Persist records in a shared database and serve files through authenticated, resumable uploads and permission-checked downloads. Connect provider webhooks for verified payments, inbox events and approvals, then use a durable scheduler for reminders and campaigns. Keep credentials on the server.
