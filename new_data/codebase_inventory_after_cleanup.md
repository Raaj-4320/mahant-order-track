# Codebase Inventory After Cleanup

Generated from repository scan on 2026-07-25T14:23:17.333Z.

Scope note: counts exclude dependency/build directories `node_modules`, `.next`, `.git`, and cache folders such as `__pycache__`. This audit reflects app-owned repository code plus reference assets. Items marked **Needs review** could not be proven safe or unnecessary by static caller tracing alone.

## 1. Folders

| Category | Count |
| --- | --- |
| Total folders | 51 |
| Active runtime folders | 41 |
| UI folders | 22 |
| Data/service folders | 12 |
| Retired/reference-only folders | 10 |
| Empty or retired folders | 3 |

### Active Runtime Folders
- app
- app/api
- app/api-data-map
- app/api/admin
- app/api/admin/firestore-snapshot
- app/api/app-update
- app/customers
- app/dashboard
- app/login
- app/orders
- app/payment-agents
- app/payment-agents-ledger
- app/payment-agents-v2
- app/product-discovery
- app/products
- app/recycle-bin
- app/settings
- app/suppliers
- components
- components/app
- components/auth
- components/dashboard
- components/dev
- components/orders
- components/payment-agents
- components/table
- components/ui
- hooks
- lib
- lib/cloudinary
- lib/dev
- lib/dev/apiDataMap
- lib/firebase
- public
- public/canonical-static
- services
- services/customers
- services/firebase
- services/mock
- services/settlement
- types

### UI Folders
- app
- app/customers
- app/dashboard
- app/login
- app/orders
- app/payment-agents
- app/payment-agents-ledger
- app/payment-agents-v2
- app/product-discovery
- app/products
- app/recycle-bin
- app/settings
- app/suppliers
- components
- components/app
- components/auth
- components/dashboard
- components/dev
- components/orders
- components/payment-agents
- components/table
- components/ui

### Data/Service Folders
- hooks
- lib
- lib/cloudinary
- lib/dev
- lib/dev/apiDataMap
- lib/firebase
- services
- services/customers
- services/firebase
- services/mock
- services/settlement
- types

### Retired/Reference-Only Folders
- .agents
- .claude
- client-data
- data
- data/.ipynb_checkpoints
- docs
- keys
- new_data
- new_data/safe-before-update-files
- scripts

### Empty or Retired Folders
- .agents
- lib/dev
- lib/dev/apiDataMap

## 2. Files

| Category | Count |
| --- | --- |
| Total files | 320 |
| Active runtime files | 146 |
| UI files | 53 |
| Read/write service files | 65 |
| Auth/startup/image files | 17 |
| Report/export/debug files | 156 |
| Retired or comment-only files | 4 |
| Files with no imports or callers | 16 |

### Retired or Comment-Only Files
- lib/dev/apiDataMap/generatedData.ts
- lib/dev/apiDataMap/simulator.ts
- services/devResetService.ts
- services/firebase/devResetFirebaseService.ts

### Files With No Imports or Callers
- client-data/payment_agent_clean_data.js
- components/dev/ApiDataMapDbView.tsx
- components/dev/ApiDataMapSimulator.tsx
- components/table/ActionIcons.tsx
- components/table/StatusBadge.tsx
- data/orders-csv-viewer-data.js
- data/payment_agent_clean_data.js
- lib/firebase/firestore.ts
- new_data/restructure_final_csvs.py
- next.config.js
- postcss.config.js
- scripts/analyze_payment_workflows.py
- scripts/build_new_data_exports.ps1
- scripts/extract_payment_agent_outlier_comparison.py
- services/paymentAgentSelectors.ts
- tailwind.config.ts

### Active Runtime Files

| File Path | Purpose |
| --- | --- |
| app/api-data-map/page.tsx | Route/layout/UI page file |
| app/api/admin/firestore-snapshot/route.ts | Route/layout/UI page file |
| app/api/app-update/route.ts | Route/layout/UI page file |
| app/customers/page.tsx | Route/layout/UI page file |
| app/dashboard/page.tsx | Route/layout/UI page file |
| app/globals.css | Route/layout/UI page file |
| app/layout.tsx | Route/layout/UI page file |
| app/loading.tsx | Route/layout/UI page file |
| app/login/page.tsx | Route/layout/UI page file |
| app/orders/orderPageHelpers.ts | Route/layout/UI page file |
| app/orders/page.tsx | Route/layout/UI page file |
| app/page.tsx | Route/layout/UI page file |
| app/payment-agents-ledger/page.tsx | Route/layout/UI page file |
| app/payment-agents-ledger/paymentAgentsLedgerData.ts | Route/layout/UI page file |
| app/payment-agents-ledger/paymentAgentsLedgerMath.ts | Route/layout/UI page file |
| app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | Route/layout/UI page file |
| app/payment-agents-v2/page.tsx | Route/layout/UI page file |
| app/payment-agents/page.tsx | Route/layout/UI page file |
| app/product-discovery/page.tsx | Route/layout/UI page file |
| app/products/page.tsx | Route/layout/UI page file |
| app/recycle-bin/page.tsx | Route/layout/UI page file |
| app/settings/page.tsx | Route/layout/UI page file |
| app/suppliers/page.tsx | Route/layout/UI page file |
| components/DebugAppLoaded.tsx | Reusable UI component |
| components/PageShell.tsx | Reusable UI component |
| components/Sidebar.tsx | Reusable UI component |
| components/StatCard.tsx | Reusable UI component |
| components/ThemeProvider.tsx | Reusable UI component |
| components/TopBar.tsx | Reusable UI component |
| components/app/AppUpdateNotifier.tsx | Reusable UI component |
| components/auth/AppAuthShell.tsx | Reusable UI component |
| components/auth/DashboardVisibilityContext.tsx | Reusable UI component |
| components/dashboard/LoadingDatePdfReviewModal.tsx | Reusable UI component |
| components/dev/ApiDataMapCsvExportView.tsx | Reusable UI component |
| components/dev/ApiDataMapDbView.tsx | Reusable UI component |
| components/dev/ApiDataMapSimulator.tsx | Reusable UI component |
| components/orders/LoadingDateControl.tsx | Reusable UI component |
| components/orders/OrderFooter.tsx | Reusable UI component |
| components/orders/OrderForm.tsx | Reusable UI component |
| components/orders/OrderLineRow.tsx | Reusable UI component |
| components/orders/OrderLinesDetailModal.tsx | Reusable UI component |
| components/orders/OrderStatusControl.tsx | Reusable UI component |
| components/orders/OrderToolbar.tsx | Reusable UI component |
| components/orders/OrdersSidebar.tsx | Reusable UI component |
| components/orders/PaymentAgentHeaderPicker.tsx | Reusable UI component |
| components/orders/PaymentAgentSettlementSummary.tsx | Reusable UI component |
| components/orders/PaymentAgentSplitsEditor.tsx | Reusable UI component |
| components/orders/PhotoUpload.tsx | Reusable UI component |
| components/payment-agents/PaymentAgentLedgerModal.tsx | Reusable UI component |
| components/table/ActionIcons.tsx | Reusable UI component |
| components/table/StatusBadge.tsx | Reusable UI component |
| components/table/TablePagination.tsx | Reusable UI component |
| components/ui/Button.tsx | Reusable UI component |
| components/ui/ConfirmDialog.tsx | Reusable UI component |
| components/ui/FloatingPortal.tsx | Reusable UI component |
| components/ui/ImageLightbox.tsx | Reusable UI component |
| components/ui/Input.tsx | Reusable UI component |
| components/ui/LoadingOverlay.tsx | Reusable UI component |
| components/ui/Select.tsx | Reusable UI component |
| components/ui/Toasts.tsx | Reusable UI component |
| hooks/useAuthUser.ts | Data/UI hook |
| hooks/useBusinessAccess.ts | Data/UI hook |
| hooks/useCustomers.ts | Data/UI hook |
| hooks/useDraftAutosave.ts | Data/UI hook |
| hooks/useOrderNumberSeries.ts | Data/UI hook |
| hooks/useOrders.ts | Data/UI hook |
| hooks/usePaymentAgents.ts | Data/UI hook |
| hooks/useProducts.ts | Data/UI hook |
| hooks/useSuppliers.ts | Data/UI hook |
| lib/appAccess.ts | Needs review |
| lib/appUpdateManifest.ts | Needs review |
| lib/cloudinary/client.ts | Image helper |
| lib/cloudinary/image.ts | Image helper |
| lib/cn.ts | Needs review |
| lib/data.ts | Needs review |
| lib/dateFormat.ts | Needs review |
| lib/firebase/admin.ts | Firebase/auth/config helper |
| lib/firebase/authErrors.ts | Firebase/auth/config helper |
| lib/firebase/client.ts | Firebase/auth/config helper |
| lib/firebase/firestore.ts | Firebase/auth/config helper |
| lib/firebase/mappers.ts | Firebase/auth/config helper |
| lib/firebase/noopWrite.ts | Firebase/auth/config helper |
| lib/firebase/paths.ts | Firebase/auth/config helper |
| lib/logger.ts | Needs review |
| lib/numbers.ts | Needs review |
| lib/orderDisplay.ts | Needs review |
| lib/orderLineDetails.ts | Needs review |
| lib/orderNumberSeries.ts | Needs review |
| lib/perfDebug.ts | Needs review |
| lib/runtimeConfig.ts | Needs review |
| lib/store.tsx | Needs review |
| lib/types.ts | Needs review |
| lib/userFacingText.ts | Needs review |
| public/canonical-static/customers.csv | Static runtime asset |
| public/canonical-static/orders.csv | Static runtime asset |
| public/canonical-static/payment_agents.csv | Static runtime asset |
| public/canonical-static/products.csv | Static runtime asset |
| services/contracts.ts | Business/data service |
| services/customerLedgerService.ts | Business/data service |
| services/customers/customerFinance.ts | Business/data service |
| services/customers/customerIdentity.ts | Business/data service |
| services/customers/customerLedgerSummary.ts | Business/data service |
| services/customers/customerResolution.ts | Business/data service |
| services/customersService.ts | Business/data service |
| services/firebase/README.md | Business/data service |
| services/firebase/adminAuthFirebaseService.ts | Business/data service |
| services/firebase/appAccessFirebaseService.ts | Business/data service |
| services/firebase/businessBootstrapFirebaseService.ts | Business/data service |
| services/firebase/customerLedgerFirebaseService.ts | Business/data service |
| services/firebase/customersFirebaseService.ts | Business/data service |
| services/firebase/orderNumberSeriesFirebaseService.ts | Business/data service |
| services/firebase/ordersFirebaseService.ts | Business/data service |
| services/firebase/paymentAgentLedgerFirebaseService.ts | Business/data service |
| services/firebase/paymentAgentsFirebaseService.ts | Business/data service |
| services/firebase/productsFirebaseService.ts | Business/data service |
| services/firebase/recycleBinFirebaseService.ts | Business/data service |
| services/firebase/referenceRecordsFirebaseService.ts | Business/data service |
| services/mock/canonicalStaticData.ts | Business/data service |
| services/mock/customersMockService.ts | Business/data service |
| services/mock/orderNumberSeriesMockService.ts | Business/data service |
| services/mock/ordersMockService.ts | Business/data service |
| services/mock/paymentAgentsMockService.ts | Business/data service |
| services/mock/productsMockService.ts | Business/data service |
| services/mock/suppliersMockService.ts | Business/data service |
| services/mock/utils.ts | Business/data service |
| services/orderLifecycleService.ts | Business/data service |
| services/orderNumberSeriesService.ts | Business/data service |
| services/orderNumberService.ts | Business/data service |
| services/orderValidation.ts | Business/data service |
| services/ordersService.ts | Business/data service |
| services/paymentAgentDirectFinanceSync.ts | Business/data service |
| services/paymentAgentFinance.ts | Business/data service |
| services/paymentAgentSelectors.ts | Business/data service |
| services/paymentAgentsService.ts | Business/data service |
| services/productCatalogSync.ts | Business/data service |
| services/productsService.ts | Business/data service |
| services/selectors.ts | Business/data service |
| services/settlement/customerReceivableLedger.ts | Business/data service |
| services/settlement/orderCreditEligibility.ts | Business/data service |
| services/settlement/paymentAgentAccounting.ts | Business/data service |
| services/settlement/paymentAgentLedger.ts | Business/data service |
| services/settlement/paymentAgentSettlement.ts | Business/data service |
| services/settlement/paymentAgentSplits.ts | Business/data service |
| services/statementPdf.ts | Business/data service |
| services/supplierSelectors.ts | Business/data service |
| types/domain.ts | Needs review |

## 3. Functions

| Category | Count |
| --- | --- |
| Total functions | 847 |
| UI/render functions | 345 |
| Event-handler functions | 83 |
| Read functions | 176 |
| Create/save functions | 33 |
| Update/edit functions | 27 |
| Delete/archive functions | 22 |
| Auth/startup functions | 41 |
| Image functions | 27 |
| Calculation functions | 123 |
| Validation functions | 2 |
| Normalization functions | 96 |
| Mapping/conversion functions | 16 |
| Report/export/audit functions | 192 |
| Debug/dev functions | 42 |
| Unused functions | 167 |
| Retired/commented-out functions | 0 |

### Remaining Function Inventory

