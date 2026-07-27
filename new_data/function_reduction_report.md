# Function Reduction Report

Generated on 2026-07-25.

This pass intentionally stopped at the first fully safe batch. The goal was to reduce non-UI function code **without changing the live UI, order flow, or visible values**.

## Batch 1

| Function Commented Out | File Path | Reason | Replacement Function | Former Callers | Test Result |
| --- | --- | --- | --- | --- | --- |
| `getDashboardStats` | `services/selectors.ts` | No live callers found in `app/`, `hooks/`, `components/`, `services/firebase/`, or `services/mock/`. Legacy aggregate helper duplicating inline dashboard logic. | None. Current dashboard page uses its own active flow and `isDashboardOrder`. | None found beyond its own definition and API-map metadata. | `next build` passed. `npm run check:type` passed after build-generated `.next/types`. |
| `getDashboardRows` | `services/selectors.ts` | No live callers found. Legacy selector duplicating dashboard row shaping that is no longer used by the current dashboard UI. | None. Current dashboard page builds rows internally. | None found beyond its own definition, `DashboardReadService` contract, and API-map metadata. | `next build` passed. `npm run check:type` passed after build-generated `.next/types`. |
| `getSupplierStats` | `services/selectors.ts` | No live callers found. Unused supplier summary helper not required by the current products, orders, customers, or payment-agent UI. | None. | None found beyond its own definition and API-map metadata. | `next build` passed. `npm run check:type` passed after build-generated `.next/types`. |
| `getPaymentAgentStats` | `services/selectors.ts` | No live callers found. Duplicate payment-agent aggregate helper outside the current visible payment-agent UI path. | None. | None found beyond its own definition and API-map metadata. | `next build` passed. `npm run check:type` passed after build-generated `.next/types`. |
| `getCustomerStats` | `services/selectors.ts` | No live callers found. Legacy customer summary helper not used by the current customer page flow. | None. | None found beyond its own definition and API-map metadata. | `next build` passed. `npm run check:type` passed after build-generated `.next/types`. |

## Validation Performed

- `npm run build`
  - Result: Passed
- `npm run check:type`
  - First run failed because `tsconfig.json` includes `.next/types/**/*.ts` and those generated files were not present yet.
  - Re-run after `next build`: Passed

## Manual / Interactive Checks

- Browser-based page walkthrough was **not fully automated in this pass**.
- Order create/edit/save, image upload, and payment-allocation interaction testing were **not re-run end-to-end by browser automation**.
- Build output still includes the current routes:
  - `/orders`
  - `/customers`
  - `/products`
  - `/payment-agents`
  - `/dashboard`
  - `/settings`
  - `/recycle-bin`
  - `/suppliers`
  - `/payment-agents-ledger`
  - `/product-discovery`
  - `/api-data-map`

## Why The Pass Stopped Here

The next reduction candidates were no longer cleanly isolated. They start touching one or more of:

- static/mock data loaders required by current app mode
- route pages still built by Next.js
- finance and settlement duplication that may still feed visible UI values
- dev tools that are not part of the main UI but still compile as real pages

To avoid weakening the current UI or changing displayed values, those functions were left intact for now.

## Recommended Next Safe Review Areas

These should be reviewed manually before any further comment-out pass:

1. `app/payment-agents-ledger/*`
2. `app/api-data-map/*` and `components/dev/*`
3. `app/product-discovery/page.tsx`
4. `services/settlement/*`
5. `services/mock/*` read-only compatibility layers

Any further reduction should happen only after route-level confirmation that those areas are no longer needed by the current UI or deployment.

## Second Pass

This pass focused only on:

- `components/dev`
- `app/api-data-map`
- `app/product-discovery`
- `app/payment-agents-ledger`
- old standalone/export helpers

The pass stopped immediately after the next fully safe batch inside `components/dev`.

### UI Impact Table

