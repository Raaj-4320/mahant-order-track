# Static UI Conversion Report

## Scope

This pass converted the active Next.js application into a static UI prototype and then physically removed the disconnected backend, service, auth, and data-layer source that no longer participates in the running UI.

The active app now contains only:

- route files
- UI components
- styling
- local React state for visual interaction
- static JSON-backed prototype data
- minimal framework config required to build and run Next.js

## Folders Deleted

- `hooks/`
- `services/`
- `types/`
- `app/api/`
- `components/app/`
- `components/dashboard/`
- `components/dev/`
- `components/orders/`
- `components/payment-agents/`
- `components/table/`
- `lib/cloudinary/`
- `lib/dev/`
- `lib/firebase/`

## Files Deleted

### Backend and data-layer source

- all custom data hooks under the former `hooks/` folder
- all Firebase service files
- all mock service files
- all order, customer, product, payment-agent, settlement, finance, reconciliation, lifecycle, and validation service files
- all former domain/backend type files under the removed `types/` folder
- all API route handlers under `app/api/`

### UI-adjacent files no longer needed after static conversion

- `components/app/AppUpdateNotifier.tsx`
- `components/dashboard/LoadingDatePdfReviewModal.tsx`
- `components/DebugAppLoaded.tsx`
- `components/StatCard.tsx`
- unused order/payment-agent/table modal helpers in the removed UI subfolders
- unused UI utilities:
  - `components/ui/ConfirmDialog.tsx`
  - `components/ui/FloatingPortal.tsx`
  - `components/ui/ImageLightbox.tsx`
  - `components/ui/LoadingOverlay.tsx`
  - `components/ui/Toasts.tsx`

### Backend/helper library files

- `lib/appAccess.ts`
- `lib/appUpdateManifest.ts`
- `lib/data.ts`
- `lib/dateFormat.ts`
- `lib/logger.ts`
- `lib/numbers.ts`
- `lib/orderDisplay.ts`
- `lib/orderLineDetails.ts`
- `lib/orderNumberSeries.ts`
- `lib/perfDebug.ts`
- `lib/runtimeConfig.ts`
- `lib/store.tsx`
- `lib/types.ts`
- `lib/userFacingText.ts`
- the entire former `lib/cloudinary/`, `lib/dev/`, and `lib/firebase/` trees

### Root/backend-related files removed from source flow

- `.env`
- `.env.example`
- `firebase-debug.log`
- `firestore.rules`
- `package-lock.json`
- `export-client-raw-orders-payment-agents.js`
- the former `scripts/` folder
- retired standalone HTML/debug assets no longer part of the app flow

## Files Retained

### Active route files

- `app/layout.tsx`
- `app/loading.tsx`
- `app/page.tsx`
- `app/dashboard/page.tsx`
- `app/orders/page.tsx`
- `app/customers/page.tsx`
- `app/payment-agents/page.tsx`
- `app/products/page.tsx`
- `app/settings/page.tsx`
- `app/recycle-bin/page.tsx`
- `app/payment-agents-ledger/page.tsx`
- `app/payment-agents-v2/page.tsx`
- `app/product-discovery/page.tsx`
- `app/suppliers/page.tsx`
- `app/login/page.tsx`
- `app/api-data-map/page.tsx`

These are necessary because they define the visible routes and keep every current page present in the app.

### Retained UI component files

- `components/PageShell.tsx`
- `components/Sidebar.tsx`
- `components/TopBar.tsx`
- `components/ThemeProvider.tsx`
- `components/auth/AppAuthShell.tsx`
- `components/auth/DashboardVisibilityContext.tsx`
- `components/prototype/PrototypeDashboardPage.tsx`
- `components/prototype/PrototypeOrdersPage.tsx`
- `components/prototype/PrototypeCustomersPage.tsx`
- `components/prototype/PrototypePaymentAgentsPage.tsx`
- `components/prototype/PrototypeProductsPage.tsx`
- `components/prototype/PrototypeSimplePage.tsx`
- `components/prototype/staticData.ts`
- `components/ui/Button.tsx`
- `components/ui/Input.tsx`
- `components/ui/Select.tsx`

These are necessary because they render the visible UI and provide only local, visual interaction.

### Retained non-UI support files and why they are necessary

- `app/globals.css`
  - global styling for the visible prototype
- `lib/cn.ts`
  - tiny className join helper used by UI components
- `next.config.js`
  - Next.js runtime/build configuration
- `postcss.config.js`
  - CSS build pipeline config
- `tailwind.config.ts`
  - design-token and utility configuration used by current UI
- `tsconfig.json`
  - TypeScript compiler configuration
- `next-env.d.ts`
  - Next.js TypeScript environment declarations
- `package.json`
  - project scripts and runtime dependency manifest
- `README.md`
  - project documentation, now rewritten for static prototype context

## Static Data Source Still Used

The active prototype pages read local snapshot files only through `components/prototype/staticData.ts`:

- `new_data/orders.json`
- `new_data/products.json`
- `new_data/payment_agents.json`
- `new_data/customers.json`

These are local repository files, not backend connections.

## Final Backend-Reference Scan

Scan target:

- whole repository
- excluding `node_modules/`
- excluding `.next/`
- excluding `docs/`
- excluding `new_data/`
- excluding `README.md`
- excluding markdown cleanup/reference files under `data/`

Patterns scanned:

- `firebase`
- `firestore`
- `database`
- `fetch(`
- `axios`
- `authorization`
- `bearer`
- `getIdToken`
- `process.env`
- `@/hooks`
- `@/services`

Result:

- no matches found in the remaining application source
- deleted backend folders `services/`, `hooks/`, `types/`, `app/api/`, and `lib/firebase/` no longer exist

## Build Result

Command:

- `npm run build`

Result:

- passed

Static routes confirmed by build:

- `/`
- `/dashboard`
- `/orders`
- `/customers`
- `/payment-agents`
- `/products`
- `/settings`
- `/recycle-bin`
- `/payment-agents-ledger`
- `/payment-agents-v2`
- `/product-discovery`
- `/suppliers`
- `/login`
- `/api-data-map`

## Typecheck Result

Command:

- `npm run check:type`

Result:

- passed

## Route Smoke-Test Results

Local test target:

- `http://127.0.0.1:3005`

Routes checked:

- `/` -> `200`
- `/dashboard` -> `200`
- `/orders` -> `200`
- `/customers` -> `200`
- `/payment-agents` -> `200`
- `/products` -> `200`
- `/settings` -> `200`
- `/recycle-bin` -> `200`
- `/payment-agents-ledger` -> `200`
- `/payment-agents-v2` -> `200`
- `/product-discovery` -> `200`
- `/suppliers` -> `200`
- `/login` -> `200`
- `/api-data-map` -> `200`

## Final State

The active app source is now limited to:

- static route rendering
- UI components
- local display state
- styling
- local JSON snapshot loading

No active backend code remains in the application source path.