| Function Name | File Path | Duty | Related Page or UI | Direct Caller | Indirect Caller | Read/Write/UI/Helper Category | Currently Necessary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ApiDataMapPage | app/api-data-map/page.tsx | UI render or route component logic | /api-data-map | � | /api-data-map | UI/render | yes |
| formatFilenameDate | app/api/admin/firestore-snapshot/route.ts | Normalization/formatting helper | /api/admin/firestore-snapshot | same file, components/dev/ApiDataMapCsvExportView.tsx | /api/admin/firestore-snapshot | normalization | needs review |
| getBearerToken | app/api/admin/firestore-snapshot/route.ts | Data read or retrieval helper | /api/admin/firestore-snapshot | same file | /api/admin/firestore-snapshot | read | yes |
| buildFirestoreRestBase | app/api/admin/firestore-snapshot/route.ts | Report/export/audit helper | /api/admin/firestore-snapshot | same file | /api/admin/firestore-snapshot | report/export/audit | needs review |
| extractDocumentPath | app/api/admin/firestore-snapshot/route.ts | Report/export/audit helper | /api/admin/firestore-snapshot | same file | /api/admin/firestore-snapshot | report/export/audit | needs review |
| exportKnownBusinessSnapshotWithToken | app/api/admin/firestore-snapshot/route.ts | Report/export/audit helper | /api/admin/firestore-snapshot | same file | /api/admin/firestore-snapshot | report/export/audit | needs review |
| subcollections | app/api/admin/firestore-snapshot/route.ts | Report/export/audit helper | /api/admin/firestore-snapshot | same file, scripts/export-client-data.mjs | /api/admin/firestore-snapshot | report/export/audit | needs review |
| POST | app/api/admin/firestore-snapshot/route.ts | Report/export/audit helper | /api/admin/firestore-snapshot | same file, app/settings/page.tsx, lib/cloudinary/client.ts, scripts/generate-api-data-map.mjs | /api/admin/firestore-snapshot | report/export/audit | needs review |
| GET | app/api/app-update/route.ts | General helper | /api/app-update | scripts/generate-api-data-map.mjs | /api/app-update | helper | needs review |
| getLineImage | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| getOrderTimelineValue | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| sameCustomer | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| sortLedgerRowsNewestFirst | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| formatTotalAmount | app/customers/page.tsx | UI render or route component logic | /customers | same file, lib/data.ts, lib/numbers.ts | /customers | UI/render | yes |
| isActiveCustomer | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| formatCompactNumber | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| escapeHtml | app/customers/page.tsx | UI render or route component logic | /customers | same file, app/dashboard/page.tsx, new_data/build_new_data_viewer.py | /customers | UI/render | yes |
| buildLedgerReportHtml | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| logCustomerDeleteAudit | app/customers/page.tsx | UI render or route component logic | /customers | same file, services/orderLifecycleService.ts | /customers | UI/render | yes |
| CustomersPage | app/customers/page.tsx | UI render or route component logic | /customers | � | /customers | UI/render | yes |
| exportVisible | app/customers/page.tsx | UI render or route component logic | /customers | same file, app/payment-agents/page.tsx | /customers | UI/render | yes |
| exportLedger | app/customers/page.tsx | UI render or route component logic | /customers | � | /customers | UI/render | yes |
| printLedger | app/customers/page.tsx | UI render or route component logic | /customers | � | /customers | UI/render | yes |
| openLedgerReportWindow | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| exportLedgerPdf | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| printLedgerPdf | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| removeCustomer | app/customers/page.tsx | UI render or route component logic | /customers | same file | /customers | UI/render | yes |
| clampNumber | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| escapeHtml | app/dashboard/page.tsx | UI render or route component logic | /dashboard | app/customers/page.tsx, same file, new_data/build_new_data_viewer.py | /dashboard | UI/render | yes |
| normalizeSearchText | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file, app/orders/orderPageHelpers.ts, app/orders/page.tsx | /dashboard | UI/render | yes |
| buildDateSearchTokens | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| getDashboardLineLoadingDate | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| splitDisplayItems | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| estimateCarouselWidth | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| openDashboardPdfPreview | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| cleanup | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| DashboardPage | app/dashboard/page.tsx | UI render or route component logic | /dashboard | � | /dashboard | UI/render | yes |
| cycleIndex | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| buildGroupPdfHtml | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| exportGroup | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| handleSaveCustomerRates | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| renderSwitcher | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| handleClick | app/dashboard/page.tsx | UI render or route component logic | /dashboard | same file | /dashboard | UI/render | yes |
| RootLayout | app/layout.tsx | UI render or route component logic | � | � | � | UI/render | yes |
| Loading | app/loading.tsx | UI render or route component logic | � | app/customers/page.tsx, app/dashboard/page.tsx, same file, app/orders/page.tsx, app/payment-agents-ledger/page.tsx, app/payment-agents/page.tsx | � | UI/render | yes |
| LoginPage | app/login/page.tsx | UI render or route component logic | /login | � | /login | UI/render | yes |
| today | app/orders/orderPageHelpers.ts | General helper | /orders | app/orders/page.tsx, services/selectors.ts | /orders | helper | needs review |
| createPaymentAgentSplitId | app/orders/orderPageHelpers.ts | Create/save data action | /orders | same file | /orders | create/save | yes |
| createPaymentAgentPaymentEventId | app/orders/orderPageHelpers.ts | Create/save data action | /orders | same file | /orders | create/save | yes |
| normalizeOrderLineSortOrder | app/orders/orderPageHelpers.ts | Normalization/formatting helper | /orders | app/orders/page.tsx | /orders | normalization | needs review |
| getDefaultMarkaFromOrderNumber | app/orders/orderPageHelpers.ts | Data read or retrieval helper | /orders | app/orders/page.tsx | /orders | read | yes |
| normalizePaymentAgentValue | app/orders/orderPageHelpers.ts | Normalization/formatting helper | /orders | same file, app/orders/page.tsx | /orders | normalization | needs review |
| getEffectiveLineLoadingDate | app/orders/orderPageHelpers.ts | Data read or retrieval helper | /orders | same file, app/orders/page.tsx, app/payment-agents-ledger/page.tsx | /orders | read | yes |
| countOrderLinesWithLoadingDate | app/orders/orderPageHelpers.ts | General helper | /orders | same file, app/orders/page.tsx | /orders | helper | needs review |
| getOrderLoadingDateCoverage | app/orders/orderPageHelpers.ts | Data read or retrieval helper | /orders | app/orders/page.tsx | /orders | read | yes |
| getOrderLoadingDateDisplayState | app/orders/orderPageHelpers.ts | Data read or retrieval helper | /orders | app/orders/page.tsx | /orders | read | yes |
| derivePersistedOrderLoadingDate | app/orders/orderPageHelpers.ts | General helper | /orders | app/orders/page.tsx | /orders | helper | needs review |
| normalizeSearchText | app/orders/orderPageHelpers.ts | Normalization/formatting helper | /orders | app/dashboard/page.tsx, same file, app/orders/page.tsx | /orders | normalization | needs review |
| matchesSearchQuery | app/orders/orderPageHelpers.ts | General helper | /orders | app/orders/page.tsx | /orders | helper | needs review |
| normalizePaymentSplitAmount | app/orders/orderPageHelpers.ts | Calculation or totals logic | /orders | same file, app/orders/page.tsx | /orders | calculation | needs review |
| normalizePaymentEventAmount | app/orders/orderPageHelpers.ts | Calculation or totals logic | /orders | same file, app/orders/page.tsx | /orders | calculation | needs review |
| calculateOrderAgentPaidTotal | app/orders/orderPageHelpers.ts | Calculation or totals logic | /orders | same file, app/orders/page.tsx, services/firebase/paymentAgentsFirebaseService.ts | /orders | calculation | needs review |
| calculateOrderRemainingPayable | app/orders/orderPageHelpers.ts | Calculation or totals logic | /orders | app/orders/page.tsx, services/firebase/paymentAgentsFirebaseService.ts | /orders | calculation | needs review |
| getOrderPaymentStatusFromDue | app/orders/orderPageHelpers.ts | Data read or retrieval helper | /orders | app/orders/page.tsx, services/firebase/paymentAgentsFirebaseService.ts | /orders | read | yes |
| isPaymentAgentSplitEmpty | app/orders/orderPageHelpers.ts | General helper | /orders | app/orders/page.tsx | /orders | helper | needs review |
| isPaymentAgentPaymentEventEmpty | app/orders/orderPageHelpers.ts | General helper | /orders | app/orders/page.tsx | /orders | helper | needs review |
| getPaymentAgentEventKey | app/orders/orderPageHelpers.ts | Data read or retrieval helper | /orders | same file, app/orders/page.tsx | /orders | read | yes |
| getPaymentAgentSplitKey | app/orders/orderPageHelpers.ts | Data read or retrieval helper | /orders | same file, app/orders/page.tsx | /orders | read | yes |
| normalizeEditableOrderNumber | app/orders/orderPageHelpers.ts | Normalization/formatting helper | /orders | app/orders/page.tsx | /orders | normalization | needs review |
| meaningfulLine | app/orders/page.tsx | UI render or route component logic | /orders | same file, services/productCatalogSync.ts | /orders | UI/render | yes |
| PaymentStatusAmount | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| updateLayout | app/orders/page.tsx | UI render or route component logic | /orders | same file, components/orders/PaymentAgentHeaderPicker.tsx | /orders | UI/render | yes |
| createSaveTimingProfile | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| mark | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| flush | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| summarizeOrderForLog | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getOrderPaymentStatusBreakdown | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| buildOrderLineSearchText | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| buildOrderSearchText | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| normalizeFinanceLineForComparison | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| normalizeFinanceSplitForComparison | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| normalizeFinancePaymentEventForComparison | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| normalizeFinanceOrderForComparison | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| financeFieldsChanged | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| rebuildOrderPaymentAgentStateForSave | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| hasLinkedPaymentAgent | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| hasLinkedCustomerInOrder | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| normalizeComposerLineForComparison | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| normalizeComposerSplitForComparison | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| normalizeComposerPaymentEventForComparison | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| normalizeComposerOrderForComparison | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getStoredSelectedSeriesId | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getStoredSelectedCategory | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| sortSuggestionsAlphabetically | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getTopPrefixSuggestions | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| OutsideCustomerEditor | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| updateLayout | app/orders/page.tsx | UI render or route component logic | /orders | same file, components/orders/PaymentAgentHeaderPicker.tsx | /orders | UI/render | yes |
| OutsideSuggestionEditor | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| updateLayout | app/orders/page.tsx | UI render or route component logic | /orders | same file, components/orders/PaymentAgentHeaderPicker.tsx | /orders | UI/render | yes |
| OrdersPage | app/orders/page.tsx | UI render or route component logic | /orders | � | /orders | UI/render | yes |
| closeMenu | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| handleEscape | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| copyOrderForPaste | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| pasteCopiedOrderIntoDraft | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| openLineLoadingDateModal | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| saveLineLoadingDateModal | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| markDraftPaymentEventAsManual | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| handleViewOrderPaymentAgentEventsChange | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getDraftSplitAvailableCredit | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getSafeAutoAllocatedAmount | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| onUploadingChange | app/orders/page.tsx | UI render or route component logic | /orders | same file, components/orders/OrderForm.tsx, components/orders/OrderLineRow.tsx, components/orders/PhotoUpload.tsx | /orders | UI/render | yes |
| ensureFirebaseOrderWriteReady | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| applySeriesToDraft | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| handleSeriesChange | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| handleOrderNumberInputChange | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| openCreateSeriesModal | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| requestDeleteSeriesCategory | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| confirmDeleteSeriesCategory | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| resolveExistingPaymentAgentByName | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| setDraftPaymentAgentSplits | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| setDraftPaymentAgentEvents | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| handleCreateSeries | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getOutsideFieldValue | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| setOutsideEditValue | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| openOutsideField | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| cancelOutsideField | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| isOutsideFieldEditing | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| hasOutsideFieldChanged | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| hasComposerChanges | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| resolveStatusOptions | app/orders/page.tsx | UI render or route component logic | /orders | � | /orders | UI/render | yes |
| setRowEdit | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| saveRowEdit | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| runOutsideEditBackgroundSync | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| persistOutsideEditedOrder | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| requestOutsideFieldSave | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| saveOutsideField | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| onSave | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| releaseOrderSaveGuard | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| resetOrderComposer | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| requestExitComposer | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| startEdit | app/orders/page.tsx | UI render or route component logic | /orders | same file, app/payment-agents/page.tsx, app/product-discovery/page.tsx | /orders | UI/render | yes |
| startAdd | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getOrderPrimaryPhoto | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getPhotoFileName | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| formatPlainAmount | app/orders/page.tsx | UI render or route component logic | /orders | � | /orders | UI/render | yes |
| formatRateAmount | app/orders/page.tsx | UI render or route component logic | /orders | same file, components/orders/OrderLinesDetailModal.tsx | /orders | UI/render | yes |
| formatPlainNumber | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| formatFinalAmount | app/orders/page.tsx | UI render or route component logic | /orders | same file, components/orders/OrderLinesDetailModal.tsx | /orders | UI/render | yes |
| getPaymentAgentMeta | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getLineCtns | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getLinePcsPerCtn | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getLineTotalPcs | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getLineRate | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getLineAmount | app/orders/page.tsx | UI render or route component logic | /orders | � | /orders | UI/render | yes |
| getOrderTotalCtns | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getOrderTotalAmount | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getOrderShippingAmount | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getFirstDraftPhoto | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| renderDraftMissing | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getDraftMarkaSummary | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getLineProductPhoto | app/orders/page.tsx | UI render or route component logic | /orders | same file, components/orders/OrderLinesDetailModal.tsx | /orders | UI/render | yes |
| getDisplayWechatId | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| isMissingCustomerDisplay | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getVisibleLineDetails | app/orders/page.tsx | UI render or route component logic | /orders | � | /orders | UI/render | yes |
| getCardCustomerValue | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| isLineMatchedByQuery | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| isOrderExpanded | app/orders/page.tsx | UI render or route component logic | /orders | � | /orders | UI/render | yes |
| updateOutsideDecimalValue | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getOutsideEditTargetLine | app/orders/page.tsx | UI render or route component logic | /orders | � | /orders | UI/render | yes |
| renderOutsideEditableField | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| getSelectedOrderLineIndex | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| changeOrderLineIndex | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| fmtOrderDate | app/orders/page.tsx | UI render or route component logic | /orders | � | /orders | UI/render | yes |
| handleRemoveLine | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| removeOrder | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| confirmRemoveOrder | app/orders/page.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| onClick | app/orders/page.tsx | UI render or route component logic | /orders | app/customers/page.tsx, app/dashboard/page.tsx, same file, app/payment-agents-ledger/page.tsx, app/payment-agents/page.tsx, app/product-discovery/page.tsx | /orders | UI/render | yes |
| onClick | app/orders/page.tsx | UI render or route component logic | /orders | app/customers/page.tsx, app/dashboard/page.tsx, same file, app/payment-agents-ledger/page.tsx, app/payment-agents/page.tsx, app/product-discovery/page.tsx | /orders | UI/render | yes |
| onKeyDown | app/orders/page.tsx | UI render or route component logic | /orders | same file, components/auth/AppAuthShell.tsx, components/orders/PhotoUpload.tsx | /orders | UI/render | yes |
| Home | app/page.tsx | UI render or route component logic | / | � | / | UI/render | yes |
| getEffectiveLineLoadingDate | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | app/orders/orderPageHelpers.ts, app/orders/page.tsx, same file | /payment-agents-ledger | UI/render | yes |
| getOrderLoadingDateStatus | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| asSearchText | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| formatRowDate | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| getRowTimestamp | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| getCreditDelta | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| getTransactionLabel | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| clampPercent | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file, app/payment-agents/page.tsx | /payment-agents-ledger | UI/render | yes |
| formatBalanceLabel | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| getAdvancePaymentRows | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| getSortValue | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| createCsv | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| downloadTextFile | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file, components/dev/ApiDataMapCsvExportView.tsx | /payment-agents-ledger | UI/render | yes |
| LedgerModal | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| handleExport | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file, components/dev/ApiDataMapCsvExportView.tsx | /payment-agents-ledger | UI/render | yes |
| PaymentAgentsLedgerPage | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | � | /payment-agents-ledger | UI/render | yes |
| load | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file, app/payment-agents/page.tsx, app/recycle-bin/page.tsx, components/orders/OrderLinesDetailModal.tsx, hooks/useCustomers.ts, hooks/useOrderNumberSeries.ts | /payment-agents-ledger | UI/render | yes |
| centsEqual | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| handleApplyRepair | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| handleSummaryExport | app/payment-agents-ledger/page.tsx | UI render or route component logic | /payment-agents-ledger | same file | /payment-agents-ledger | UI/render | yes |
| asString | app/payment-agents-ledger/paymentAgentsLedgerData.ts | General helper | /payment-agents-ledger | same file | /payment-agents-ledger | helper | needs review |
| asOptionalString | app/payment-agents-ledger/paymentAgentsLedgerData.ts | General helper | /payment-agents-ledger | same file | /payment-agents-ledger | helper | needs review |
| asNumber | app/payment-agents-ledger/paymentAgentsLedgerData.ts | Normalization/formatting helper | /payment-agents-ledger | same file, services/mock/canonicalStaticData.ts | /payment-agents-ledger | normalization | needs review |
| asBoolean | app/payment-agents-ledger/paymentAgentsLedgerData.ts | General helper | /payment-agents-ledger | same file | /payment-agents-ledger | helper | needs review |
| asIsoString | app/payment-agents-ledger/paymentAgentsLedgerData.ts | General helper | /payment-agents-ledger | same file | /payment-agents-ledger | helper | needs review |
| readPaymentAgentsLedgerSnapshot | app/payment-agents-ledger/paymentAgentsLedgerData.ts | Data read or retrieval helper | /payment-agents-ledger | app/payment-agents-ledger/page.tsx | /payment-agents-ledger | read | yes |
| roundMoney | app/payment-agents-ledger/paymentAgentsLedgerMath.ts | General helper | /payment-agents-ledger | same file | /payment-agents-ledger | helper | needs review |
| sortRows | app/payment-agents-ledger/paymentAgentsLedgerMath.ts | General helper | /payment-agents-ledger | same file, new_data/build_new_data_viewer.py | /payment-agents-ledger | helper | needs review |
| getOrCreateAccumulator | app/payment-agents-ledger/paymentAgentsLedgerMath.ts | Create/save data action | /payment-agents-ledger | same file | /payment-agents-ledger | read | yes |
| getPaidAppliedToOrder | app/payment-agents-ledger/paymentAgentsLedgerMath.ts | Data read or retrieval helper | /payment-agents-ledger | same file | /payment-agents-ledger | read | yes |
| computePaymentAgentsLedger | app/payment-agents-ledger/paymentAgentsLedgerMath.ts | Calculation or totals logic | /payment-agents-ledger | app/payment-agents-ledger/page.tsx | /payment-agents-ledger | calculation | needs review |
| clamp | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | Calculation or totals logic | /payment-agents-ledger | app/customers/page.tsx, same file, services/firebase/paymentAgentsFirebaseService.ts, services/mock/paymentAgentsMockService.ts, services/paymentAgentDirectFinanceSync.ts, services/settlement/paymentAgentAccounting.ts | /payment-agents-ledger | calculation | needs review |
| toCanonicalSettlementSnapshot | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | Calculation or totals logic | /payment-agents-ledger | same file | /payment-agents-ledger | calculation | needs review |
| isEntryActive | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | General helper | /payment-agents-ledger | same file, services/settlement/paymentAgentAccounting.ts | /payment-agents-ledger | helper | needs review |
| buildAgentDirectory | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | General helper | /payment-agents-ledger | same file | /payment-agents-ledger | helper | needs review |
| buildPaymentAgentsLedgerParityReport | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | Calculation or totals logic | /payment-agents-ledger | app/payment-agents-ledger/page.tsx | /payment-agents-ledger | calculation | needs review |
| applyPaymentAgentsLedgerRepair | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | Calculation or totals logic | /payment-agents-ledger | app/payment-agents-ledger/page.tsx | /payment-agents-ledger | calculation | needs review |
| writeCanonicalSettlement | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | Calculation or totals logic | /payment-agents-ledger | same file | /payment-agents-ledger | calculation | needs review |
| PaymentAgentsV2Page | app/payment-agents-v2/page.tsx | UI render or route component logic | /payment-agents-v2 | � | /payment-agents-v2 | UI/render | yes |
| clampPercent | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | app/payment-agents-ledger/page.tsx, same file | /payment-agents | UI/render | yes |
| formatPercent | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| clampMoney | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file, services/paymentAgentFinance.ts | /payment-agents | UI/render | yes |
| clampCount | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file, services/paymentAgentFinance.ts | /payment-agents | UI/render | yes |
| PaymentAgentsPage | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | � | /payment-agents | UI/render | yes |
| buildPaymentAgentId | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| resetPaymentAgentModal | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| openCreatePaymentAgentModal | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| resetStandalonePaymentModal | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| exportVisible | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | app/customers/page.tsx, same file | /payment-agents | UI/render | yes |
| buildLedgerTable | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| exportLedgerStatement | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| submitPayment | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file, components/payment-agents/PaymentAgentLedgerModal.tsx | /payment-agents | UI/render | yes |
| toggleLedger | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| refreshPaymentAgentFinanceView | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| loadAllLedgerRows | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| runRepairReportScan | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| openRepairReport | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| applyRepairReport | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| handleLedgerPayment | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| handleLedgerEntryDelete | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| save | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | app/dashboard/page.tsx, app/orders/page.tsx, same file, app/product-discovery/page.tsx, app/products/page.tsx | /payment-agents | UI/render | yes |
| startEdit | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | app/orders/page.tsx, same file, app/product-discovery/page.tsx | /payment-agents | UI/render | yes |
| removePaymentAgent | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| confirmDeletePaymentAgent | app/payment-agents/page.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| toNumber | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | same file, lib/numbers.ts, scripts/build-client-payment-agent-clean.js | /product-discovery | UI/render | yes |
| makeDiscoveryCode | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | same file | /product-discovery | UI/render | yes |
| ProductDiscoveryPage | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | � | /product-discovery | UI/render | yes |
| setImageAt | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | same file | /product-discovery | UI/render | yes |
| addImageSlot | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | same file | /product-discovery | UI/render | yes |
| removeImageSlot | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | same file | /product-discovery | UI/render | yes |
| resetForm | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | same file | /product-discovery | UI/render | yes |
| saveDiscovery | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | same file | /product-discovery | UI/render | yes |
| startEdit | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | app/orders/page.tsx, app/payment-agents/page.tsx, same file | /product-discovery | UI/render | yes |
| confirmDelete | app/product-discovery/page.tsx | UI render or route component logic | /product-discovery | same file | /product-discovery | UI/render | yes |
| ProductsPage | app/products/page.tsx | UI render or route component logic | /products | � | /products | UI/render | yes |
| openAdd | app/products/page.tsx | UI render or route component logic | /products | same file | /products | UI/render | yes |
| save | app/products/page.tsx | UI render or route component logic | /products | app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents/page.tsx, app/product-discovery/page.tsx, same file | /products | UI/render | yes |
| removeProduct | app/products/page.tsx | UI render or route component logic | /products | same file | /products | UI/render | yes |
| RecycleBinPage | app/recycle-bin/page.tsx | UI render or route component logic | /recycle-bin | � | /recycle-bin | UI/render | yes |
| load | app/recycle-bin/page.tsx | UI render or route component logic | /recycle-bin | app/payment-agents-ledger/page.tsx, app/payment-agents/page.tsx, same file, components/orders/OrderLinesDetailModal.tsx, hooks/useCustomers.ts, hooks/useOrderNumberSeries.ts | /recycle-bin | UI/render | yes |
| restore | app/recycle-bin/page.tsx | UI render or route component logic | /recycle-bin | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, same file | /recycle-bin | UI/render | yes |
| SettingsPage | app/settings/page.tsx | UI render or route component logic | /settings | � | /settings | UI/render | yes |
| readFilename | app/settings/page.tsx | UI render or route component logic | /settings | same file | /settings | UI/render | yes |
| handleResetPassword | app/settings/page.tsx | UI render or route component logic | /settings | same file, components/auth/AppAuthShell.tsx | /settings | UI/render | yes |
| handleLogout | app/settings/page.tsx | UI render or route component logic | /settings | same file | /settings | UI/render | yes |
| handleDownloadSnapshot | app/settings/page.tsx | UI render or route component logic | /settings | same file | /settings | UI/render | yes |
| SuppliersPage | app/suppliers/page.tsx | UI render or route component logic | /suppliers | � | /suppliers | UI/render | yes |
| explainDerivedDelete | app/suppliers/page.tsx | UI render or route component logic | /suppliers | same file | /suppliers | UI/render | yes |
| DebugAppLoaded | components/DebugAppLoaded.tsx | UI render or route component logic | � | app/layout.tsx | � | UI/render | yes |
| PageShell | components/PageShell.tsx | UI render or route component logic | /api-data-map, /dashboard, /payment-agents-ledger, /product-discovery, /products, /recycle-bin | app/api-data-map/page.tsx, app/dashboard/page.tsx, app/payment-agents-ledger/page.tsx, app/product-discovery/page.tsx, app/products/page.tsx, app/recycle-bin/page.tsx | /api-data-map, /dashboard, /payment-agents-ledger, /product-discovery, /products, /recycle-bin | UI/render | yes |
| Sidebar | components/Sidebar.tsx | UI render or route component logic | � | components/auth/AppAuthShell.tsx | � | UI/render | yes |
| StatCard | components/StatCard.tsx | UI render or route component logic | /products, /suppliers | app/products/page.tsx, app/suppliers/page.tsx | /products, /suppliers | UI/render | yes |
| ThemeProvider | components/ThemeProvider.tsx | UI render or route component logic | /orders, /api-data-map, /dashboard, /payment-agents-ledger, /product-discovery, /products | app/layout.tsx, app/orders/page.tsx, same file, components/TopBar.tsx, components/orders/OrderToolbar.tsx | /orders, /api-data-map, /dashboard, /payment-agents-ledger, /product-discovery, /products | UI/render | yes |
| useTheme | components/ThemeProvider.tsx | UI render or route component logic | /orders, /api-data-map, /dashboard, /payment-agents-ledger, /product-discovery, /products | app/orders/page.tsx, same file, components/TopBar.tsx, components/orders/OrderToolbar.tsx | /orders, /api-data-map, /dashboard, /payment-agents-ledger, /product-discovery, /products | UI/render | yes |
| TopBar | components/TopBar.tsx | UI render or route component logic | /api-data-map, /dashboard, /payment-agents-ledger, /product-discovery, /products, /recycle-bin | components/PageShell.tsx | /api-data-map, /dashboard, /payment-agents-ledger, /product-discovery, /products, /recycle-bin | UI/render | yes |
| AppUpdateNotifier | components/app/AppUpdateNotifier.tsx | UI render or route component logic | � | app/layout.tsx | � | UI/render | yes |
| onVisibilityChange | components/app/AppUpdateNotifier.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| normalizeNextPath | components/auth/AppAuthShell.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| AuthScreen | components/auth/AppAuthShell.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| submitLogin | components/auth/AppAuthShell.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| submitReset | components/auth/AppAuthShell.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| FullScreenStatus | components/auth/AppAuthShell.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| AppAuthShell | components/auth/AppAuthShell.tsx | UI render or route component logic | � | app/layout.tsx | � | UI/render | yes |
| handleDashboardShortcut | components/auth/AppAuthShell.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| handleLogin | components/auth/AppAuthShell.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| handleResetPassword | components/auth/AppAuthShell.tsx | UI render or route component logic | � | app/settings/page.tsx, same file | � | UI/render | yes |
| DashboardVisibilityProvider | components/auth/DashboardVisibilityContext.tsx | UI render or route component logic | /dashboard | components/auth/AppAuthShell.tsx, same file | /dashboard | UI/render | yes |
| useDashboardVisibility | components/auth/DashboardVisibilityContext.tsx | UI render or route component logic | /dashboard | app/dashboard/page.tsx, same file | /dashboard | UI/render | yes |
| LoadingDatePdfReviewModal | components/dashboard/LoadingDatePdfReviewModal.tsx | UI render or route component logic | /dashboard | app/dashboard/page.tsx | /dashboard | UI/render | yes |
| encodeBytesForBrowser | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | same file | /api-data-map | UI/render | yes |
| flattenRecord | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | same file | /api-data-map | UI/render | yes |
| escapeCsvCell | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | same file | /api-data-map | UI/render | yes |
| formatFilenameDate | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | app/api/admin/firestore-snapshot/route.ts, same file | /api-data-map | UI/render | yes |
| pad | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | same file | /api-data-map | UI/render | yes |
| downloadTextFile | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | app/payment-agents-ledger/page.tsx, same file | /api-data-map | UI/render | yes |
| ApiDataMapCsvExportView | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | app/api-data-map/page.tsx, components/dev/ApiDataMapSimulator.tsx | /api-data-map | UI/render | yes |
| exportDataset | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | same file | /api-data-map | UI/render | yes |
| handleExport | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | app/payment-agents-ledger/page.tsx, same file | /api-data-map | UI/render | yes |
| handleExportAll | components/dev/ApiDataMapCsvExportView.tsx | UI render or route component logic | /api-data-map | same file | /api-data-map | UI/render | yes |
| ApiDataMapDbView | components/dev/ApiDataMapDbView.tsx | UI render or route component logic | � | � | � | UI/render | no |
| ApiDataMapSimulator | components/dev/ApiDataMapSimulator.tsx | UI render or route component logic | � | � | � | UI/render | no |
| toIsoDate | components/orders/LoadingDateControl.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| parseIsoDate | components/orders/LoadingDateControl.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| sameDay | components/orders/LoadingDateControl.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| LoadingDateControl | components/orders/LoadingDateControl.tsx | UI render or route component logic | /orders | app/orders/page.tsx | /orders | UI/render | yes |
| handleSelectDate | components/orders/LoadingDateControl.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| close | components/orders/LoadingDateControl.tsx | UI render or route component logic | /orders | app/customers/page.tsx, app/dashboard/page.tsx, same file, components/orders/PhotoUpload.tsx, scripts/build_legacy_ui_csv_snapshot.py, services/statementPdf.ts | /orders | UI/render | yes |
| onEsc | components/orders/LoadingDateControl.tsx | UI render or route component logic | /orders | same file, components/orders/OrderStatusControl.tsx | /orders | UI/render | yes |
| fmtFinal | components/orders/OrderFooter.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| Metric | components/orders/OrderFooter.tsx | UI render or route component logic | /orders | app/orders/page.tsx, same file | /orders | UI/render | yes |
| OrderFooter | components/orders/OrderFooter.tsx | UI render or route component logic | /orders | app/orders/page.tsx | /orders | UI/render | yes |
| newLine | components/orders/OrderForm.tsx | UI render or route component logic | /orders | app/orders/page.tsx, same file | /orders | UI/render | yes |
| normalizeLineOrder | components/orders/OrderForm.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| OrderForm | components/orders/OrderForm.tsx | UI render or route component logic | /orders | app/orders/page.tsx | /orders | UI/render | yes |
| paymentLabel | components/orders/OrderForm.tsx | UI render or route component logic | /orders | app/dashboard/page.tsx, app/orders/page.tsx, same file | /orders | UI/render | yes |
| updateLine | components/orders/OrderForm.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| addLine | components/orders/OrderForm.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| moveLine | components/orders/OrderForm.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| OrderLineRow | components/orders/OrderLineRow.tsx | UI render or route component logic | /orders | components/orders/OrderForm.tsx | /orders | UI/render | yes |
| handleDecimalInput | components/orders/OrderLineRow.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| normalizeDecimalInput | components/orders/OrderLineRow.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| applyCustomerSelection | components/orders/OrderLineRow.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| formatFinalAmount | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | app/orders/page.tsx, same file | /dashboard, /orders | UI/render | yes |
| formatRateAmount | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | app/orders/page.tsx, same file | /dashboard, /orders | UI/render | yes |
| TwoLineHeader | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| OrderLinesDetailModal | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | app/dashboard/page.tsx, app/orders/page.tsx | /dashboard, /orders | UI/render | yes |
| getLineProductPhoto | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | app/orders/page.tsx, same file | /dashboard, /orders | UI/render | yes |
| getLineDimensionPhoto | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| getVisibleDetails | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| buildLineCopyText | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| copyText | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| scheduleJpgStateReset | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| copyComputedStyles | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| prepareCloneImages | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| prepareExportClone | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| renderExportNodeToCanvas | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| copyViewAsJpg | components/orders/OrderLinesDetailModal.tsx | UI render or route component logic | /dashboard, /orders | same file | /dashboard, /orders | UI/render | yes |
| OrderStatusControl | components/orders/OrderStatusControl.tsx | UI render or route component logic | /orders | app/orders/page.tsx | /orders | UI/render | yes |
| handleSelectStatus | components/orders/OrderStatusControl.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| onDocClick | components/orders/OrderStatusControl.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| onEsc | components/orders/OrderStatusControl.tsx | UI render or route component logic | /orders | components/orders/LoadingDateControl.tsx, same file | /orders | UI/render | yes |
| OrderToolbar | components/orders/OrderToolbar.tsx | UI render or route component logic | � | � | � | UI/render | no |
| onClick | components/orders/OrderToolbar.tsx | UI render or route component logic | � | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/page.tsx, app/payment-agents/page.tsx, app/product-discovery/page.tsx | � | UI/render | yes |
| handleAddOrder | components/orders/OrderToolbar.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| OrdersSidebar | components/orders/OrdersSidebar.tsx | UI render or route component logic | � | � | � | UI/render | no |
| summarize | components/orders/OrdersSidebar.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| resolveCustomerName | components/orders/OrdersSidebar.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| resolveSupplierName | components/orders/OrdersSidebar.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| getOrderCustomerNames | components/orders/OrdersSidebar.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| getOrderSupplierNames | components/orders/OrdersSidebar.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| getOrderPaymentAgentName | components/orders/OrdersSidebar.tsx | UI render or route component logic | � | same file | � | UI/render | yes |
| normalizeValue | components/orders/PaymentAgentHeaderPicker.tsx | UI render or route component logic | /orders | same file, components/orders/PaymentAgentSplitsEditor.tsx, lib/firebase/noopWrite.ts, lib/orderDisplay.ts | /orders | UI/render | yes |
| getSplitLabel | components/orders/PaymentAgentHeaderPicker.tsx | UI render or route component logic | /orders | same file, components/orders/PaymentAgentSplitsEditor.tsx | /orders | UI/render | yes |
| PaymentAgentPickerRow | components/orders/PaymentAgentHeaderPicker.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| updateLayout | components/orders/PaymentAgentHeaderPicker.tsx | UI render or route component logic | /orders | app/orders/page.tsx, same file | /orders | UI/render | yes |
| PaymentAgentHeaderPicker | components/orders/PaymentAgentHeaderPicker.tsx | UI render or route component logic | /orders | app/orders/page.tsx | /orders | UI/render | yes |
| updateSplit | components/orders/PaymentAgentHeaderPicker.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| fmt | components/orders/PaymentAgentSettlementSummary.tsx | UI render or route component logic | � | same file, components/orders/PaymentAgentSplitsEditor.tsx | � | UI/render | yes |
| PaymentAgentSettlementSummary | components/orders/PaymentAgentSettlementSummary.tsx | UI render or route component logic | � | � | � | UI/render | no |
| normalizeValue | components/orders/PaymentAgentSplitsEditor.tsx | UI render or route component logic | /orders | components/orders/PaymentAgentHeaderPicker.tsx, same file, lib/firebase/noopWrite.ts, lib/orderDisplay.ts | /orders | UI/render | yes |
| fmt | components/orders/PaymentAgentSplitsEditor.tsx | UI render or route component logic | /orders | components/orders/PaymentAgentSettlementSummary.tsx, same file | /orders | UI/render | yes |
| getSplitLabel | components/orders/PaymentAgentSplitsEditor.tsx | UI render or route component logic | /orders | components/orders/PaymentAgentHeaderPicker.tsx, same file | /orders | UI/render | yes |
| getEventLabel | components/orders/PaymentAgentSplitsEditor.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| PaymentAgentSplitsEditor | components/orders/PaymentAgentSplitsEditor.tsx | UI render or route component logic | /orders | components/orders/OrderFooter.tsx | /orders | UI/render | yes |
| updateEvent | components/orders/PaymentAgentSplitsEditor.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| addEventForSplit | components/orders/PaymentAgentSplitsEditor.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| removeEvent | components/orders/PaymentAgentSplitsEditor.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| compressImageForUpload | components/orders/PhotoUpload.tsx | UI render or route component logic | /product-discovery, /orders | same file | /product-discovery, /orders | UI/render | yes |
| PhotoUpload | components/orders/PhotoUpload.tsx | UI render or route component logic | /product-discovery, /orders | app/product-discovery/page.tsx, components/orders/OrderLineRow.tsx | /product-discovery, /orders | UI/render | yes |
| clearLocalPreview | components/orders/PhotoUpload.tsx | UI render or route component logic | /product-discovery, /orders | same file | /product-discovery, /orders | UI/render | yes |
| ingest | components/orders/PhotoUpload.tsx | UI render or route component logic | /product-discovery, /orders | same file | /product-discovery, /orders | UI/render | yes |
| onRetry | components/orders/PhotoUpload.tsx | UI render or route component logic | /product-discovery, /orders | same file | /product-discovery, /orders | UI/render | yes |
| onPick | components/orders/PhotoUpload.tsx | UI render or route component logic | /product-discovery, /orders | same file | /product-discovery, /orders | UI/render | yes |
| onDrop | components/orders/PhotoUpload.tsx | UI render or route component logic | /product-discovery, /orders | same file | /product-discovery, /orders | UI/render | yes |
| onPaste | components/orders/PhotoUpload.tsx | UI render or route component logic | /product-discovery, /orders | same file | /product-discovery, /orders | UI/render | yes |
| formatDateLabel | components/payment-agents/PaymentAgentLedgerModal.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| PaymentAgentLedgerModal | components/payment-agents/PaymentAgentLedgerModal.tsx | UI render or route component logic | /payment-agents | app/payment-agents/page.tsx | /payment-agents | UI/render | yes |
| deletePayment | components/payment-agents/PaymentAgentLedgerModal.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| deleteTransaction | components/payment-agents/PaymentAgentLedgerModal.tsx | UI render or route component logic | /payment-agents | same file | /payment-agents | UI/render | yes |
| submitPayment | components/payment-agents/PaymentAgentLedgerModal.tsx | UI render or route component logic | /payment-agents | app/payment-agents/page.tsx, same file | /payment-agents | UI/render | yes |
| ActionIcons | components/table/ActionIcons.tsx | UI render or route component logic | � | � | � | UI/render | no |
| StatusBadge | components/table/StatusBadge.tsx | UI render or route component logic | � | � | � | UI/render | no |
| TablePagination | components/table/TablePagination.tsx | UI render or route component logic | /customers, /orders, /payment-agents, /product-discovery, /products, /recycle-bin | app/customers/page.tsx, app/orders/page.tsx, app/payment-agents/page.tsx, app/product-discovery/page.tsx, app/products/page.tsx, app/recycle-bin/page.tsx | /customers, /orders, /payment-agents, /product-discovery, /products, /recycle-bin | UI/render | yes |
| Button | components/ui/Button.tsx | UI render or route component logic | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /product-discovery | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/page.tsx, app/payment-agents/page.tsx, app/product-discovery/page.tsx | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /product-discovery | UI/render | yes |
| ConfirmDialog | components/ui/ConfirmDialog.tsx | UI render or route component logic | /customers, /orders, /product-discovery, /products | app/customers/page.tsx, app/orders/page.tsx, app/product-discovery/page.tsx, app/products/page.tsx | /customers, /orders, /product-discovery, /products | UI/render | yes |
| FloatingPortal | components/ui/FloatingPortal.tsx | UI render or route component logic | /orders | components/orders/LoadingDateControl.tsx, components/orders/OrderStatusControl.tsx | /orders | UI/render | yes |
| updatePosition | components/ui/FloatingPortal.tsx | UI render or route component logic | /orders | same file | /orders | UI/render | yes |
| ImageLightbox | components/ui/ImageLightbox.tsx | UI render or route component logic | /customers, /orders, /product-discovery, /products, /dashboard | app/customers/page.tsx, app/orders/page.tsx, app/product-discovery/page.tsx, app/products/page.tsx, components/orders/OrderLinesDetailModal.tsx | /customers, /orders, /product-discovery, /products, /dashboard | UI/render | yes |
| onKey | components/ui/ImageLightbox.tsx | UI render or route component logic | /customers, /orders, /product-discovery, /products, /dashboard | same file | /customers, /orders, /product-discovery, /products, /dashboard | UI/render | yes |
| Input | components/ui/Input.tsx | UI render or route component logic | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /product-discovery | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/page.tsx, app/payment-agents/page.tsx, app/product-discovery/page.tsx | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /product-discovery | UI/render | yes |
| Field | components/ui/Input.tsx | UI render or route component logic | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /product-discovery | components/orders/OrderForm.tsx, new_data/build_new_data_viewer.py, scripts/analyze_payment_workflows.py, scripts/build_orders_visualizer.py | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /product-discovery | UI/render | yes |
| LoadingOverlay | components/ui/LoadingOverlay.tsx | UI render or route component logic | /orders | app/orders/page.tsx | /orders | UI/render | yes |
| Select | components/ui/Select.tsx | UI render or route component logic | /customers, /payment-agents, /products | app/customers/page.tsx, app/payment-agents/page.tsx, app/products/page.tsx, components/orders/PaymentAgentSettlementSummary.tsx, components/orders/PaymentAgentSplitsEditor.tsx, same file | /customers, /payment-agents, /products | UI/render | yes |
| Toasts | components/ui/Toasts.tsx | UI render or route component logic | � | app/layout.tsx | � | UI/render | yes |
| parseArgs | export-client-raw-orders-payment-agents.js | Normalization/formatting helper | � | same file | � | normalization | no |
| resolvePath | export-client-raw-orders-payment-agents.js | Data read or retrieval helper | � | same file | � | read | yes |
| normalizePathPart | export-client-raw-orders-payment-agents.js | Normalization/formatting helper | � | same file | � | normalization | no |
| ensureDir | export-client-raw-orders-payment-agents.js | Report/export/audit helper | � | same file, scripts/export-client-data.mjs | � | report/export/audit | no |
| serializeFirestoreValue | export-client-raw-orders-payment-agents.js | Mapping or conversion helper | � | same file | � | mapping/conversion | no |
| exportCollection | export-client-raw-orders-payment-agents.js | Report/export/audit helper | � | app/api/admin/firestore-snapshot/route.ts, same file | � | report/export/audit | no |
| main | export-client-raw-orders-payment-agents.js | Report/export/audit helper | � | app/customers/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerMath.ts, app/payment-agents/page.tsx, components/PageShell.tsx, same file | � | report/export/audit | no |
| useAuthUser | hooks/useAuthUser.ts | Data read or retrieval helper | /settings, /api-data-map | app/settings/page.tsx, components/dev/ApiDataMapCsvExportView.tsx, hooks/useBusinessAccess.ts | /settings, /api-data-map | read | yes |
| logout | hooks/useAuthUser.ts | Data read or retrieval helper | /settings, /api-data-map | app/settings/page.tsx, same file | /settings, /api-data-map | read | yes |
| sendResetPasswordEmail | hooks/useAuthUser.ts | Update/edit data action | /settings, /api-data-map | app/settings/page.tsx, components/auth/AppAuthShell.tsx, same file | /settings, /api-data-map | read | yes |
| changePasswordWithReauth | hooks/useAuthUser.ts | UI event or interaction handler | /settings, /api-data-map | same file | /settings, /api-data-map | event-handler | yes |
| deleteCurrentUser | hooks/useAuthUser.ts | Delete/archive action | /settings, /api-data-map | same file | /settings, /api-data-map | read | yes |
| useBusinessAccess | hooks/useBusinessAccess.ts | Data read or retrieval helper | � | components/auth/AppAuthShell.tsx | � | read | yes |
| useCustomers | hooks/useCustomers.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /payment-agents, /products | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents/page.tsx, app/products/page.tsx, same file | /customers, /dashboard, /orders, /payment-agents, /products | read | yes |
| isContent | hooks/useDraftAutosave.ts | Data read or retrieval helper | /orders | same file | /orders | read | yes |
| useDraftAutosave | hooks/useDraftAutosave.ts | Create/save data action | /orders | app/orders/page.tsx | /orders | read | yes |
| useOrderNumberSeries | hooks/useOrderNumberSeries.ts | Data read or retrieval helper | /orders | app/orders/page.tsx, same file | /orders | read | yes |
| useOrders | hooks/useOrders.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents/page.tsx, app/products/page.tsx, app/suppliers/page.tsx | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers | read | yes |
| usePaymentAgents | hooks/usePaymentAgents.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /payment-agents, /products | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents/page.tsx, app/products/page.tsx, same file | /customers, /dashboard, /orders, /payment-agents, /products | read | yes |
| useProducts | hooks/useProducts.ts | Data read or retrieval helper | /product-discovery, /products | app/product-discovery/page.tsx, app/products/page.tsx, same file | /product-discovery, /products | read | yes |
| useSuppliers | hooks/useSuppliers.ts | Data read or retrieval helper | /products, /suppliers | app/products/page.tsx, app/suppliers/page.tsx | /products, /suppliers | read | yes |
| bytesToHex | lib/appAccess.ts | Authentication or app startup flow | � | same file | � | auth/startup | yes |
| createAppAccessSalt | lib/appAccess.ts | Create/save data action | � | � | � | create/save | no |
| hashAppAccessPassword | lib/appAccess.ts | Authentication or app startup flow | � | � | � | auth/startup | no |
| getAppAccessSessionKey | lib/appAccess.ts | Data read or retrieval helper | � | � | � | read | no |
| getDeploymentVersion | lib/appUpdateManifest.ts | Data read or retrieval helper | /api/app-update | same file | /api/app-update | read | yes |
| toVersionLabel | lib/appUpdateManifest.ts | General helper | /api/app-update | same file | /api/app-update | helper | needs review |
| getCurrentAppUpdateManifest | lib/appUpdateManifest.ts | Data read or retrieval helper | /api/app-update | app/api/app-update/route.ts, app/layout.tsx | /api/app-update | read | yes |
| isCloudinaryConfigured | lib/cloudinary/client.ts | Image upload/display helper | /products, /product-discovery, /orders | components/orders/PhotoUpload.tsx | /products, /product-discovery, /orders | image | yes |
| getCloudinaryUploadUrl | lib/cloudinary/client.ts | Data read or retrieval helper | /products, /product-discovery, /orders | same file | /products, /product-discovery, /orders | read | yes |
| uploadImageUnsigned | lib/cloudinary/client.ts | Image upload/display helper | /products, /product-discovery, /orders | app/products/page.tsx, components/orders/PhotoUpload.tsx | /products, /product-discovery, /orders | image | yes |
| getCloudinaryOptimizedUrl | lib/cloudinary/image.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /product-discovery, /products | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, components/dashboard/LoadingDatePdfReviewModal.tsx, components/orders/OrderLinesDetailModal.tsx, components/orders/PhotoUpload.tsx | /customers, /dashboard, /orders, /product-discovery, /products | read | yes |
| cn | lib/cn.ts | General helper | /orders, /product-discovery, /dashboard, /api-data-map, /payment-agents, /customers | app/orders/page.tsx, app/product-discovery/page.tsx, components/Sidebar.tsx, components/app/AppUpdateNotifier.tsx, components/dashboard/LoadingDatePdfReviewModal.tsx, components/dev/ApiDataMapCsvExportView.tsx | /orders, /product-discovery, /dashboard, /api-data-map, /payment-agents, /customers | helper | needs review |
| formatAmount | lib/data.ts | Calculation or totals logic | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /products | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/page.tsx, app/payment-agents/page.tsx, app/products/page.tsx | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /products | calculation | needs review |
| formatDate | lib/data.ts | Normalization/formatting helper | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /products | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/page.tsx, app/suppliers/page.tsx, components/orders/OrderToolbar.tsx | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /products | normalization | needs review |
| formatIndianDate | lib/dateFormat.ts | Normalization/formatting helper | /orders, /payment-agents, /product-discovery, /recycle-bin, /customers, /dashboard | app/orders/page.tsx, app/payment-agents/page.tsx, app/product-discovery/page.tsx, components/orders/LoadingDateControl.tsx, components/payment-agents/PaymentAgentLedgerModal.tsx, lib/data.ts | /orders, /payment-agents, /product-discovery, /recycle-bin, /customers, /dashboard | normalization | needs review |
| formatIndianDateTime | lib/dateFormat.ts | Normalization/formatting helper | /orders, /payment-agents, /product-discovery, /recycle-bin, /customers, /dashboard | app/recycle-bin/page.tsx | /orders, /payment-agents, /product-discovery, /recycle-bin, /customers, /dashboard | normalization | needs review |
| parsePrivateKey | lib/firebase/admin.ts | Normalization/formatting helper | /api/admin/firestore-snapshot | same file | /api/admin/firestore-snapshot | normalization | needs review |
| getFirebaseAdminApp | lib/firebase/admin.ts | Data read or retrieval helper | /api/admin/firestore-snapshot | same file | /api/admin/firestore-snapshot | read | yes |
| getFirebaseAdminAuth | lib/firebase/admin.ts | Data read or retrieval helper | /api/admin/firestore-snapshot | � | /api/admin/firestore-snapshot | read | yes |
| getFirebaseAdminDb | lib/firebase/admin.ts | Data read or retrieval helper | /api/admin/firestore-snapshot | app/api/admin/firestore-snapshot/route.ts | /api/admin/firestore-snapshot | read | yes |
| mapFirebaseAuthError | lib/firebase/authErrors.ts | Authentication or app startup flow | /settings, /api-data-map | hooks/useAuthUser.ts | /settings, /api-data-map | auth/startup | yes |
| getFirebaseConfigStatus | lib/firebase/client.ts | Data read or retrieval helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard | components/Sidebar.tsx, components/auth/AppAuthShell.tsx, hooks/useBusinessAccess.ts, lib/runtimeConfig.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard | read | yes |
| isFirebaseConfigured | lib/firebase/client.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard | services/customerLedgerService.ts, services/customersService.ts, services/orderLifecycleService.ts, services/orderNumberSeriesService.ts, services/ordersService.ts, services/paymentAgentsService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard | helper | needs review |
| getFirebaseBusinessId | lib/firebase/client.ts | Data read or retrieval helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard | app/api/admin/firestore-snapshot/route.ts, same file | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard | read | yes |
| requireFirebaseBusinessId | lib/firebase/client.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard | app/payment-agents-ledger/paymentAgentsLedgerData.ts, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, services/firebase/adminAuthFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard | helper | needs review |
| normalizeValue | lib/firebase/noopWrite.ts | Normalization/formatting helper | � | components/orders/PaymentAgentHeaderPicker.tsx, components/orders/PaymentAgentSplitsEditor.tsx, same file, lib/orderDisplay.ts | � | normalization | no |
| areBusinessValuesEqual | lib/firebase/noopWrite.ts | General helper | � | services/firebase/customersFirebaseService.ts, services/firebase/ordersFirebaseService.ts, services/firebase/paymentAgentsFirebaseService.ts, services/firebase/productsFirebaseService.ts, services/firebase/referenceRecordsFirebaseService.ts | � | helper | no |
| businessPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, lib/firebase/firestore.ts, same file, services/firebase/adminAuthFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| membersPath | lib/firebase/paths.ts | Authentication or app startup flow | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, same file | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | auth/startup | yes |
| memberPath | lib/firebase/paths.ts | Authentication or app startup flow | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | services/firebase/adminAuthFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | auth/startup | yes |
| settingsPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, same file | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| settingsDocPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| productsPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, lib/firebase/firestore.ts, same file, services/firebase/productsFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| productPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | lib/firebase/firestore.ts, services/firebase/productsFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| customersPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, components/dev/ApiDataMapCsvExportView.tsx, lib/firebase/firestore.ts, same file, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| customerPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | lib/firebase/firestore.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| suppliersPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, lib/firebase/firestore.ts, same file | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| supplierPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | lib/firebase/firestore.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| paymentAgentsPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, app/payment-agents-ledger/paymentAgentsLedgerData.ts, components/dev/ApiDataMapCsvExportView.tsx, lib/firebase/firestore.ts, same file, services/firebase/paymentAgentsFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| paymentAgentPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | lib/firebase/firestore.ts, services/firebase/paymentAgentsFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| ordersPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, app/payment-agents-ledger/paymentAgentsLedgerData.ts, components/dev/ApiDataMapCsvExportView.tsx, lib/firebase/firestore.ts, same file, services/firebase/customerLedgerFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| orderPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | lib/firebase/firestore.ts, services/firebase/ordersFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| orderNumberSeriesPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, same file, services/firebase/orderNumberSeriesFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| orderNumberSeriesDocPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | services/firebase/orderNumberSeriesFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| paymentAgentLedgerPath | lib/firebase/paths.ts | Calculation or totals logic | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, app/payment-agents-ledger/paymentAgentsLedgerData.ts, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, same file, services/firebase/paymentAgentLedgerFirebaseService.ts, services/firebase/paymentAgentsFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | calculation | needs review |
| paymentAgentLedgerEntryPath | lib/firebase/paths.ts | Calculation or totals logic | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | � | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | calculation | needs review |
| customerLedgerPath | lib/firebase/paths.ts | Calculation or totals logic | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, same file, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | calculation | needs review |
| customerLedgerEntryPath | lib/firebase/paths.ts | Calculation or totals logic | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | � | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | calculation | needs review |
| referenceRecordsPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, same file, services/firebase/referenceRecordsFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| referenceRecordPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | services/firebase/referenceRecordsFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| recycleBinPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | app/api/admin/firestore-snapshot/route.ts, same file, services/firebase/recycleBinFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| recycleBinEntryPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | services/firebase/recycleBinFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| orderNumberCounterPath | lib/firebase/paths.ts | General helper | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | services/firebase/ordersFirebaseService.ts | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map | helper | needs review |
| noop | lib/logger.ts | General helper | /dashboard, /orders, /payment-agents, /products, /suppliers, /product-discovery | same file, lib/perfDebug.ts | /dashboard, /orders, /payment-agents, /products, /suppliers, /product-discovery | helper | needs review |
| toNumber | lib/numbers.ts | General helper | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | app/product-discovery/page.tsx, same file, scripts/build-client-payment-agent-clean.js | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | helper | needs review |
| toSafeNumber | lib/numbers.ts | General helper | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | lib/types.ts | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | helper | needs review |
| roundNumber | lib/numbers.ts | General helper | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | same file | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | helper | needs review |
| multiplyNumbers | lib/numbers.ts | General helper | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | lib/types.ts | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | helper | needs review |
| addNumbers | lib/numbers.ts | UI event or interaction handler | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | lib/types.ts | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | event-handler | yes |
| formatDisplayNumber | lib/numbers.ts | Normalization/formatting helper | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | app/orders/page.tsx, same file | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | normalization | needs review |
| roundTotalAmount | lib/numbers.ts | Calculation or totals logic | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | same file | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | calculation | needs review |
| formatRate | lib/numbers.ts | Normalization/formatting helper | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | app/customers/page.tsx, app/orders/page.tsx, app/products/page.tsx, components/orders/OrderLineRow.tsx, components/orders/OrderLinesDetailModal.tsx | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | normalization | needs review |
| formatTotalAmount | lib/numbers.ts | Calculation or totals logic | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | app/customers/page.tsx, lib/data.ts, same file | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | calculation | needs review |
| floorMoney | lib/numbers.ts | General helper | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | same file, lib/types.ts, services/settlement/customerReceivableLedger.ts | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | helper | needs review |
| formatMoney | lib/numbers.ts | Normalization/formatting helper | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | new_data/build_new_data_viewer.py | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard | normalization | needs review |
| normalizeValue | lib/orderDisplay.ts | Normalization/formatting helper | /customers, /dashboard, /orders, /products, /payment-agents | components/orders/PaymentAgentHeaderPicker.tsx, components/orders/PaymentAgentSplitsEditor.tsx, lib/firebase/noopWrite.ts, same file | /customers, /dashboard, /orders, /products, /payment-agents | normalization | needs review |
| isPaymentAgentActive | lib/orderDisplay.ts | General helper | /customers, /dashboard, /orders, /products, /payment-agents | same file, services/settlement/paymentAgentAccounting.ts | /customers, /dashboard, /orders, /products, /payment-agents | helper | needs review |
| warnPaymentAgentResolution | lib/orderDisplay.ts | General helper | /customers, /dashboard, /orders, /products, /payment-agents | same file | /customers, /dashboard, /orders, /products, /payment-agents | helper | needs review |
| getOrderResolverDebugId | lib/orderDisplay.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /products, /payment-agents | same file | /customers, /dashboard, /orders, /products, /payment-agents | read | yes |
| resolveOrderPaymentAgentMatch | lib/orderDisplay.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /products, /payment-agents | same file, services/settlement/paymentAgentAccounting.ts | /customers, /dashboard, /orders, /products, /payment-agents | read | yes |
| resolveOrderPaymentAgent | lib/orderDisplay.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /products, /payment-agents | app/orders/page.tsx, components/orders/OrderForm.tsx | /customers, /dashboard, /orders, /products, /payment-agents | read | yes |
| getOrderPaymentAgentDisplay | lib/orderDisplay.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /products, /payment-agents | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/products/page.tsx, components/orders/OrdersSidebar.tsx, services/selectors.ts | /customers, /dashboard, /orders, /products, /payment-agents | read | yes |
| getOrderPaymentAgentSplitDisplay | lib/orderDisplay.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /products, /payment-agents | � | /customers, /dashboard, /orders, /products, /payment-agents | read | yes |
| raw | lib/orderLineDetails.ts | General helper | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin | app/orders/page.tsx, components/dev/ApiDataMapCsvExportView.tsx, export-client-raw-orders-payment-agents.js, lib/appAccess.ts, lib/firebase/mappers.ts, same file | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin | helper | needs review |
| clean | lib/orderLineDetails.ts | General helper | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin | same file | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin | helper | needs review |
| getLineDetailsParts | lib/orderLineDetails.ts | Data read or retrieval helper | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin | app/orders/page.tsx, components/orders/OrderLineRow.tsx, components/orders/OrderLinesDetailModal.tsx, same file | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin | read | yes |
| joinLineDetails | lib/orderLineDetails.ts | General helper | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin | app/customers/page.tsx, app/orders/page.tsx, app/products/page.tsx, services/orderLifecycleService.ts, services/orderValidation.ts, services/productCatalogSync.ts | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin | helper | needs review |
| normalizeSeriesLabel | lib/orderNumberSeries.ts | Normalization/formatting helper | /orders | app/orders/page.tsx, same file | /orders | normalization | needs review |
| buildSeriesPrefix | lib/orderNumberSeries.ts | General helper | /orders | app/orders/page.tsx, same file | /orders | helper | needs review |
| makeOrderNumberSeriesId | lib/orderNumberSeries.ts | General helper | /orders | same file | /orders | helper | needs review |
| parseOrderNumber | lib/orderNumberSeries.ts | Normalization/formatting helper | /orders | app/orders/orderPageHelpers.ts, app/orders/page.tsx, same file, services/firebase/orderNumberSeriesFirebaseService.ts, services/mock/orderNumberSeriesMockService.ts | /orders | normalization | needs review |
| formatSeriesOrderNumber | lib/orderNumberSeries.ts | Normalization/formatting helper | /orders | app/orders/page.tsx, same file, services/firebase/orderNumberSeriesFirebaseService.ts, services/mock/orderNumberSeriesMockService.ts | /orders | normalization | needs review |
| getSeriesSuggestion | lib/orderNumberSeries.ts | Data read or retrieval helper | /orders | app/orders/page.tsx | /orders | read | yes |
| orderNumberExists | lib/orderNumberSeries.ts | General helper | /orders | app/orders/page.tsx, services/firebase/orderNumberSeriesFirebaseService.ts, services/mock/orderNumberSeriesMockService.ts | /orders | helper | needs review |
| deriveOrderSeriesFields | lib/orderNumberSeries.ts | General helper | /orders | app/orders/page.tsx | /orders | helper | needs review |
| backfillSeriesFromOrders | lib/orderNumberSeries.ts | General helper | /orders | services/firebase/orderNumberSeriesFirebaseService.ts, services/mock/orderNumberSeriesMockService.ts | /orders | helper | needs review |
| mergeOrderSeries | lib/orderNumberSeries.ts | General helper | /orders | services/firebase/orderNumberSeriesFirebaseService.ts, services/mock/orderNumberSeriesMockService.ts | /orders | helper | needs review |
| createSeriesRecord | lib/orderNumberSeries.ts | Create/save data action | /orders | services/firebase/orderNumberSeriesFirebaseService.ts, services/mock/orderNumberSeriesMockService.ts | /orders | create/save | yes |
| nowMs | lib/perfDebug.ts | Debug/dev or reference helper | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | same file | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | debug/dev | needs review |
| getState | lib/perfDebug.ts | Data read or retrieval helper | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | same file | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | read | yes |
| currentAction | lib/perfDebug.ts | Debug/dev or reference helper | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | same file | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | debug/dev | needs review |
| summarizeEntries | lib/perfDebug.ts | Calculation or totals logic | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | same file | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | calculation | needs review |
| recordEntry | lib/perfDebug.ts | Debug/dev or reference helper | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | same file | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | debug/dev | needs review |
| isPerfDebugEnabled | lib/perfDebug.ts | Debug/dev or reference helper | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | � | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | debug/dev | needs review |
| recordPerfEvent | lib/perfDebug.ts | Debug/dev or reference helper | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts, services/firebase/paymentAgentsFirebaseService.ts | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | debug/dev | needs review |
| recordPerfNoopWrite | lib/perfDebug.ts | Debug/dev or reference helper | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts, services/firebase/ordersFirebaseService.ts, services/firebase/paymentAgentsFirebaseService.ts, services/firebase/productsFirebaseService.ts, services/firebase/referenceRecordsFirebaseService.ts | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers | debug/dev | needs review |
| ordersDataSourceSelection | lib/runtimeConfig.ts | General helper | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers | app/orders/page.tsx, same file, services/orderLifecycleService.ts, services/orderNumberSeriesService.ts, services/ordersService.ts | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers | helper | needs review |
| customersDataSourceSelection | lib/runtimeConfig.ts | General helper | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers | services/customerLedgerService.ts, services/customersService.ts, services/orderLifecycleService.ts | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers | helper | needs review |
| paymentAgentsDataSourceSelection | lib/runtimeConfig.ts | General helper | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers | hooks/usePaymentAgents.ts, same file, services/paymentAgentsService.ts | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers | helper | needs review |
| StoreProvider | lib/store.tsx | General helper | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | app/layout.tsx, same file | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | helper | needs review |
| useStore | lib/store.tsx | General helper | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents/page.tsx, app/product-discovery/page.tsx, app/products/page.tsx | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | helper | needs review |
| lineTotalPcs | lib/types.ts | Calculation or totals logic | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents/page.tsx, components/orders/OrderLineRow.tsx, components/orders/OrderLinesDetailModal.tsx | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | calculation | needs review |
| lineTotalRmb | lib/types.ts | Calculation or totals logic | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents/page.tsx, components/orders/OrderLineRow.tsx, components/orders/OrderLinesDetailModal.tsx, same file | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | calculation | needs review |
| orderLinesTotal | lib/types.ts | Calculation or totals logic | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | app/orders/page.tsx, same file | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | calculation | needs review |
| orderShippingPrice | lib/types.ts | General helper | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | app/orders/page.tsx, components/orders/OrderLinesDetailModal.tsx, same file, services/settlement/customerReceivableLedger.ts | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | helper | needs review |
| orderTotal | lib/types.ts | Calculation or totals logic | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | app/orders/page.tsx, app/payment-agents/page.tsx, components/orders/OrderFooter.tsx, components/orders/OrderLinesDetailModal.tsx, components/orders/OrderToolbar.tsx, components/orders/OrdersSidebar.tsx | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products | calculation | needs review |
| sanitizeUserFacingText | lib/userFacingText.ts | General helper | /recycle-bin | app/recycle-bin/page.tsx | /recycle-bin | helper | needs review |
| normalizeText | new_data/build_new_data_viewer.py | Normalization/formatting helper | � | same file, scripts/build-client-payment-agent-clean.js, services/paymentAgentDirectFinanceSync.ts, services/settlement/paymentAgentAccounting.ts | � | normalization | no |
| escapeHtml | new_data/build_new_data_viewer.py | Normalization/formatting helper | � | app/customers/page.tsx, app/dashboard/page.tsx, same file | � | normalization | no |
| formatMoney | new_data/build_new_data_viewer.py | Normalization/formatting helper | � | lib/numbers.ts, same file | � | normalization | no |
| formatCount | new_data/build_new_data_viewer.py | Normalization/formatting helper | � | same file | � | normalization | no |
| formatDate | new_data/build_new_data_viewer.py | Normalization/formatting helper | � | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/page.tsx, app/suppliers/page.tsx, components/orders/OrderToolbar.tsx | � | normalization | no |
| formatSigned | new_data/build_new_data_viewer.py | Normalization/formatting helper | � | � | � | normalization | no |
| parseJsonBlock | new_data/build_new_data_viewer.py | Normalization/formatting helper | � | same file | � | normalization | no |
| getTabIcon | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | � | � | read | no |
| getOrderRowsBase | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| deriveOrderCategory | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| sortRows | new_data/build_new_data_viewer.py | Report/export/audit helper | � | app/payment-agents-ledger/paymentAgentsLedgerMath.ts, same file | � | report/export/audit | no |
| getVisibleRows | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| getRowKey | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| normalizeStaticUiGlyphs | new_data/build_new_data_viewer.py | Normalization/formatting helper | � | same file | � | normalization | no |
| ensureArray | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| buildIndexes | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| getPaymentAgentByRef | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| getCustomerByRef | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| hydrateDatasets | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| getSearchText | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| getOrderPrimaryLine | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| getPrimaryPhoto | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| getLineDetails | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| getAgentHealth | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| renderTabs | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| getTabMeta | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | same file | � | read | yes |
| renderGlobalSummary | new_data/build_new_data_viewer.py | Calculation or totals logic | � | same file | � | calculation | no |
| renderContextPicker | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderToolbar | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderCategoryBar | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderLoadingPill | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderOrderRows | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderPaymentAgentRows | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderSimpleCollection | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| detailCardsFor | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderFieldTable | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderJsonBlocks | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderOrderPreview | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderPaymentAgentPreview | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderDetail | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| openPreview | new_data/build_new_data_viewer.py | UI event or interaction handler | � | same file | � | event-handler | yes |
| closePreview | new_data/build_new_data_viewer.py | UI event or interaction handler | � | same file | � | event-handler | yes |
| renderList | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| render | new_data/build_new_data_viewer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| fetchJson | new_data/build_new_data_viewer.py | Data read or retrieval helper | � | app/api/admin/firestore-snapshot/route.ts, same file | � | read | yes |
| init | new_data/build_new_data_viewer.py | Report/export/audit helper | � | app/api/admin/firestore-snapshot/route.ts, same file | � | report/export/audit | no |
| parseCsv | scripts/build-client-collection-views.js | Normalization/formatting helper | � | same file | � | normalization | no |
| csvEscape | scripts/build-client-collection-views.js | Normalization/formatting helper | � | same file, scripts/build-client-payment-agent-clean.js, scripts/export-client-data.mjs, scripts/export-client-raw-json-to-csv.js | � | normalization | no |
| writeCsv | scripts/build-client-collection-views.js | Report/export/audit helper | � | same file, scripts/export-client-raw-json-to-csv.js | � | report/export/audit | no |
| readCsv | scripts/build-client-collection-views.js | Data read or retrieval helper | � | same file | � | read | yes |
| safeJsonParse | scripts/build-client-collection-views.js | Normalization/formatting helper | � | same file | � | normalization | no |
| text | scripts/build-client-collection-views.js | Report/export/audit helper | � | app/api/admin/firestore-snapshot/route.ts, app/customers/page.tsx, app/dashboard/page.tsx, app/loading.tsx, app/orders/page.tsx, app/page.tsx | � | report/export/audit | no |
| numberValue | scripts/build-client-collection-views.js | Report/export/audit helper | � | same file | � | report/export/audit | no |
| toBoolean | scripts/build-client-collection-views.js | Normalization/formatting helper | � | same file | � | normalization | no |
| unique | scripts/build-client-collection-views.js | Report/export/audit helper | � | app/payment-agents-ledger/page.tsx, app/suppliers/page.tsx, same file, scripts/build-client-payment-agent-clean.js, scripts/build_client_friendly_data_view.py, scripts/generate-api-data-map.mjs | � | report/export/audit | no |
| formatDateValue | scripts/build-client-collection-views.js | Normalization/formatting helper | � | same file | � | normalization | no |
| sum | scripts/build-client-collection-views.js | Calculation or totals logic | � | app/customers/page.tsx, app/dashboard/page.tsx, app/orders/orderPageHelpers.ts, app/orders/page.tsx, app/payment-agents-ledger/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | � | calculation | no |
| buildProductKey | scripts/build-client-collection-views.js | Report/export/audit helper | � | same file | � | report/export/audit | no |
| getOrderDataRow | scripts/build-client-collection-views.js | Data read or retrieval helper | � | same file | � | read | yes |
| getAgentDataRow | scripts/build-client-collection-views.js | Data read or retrieval helper | � | same file | � | read | yes |
| normalizeLine | scripts/build-client-collection-views.js | Normalization/formatting helper | � | same file | � | normalization | no |
| sortByOrderDate | scripts/build-client-collection-views.js | Report/export/audit helper | � | same file | � | report/export/audit | no |
| main | scripts/build-client-collection-views.js | Report/export/audit helper | � | app/customers/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerMath.ts, app/payment-agents/page.tsx, components/PageShell.tsx, export-client-raw-orders-payment-agents.js | � | report/export/audit | no |
| readJson | scripts/build-client-payment-agent-clean.js | Data read or retrieval helper | � | same file | � | read | yes |
| text | scripts/build-client-payment-agent-clean.js | Report/export/audit helper | � | app/api/admin/firestore-snapshot/route.ts, app/customers/page.tsx, app/dashboard/page.tsx, app/loading.tsx, app/orders/page.tsx, app/page.tsx | � | report/export/audit | no |
| toNumber | scripts/build-client-payment-agent-clean.js | Report/export/audit helper | � | app/product-discovery/page.tsx, lib/numbers.ts, same file | � | report/export/audit | no |
| normalizeText | scripts/build-client-payment-agent-clean.js | Normalization/formatting helper | � | new_data/build_new_data_viewer.py, same file, services/paymentAgentDirectFinanceSync.ts, services/settlement/paymentAgentAccounting.ts | � | normalization | no |
| serializeCell | scripts/build-client-payment-agent-clean.js | Mapping or conversion helper | � | same file | � | mapping/conversion | no |
| csvEscape | scripts/build-client-payment-agent-clean.js | Normalization/formatting helper | � | scripts/build-client-collection-views.js, same file, scripts/export-client-data.mjs, scripts/export-client-raw-json-to-csv.js | � | normalization | no |
| toCsv | scripts/build-client-payment-agent-clean.js | Mapping or conversion helper | � | same file, scripts/export-client-data.mjs | � | mapping/conversion | no |
| unique | scripts/build-client-payment-agent-clean.js | Report/export/audit helper | � | app/payment-agents-ledger/page.tsx, app/suppliers/page.tsx, scripts/build-client-collection-views.js, same file, scripts/build_client_friendly_data_view.py, scripts/generate-api-data-map.mjs | � | report/export/audit | no |
| getCustomerSummary | scripts/build-client-payment-agent-clean.js | Data read or retrieval helper | � | same file | � | read | yes |
| getProductSummary | scripts/build-client-payment-agent-clean.js | Data read or retrieval helper | � | same file | � | read | yes |
| getProductLinesForExport | scripts/build-client-payment-agent-clean.js | Data read or retrieval helper | � | same file | � | read | yes |
| getLinkedAgentDescriptors | scripts/build-client-payment-agent-clean.js | Data read or retrieval helper | � | same file | � | read | yes |
| pushDescriptor | scripts/build-client-payment-agent-clean.js | Report/export/audit helper | � | same file | � | report/export/audit | no |
| getAgentNameFromOrder | scripts/build-client-payment-agent-clean.js | Data read or retrieval helper | � | same file | � | read | yes |
| getOrderStatus | scripts/build-client-payment-agent-clean.js | Data read or retrieval helper | � | same file | � | read | yes |
| isLiveOrder | scripts/build-client-payment-agent-clean.js | Report/export/audit helper | � | same file | � | report/export/audit | no |
| sortByDateThenOrder | scripts/build-client-payment-agent-clean.js | Report/export/audit helper | � | same file | � | report/export/audit | no |
| buildRows | scripts/build-client-payment-agent-clean.js | Report/export/audit helper | � | same file | � | report/export/audit | no |
| pushMapRow | scripts/build-client-payment-agent-clean.js | Mapping or conversion helper | � | same file | � | mapping/conversion | no |
| createHtmlCopy | scripts/build-client-payment-agent-clean.js | Create/save data action | � | same file | � | create/save | yes |
| main | scripts/build-client-payment-agent-clean.js | Report/export/audit helper | � | app/customers/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerMath.ts, app/payment-agents/page.tsx, components/PageShell.tsx, export-client-raw-orders-payment-agents.js | � | report/export/audit | no |
| escapeForInlineScript | scripts/build-client-transformed-collections-standalone.js | Normalization/formatting helper | � | same file, scripts/build-confirmed-orders-standalone.js, scripts/build-standalone-client-html.js | � | normalization | no |
| escapeForInlineScript | scripts/build-confirmed-orders-standalone.js | Normalization/formatting helper | � | scripts/build-client-transformed-collections-standalone.js, same file, scripts/build-standalone-client-html.js | � | normalization | no |
| escapeForInlineScript | scripts/build-standalone-client-html.js | Normalization/formatting helper | � | scripts/build-client-transformed-collections-standalone.js, scripts/build-confirmed-orders-standalone.js, same file | � | normalization | no |
| filterTable | scripts/build_amount_audit_report.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| applySearch | scripts/build_client_friendly_data_view.py | Report/export/audit helper | � | same file, scripts/build_orders_visualizer.py | � | report/export/audit | no |
| esc | scripts/build_legacy_ui_csv_snapshot.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| formatNumber | scripts/build_legacy_ui_csv_snapshot.py | Normalization/formatting helper | � | same file | � | normalization | no |
| renderOrders | scripts/build_legacy_ui_csv_snapshot.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderAgents | scripts/build_legacy_ui_csv_snapshot.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| renderAgentModal | scripts/build_legacy_ui_csv_snapshot.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| openAgentModal | scripts/build_legacy_ui_csv_snapshot.py | UI event or interaction handler | � | same file | � | event-handler | yes |
| closeAgentModal | scripts/build_legacy_ui_csv_snapshot.py | UI event or interaction handler | � | same file | � | event-handler | yes |
| switchPanel | scripts/build_legacy_ui_csv_snapshot.py | UI event or interaction handler | � | same file | � | event-handler | yes |
| orderSearchText | scripts/build_orders_visualizer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| filterSection | scripts/build_orders_visualizer.py | Report/export/audit helper | � | same file | � | report/export/audit | no |
| applySearch | scripts/build_orders_visualizer.py | Report/export/audit helper | � | scripts/build_client_friendly_data_view.py, same file | � | report/export/audit | no |
| readArgValue | scripts/export-client-data.mjs | Data read or retrieval helper | � | same file | � | read | yes |
| ensureDir | scripts/export-client-data.mjs | Report/export/audit helper | � | export-client-raw-orders-payment-agents.js, same file | � | report/export/audit | no |
| safeSlug | scripts/export-client-data.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| serializeValue | scripts/export-client-data.mjs | Mapping or conversion helper | � | same file | � | mapping/conversion | no |
| flattenForCsv | scripts/export-client-data.mjs | Mapping or conversion helper | � | same file | � | mapping/conversion | no |
| csvEscape | scripts/export-client-data.mjs | Normalization/formatting helper | � | scripts/build-client-collection-views.js, scripts/build-client-payment-agent-clean.js, same file, scripts/export-client-raw-json-to-csv.js | � | normalization | no |
| toCsv | scripts/export-client-data.mjs | Mapping or conversion helper | � | scripts/build-client-payment-agent-clean.js, same file | � | mapping/conversion | no |
| log | scripts/export-client-data.mjs | Report/export/audit helper | � | app/customers/page.tsx, app/payment-agents/page.tsx, app/settings/page.tsx, export-client-raw-orders-payment-agents.js, scripts/build-client-collection-views.js, scripts/build-client-payment-agent-clean.js | � | report/export/audit | no |
| readCollectionDeep | scripts/export-client-data.mjs | Data read or retrieval helper | � | same file | � | read | yes |
| exportBusiness | scripts/export-client-data.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| main | scripts/export-client-data.mjs | Report/export/audit helper | � | app/customers/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerMath.ts, app/payment-agents/page.tsx, components/PageShell.tsx, export-client-raw-orders-payment-agents.js | � | report/export/audit | no |
| readJsonArray | scripts/export-client-raw-json-to-csv.js | Data read or retrieval helper | � | same file | � | read | yes |
| flattenValue | scripts/export-client-raw-json-to-csv.js | Mapping or conversion helper | � | same file | � | mapping/conversion | no |
| buildCsvRows | scripts/export-client-raw-json-to-csv.js | Report/export/audit helper | � | same file | � | report/export/audit | no |
| csvEscape | scripts/export-client-raw-json-to-csv.js | Normalization/formatting helper | � | scripts/build-client-collection-views.js, scripts/build-client-payment-agent-clean.js, scripts/export-client-data.mjs, same file | � | normalization | no |
| writeCsv | scripts/export-client-raw-json-to-csv.js | Report/export/audit helper | � | scripts/build-client-collection-views.js, same file | � | report/export/audit | no |
| main | scripts/export-client-raw-json-to-csv.js | Report/export/audit helper | � | app/customers/page.tsx, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerMath.ts, app/payment-agents/page.tsx, components/PageShell.tsx, export-client-raw-orders-payment-agents.js | � | report/export/audit | no |
| toPosix | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| readText | scripts/generate-api-data-map.mjs | Data read or retrieval helper | � | same file | � | read | yes |
| walk | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | lib/firebase/mappers.ts, scripts/build_amount_audit_report.py, same file | � | report/export/audit | no |
| pageRouteFromFile | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| classifyFile | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| moduleFromPath | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| resolveHelperExpression | scripts/generate-api-data-map.mjs | Data read or retrieval helper | � | same file | � | read | yes |
| findMatchingBrace | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| extractFieldsFromObjectLiteral | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| stripExtension | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| resolveImportTarget | scripts/generate-api-data-map.mjs | Data read or retrieval helper | � | same file | � | read | yes |
| parseImports | scripts/generate-api-data-map.mjs | Normalization/formatting helper | � | same file | � | normalization | no |
| parseFunctions | scripts/generate-api-data-map.mjs | Normalization/formatting helper | � | same file | � | normalization | no |
| unique | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | app/payment-agents-ledger/page.tsx, app/suppliers/page.tsx, scripts/build-client-collection-views.js, scripts/build-client-payment-agent-clean.js, scripts/build_client_friendly_data_view.py, same file | � | report/export/audit | no |
| normalizeTriggerText | scripts/generate-api-data-map.mjs | Normalization/formatting helper | � | same file | � | normalization | no |
| getMentionedKnownFunctions | scripts/generate-api-data-map.mjs | Data read or retrieval helper | � | same file | � | read | yes |
| parseTriggerRecords | scripts/generate-api-data-map.mjs | Normalization/formatting helper | � | same file | � | normalization | no |
| findEnclosingFunction | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| extractObjectLiteralSnippet | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| directObjectFields | scripts/generate-api-data-map.mjs | Report/export/audit helper | � | same file | � | report/export/audit | no |
| addNode | scripts/generate-api-data-map.mjs | UI event or interaction handler | � | same file | � | event-handler | yes |
| addEdge | scripts/generate-api-data-map.mjs | UI event or interaction handler | � | same file | � | event-handler | yes |
| send | scripts/serve-client-data.js | Report/export/audit helper | � | app/settings/page.tsx, same file, scripts/serve-client-html.js | � | report/export/audit | no |
| safeResolve | scripts/serve-client-data.js | Report/export/audit helper | � | same file | � | report/export/audit | no |
| send | scripts/serve-client-html.js | Report/export/audit helper | � | app/settings/page.tsx, scripts/serve-client-data.js, same file | � | report/export/audit | no |
| resolveRequestPath | scripts/serve-client-html.js | Data read or retrieval helper | � | same file | � | read | yes |
| normalizeCustomerName | services/customers/customerIdentity.ts | Normalization/formatting helper | /orders, /dashboard, /payment-agents, /products, /suppliers | app/orders/page.tsx, same file, services/customers/customerResolution.ts, services/firebase/customersFirebaseService.ts | /orders, /dashboard, /payment-agents, /products, /suppliers | normalization | needs review |
| createCustomerIdFromName | services/customers/customerIdentity.ts | Create/save data action | /orders, /dashboard, /payment-agents, /products, /suppliers | app/orders/page.tsx, services/customers/customerResolution.ts | /orders, /dashboard, /payment-agents, /products, /suppliers | create/save | yes |
| buildCustomerSummaryFromLedger | services/customers/customerLedgerSummary.ts | Calculation or totals logic | � | services/firebase/customerLedgerFirebaseService.ts | � | calculation | no |
| getResolvedLineCustomerName | services/customers/customerResolution.ts | Data read or retrieval helper | /dashboard, /orders, /payment-agents, /products, /suppliers | app/orders/page.tsx, same file, services/supplierSelectors.ts | /dashboard, /orders, /payment-agents, /products, /suppliers | read | yes |
| getLineCustomerDisplay | services/customers/customerResolution.ts | Data read or retrieval helper | /dashboard, /orders, /payment-agents, /products, /suppliers | app/dashboard/page.tsx, app/orders/page.tsx, app/payment-agents/page.tsx, app/products/page.tsx, components/orders/OrdersSidebar.tsx, services/selectors.ts | /dashboard, /orders, /payment-agents, /products, /suppliers | read | yes |
| findCustomerByTypedName | services/customers/customerResolution.ts | General helper | /dashboard, /orders, /payment-agents, /products, /suppliers | app/orders/page.tsx, components/orders/OrderLineRow.tsx, same file | /dashboard, /orders, /payment-agents, /products, /suppliers | helper | needs review |
| applyTypedCustomerToLine | services/customers/customerResolution.ts | General helper | /dashboard, /orders, /payment-agents, /products, /suppliers | app/orders/page.tsx, components/orders/OrderLineRow.tsx | /dashboard, /orders, /payment-agents, /products, /suppliers | helper | needs review |
| resolveCustomersForOrderLines | services/customers/customerResolution.ts | Data read or retrieval helper | /dashboard, /orders, /payment-agents, /products, /suppliers | app/orders/page.tsx, same file | /dashboard, /orders, /payment-agents, /products, /suppliers | read | yes |
| getCustomersService | services/customersService.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /payment-agents, /products, /recycle-bin | hooks/useCustomers.ts, services/orderLifecycleService.ts | /customers, /dashboard, /orders, /payment-agents, /products, /recycle-bin | read | yes |
| requireDb | services/firebase/adminAuthFirebaseService.ts | Authentication or app startup flow | � | same file, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | auth/startup | yes |
| getAdminRegistrationState | services/firebase/adminAuthFirebaseService.ts | Data read or retrieval helper | � | hooks/useBusinessAccess.ts, same file | � | read | yes |
| getBusinessAuthSettings | services/firebase/adminAuthFirebaseService.ts | Data read or retrieval helper | � | hooks/useBusinessAccess.ts, same file | � | read | yes |
| registerFirstAdmin | services/firebase/adminAuthFirebaseService.ts | Create/save data action | � | � | � | create/save | no |
| getBusinessMember | services/firebase/adminAuthFirebaseService.ts | Data read or retrieval helper | � | same file, services/firebase/businessBootstrapFirebaseService.ts | � | read | yes |
| resolveBusinessMemberForAuthUser | services/firebase/adminAuthFirebaseService.ts | Data read or retrieval helper | � | hooks/useBusinessAccess.ts | � | read | yes |
| ensureBusinessMemberProfile | services/firebase/adminAuthFirebaseService.ts | Authentication or app startup flow | � | � | � | auth/startup | no |
| touchBusinessMemberLastLogin | services/firebase/adminAuthFirebaseService.ts | Update/edit data action | � | hooks/useBusinessAccess.ts | � | update/edit | yes |
| requireDb | services/firebase/appAccessFirebaseService.ts | Authentication or app startup flow | � | services/firebase/adminAuthFirebaseService.ts, same file, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | auth/startup | yes |
| getAppAccessSettings | services/firebase/appAccessFirebaseService.ts | Data read or retrieval helper | � | � | � | read | no |
| saveAppAccessPassword | services/firebase/appAccessFirebaseService.ts | Create/save data action | � | � | � | create/save | no |
| requireDb | services/firebase/businessBootstrapFirebaseService.ts | Authentication or app startup flow | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, same file, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | auth/startup | yes |
| bootstrapBusinessForUser | services/firebase/businessBootstrapFirebaseService.ts | Create/save data action | � | � | � | create/save | no |
| getBusinessMember | services/firebase/businessBootstrapFirebaseService.ts | Data read or retrieval helper | � | services/firebase/adminAuthFirebaseService.ts | � | read | yes |
| requireDb | services/firebase/customerLedgerFirebaseService.ts | General helper | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, same file, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | helper | no |
| businessId | services/firebase/customerLedgerFirebaseService.ts | General helper | � | app/api/admin/firestore-snapshot/route.ts, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerData.ts, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, app/payment-agents/page.tsx, app/products/page.tsx | � | helper | no |
| makeId | services/firebase/customersFirebaseService.ts | General helper | � | same file, services/firebase/ordersFirebaseService.ts, services/firebase/paymentAgentsFirebaseService.ts, services/firebase/productsFirebaseService.ts, services/firebase/recycleBinFirebaseService.ts | � | helper | no |
| businessId | services/firebase/customersFirebaseService.ts | General helper | � | app/api/admin/firestore-snapshot/route.ts, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerData.ts, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, app/payment-agents/page.tsx, app/products/page.tsx | � | helper | no |
| requireDb | services/firebase/customersFirebaseService.ts | General helper | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, same file, services/firebase/orderNumberSeriesFirebaseService.ts | � | helper | no |
| requireDb | services/firebase/orderNumberSeriesFirebaseService.ts | General helper | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, same file | � | helper | no |
| normalizeSeriesDoc | services/firebase/orderNumberSeriesFirebaseService.ts | Normalization/formatting helper | � | same file | � | normalization | no |
| makeId | services/firebase/ordersFirebaseService.ts | General helper | � | services/firebase/customersFirebaseService.ts, same file, services/firebase/paymentAgentsFirebaseService.ts, services/firebase/productsFirebaseService.ts, services/firebase/recycleBinFirebaseService.ts | � | helper | no |
| requireDb | services/firebase/ordersFirebaseService.ts | General helper | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | helper | no |
| businessId | services/firebase/ordersFirebaseService.ts | General helper | � | app/api/admin/firestore-snapshot/route.ts, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerData.ts, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, app/payment-agents/page.tsx, app/products/page.tsx | � | helper | no |
| parseOrderNo | services/firebase/ordersFirebaseService.ts | Normalization/formatting helper | � | same file, services/mock/ordersMockService.ts | � | normalization | no |
| requireDb | services/firebase/paymentAgentLedgerFirebaseService.ts | General helper | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | helper | no |
| makeId | services/firebase/paymentAgentsFirebaseService.ts | General helper | � | services/firebase/customersFirebaseService.ts, services/firebase/ordersFirebaseService.ts, same file, services/firebase/productsFirebaseService.ts, services/firebase/recycleBinFirebaseService.ts | � | helper | no |
| requireDb | services/firebase/paymentAgentsFirebaseService.ts | General helper | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | helper | no |
| clamp | services/firebase/paymentAgentsFirebaseService.ts | Calculation or totals logic | � | app/customers/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, same file, services/mock/paymentAgentsMockService.ts, services/paymentAgentDirectFinanceSync.ts, services/settlement/paymentAgentAccounting.ts | � | calculation | no |
| isActiveSettlementEntry | services/firebase/paymentAgentsFirebaseService.ts | Calculation or totals logic | � | same file | � | calculation | no |
| isLiveRepairOrder | services/firebase/paymentAgentsFirebaseService.ts | General helper | � | same file | � | helper | no |
| calculateOrderAgentPaidTotal | services/firebase/paymentAgentsFirebaseService.ts | Calculation or totals logic | � | app/orders/orderPageHelpers.ts, app/orders/page.tsx, same file | � | calculation | no |
| calculateOrderRemainingPayable | services/firebase/paymentAgentsFirebaseService.ts | Calculation or totals logic | � | app/orders/orderPageHelpers.ts, app/orders/page.tsx, same file | � | calculation | no |
| getSettlementRepairKey | services/firebase/paymentAgentsFirebaseService.ts | Data read or retrieval helper | � | same file | � | read | yes |
| isEquivalentActiveSettlementEntry | services/firebase/paymentAgentsFirebaseService.ts | Calculation or totals logic | � | same file | � | calculation | no |
| splitCreditUsedAmount | services/firebase/paymentAgentsFirebaseService.ts | Update/edit data action | � | same file | � | update/edit | yes |
| splitRemainingPayableAmount | services/firebase/paymentAgentsFirebaseService.ts | Calculation or totals logic | � | same file | � | calculation | no |
| groupPaymentAgentEventsByAgent | services/firebase/paymentAgentsFirebaseService.ts | General helper | � | same file | � | helper | no |
| getCacheMismatchAgents | services/firebase/paymentAgentsFirebaseService.ts | Data read or retrieval helper | � | same file | � | read | yes |
| rebuildOrderSplitsFromEvents | services/firebase/paymentAgentsFirebaseService.ts | General helper | � | same file | � | helper | no |
| applyAgentUpdate | services/firebase/paymentAgentsFirebaseService.ts | General helper | � | same file | � | helper | no |
| makeId | services/firebase/productsFirebaseService.ts | General helper | � | services/firebase/customersFirebaseService.ts, services/firebase/ordersFirebaseService.ts, services/firebase/paymentAgentsFirebaseService.ts, same file, services/firebase/recycleBinFirebaseService.ts | � | helper | no |
| requireDb | services/firebase/productsFirebaseService.ts | General helper | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | helper | no |
| requireDb | services/firebase/recycleBinFirebaseService.ts | General helper | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | helper | no |
| businessId | services/firebase/recycleBinFirebaseService.ts | General helper | � | app/api/admin/firestore-snapshot/route.ts, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerData.ts, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, app/payment-agents/page.tsx, app/products/page.tsx | � | helper | no |
| makeId | services/firebase/recycleBinFirebaseService.ts | General helper | � | services/firebase/customersFirebaseService.ts, services/firebase/ordersFirebaseService.ts, services/firebase/paymentAgentsFirebaseService.ts, services/firebase/productsFirebaseService.ts, same file | � | helper | no |
| requireDb | services/firebase/referenceRecordsFirebaseService.ts | General helper | � | services/firebase/adminAuthFirebaseService.ts, services/firebase/appAccessFirebaseService.ts, services/firebase/businessBootstrapFirebaseService.ts, services/firebase/customerLedgerFirebaseService.ts, services/firebase/customersFirebaseService.ts, services/firebase/orderNumberSeriesFirebaseService.ts | � | helper | no |
| businessId | services/firebase/referenceRecordsFirebaseService.ts | General helper | � | app/api/admin/firestore-snapshot/route.ts, app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerData.ts, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, app/payment-agents/page.tsx, app/products/page.tsx | � | helper | no |
| normalizeReferenceValue | services/firebase/referenceRecordsFirebaseService.ts | Normalization/formatting helper | � | same file | � | normalization | no |
| makeReferenceId | services/firebase/referenceRecordsFirebaseService.ts | General helper | � | same file | � | helper | no |
| asText | services/mock/canonicalStaticData.ts | Normalization/formatting helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | same file | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | normalization | needs review |
| asOptionalText | services/mock/canonicalStaticData.ts | Debug/dev or reference helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | same file | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | debug/dev | needs review |
| asNumber | services/mock/canonicalStaticData.ts | Normalization/formatting helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | app/payment-agents-ledger/paymentAgentsLedgerData.ts, same file | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | normalization | needs review |
| asOptionalNumber | services/mock/canonicalStaticData.ts | Debug/dev or reference helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | same file | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | debug/dev | needs review |
| parseBoolean | services/mock/canonicalStaticData.ts | Normalization/formatting helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | � | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | normalization | needs review |
| getCanonicalStaticState | services/mock/canonicalStaticData.ts | Data read or retrieval helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | same file | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | read | yes |
| cloneCanonicalOrders | services/mock/canonicalStaticData.ts | Debug/dev or reference helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | app/payment-agents-ledger/paymentAgentsLedgerData.ts, lib/store.tsx, services/mock/ordersMockService.ts | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | debug/dev | needs review |
| cloneCanonicalPaymentAgents | services/mock/canonicalStaticData.ts | Debug/dev or reference helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | app/payment-agents-ledger/paymentAgentsLedgerData.ts, services/mock/paymentAgentsMockService.ts | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | debug/dev | needs review |
| cloneCanonicalPaymentAgentLedger | services/mock/canonicalStaticData.ts | Calculation or totals logic | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | app/payment-agents-ledger/paymentAgentsLedgerData.ts, services/mock/paymentAgentsMockService.ts | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | calculation | needs review |
| cloneCanonicalCustomers | services/mock/canonicalStaticData.ts | Debug/dev or reference helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | services/mock/customersMockService.ts | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | debug/dev | needs review |
| cloneCanonicalProducts | services/mock/canonicalStaticData.ts | Debug/dev or reference helper | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | services/mock/productsMockService.ts | /payment-agents-ledger, /customers, /dashboard, /orders, /payment-agents, /product-discovery | debug/dev | needs review |
| getRows | services/mock/customersMockService.ts | Data read or retrieval helper | /customers, /dashboard, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /dashboard, /orders, /payment-agents, /products, /recycle-bin | read | yes |
| getMergedSeries | services/mock/orderNumberSeriesMockService.ts | Data read or retrieval helper | /orders | same file | /orders | read | yes |
| readOnlyError | services/mock/ordersMockService.ts | Data read or retrieval helper | /dashboard, /orders, /customers, /payment-agents, /products, /suppliers | same file, services/mock/paymentAgentsMockService.ts | /dashboard, /orders, /customers, /payment-agents, /products, /suppliers | read | yes |
| readOnlyError | services/mock/paymentAgentsMockService.ts | Data read or retrieval helper | /orders, /customers, /dashboard, /payment-agents, /products, /recycle-bin | services/mock/ordersMockService.ts, same file | /orders, /customers, /dashboard, /payment-agents, /products, /recycle-bin | read | yes |
| clamp | services/mock/paymentAgentsMockService.ts | Calculation or totals logic | /orders, /customers, /dashboard, /payment-agents, /products, /recycle-bin | app/customers/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, services/firebase/paymentAgentsFirebaseService.ts, same file, services/paymentAgentDirectFinanceSync.ts, services/settlement/paymentAgentAccounting.ts | /orders, /customers, /dashboard, /payment-agents, /products, /recycle-bin | calculation | needs review |
| syncMockPaymentAgentFinance | services/mock/paymentAgentsMockService.ts | Calculation or totals logic | /orders, /customers, /dashboard, /payment-agents, /products, /recycle-bin | same file | /orders, /customers, /dashboard, /payment-agents, /products, /recycle-bin | calculation | needs review |
| mockSuppliers | services/mock/suppliersMockService.ts | Debug/dev or reference helper | /products, /suppliers | same file | /products, /suppliers | debug/dev | needs review |
| deterministicRecycleBinId | services/orderLifecycleService.ts | General helper | /customers, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /orders, /payment-agents, /products, /recycle-bin | helper | needs review |
| isFirebaseLifecycleEnabled | services/orderLifecycleService.ts | General helper | /customers, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /orders, /payment-agents, /products, /recycle-bin | helper | needs review |
| unique | services/orderLifecycleService.ts | General helper | /customers, /orders, /payment-agents, /products, /recycle-bin | app/payment-agents-ledger/page.tsx, app/suppliers/page.tsx, scripts/build-client-collection-views.js, scripts/build-client-payment-agent-clean.js, scripts/build_client_friendly_data_view.py, scripts/generate-api-data-map.mjs | /customers, /orders, /payment-agents, /products, /recycle-bin | helper | needs review |
| getReferenceRecordsFirebaseService | services/orderLifecycleService.ts | Data read or retrieval helper | /customers, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /orders, /payment-agents, /products, /recycle-bin | read | yes |
| getRecycleBinFirebaseService | services/orderLifecycleService.ts | Data read or retrieval helper | /customers, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /orders, /payment-agents, /products, /recycle-bin | read | yes |
| createRecycleEntry | services/orderLifecycleService.ts | Create/save data action | /customers, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /orders, /payment-agents, /products, /recycle-bin | create/save | yes |
| markRecycleEntryRestored | services/orderLifecycleService.ts | General helper | /customers, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /orders, /payment-agents, /products, /recycle-bin | helper | needs review |
| createReferenceSnapshotLabel | services/orderLifecycleService.ts | Create/save data action | /customers, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /orders, /payment-agents, /products, /recycle-bin | create/save | yes |
| logCustomerDeleteAudit | services/orderLifecycleService.ts | Delete/archive action | /customers, /orders, /payment-agents, /products, /recycle-bin | app/customers/page.tsx, same file | /customers, /orders, /payment-agents, /products, /recycle-bin | delete/archive | yes |
| orderUsesReference | services/orderLifecycleService.ts | General helper | /customers, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /orders, /payment-agents, /products, /recycle-bin | helper | needs review |
| isActiveOrder | services/orderLifecycleService.ts | General helper | /customers, /orders, /payment-agents, /products, /recycle-bin | same file | /customers, /orders, /payment-agents, /products, /recycle-bin | helper | needs review |
| getOrderNumberSeriesService | services/orderNumberSeriesService.ts | Data read or retrieval helper | /orders | app/orders/page.tsx, hooks/useOrderNumberSeries.ts | /orders | read | yes |
| normalizeOrderNumberError | services/orderNumberService.ts | Normalization/formatting helper | � | same file | � | normalization | no |
| ensureFinalOrderNumber | services/orderNumberService.ts | General helper | � | � | � | helper | no |
| peekNextOrderNumber | services/orderNumberService.ts | Data read or retrieval helper | � | hooks/useOrders.ts, services/contracts.ts, services/firebase/ordersFirebaseService.ts, services/mock/ordersMockService.ts, same file, services/ordersService.ts | � | read | yes |
| isMeaningfulLine | services/orderValidation.ts | General helper | /orders | same file | /orders | helper | needs review |
| getMeaningfulOrderLines | services/orderValidation.ts | Data read or retrieval helper | /orders | app/orders/page.tsx, same file | /orders | read | yes |
| hasAnyDraftContent | services/orderValidation.ts | Validation guard/helper | /orders | app/orders/page.tsx | /orders | validation | needs review |
| getOrdersService | services/ordersService.ts | Data read or retrieval helper | /dashboard, /orders, /customers, /payment-agents, /products, /suppliers | app/dashboard/page.tsx, app/orders/page.tsx, hooks/useOrders.ts, services/orderLifecycleService.ts, services/orderNumberService.ts | /dashboard, /orders, /customers, /payment-agents, /products, /suppliers | read | yes |
| clamp | services/paymentAgentDirectFinanceSync.ts | Calculation or totals logic | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | app/customers/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, services/firebase/paymentAgentsFirebaseService.ts, services/mock/paymentAgentsMockService.ts, same file, services/settlement/paymentAgentAccounting.ts | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | calculation | needs review |
| normalizeText | services/paymentAgentDirectFinanceSync.ts | Normalization/formatting helper | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | new_data/build_new_data_viewer.py, scripts/build-client-payment-agent-clean.js, same file, services/settlement/paymentAgentAccounting.ts | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | normalization | needs review |
| splitBelongsToAgent | services/paymentAgentDirectFinanceSync.ts | General helper | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | same file, services/settlement/paymentAgentAccounting.ts | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | helper | needs review |
| splitOrderPortionAmount | services/paymentAgentDirectFinanceSync.ts | Calculation or totals logic | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | app/orders/page.tsx, same file | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | calculation | needs review |
| splitUsedAmount | services/paymentAgentDirectFinanceSync.ts | Calculation or totals logic | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | app/orders/page.tsx, same file | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | calculation | needs review |
| isLivePaymentAgentOrder | services/paymentAgentDirectFinanceSync.ts | General helper | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | same file | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | helper | needs review |
| splitAssignedAmount | services/paymentAgentDirectFinanceSync.ts | Calculation or totals logic | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | same file | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | calculation | needs review |
| splitRemainingAmount | services/paymentAgentDirectFinanceSync.ts | Calculation or totals logic | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | � | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | calculation | needs review |
| calculatePaymentAgentLiveFinance | services/paymentAgentDirectFinanceSync.ts | Calculation or totals logic | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | app/orders/page.tsx, app/payment-agents/page.tsx, services/firebase/paymentAgentsFirebaseService.ts, same file | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | calculation | needs review |
| getPaymentAgentDirectOrderFacts | services/paymentAgentDirectFinanceSync.ts | Data read or retrieval helper | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | � | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | read | yes |
| computePaymentAgentDirectFinance | services/paymentAgentDirectFinanceSync.ts | Calculation or totals logic | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | services/mock/paymentAgentsMockService.ts | /orders, /payment-agents, /customers, /dashboard, /products, /recycle-bin | calculation | needs review |
| clampMoney | services/paymentAgentFinance.ts | Calculation or totals logic | � | app/payment-agents/page.tsx, same file | � | calculation | no |
| clampCount | services/paymentAgentFinance.ts | Calculation or totals logic | � | app/payment-agents/page.tsx, same file | � | calculation | no |
| getPaymentAgentDirectFinance | services/paymentAgentFinance.ts | Data read or retrieval helper | � | services/paymentAgentSelectors.ts | � | read | yes |
| getPaymentAgentFinanceSummary | services/paymentAgentSelectors.ts | Data read or retrieval helper | � | � | � | read | no |
| getPaymentAgentsService | services/paymentAgentsService.ts | Data read or retrieval helper | /orders, /customers, /dashboard, /payment-agents, /products, /recycle-bin | app/orders/page.tsx, hooks/usePaymentAgents.ts, services/orderLifecycleService.ts | /orders, /customers, /dashboard, /payment-agents, /products, /recycle-bin | read | yes |
| isHttpUrl | services/productCatalogSync.ts | General helper | /orders | same file | /orders | helper | needs review |
| isDataUrl | services/productCatalogSync.ts | General helper | /orders | same file | /orders | helper | needs review |
| createFallbackProductIdFromOrderLine | services/productCatalogSync.ts | Create/save data action | /orders | same file | /orders | create/save | yes |
| meaningfulLine | services/productCatalogSync.ts | General helper | /orders | app/orders/page.tsx, same file | /orders | helper | needs review |
| archiveProductsForRemovedOrderLines | services/productCatalogSync.ts | Delete/archive action | /orders | app/orders/page.tsx, same file | /orders | delete/archive | yes |
| archiveProductsForOrder | services/productCatalogSync.ts | Delete/archive action | /orders | app/orders/page.tsx | /orders | delete/archive | yes |
| getProductsService | services/productsService.ts | Data read or retrieval helper | /product-discovery, /products, /customers, /orders, /payment-agents, /recycle-bin | hooks/useProducts.ts, services/orderLifecycleService.ts, services/productCatalogSync.ts | /product-discovery, /products, /customers, /orders, /payment-agents, /recycle-bin | read | yes |
| isDashboardOrder | services/selectors.ts | General helper | /dashboard, /products | app/dashboard/page.tsx, same file | /dashboard, /products | helper | needs review |
| getDashboardIncludedStatuses | services/selectors.ts | Data read or retrieval helper | /dashboard, /products | � | /dashboard, /products | read | yes |
| getDashboardStats | services/selectors.ts | Data read or retrieval helper | /dashboard, /products | services/contracts.ts, same file | /dashboard, /products | read | yes |
| getDashboardRows | services/selectors.ts | Data read or retrieval helper | /dashboard, /products | services/contracts.ts, same file | /dashboard, /products | read | yes |
| getSupplierStats | services/selectors.ts | Data read or retrieval helper | /dashboard, /products | � | /dashboard, /products | read | yes |
| getPaymentAgentStats | services/selectors.ts | Data read or retrieval helper | /dashboard, /products | � | /dashboard, /products | read | yes |
| getCustomerStats | services/selectors.ts | Data read or retrieval helper | /dashboard, /products | � | /dashboard, /products | read | yes |
| getProductStats | services/selectors.ts | Data read or retrieval helper | /dashboard, /products | app/products/page.tsx | /dashboard, /products | read | yes |
| lineAmount | services/settlement/customerReceivableLedger.ts | Calculation or totals logic | /customers | scripts/build-client-collection-views.js, same file | /customers | calculation | needs review |
| getOrderCustomerReceivableAmount | services/settlement/customerReceivableLedger.ts | Data read or retrieval helper | /customers | app/customers/page.tsx, services/firebase/customerLedgerFirebaseService.ts, same file | /customers | read | yes |
| createCustomerReceivableHash | services/settlement/customerReceivableLedger.ts | Create/save data action | /customers | same file | /customers | create/save | yes |
| buildOrderReceivableEntry | services/settlement/customerReceivableLedger.ts | General helper | /customers | services/firebase/customerLedgerFirebaseService.ts | /customers | helper | needs review |
| buildOrderReceivableReversalEntry | services/settlement/customerReceivableLedger.ts | General helper | /customers | services/firebase/customerLedgerFirebaseService.ts | /customers | helper | needs review |
| buildCustomerPaymentEntry | services/settlement/customerReceivableLedger.ts | General helper | /customers | services/firebase/customersFirebaseService.ts | /customers | helper | needs review |
| getOrderCreditExclusionReason | services/settlement/orderCreditEligibility.ts | Update/edit data action | /orders, /payment-agents-ledger | same file, services/settlement/paymentAgentLedger.ts | /orders, /payment-agents-ledger | read | yes |
| isOrderEligibleForCreditSettlement | services/settlement/orderCreditEligibility.ts | Update/edit data action | /orders, /payment-agents-ledger | app/orders/page.tsx, services/firebase/paymentAgentsFirebaseService.ts, services/settlement/paymentAgentLedger.ts | /orders, /payment-agents-ledger | update/edit | yes |
| clamp | services/settlement/paymentAgentAccounting.ts | Calculation or totals logic | /payment-agents | app/customers/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, services/firebase/paymentAgentsFirebaseService.ts, services/mock/paymentAgentsMockService.ts, services/paymentAgentDirectFinanceSync.ts, same file | /payment-agents | calculation | needs review |
| entryTime | services/settlement/paymentAgentAccounting.ts | General helper | /payment-agents | same file | /payment-agents | helper | needs review |
| createdSortTime | services/settlement/paymentAgentAccounting.ts | Create/save data action | /payment-agents | same file | /payment-agents | create/save | yes |
| sortableTime | services/settlement/paymentAgentAccounting.ts | General helper | /payment-agents | same file | /payment-agents | helper | needs review |
| isEntryActive | services/settlement/paymentAgentAccounting.ts | General helper | /payment-agents | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, same file | /payment-agents | helper | needs review |
| buildOrderLinkedDeleteMetadata | services/settlement/paymentAgentAccounting.ts | Delete/archive action | /payment-agents | same file | /payment-agents | delete/archive | yes |
| pickLatestByKey | services/settlement/paymentAgentAccounting.ts | General helper | /payment-agents | same file | /payment-agents | helper | needs review |
| getOrderCustomerSummary | services/settlement/paymentAgentAccounting.ts | Data read or retrieval helper | /payment-agents | same file | /payment-agents | read | yes |
| warnAccounting | services/settlement/paymentAgentAccounting.ts | General helper | /payment-agents | same file | /payment-agents | helper | needs review |
| normalizeText | services/settlement/paymentAgentAccounting.ts | Normalization/formatting helper | /payment-agents | new_data/build_new_data_viewer.py, scripts/build-client-payment-agent-clean.js, services/paymentAgentDirectFinanceSync.ts, same file | /payment-agents | normalization | needs review |
| normalizeOrderStatus | services/settlement/paymentAgentAccounting.ts | Normalization/formatting helper | /payment-agents | same file | /payment-agents | normalization | needs review |
| isLiveAccountingOrder | services/settlement/paymentAgentAccounting.ts | General helper | /payment-agents | same file | /payment-agents | helper | needs review |
| splitBelongsToAgent | services/settlement/paymentAgentAccounting.ts | General helper | /payment-agents | services/paymentAgentDirectFinanceSync.ts, same file | /payment-agents | helper | needs review |
| isOrderMatchedToPaymentAgent | services/settlement/paymentAgentAccounting.ts | Mapping or conversion helper | /payment-agents | services/paymentAgentSelectors.ts, same file | /payment-agents | mapping/conversion | needs review |
| buildCanonicalRows | services/settlement/paymentAgentAccounting.ts | General helper | /payment-agents | same file | /payment-agents | helper | needs review |
| clamp | services/settlement/paymentAgentLedger.ts | Calculation or totals logic | /payment-agents-ledger | app/customers/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, services/firebase/paymentAgentsFirebaseService.ts, services/mock/paymentAgentsMockService.ts, services/paymentAgentDirectFinanceSync.ts, services/settlement/paymentAgentAccounting.ts | /payment-agents-ledger | calculation | needs review |
| getSplitSettlement | services/settlement/paymentAgentLedger.ts | Data read or retrieval helper | /payment-agents-ledger | same file | /payment-agents-ledger | read | yes |
| getSplitSettlementHash | services/settlement/paymentAgentLedger.ts | Data read or retrieval helper | /payment-agents-ledger | same file | /payment-agents-ledger | read | yes |
| recalculateAgentFromOpeningAndOrders | services/settlement/paymentAgentLedger.ts | Calculation or totals logic | /payment-agents-ledger | � | /payment-agents-ledger | calculation | needs review |
| applyOrderSettlementToAgent | services/settlement/paymentAgentLedger.ts | Calculation or totals logic | /payment-agents-ledger | � | /payment-agents-ledger | calculation | needs review |
| createSettlementHash | services/settlement/paymentAgentLedger.ts | Create/save data action | /payment-agents-ledger | � | /payment-agents-ledger | create/save | yes |
| buildOrderSplitSettlementEntry | services/settlement/paymentAgentLedger.ts | Calculation or totals logic | /payment-agents-ledger | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, services/firebase/paymentAgentsFirebaseService.ts, same file | /payment-agents-ledger | calculation | needs review |
| buildOrderSettlementEntry | services/settlement/paymentAgentLedger.ts | Calculation or totals logic | /payment-agents-ledger | � | /payment-agents-ledger | calculation | needs review |
| buildOrderSplitSettlementReversalEntry | services/settlement/paymentAgentLedger.ts | Calculation or totals logic | /payment-agents-ledger | services/firebase/paymentAgentsFirebaseService.ts, same file | /payment-agents-ledger | calculation | needs review |
| buildOrderSettlementReversalEntry | services/settlement/paymentAgentLedger.ts | Calculation or totals logic | /payment-agents-ledger | � | /payment-agents-ledger | calculation | needs review |
| orderSettlementExclusionReason | services/settlement/paymentAgentLedger.ts | Calculation or totals logic | /payment-agents-ledger | � | /payment-agents-ledger | calculation | needs review |
| safe | services/settlement/paymentAgentSettlement.ts | General helper | /orders | app/payment-agents/page.tsx, lib/numbers.ts, new_data/build_new_data_viewer.py, same file | /orders | helper | needs review |
| calculatePaymentAgentSettlement | services/settlement/paymentAgentSettlement.ts | Calculation or totals logic | /orders | app/orders/page.tsx | /orders | calculation | needs review |
| normalizeAmount | services/settlement/paymentAgentSplits.ts | Calculation or totals logic | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | same file | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | calculation | needs review |
| trimValue | services/settlement/paymentAgentSplits.ts | Normalization/formatting helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | same file | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | normalization | needs review |
| isVirtualLegacyPaymentAgentSplit | services/settlement/paymentAgentSplits.ts | General helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | app/payment-agents/page.tsx, services/firebase/paymentAgentsFirebaseService.ts, services/settlement/paymentAgentLedger.ts, same file | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | helper | needs review |
| getPaymentAgentSplitAgentId | services/settlement/paymentAgentSplits.ts | Data read or retrieval helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, services/firebase/paymentAgentsFirebaseService.ts, services/paymentAgentDirectFinanceSync.ts, services/settlement/paymentAgentAccounting.ts, services/settlement/paymentAgentLedger.ts, same file | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | read | yes |
| getOrderPaymentAgentSplitSettlementEntryId | services/settlement/paymentAgentSplits.ts | Data read or retrieval helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | app/payment-agents/page.tsx, services/firebase/paymentAgentsFirebaseService.ts, services/settlement/paymentAgentLedger.ts, same file | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | read | yes |
| getOrderPaymentAgentLedgerEntryIds | services/settlement/paymentAgentSplits.ts | Data read or retrieval helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | services/firebase/paymentAgentsFirebaseService.ts, services/orderLifecycleService.ts | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | read | yes |
| getOrderPaymentAgentLinkedAgentIds | services/settlement/paymentAgentSplits.ts | Data read or retrieval helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | app/orders/page.tsx, app/payment-agents/page.tsx, services/orderLifecycleService.ts, services/selectors.ts | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | read | yes |
| hasRealPaymentAgentSplits | services/settlement/paymentAgentSplits.ts | General helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | app/payment-agents/page.tsx, lib/orderDisplay.ts, services/firebase/paymentAgentsFirebaseService.ts, same file | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | helper | needs review |
| getOrderPaymentAgentSplits | services/settlement/paymentAgentSplits.ts | Data read or retrieval helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | app/orders/page.tsx, app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts, app/payment-agents/page.tsx, services/firebase/paymentAgentsFirebaseService.ts, services/orderValidation.ts, services/paymentAgentDirectFinanceSync.ts | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | read | yes |
| getPaymentAgentSplitTotal | services/settlement/paymentAgentSplits.ts | Data read or retrieval helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | same file | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | read | yes |
| validatePaymentAgentSplits | services/settlement/paymentAgentSplits.ts | Validation guard/helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | services/firebase/paymentAgentsFirebaseService.ts | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | validation | needs review |
| formatPaymentAgentSplitsDisplay | services/settlement/paymentAgentSplits.ts | Normalization/formatting helper | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | lib/orderDisplay.ts | /orders, /payment-agents, /payment-agents-ledger, /customers, /dashboard, /products | normalization | needs review |
| openStatementPdfPrint | services/statementPdf.ts | UI event or interaction handler | /payment-agents | app/payment-agents/page.tsx | /payment-agents | event-handler | yes |
| isSupplierSourceOrder | services/supplierSelectors.ts | General helper | /suppliers | app/suppliers/page.tsx | /suppliers | helper | needs review |
| norm | services/supplierSelectors.ts | General helper | /suppliers | same file | /suppliers | helper | needs review |
| key | services/supplierSelectors.ts | General helper | /suppliers | app/api/admin/firestore-snapshot/route.ts, app/customers/page.tsx, app/dashboard/page.tsx, app/orders/orderPageHelpers.ts, app/orders/page.tsx, app/payment-agents-ledger/page.tsx | /suppliers | helper | needs review |
| lineSupplier | services/supplierSelectors.ts | General helper | /suppliers | same file | /suppliers | helper | needs review |
| getWechatSupplierGroups | services/supplierSelectors.ts | Data read or retrieval helper | /suppliers | app/suppliers/page.tsx | /suppliers | read | yes |
| getUniqueSupplierGroups | services/supplierSelectors.ts | Data read or retrieval helper | /suppliers | app/suppliers/page.tsx | /suppliers | read | yes |