| function | file | related page/route | related visible UI component | direct import found | indirect caller found | visible value or action affected | replacement function, if any | risk level | safe to comment |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ApiDataMapSimulator` | `components/dev/ApiDataMapSimulator.tsx` | `/api-data-map` | None in live route | No | No | None. Live `/api-data-map` uses `ApiDataMapCsvExportView`. | `ApiDataMapCsvExportView` | Safe | yes |
| `filterPipelines` | `components/dev/ApiDataMapSimulator.tsx` | `/api-data-map` | None in live route | No | No | None. Local helper for an unused component. | None | Safe | yes |
| `VerticalPipelineCard` | `components/dev/ApiDataMapSimulator.tsx` | `/api-data-map` | None in live route | No | No | None. Local helper for an unused component. | None | Safe | yes |
| `PipelineTable` | `components/dev/ApiDataMapSimulator.tsx` | `/api-data-map` | None in live route | No | No | None. Local helper for an unused component. | None | Safe | yes |
| `ApiDataMapDbView` | `components/dev/ApiDataMapDbView.tsx` | `/api-data-map` | None in live route | No | No | None. No live page currently renders this component. | None | Safe | yes |
| `formatValue` | `components/dev/ApiDataMapDbView.tsx` | `/api-data-map` | None in live route | No | No | None. Local helper for an unused component. | None | Safe | yes |
| `truncate` | `components/dev/ApiDataMapDbView.tsx` | `/api-data-map` | None in live route | No | No | None. Local helper for an unused component. | None | Safe | yes |
| `collectFieldNodes` | `components/dev/ApiDataMapDbView.tsx` | `/api-data-map` | None in live route | No | No | None. Local helper for an unused component. | None | Safe | yes |
| `buildTreeFromSnapshot` | `components/dev/ApiDataMapDbView.tsx` | `/api-data-map` | None in live route | No | No | None. Local helper for an unused component. | None | Safe | yes |
| `filterNodesByQuery` | `components/dev/ApiDataMapDbView.tsx` | `/api-data-map` | None in live route | No | No | None. Local helper for an unused component. | None | Safe | yes |
| `ApiDataMapCsvExportView` | `components/dev/ApiDataMapCsvExportView.tsx` | `/api-data-map` | Export viewer page content | Yes | Yes | Directly supplies the visible `/api-data-map` page. | None | Do not touch | no |
| `emptyForm`, `resetForm`, `saveDiscovery`, `startEdit`, `confirmDelete` and route-local handlers | `app/product-discovery/page.tsx` | `/product-discovery` | Product discovery form, save/delete controls | Yes | Yes | Directly drives visible UI actions and values. | None | Do not touch | no |
| `readPaymentAgentsLedgerSnapshot`, `buildPaymentAgentsLedgerParityReport`, `computePaymentAgentsLedger`, `applyPaymentAgentsLedgerRepair` and route-local helpers | `app/payment-agents-ledger/page.tsx` and related services | `/payment-agents-ledger` | Ledger tables, totals, repair/export controls | Yes | Yes | Directly supplies visible UI and route actions. | None | Do not touch | no |
| old standalone/export helper functions reviewed in `scripts/*` | `scripts/*` | standalone scripts | None in app UI, but script outputs are still active assets | Yes (within script entry flow) | Yes (`main()` / builder flow) | Could break current export and viewer generation assets. | None | Risky | no |

### Functions Commented Out

| Function Commented Out | File Path | Reason | Replacement Function | Former Callers | Test Result |
| --- | --- | --- | --- | --- | --- |
| `ApiDataMapSimulator` and its local helpers (`filterPipelines`, `VerticalPipelineCard`, `PipelineTable`) | `components/dev/ApiDataMapSimulator.tsx` | No direct import or indirect route usage found. Entire component tree was dead code behind the live `/api-data-map` route. | `ApiDataMapCsvExportView` for the live route; no replacement needed for the disabled dev-only simulator. | None found beyond its own file. | `npm run build` passed, `npm run check:type` passed after build, and `/api-data-map` returned HTTP 200 in a local smoke check. |
| `ApiDataMapDbView` and its local helpers (`formatValue`, `truncate`, `collectFieldNodes`, `buildTreeFromSnapshot`, `filterNodesByQuery`) | `components/dev/ApiDataMapDbView.tsx` | No direct import or indirect route usage found. Entire component tree was unused. | None. | None found beyond its own file. | `npm run build` passed, `npm run check:type` passed after build, and `/api-data-map` returned HTTP 200 in a local smoke check. |

### Functions Reviewed But Skipped Because Of UI Risk

| Function / Group | File Path | Why Skipped |
| --- | --- | --- |
| `ApiDataMapCsvExportView` | `components/dev/ApiDataMapCsvExportView.tsx` | This is the current visible `/api-data-map` view. |
| product-discovery route handlers | `app/product-discovery/page.tsx` | Visible UI actions, form state, save/delete actions, and route rendering depend on them directly. |
| payment-agents-ledger route helpers | `app/payment-agents-ledger/page.tsx` and linked services | Visible route output and user actions depend on them directly. |
| standalone/export helper functions | `scripts/*` | They still drive generated files currently used elsewhere; removing them safely requires asset-level verification first. |

### Related UI Checked

- `/api-data-map`
  - build output still generated the route
  - local smoke check returned `HTTP 200`
- `/product-discovery`
  - skipped for modification because handlers are visible UI dependencies
  - route still present in build output
- `/payment-agents-ledger`
  - skipped for modification because route helpers are visible UI dependencies
  - route still present in build output

### Validation Results

- `npm run build`
  - Result: Passed
- `npm run check:type`
  - First attempt failed before build finished because `.next/types` had not completed generating yet
  - Re-run after build completion: Passed
- Route smoke check
  - Started built app locally with `next start`
  - `GET /api-data-map` returned `200`

## Third Pass

This pass continued the aggressive cleanup only where runtime callers were absent and no direct CRUD or visible UI dependency was found.

### UI Impact Table

| function | file | related page/route | related visible UI component | direct import found | indirect caller found | visible value or action affected | replacement function, if any | risk level | safe to comment |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `buildSimulatorViewModel` | `lib/dev/apiDataMap/simulator.ts` | none live | none | No | No | None after `ApiDataMapSimulator` was disabled. | Entire module retired | Safe | yes |
| generated audit dataset export `apiDataMap` | `lib/dev/apiDataMap/generatedData.ts` | none live | none | No | No | None after `ApiDataMapSimulator` was disabled. | Entire module retired | Safe | yes |
| `runDevReset` | `services/devResetService.ts` | none live | none | No | No | None. No current UI action or route calls it. | Entire module retired | Safe | yes |
| `deleteBusinessCollection` | `services/firebase/devResetFirebaseService.ts` | none live | none | No | No | None. Only the dev-reset wrapper referenced it. | Entire module retired | Safe | yes |
| `deleteEverythingForBusiness` | `services/firebase/devResetFirebaseService.ts` | none live | none | No | No | None. Only the dev-reset wrapper referenced it. | Entire module retired | Safe | yes |

### Functions Commented Out / Reduced

| Function Commented Out | File Path | Reason | Related UI | Replaced With | Build Result | Route Result |
| --- | --- | --- | --- | --- | --- | --- |
| `buildSimulatorViewModel` (full logic removed) | `lib/dev/apiDataMap/simulator.ts` | No live imports remained after prior dev-component reduction. | None | Retired module comment only | `npm run build` passed; `npm run check:type` passed. | `/api-data-map` returned HTTP 200. |
| heavy generated `apiDataMap` payload | `lib/dev/apiDataMap/generatedData.ts` | Former dataset only served the disabled simulator. | None | Retired module comment only | `npm run build` passed; `npm run check:type` passed. | `/api-data-map` returned HTTP 200. |
| `runDevReset` (destructive logic removed) | `services/devResetService.ts` | No live callers in `app/`, `components/`, `hooks/`, or active services. | None | Retired module comment only | `npm run build` passed; `npm run check:type` passed. | No route tied to this helper; no caller found. |
| `deleteBusinessCollection` | `services/firebase/devResetFirebaseService.ts` | No live callers outside the disabled dev-reset flow. | None | Retired module comment only | `npm run build` passed; `npm run check:type` passed. | No route tied to this helper; no caller found. |
| `deleteEverythingForBusiness` | `services/firebase/devResetFirebaseService.ts` | No live callers outside the disabled dev-reset flow. | None | Retired module comment only | `npm run build` passed; `npm run check:type` passed. | No route tied to this helper; no caller found. |

### Third Pass Validation Results

- Import/caller scan
  - No remaining imports found for:
    - `lib/dev/apiDataMap/generatedData.ts`
    - `lib/dev/apiDataMap/simulator.ts`
    - `services/devResetService.ts`
    - `services/firebase/devResetFirebaseService.ts`
- `npm run build`
  - Result: Passed
- `npm run check:type`
  - Result: Passed
- Route smoke check
  - Started built app locally with `next start`
  - `GET /api-data-map` returned `200`