## 4. Before-and-After Summary

| Measure | Previous | Current |
| --- | --- | --- |
| Previous folder count | 48 | 51 |
| Previous file count | 305 | 320 |
| Previous function count | 596 | 847 |

### Functions Removed or Retired Since Previous Inventory
- buildTreeFromSnapshot@@components/dev/ApiDataMapDbView.tsx
- filterNodesByQuery@@components/dev/ApiDataMapDbView.tsx
- truncate@@components/dev/ApiDataMapDbView.tsx
- PipelineTable@@components/dev/ApiDataMapSimulator.tsx
- VerticalPipelineCard@@components/dev/ApiDataMapSimulator.tsx
- filterPipelines@@components/dev/ApiDataMapSimulator.tsx
- buildSimulatorViewModel@@lib/dev/apiDataMap/simulator.ts
- buildSupportAdjacency@@lib/dev/apiDataMap/simulator.ts
- dedupeSteps@@lib/dev/apiDataMap/simulator.ts
- findNearestNode@@lib/dev/apiDataMap/simulator.ts
- findNearestTrigger@@lib/dev/apiDataMap/simulator.ts
- formatFunctionLabel@@lib/dev/apiDataMap/simulator.ts
- isMeaningfulTriggerLabel@@lib/dev/apiDataMap/simulator.ts
- parseCollectionFromPath@@lib/dev/apiDataMap/simulator.ts
- prettifyRouteLabel@@lib/dev/apiDataMap/simulator.ts
- triggerPriority@@lib/dev/apiDataMap/simulator.ts
- build_dataframes@@scripts/build_amount_audit_report.py
- build_html@@scripts/build_amount_audit_report.py
- compact_json@@scripts/build_amount_audit_report.py
- df_to_searchable_table@@scripts/build_amount_audit_report.py
- find_nearest_context@@scripts/build_amount_audit_report.py
- format_cell_value@@scripts/build_amount_audit_report.py
- infer_schema_section@@scripts/build_amount_audit_report.py
- is_numeric_value@@scripts/build_amount_audit_report.py
- main@@scripts/build_amount_audit_report.py
- parse_raw_json@@scripts/build_amount_audit_report.py
- walk@@scripts/build_amount_audit_report.py
- main@@scripts/build_client_friendly_data_view.py
- main@@scripts/build_legacy_ui_csv_snapshot.py
- runDevReset@@services/devResetService.ts
- collectionPath@@services/firebase/devResetFirebaseService.ts
- deleteBusinessCollection@@services/firebase/devResetFirebaseService.ts
- deleteEverythingForBusiness@@services/firebase/devResetFirebaseService.ts
- requireDb@@services/firebase/devResetFirebaseService.ts

### Files Removed or Retired Since Previous Inventory
- lib/dev/apiDataMap/generatedData.ts
- lib/dev/apiDataMap/simulator.ts
- services/devResetService.ts
- services/firebase/devResetFirebaseService.ts

### Functions Still Outside the Target Scope

| Function | File | Category | Necessary | Related UI/Route |
| --- | --- | --- | --- | --- |
| formatFilenameDate | app/api/admin/firestore-snapshot/route.ts | normalization | needs review | /api/admin/firestore-snapshot |
| buildFirestoreRestBase | app/api/admin/firestore-snapshot/route.ts | report/export/audit | needs review | /api/admin/firestore-snapshot |
| extractDocumentPath | app/api/admin/firestore-snapshot/route.ts | report/export/audit | needs review | /api/admin/firestore-snapshot |
| exportKnownBusinessSnapshotWithToken | app/api/admin/firestore-snapshot/route.ts | report/export/audit | needs review | /api/admin/firestore-snapshot |
| subcollections | app/api/admin/firestore-snapshot/route.ts | report/export/audit | needs review | /api/admin/firestore-snapshot |
| POST | app/api/admin/firestore-snapshot/route.ts | report/export/audit | needs review | /api/admin/firestore-snapshot |
| GET | app/api/app-update/route.ts | helper | needs review | /api/app-update |
| today | app/orders/orderPageHelpers.ts | helper | needs review | /orders |
| normalizeOrderLineSortOrder | app/orders/orderPageHelpers.ts | normalization | needs review | /orders |
| normalizePaymentAgentValue | app/orders/orderPageHelpers.ts | normalization | needs review | /orders |
| countOrderLinesWithLoadingDate | app/orders/orderPageHelpers.ts | helper | needs review | /orders |
| derivePersistedOrderLoadingDate | app/orders/orderPageHelpers.ts | helper | needs review | /orders |
| normalizeSearchText | app/orders/orderPageHelpers.ts | normalization | needs review | /orders |
| matchesSearchQuery | app/orders/orderPageHelpers.ts | helper | needs review | /orders |
| normalizePaymentSplitAmount | app/orders/orderPageHelpers.ts | calculation | needs review | /orders |
| normalizePaymentEventAmount | app/orders/orderPageHelpers.ts | calculation | needs review | /orders |
| calculateOrderAgentPaidTotal | app/orders/orderPageHelpers.ts | calculation | needs review | /orders |
| calculateOrderRemainingPayable | app/orders/orderPageHelpers.ts | calculation | needs review | /orders |
| isPaymentAgentSplitEmpty | app/orders/orderPageHelpers.ts | helper | needs review | /orders |
| isPaymentAgentPaymentEventEmpty | app/orders/orderPageHelpers.ts | helper | needs review | /orders |
| normalizeEditableOrderNumber | app/orders/orderPageHelpers.ts | normalization | needs review | /orders |
| asString | app/payment-agents-ledger/paymentAgentsLedgerData.ts | helper | needs review | /payment-agents-ledger |
| asOptionalString | app/payment-agents-ledger/paymentAgentsLedgerData.ts | helper | needs review | /payment-agents-ledger |
| asNumber | app/payment-agents-ledger/paymentAgentsLedgerData.ts | normalization | needs review | /payment-agents-ledger |
| asBoolean | app/payment-agents-ledger/paymentAgentsLedgerData.ts | helper | needs review | /payment-agents-ledger |
| asIsoString | app/payment-agents-ledger/paymentAgentsLedgerData.ts | helper | needs review | /payment-agents-ledger |
| roundMoney | app/payment-agents-ledger/paymentAgentsLedgerMath.ts | helper | needs review | /payment-agents-ledger |
| sortRows | app/payment-agents-ledger/paymentAgentsLedgerMath.ts | helper | needs review | /payment-agents-ledger |
| computePaymentAgentsLedger | app/payment-agents-ledger/paymentAgentsLedgerMath.ts | calculation | needs review | /payment-agents-ledger |
| clamp | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | calculation | needs review | /payment-agents-ledger |
| toCanonicalSettlementSnapshot | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | calculation | needs review | /payment-agents-ledger |
| isEntryActive | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | helper | needs review | /payment-agents-ledger |
| buildAgentDirectory | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | helper | needs review | /payment-agents-ledger |
| buildPaymentAgentsLedgerParityReport | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | calculation | needs review | /payment-agents-ledger |
| applyPaymentAgentsLedgerRepair | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | calculation | needs review | /payment-agents-ledger |
| writeCanonicalSettlement | app/payment-agents-ledger/paymentAgentsLedgerReconciliation.ts | calculation | needs review | /payment-agents-ledger |
| parseArgs | export-client-raw-orders-payment-agents.js | normalization | no | � |
| normalizePathPart | export-client-raw-orders-payment-agents.js | normalization | no | � |
| ensureDir | export-client-raw-orders-payment-agents.js | report/export/audit | no | � |
| serializeFirestoreValue | export-client-raw-orders-payment-agents.js | mapping/conversion | no | � |
| exportCollection | export-client-raw-orders-payment-agents.js | report/export/audit | no | � |
| main | export-client-raw-orders-payment-agents.js | report/export/audit | no | � |
| toVersionLabel | lib/appUpdateManifest.ts | helper | needs review | /api/app-update |
| cn | lib/cn.ts | helper | needs review | /orders, /product-discovery, /dashboard, /api-data-map, /payment-agents, /customers |
| formatAmount | lib/data.ts | calculation | needs review | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /products |
| formatDate | lib/data.ts | normalization | needs review | /customers, /dashboard, /orders, /payment-agents-ledger, /payment-agents, /products |
| formatIndianDate | lib/dateFormat.ts | normalization | needs review | /orders, /payment-agents, /product-discovery, /recycle-bin, /customers, /dashboard |
| formatIndianDateTime | lib/dateFormat.ts | normalization | needs review | /orders, /payment-agents, /product-discovery, /recycle-bin, /customers, /dashboard |
| parsePrivateKey | lib/firebase/admin.ts | normalization | needs review | /api/admin/firestore-snapshot |
| isFirebaseConfigured | lib/firebase/client.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard |
| requireFirebaseBusinessId | lib/firebase/client.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map, /settings, /customers, /dashboard |
| normalizeValue | lib/firebase/noopWrite.ts | normalization | no | � |
| areBusinessValuesEqual | lib/firebase/noopWrite.ts | helper | no | � |
| businessPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| settingsPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| settingsDocPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| productsPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| productPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| customersPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| customerPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| suppliersPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| supplierPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| paymentAgentsPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| paymentAgentPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| ordersPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| orderPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| orderNumberSeriesPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| orderNumberSeriesDocPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| paymentAgentLedgerPath | lib/firebase/paths.ts | calculation | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| paymentAgentLedgerEntryPath | lib/firebase/paths.ts | calculation | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| customerLedgerPath | lib/firebase/paths.ts | calculation | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| customerLedgerEntryPath | lib/firebase/paths.ts | calculation | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| referenceRecordsPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| referenceRecordPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| recycleBinPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| recycleBinEntryPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| orderNumberCounterPath | lib/firebase/paths.ts | helper | needs review | /api/admin/firestore-snapshot, /payment-agents-ledger, /api-data-map |
| noop | lib/logger.ts | helper | needs review | /dashboard, /orders, /payment-agents, /products, /suppliers, /product-discovery |
| toNumber | lib/numbers.ts | helper | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| toSafeNumber | lib/numbers.ts | helper | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| roundNumber | lib/numbers.ts | helper | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| multiplyNumbers | lib/numbers.ts | helper | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| formatDisplayNumber | lib/numbers.ts | normalization | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| roundTotalAmount | lib/numbers.ts | calculation | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| formatRate | lib/numbers.ts | normalization | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| formatTotalAmount | lib/numbers.ts | calculation | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| floorMoney | lib/numbers.ts | helper | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| formatMoney | lib/numbers.ts | normalization | needs review | /customers, /orders, /product-discovery, /products, /suppliers, /dashboard |
| normalizeValue | lib/orderDisplay.ts | normalization | needs review | /customers, /dashboard, /orders, /products, /payment-agents |
| isPaymentAgentActive | lib/orderDisplay.ts | helper | needs review | /customers, /dashboard, /orders, /products, /payment-agents |
| warnPaymentAgentResolution | lib/orderDisplay.ts | helper | needs review | /customers, /dashboard, /orders, /products, /payment-agents |
| raw | lib/orderLineDetails.ts | helper | needs review | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin |
| clean | lib/orderLineDetails.ts | helper | needs review | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin |
| joinLineDetails | lib/orderLineDetails.ts | helper | needs review | /customers, /orders, /products, /dashboard, /payment-agents, /recycle-bin |
| normalizeSeriesLabel | lib/orderNumberSeries.ts | normalization | needs review | /orders |
| buildSeriesPrefix | lib/orderNumberSeries.ts | helper | needs review | /orders |
| makeOrderNumberSeriesId | lib/orderNumberSeries.ts | helper | needs review | /orders |
| parseOrderNumber | lib/orderNumberSeries.ts | normalization | needs review | /orders |
| formatSeriesOrderNumber | lib/orderNumberSeries.ts | normalization | needs review | /orders |
| orderNumberExists | lib/orderNumberSeries.ts | helper | needs review | /orders |
| deriveOrderSeriesFields | lib/orderNumberSeries.ts | helper | needs review | /orders |
| backfillSeriesFromOrders | lib/orderNumberSeries.ts | helper | needs review | /orders |
| mergeOrderSeries | lib/orderNumberSeries.ts | helper | needs review | /orders |
| nowMs | lib/perfDebug.ts | debug/dev | needs review | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers |
| currentAction | lib/perfDebug.ts | debug/dev | needs review | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers |
| summarizeEntries | lib/perfDebug.ts | calculation | needs review | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers |
| recordEntry | lib/perfDebug.ts | debug/dev | needs review | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers |
| isPerfDebugEnabled | lib/perfDebug.ts | debug/dev | needs review | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers |
| recordPerfEvent | lib/perfDebug.ts | debug/dev | needs review | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers |
| recordPerfNoopWrite | lib/perfDebug.ts | debug/dev | needs review | /customers, /orders, /payment-agents, /products, /dashboard, /suppliers |
| ordersDataSourceSelection | lib/runtimeConfig.ts | helper | needs review | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers |
| customersDataSourceSelection | lib/runtimeConfig.ts | helper | needs review | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers |
| paymentAgentsDataSourceSelection | lib/runtimeConfig.ts | helper | needs review | /customers, /dashboard, /orders, /payment-agents, /products, /suppliers |
| StoreProvider | lib/store.tsx | helper | needs review | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products |
| useStore | lib/store.tsx | helper | needs review | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products |
| lineTotalPcs | lib/types.ts | calculation | needs review | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products |
| lineTotalRmb | lib/types.ts | calculation | needs review | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products |
| orderLinesTotal | lib/types.ts | calculation | needs review | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products |
| orderShippingPrice | lib/types.ts | helper | needs review | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products |
| orderTotal | lib/types.ts | calculation | needs review | /customers, /dashboard, /orders, /payment-agents, /product-discovery, /products |
| sanitizeUserFacingText | lib/userFacingText.ts | helper | needs review | /recycle-bin |
| normalizeText | new_data/build_new_data_viewer.py | normalization | no | � |
| escapeHtml | new_data/build_new_data_viewer.py | normalization | no | � |
| formatMoney | new_data/build_new_data_viewer.py | normalization | no | � |
| formatCount | new_data/build_new_data_viewer.py | normalization | no | � |
| formatDate | new_data/build_new_data_viewer.py | normalization | no | � |
| formatSigned | new_data/build_new_data_viewer.py | normalization | no | � |
| parseJsonBlock | new_data/build_new_data_viewer.py | normalization | no | � |
| deriveOrderCategory | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| sortRows | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| normalizeStaticUiGlyphs | new_data/build_new_data_viewer.py | normalization | no | � |
| ensureArray | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| buildIndexes | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| hydrateDatasets | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderTabs | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderGlobalSummary | new_data/build_new_data_viewer.py | calculation | no | � |
| renderContextPicker | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderToolbar | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderCategoryBar | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderLoadingPill | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderOrderRows | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderPaymentAgentRows | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderSimpleCollection | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| detailCardsFor | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderFieldTable | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderJsonBlocks | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderOrderPreview | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderPaymentAgentPreview | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderDetail | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| renderList | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| render | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| init | new_data/build_new_data_viewer.py | report/export/audit | no | � |
| parseCsv | scripts/build-client-collection-views.js | normalization | no | � |
| csvEscape | scripts/build-client-collection-views.js | normalization | no | � |
| writeCsv | scripts/build-client-collection-views.js | report/export/audit | no | � |
| safeJsonParse | scripts/build-client-collection-views.js | normalization | no | � |
| text | scripts/build-client-collection-views.js | report/export/audit | no | � |
| numberValue | scripts/build-client-collection-views.js | report/export/audit | no | � |
| toBoolean | scripts/build-client-collection-views.js | normalization | no | � |
| unique | scripts/build-client-collection-views.js | report/export/audit | no | � |
| formatDateValue | scripts/build-client-collection-views.js | normalization | no | � |
| sum | scripts/build-client-collection-views.js | calculation | no | � |
| buildProductKey | scripts/build-client-collection-views.js | report/export/audit | no | � |
| normalizeLine | scripts/build-client-collection-views.js | normalization | no | � |
| sortByOrderDate | scripts/build-client-collection-views.js | report/export/audit | no | � |
| main | scripts/build-client-collection-views.js | report/export/audit | no | � |
| text | scripts/build-client-payment-agent-clean.js | report/export/audit | no | � |
| toNumber | scripts/build-client-payment-agent-clean.js | report/export/audit | no | � |
| normalizeText | scripts/build-client-payment-agent-clean.js | normalization | no | � |
| serializeCell | scripts/build-client-payment-agent-clean.js | mapping/conversion | no | � |
| csvEscape | scripts/build-client-payment-agent-clean.js | normalization | no | � |
| toCsv | scripts/build-client-payment-agent-clean.js | mapping/conversion | no | � |
| unique | scripts/build-client-payment-agent-clean.js | report/export/audit | no | � |
| pushDescriptor | scripts/build-client-payment-agent-clean.js | report/export/audit | no | � |
| isLiveOrder | scripts/build-client-payment-agent-clean.js | report/export/audit | no | � |
| sortByDateThenOrder | scripts/build-client-payment-agent-clean.js | report/export/audit | no | � |
| buildRows | scripts/build-client-payment-agent-clean.js | report/export/audit | no | � |
| pushMapRow | scripts/build-client-payment-agent-clean.js | mapping/conversion | no | � |
| main | scripts/build-client-payment-agent-clean.js | report/export/audit | no | � |
| escapeForInlineScript | scripts/build-client-transformed-collections-standalone.js | normalization | no | � |
| escapeForInlineScript | scripts/build-confirmed-orders-standalone.js | normalization | no | � |
| escapeForInlineScript | scripts/build-standalone-client-html.js | normalization | no | � |
| filterTable | scripts/build_amount_audit_report.py | report/export/audit | no | � |
| applySearch | scripts/build_client_friendly_data_view.py | report/export/audit | no | � |
| esc | scripts/build_legacy_ui_csv_snapshot.py | report/export/audit | no | � |
| formatNumber | scripts/build_legacy_ui_csv_snapshot.py | normalization | no | � |
| renderOrders | scripts/build_legacy_ui_csv_snapshot.py | report/export/audit | no | � |
| renderAgents | scripts/build_legacy_ui_csv_snapshot.py | report/export/audit | no | � |
| renderAgentModal | scripts/build_legacy_ui_csv_snapshot.py | report/export/audit | no | � |
| orderSearchText | scripts/build_orders_visualizer.py | report/export/audit | no | � |
| filterSection | scripts/build_orders_visualizer.py | report/export/audit | no | � |
| applySearch | scripts/build_orders_visualizer.py | report/export/audit | no | � |
| ensureDir | scripts/export-client-data.mjs | report/export/audit | no | � |
| safeSlug | scripts/export-client-data.mjs | report/export/audit | no | � |
| serializeValue | scripts/export-client-data.mjs | mapping/conversion | no | � |
| flattenForCsv | scripts/export-client-data.mjs | mapping/conversion | no | � |
| csvEscape | scripts/export-client-data.mjs | normalization | no | � |
| toCsv | scripts/export-client-data.mjs | mapping/conversion | no | � |
| log | scripts/export-client-data.mjs | report/export/audit | no | � |
| exportBusiness | scripts/export-client-data.mjs | report/export/audit | no | � |
| main | scripts/export-client-data.mjs | report/export/audit | no | � |
| flattenValue | scripts/export-client-raw-json-to-csv.js | mapping/conversion | no | � |
| buildCsvRows | scripts/export-client-raw-json-to-csv.js | report/export/audit | no | � |
| csvEscape | scripts/export-client-raw-json-to-csv.js | normalization | no | � |
| writeCsv | scripts/export-client-raw-json-to-csv.js | report/export/audit | no | � |
| main | scripts/export-client-raw-json-to-csv.js | report/export/audit | no | � |
| toPosix | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| walk | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| pageRouteFromFile | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| classifyFile | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| moduleFromPath | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| findMatchingBrace | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| extractFieldsFromObjectLiteral | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| stripExtension | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| parseImports | scripts/generate-api-data-map.mjs | normalization | no | � |
| parseFunctions | scripts/generate-api-data-map.mjs | normalization | no | � |
| unique | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| normalizeTriggerText | scripts/generate-api-data-map.mjs | normalization | no | � |
| parseTriggerRecords | scripts/generate-api-data-map.mjs | normalization | no | � |
| findEnclosingFunction | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| extractObjectLiteralSnippet | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| directObjectFields | scripts/generate-api-data-map.mjs | report/export/audit | no | � |
| send | scripts/serve-client-data.js | report/export/audit | no | � |
| safeResolve | scripts/serve-client-data.js | report/export/audit | no | � |
| send | scripts/serve-client-html.js | report/export/audit | no | � |
| normalizeCustomerName | services/customers/customerIdentity.ts | normalization | needs review | /orders, /dashboard, /payment-agents, /products, /suppliers |
| buildCustomerSummaryFromLedger | services/customers/customerLedgerSummary.ts | calculation | no | � |
| findCustomerByTypedName | services/customers/customerResolution.ts | helper | needs review | /dashboard, /orders, /payment-agents, /products, /suppliers |
| applyTypedCustomerToLine | services/customers/customerResolution.ts | helper | needs review | /dashboard, /orders, /payment-agents, /products, /suppliers |
| requireDb | services/firebase/customerLedgerFirebaseService.ts | helper | no | � |
| businessId | services/firebase/customerLedgerFirebaseService.ts | helper | no | � |
| makeId | services/firebase/customersFirebaseService.ts | helper | no | � |
| businessId | services/firebase/customersFirebaseService.ts | helper | no | � |
| requireDb | services/firebase/customersFirebaseService.ts | helper | no | � |
| requireDb | services/firebase/orderNumberSeriesFirebaseService.ts | helper | no | � |
| normalizeSeriesDoc | services/firebase/orderNumberSeriesFirebaseService.ts | normalization | no | � |
| makeId | services/firebase/ordersFirebaseService.ts | helper | no | � |
| requireDb | services/firebase/ordersFirebaseService.ts | helper | no | � |
| businessId | services/firebase/ordersFirebaseService.ts | helper | no | � |
| parseOrderNo | services/firebase/ordersFirebaseService.ts | normalization | no | � |
| requireDb | services/firebase/paymentAgentLedgerFirebaseService.ts | helper | no | � |
| makeId | services/firebase/paymentAgentsFirebaseService.ts | helper | no | � |
| requireDb | services/firebase/paymentAgentsFirebaseService.ts | helper | no | � |
| clamp | services/firebase/paymentAgentsFirebaseService.ts | calculation | no | � |
| isActiveSettlementEntry | services/firebase/paymentAgentsFirebaseService.ts | calculation | no | � |
| isLiveRepairOrder | services/firebase/paymentAgentsFirebaseService.ts | helper | no | � |
| calculateOrderAgentPaidTotal | services/firebase/paymentAgentsFirebaseService.ts | calculation | no | � |
| calculateOrderRemainingPayable | services/firebase/paymentAgentsFirebaseService.ts | calculation | no | � |
| isEquivalentActiveSettlementEntry | services/firebase/paymentAgentsFirebaseService.ts | calculation | no | � |
| splitRemainingPayableAmount | services/firebase/paymentAgentsFirebaseService.ts | calculation | no | � |

## 5. Target Scope Comparison

Target scope:

- full UI remains
- read data
- save/create data
- edit/update data
- delete/archive only where UI uses it
- authentication and app startup
- image upload/display

Everything else is marked as:

- required by UI
- removable
- already retired
- needs review

| Category | Current Count | Target Count | Possible Further Reduction |
| --- | --- | --- | --- |
| UI/render | 345 | Keep full UI | 0 |
| Read/write CRUD | 258 | Keep direct CRUD | 0 |
| Auth/startup/image | 68 | Keep | 0 |
| Calculation | 123 | Near zero outside UI-critical paths | 44 |
| Validation | 2 | Near zero outside direct save guards | 2 |
| Normalization | 96 | Near zero outside required IO mapping | 26 |
| Mapping/conversion | 16 | Only required IO mappers | 1 |
| Report/export/audit/debug | 234 | Zero in runtime; reference-only elsewhere | 18 |

## 6. Validation

- `npm run build`: Passed
- `npm run check:type`: Passed
