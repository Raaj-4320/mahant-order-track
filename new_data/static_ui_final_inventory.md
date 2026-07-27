# Static UI Final Inventory

Generated: 2026-07-25T17:55:44.319Z

## 1. Repository Summary

| Metric | Count |
| --- | --- |
| total folders | 30 |
| total files | 175 |
| active application folders | 21 |
| active application files | 33 |

## 2. Folder Inventory

| path | purpose | active or reference only | safe to remove |
| --- | --- | --- | --- |
| .agents | Empty/retired helper folder | reference only | yes |
| .claude | Editor/assistant metadata | reference only | review |
| app | Next.js static route entrypoints | active | no |
| app/api-data-map | Static route folder | active | no |
| app/customers | Static route folder | active | no |
| app/dashboard | Static route folder | active | no |
| app/login | Static route folder | active | no |
| app/orders | Static route folder | active | no |
| app/payment-agents | Static route folder | active | no |
| app/payment-agents-ledger | Static route folder | active | no |
| app/payment-agents-v2 | Static route folder | active | no |
| app/product-discovery | Static route folder | active | no |
| app/products | Static route folder | active | no |
| app/recycle-bin | Static route folder | active | no |
| app/settings | Static route folder | active | no |
| app/suppliers | Static route folder | active | no |
| client-data | Reference client export/viewer files | reference only | review |
| components | Shared UI component root | active | no |
| components/auth | UI-only app shell wrapper and local visibility context | active | no |
| components/prototype | Static prototype page components and local display helpers | active | no |
| components/ui | Reusable UI controls | active | no |
| data | Reference analysis files and notebooks | reference only | review |
| data/.ipynb_checkpoints | Notebook checkpoint artifacts | reference only | yes |
| docs | Historical documentation and migration notes | reference only | review |
| keys | Reference PDFs/credential-area artifacts, not active app source | reference only | review |
| lib | Minimal UI helper library | active | no |
| new_data | Prototype data, generated reports, and audit artifacts | reference only | review |
| new_data/safe-before-update-files | Reference backup data files | reference only | review |
| public | Static public assets | active | no |
| public/canonical-static | Reference static CSV assets | active | no |

## 3. File Inventory

| path | purpose | active or reference only | imported by | safe to remove |
| --- | --- | --- | --- | --- |
| .claude/launch.json | Needs review | reference only | - | review |
| .gitignore | Git ignore configuration | active | - | no |
| .tmp-pa-ledger-audit.json | Needs review | reference only | - | review |
| app/api-data-map/page.tsx | Static route page for /api-data-map | active | - | no |
| app/customers/page.tsx | Static route page for /customers | active | - | no |
| app/dashboard/page.tsx | Static route page for /dashboard | active | - | no |
| app/globals.css | Needs review | reference only | - | review |
| app/layout.tsx | Global app layout and static shell provider wiring | active | - | no |
| app/loading.tsx | Static loading screen | active | - | no |
| app/login/page.tsx | Static route page for /login | active | - | no |
| app/orders/page.tsx | Static route page for /orders | active | - | no |
| app/page.tsx | Static route page for / | active | - | no |
| app/payment-agents/page.tsx | Static route page for /payment-agents | active | - | no |
| app/payment-agents-ledger/page.tsx | Static route page for /payment-agents-ledger | active | - | no |
| app/payment-agents-v2/page.tsx | Static route page for /payment-agents-v2 | active | - | no |
| app/product-discovery/page.tsx | Static route page for /product-discovery | active | - | no |
| app/products/page.tsx | Static route page for /products | active | - | no |
| app/recycle-bin/page.tsx | Static route page for /recycle-bin | active | - | no |
| app/settings/page.tsx | Static route page for /settings | active | - | no |
| app/suppliers/page.tsx | Static route page for /suppliers | active | - | no |
| client-data/all_agents_ledger_final_file.csv | Reference client export artifact | reference only | - | review |
| client-data/client_payment_cleaning_report.json | Reference client export artifact | reference only | - | review |
| client-data/orders_raw_export.csv | Reference client export artifact | reference only | - | review |
| client-data/orders_raw_export.json | Reference client export artifact | reference only | - | review |
| client-data/payment_agents_raw_export.csv | Reference client export artifact | reference only | - | review |
| client-data/payment_agents_raw_export.json | Reference client export artifact | reference only | - | review |
| client-data/payment_agent_clean.csv | Reference client export artifact | reference only | - | review |
| client-data/payment_agent_clean_data.js | Reference client export artifact | reference only | - | review |
| client-data/transformed_collection_manifest.json | Reference client export artifact | reference only | - | review |
| client-data/transformed_customers.csv | Reference client export artifact | reference only | - | review |
| client-data/transformed_orders.csv | Reference client export artifact | reference only | - | review |
| client-data/transformed_payment_agents.csv | Reference client export artifact | reference only | - | review |
| client-data/transformed_products.csv | Reference client export artifact | reference only | - | review |
| components/auth/AppAuthShell.tsx | UI-only shell context/wrapper | active | app/layout.tsx | no |
| components/auth/DashboardVisibilityContext.tsx | UI-only shell context/wrapper | active | components/auth/AppAuthShell.tsx | no |
| components/PageShell.tsx | Shared layout/navigation UI | active | components/prototype/PrototypeCustomersPage.tsx<br>components/prototype/PrototypeDashboardPage.tsx<br>components/prototype/PrototypeOrdersPage.tsx<br>components/prototype/PrototypePaymentAgentsPage.tsx<br>components/prototype/PrototypeProductsPage.tsx<br>components/prototype/PrototypeSimplePage.tsx | no |
| components/prototype/PrototypeCustomersPage.tsx | Static prototype UI component or local display helper | active | app/customers/page.tsx | no |
| components/prototype/PrototypeDashboardPage.tsx | Static prototype UI component or local display helper | active | app/dashboard/page.tsx | no |
| components/prototype/PrototypeOrdersPage.tsx | Static prototype UI component or local display helper | active | app/orders/page.tsx | no |
| components/prototype/PrototypePaymentAgentsPage.tsx | Static prototype UI component or local display helper | active | app/payment-agents/page.tsx | no |
| components/prototype/PrototypeProductsPage.tsx | Static prototype UI component or local display helper | active | app/products/page.tsx | no |
| components/prototype/PrototypeSimplePage.tsx | Static prototype UI component or local display helper | active | app/api-data-map/page.tsx<br>app/login/page.tsx<br>app/payment-agents-ledger/page.tsx<br>app/payment-agents-v2/page.tsx<br>app/product-discovery/page.tsx<br>app/recycle-bin/page.tsx<br>app/settings/page.tsx<br>app/suppliers/page.tsx | no |
| components/prototype/staticData.ts | Static prototype UI component or local display helper | active | components/prototype/PrototypeCustomersPage.tsx<br>components/prototype/PrototypeDashboardPage.tsx<br>components/prototype/PrototypeOrdersPage.tsx<br>components/prototype/PrototypePaymentAgentsPage.tsx<br>components/prototype/PrototypeProductsPage.tsx | no |
| components/Sidebar.tsx | Shared layout/navigation UI | active | components/auth/AppAuthShell.tsx | no |
| components/ThemeProvider.tsx | Shared layout/navigation UI | active | app/layout.tsx<br>components/TopBar.tsx | no |
| components/TopBar.tsx | Shared layout/navigation UI | active | components/PageShell.tsx | no |
| components/ui/Button.tsx | Reusable UI primitive | active | components/prototype/PrototypeCustomersPage.tsx<br>components/prototype/PrototypeDashboardPage.tsx<br>components/prototype/PrototypeOrdersPage.tsx<br>components/prototype/PrototypePaymentAgentsPage.tsx<br>components/prototype/PrototypeProductsPage.tsx<br>components/prototype/PrototypeSimplePage.tsx | no |
| components/ui/Input.tsx | Reusable UI primitive | active | components/prototype/PrototypeCustomersPage.tsx<br>components/prototype/PrototypeDashboardPage.tsx<br>components/prototype/PrototypeOrdersPage.tsx<br>components/prototype/PrototypePaymentAgentsPage.tsx<br>components/prototype/PrototypeProductsPage.tsx | no |
| components/ui/Select.tsx | Reusable UI primitive | active | components/prototype/PrototypeOrdersPage.tsx<br>components/prototype/PrototypeProductsPage.tsx | no |
| data/.ipynb_checkpoints/debug-payment-agent-checkpoint.html | Reference analysis artifact | reference only | - | yes |
| data/.ipynb_checkpoints/payment_agent_clean-checkpoint.html | Reference analysis artifact | reference only | - | yes |
| data/.ipynb_checkpoints/payment_agent_csv_cleanup-checkpoint.ipynb | Reference analysis artifact | reference only | - | yes |
| data/.ipynb_checkpoints/Untitled-checkpoint.ipynb | Reference analysis artifact | reference only | - | yes |
| data/amount_audit.html | Reference analysis artifact | reference only | - | review |
| data/amount_fields_df.json | Reference analysis artifact | reference only | - | review |
| data/client-friendly-data-view.html | Reference analysis artifact | reference only | - | review |
| data/customers-mahant-2026-07-22-17-43.csv | Reference analysis artifact | reference only | - | review |
| data/debug-payment-agent.html | Reference analysis artifact | reference only | - | review |
| data/full_recursive_firestorish_search_report.json | Reference analysis artifact | reference only | - | review |
| data/full_recursive_firestorish_search_report_original_only.json | Reference analysis artifact | reference only | - | review |
| data/legacy-ui-csv-snapshot.html | Reference analysis artifact | reference only | - | review |
| data/orders-csv-viewer-data.js | Reference analysis artifact | reference only | - | review |
| data/orders-csv-viewer.html | Reference analysis artifact | reference only | - | review |
| data/orders-mahant-2026-07-22-17-42.csv | Reference analysis artifact | reference only | - | review |
| data/orders_clean.csv | Reference analysis artifact | reference only | - | review |
| data/orders_lines.csv | Reference analysis artifact | reference only | - | review |
| data/orders_lines.json | Reference analysis artifact | reference only | - | review |
| data/order_payment_schema_df.json | Reference analysis artifact | reference only | - | review |
| data/paymentAgents-mahant-2026-07-22-17-43.csv | Reference analysis artifact | reference only | - | review |
| data/payment_agent_clean.csv | Reference analysis artifact | reference only | - | review |
| data/payment_agent_clean_data.js | Reference analysis artifact | reference only | - | review |
| data/payment_agent_csv_cleanup.ipynb | Reference analysis artifact | reference only | - | review |
| data/payment_agent_outlier_comparison.csv | Reference analysis artifact | reference only | - | review |
| data/payment_agent_outlier_comparison.json | Reference analysis artifact | reference only | - | review |
| data/payment_workflow_analysis.csv | Reference analysis artifact | reference only | - | review |
| data/payment_workflow_analysis.json | Reference analysis artifact | reference only | - | review |
| data/payment_workflow_summary.md | Reference analysis artifact | reference only | - | review |
| data/removed_empty_columns.csv | Reference analysis artifact | reference only | - | review |
| data/simple-payment-agent-view.html | Reference analysis artifact | reference only | - | review |
| docs/data-model-alignment.md | Documentation/reference notes | reference only | - | review |
| docs/debug-logging.md | Documentation/reference notes | reference only | - | review |
| docs/final-release-signoff-checklist.md | Documentation/reference notes | reference only | - | review |
| docs/firebase-blueprint.md | Documentation/reference notes | reference only | - | review |
| docs/firebase-runtime-import-fix.md | Documentation/reference notes | reference only | - | review |
| docs/firebase-setup.md | Documentation/reference notes | reference only | - | review |
| docs/firestore-rules-plan.md | Documentation/reference notes | reference only | - | review |
| docs/implementation-roadmap.md | Documentation/reference notes | reference only | - | review |
| docs/order-booking-ui-design-audit.md | Documentation/reference notes | reference only | - | review |
| docs/payment-agent-dropdown-source-fix.md | Documentation/reference notes | reference only | - | review |
| docs/phase-1c-service-consumption.md | Documentation/reference notes | reference only | - | review |
| docs/phase-2a-2c-rich-pages.md | Documentation/reference notes | reference only | - | review |
| docs/phase-2d-2e-customers-products.md | Documentation/reference notes | reference only | - | review |
| docs/phase-2f-ui-polish-audit.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3a-firebase-foundation.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3b-products-firebase-service-blocked.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3d-products-write-cloudinary.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3e-order-line-product-sync.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3f-orders-cloudinary-images.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3g-merge-removed.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3g-product-catalog-merge.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3h-product-source-label.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3i-1-orders-stabilization.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3i-2-orders-ux-hardening.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3i-basic-order-line-fixes.md | Documentation/reference notes | reference only | - | review |
| docs/phase-3i-order-history-workspace.md | Documentation/reference notes | reference only | - | review |
| docs/phase-4a-payment-agent-settlement-ui.md | Documentation/reference notes | reference only | - | review |
| docs/phase-4a-supplier-wechat-flow.md | Documentation/reference notes | reference only | - | review |
| docs/phase-4b-payment-agent-settlement-ui.md | Documentation/reference notes | reference only | - | review |
| docs/phase-4c-payment-agent-ledger-persistence.md | Documentation/reference notes | reference only | - | review |
| docs/phase-4d-payment-agent-payment-action.md | Documentation/reference notes | reference only | - | review |
| docs/phase-5a-order-workflow-clean-slate-audit.md | Documentation/reference notes | reference only | - | review |
| docs/phase-5b-orders-ui-restructure.md | Documentation/reference notes | reference only | - | review |
| docs/phase-5c-draft-workflow-hardening.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6a-firebase-real-db-migration-blueprint.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6b-payment-agents-ledger-firebase.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6c1-orders-firebase-draft-autosave.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6c2-orders-history-drafts-firestore.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6c3a-durable-generated-products.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6c3b-payment-agent-order-settlement-ledger.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6d-suppliers-dashboard-firestore-orders.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6e-real-db-delete-everything.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6f-clean-slate-runtime-defaults.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6g-firestore-rules-auth-hardening.md | Documentation/reference notes | reference only | - | review |
| docs/phase-6h-auth-business-bootstrap.md | Documentation/reference notes | reference only | - | review |
| docs/phase-8a-8b-order-controls-view-details.md | Documentation/reference notes | reference only | - | review |
| docs/phase-8c-accounting-ledger-format-currency-sweep.md | Documentation/reference notes | reference only | - | review |
| docs/phase-8d-customer-autocreate-receivable-foundation.md | Documentation/reference notes | reference only | - | review |
| docs/phase-8d2-customer-receivable-ledger-statement.md | Documentation/reference notes | reference only | - | review |
| docs/phase-8d3-customer-payment-posting-identity-hardening.md | Documentation/reference notes | reference only | - | review |
| docs/phase-8d4-order-ui-customer-autocreate-fix.md | Documentation/reference notes | reference only | - | review |
| docs/phase-8d5-customer-resolution-centralization.md | Documentation/reference notes | reference only | - | review |
| docs/phase-p0a-order-number-series-hardening.md | Documentation/reference notes | reference only | - | review |
| docs/phase-p0b-order-side-effect-consistency.md | Documentation/reference notes | reference only | - | review |
| docs/phase-p0c-production-safety-gates.md | Documentation/reference notes | reference only | - | review |
| docs/phase-p1a-supplier-wechat-source-unification.md | Documentation/reference notes | reference only | - | review |
| docs/phase-p1b-ui-action-truthfulness.md | Documentation/reference notes | reference only | - | review |
| docs/runtime-flow-breaker-audit.md | Documentation/reference notes | reference only | - | review |
| docs/system-discovery.md | Documentation/reference notes | reference only | - | review |
| docs/ui-design-blueprint.md | Documentation/reference notes | reference only | - | review |
| keys/148411899462020658.pdf | Reference key/PDF artifact outside active runtime | reference only | - | review |
| keys/148432323917020658.pdf | Reference key/PDF artifact outside active runtime | reference only | - | review |
| lib/cn.ts | Class-name merge helper for styling | active | components/prototype/PrototypeOrdersPage.tsx<br>components/Sidebar.tsx<br>components/ui/Button.tsx<br>components/ui/Input.tsx<br>components/ui/Select.tsx | no |
| new_data/build_new_data_viewer.py | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/changes_report.md | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/client-transformed-collections-new-data.html | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/codebase_inventory.md | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/codebase_inventory_after_cleanup.md | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/customers.csv | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/customers.json | Static JSON prototype data used by active UI | active | - | no |
| new_data/function_reduction_report.md | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/orders.csv | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/orders.json | Static JSON prototype data used by active UI | active | - | no |
| new_data/payment_agents.csv | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/payment_agents.json | Static JSON prototype data used by active UI | active | - | no |
| new_data/products.csv | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/products.json | Static JSON prototype data used by active UI | active | - | no |
| new_data/restructure_final_csvs.py | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/safe-before-update-files/customers.csv | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/safe-before-update-files/orders.csv | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/safe-before-update-files/payment_agents.csv | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/safe-before-update-files/products.csv | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/static_ui_conversion_report.md | Generated report, transformed data, or reference artifact | reference only | - | review |
| new_data/unresolved_records.csv | Generated report, transformed data, or reference artifact | reference only | - | review |
| next-env.d.ts | Build or framework configuration | active | - | no |
| next.config.js | Build or framework configuration | active | - | no |
| package.json | Build or framework configuration | active | - | no |
| postcss.config.js | Build or framework configuration | active | - | no |
| public/canonical-static/customers.csv | Reference public static asset | reference only | - | review |
| public/canonical-static/orders.csv | Reference public static asset | reference only | - | review |
| public/canonical-static/payment_agents.csv | Reference public static asset | reference only | - | review |
| public/canonical-static/products.csv | Reference public static asset | reference only | - | review |
| README.md | Project documentation | reference only | - | review |
| tailwind.config.ts | Build or framework configuration | active | - | no |
| tsconfig.json | Build or framework configuration | active | - | no |
| tsconfig.tsbuildinfo | Needs review | reference only | - | review |

## 4. Function Inventory

| Total | Count |
| --- | --- |
| page components | 16 |
| reusable UI components | 8 |
| event handlers | 2 |
| local helpers | 11 |
| formatting helpers | 5 |
| calculations | 2 |
| validation | 0 |
| backend/data functions | 0 |
| unused functions | 2 |

| function name | file | purpose | category | required for visible UI |
| --- | --- | --- | --- | --- |
| ApiDataMapPage | app/api-data-map/page.tsx | Renders a visible static route/page. | page component | yes |
| CustomersPage | app/customers/page.tsx | Renders a visible static route/page. | page component | yes |
| DashboardPage | app/dashboard/page.tsx | Renders a visible static route/page. | page component | yes |
| RootLayout | app/layout.tsx | Renders global layout and shell providers. | page component | yes |
| Loading | app/loading.tsx | Renders static loading state. | page component | yes |
| LoginPage | app/login/page.tsx | Renders a visible static route/page. | page component | yes |
| OrdersPage | app/orders/page.tsx | Renders a visible static route/page. | page component | yes |
| Home | app/page.tsx | Needs review | page component | yes |
| PaymentAgentsPage | app/payment-agents/page.tsx | Renders a visible static route/page. | page component | yes |
| PaymentAgentsLedgerPage | app/payment-agents-ledger/page.tsx | Renders a visible static route/page. | page component | yes |
| PaymentAgentsV2Page | app/payment-agents-v2/page.tsx | Renders a visible static route/page. | page component | yes |
| ProductDiscoveryPage | app/product-discovery/page.tsx | Renders a visible static route/page. | page component | yes |
| ProductsPage | app/products/page.tsx | Renders a visible static route/page. | page component | yes |
| RecycleBinPage | app/recycle-bin/page.tsx | Renders a visible static route/page. | page component | yes |
| SettingsPage | app/settings/page.tsx | Renders a visible static route/page. | page component | yes |
| SuppliersPage | app/suppliers/page.tsx | Renders a visible static route/page. | page component | yes |
| AppAuthShell | components/auth/AppAuthShell.tsx | Renders or provides shared UI shell behavior. | reusable UI component | yes |
| DashboardVisibilityProvider | components/auth/DashboardVisibilityContext.tsx | Renders or provides shared UI shell behavior. | reusable UI component | yes |
| useDashboardVisibility | components/auth/DashboardVisibilityContext.tsx | Unused context reader retained by file but not called. | local helper | no |
| PageShell | components/PageShell.tsx | Renders or provides shared UI shell behavior. | reusable UI component | yes |
| formatMoney | components/prototype/PrototypeCustomersPage.tsx | Formats local static money values for display. | formatting helper | yes |
| PrototypeCustomersPage | components/prototype/PrototypeCustomersPage.tsx | Renders a visible static route/page. | local helper | yes |
| PrototypeDashboardPage | components/prototype/PrototypeDashboardPage.tsx | Renders a visible static route/page. | local helper | yes |
| formatMoney | components/prototype/PrototypeOrdersPage.tsx | Formats local static money values for display. | formatting helper | yes |
| formatDateLabel | components/prototype/PrototypeOrdersPage.tsx | Formats local static date strings for display. | formatting helper | yes |
| getFirstLine | components/prototype/PrototypeOrdersPage.tsx | Selects first static order product line for preview. | local helper | yes |
| getAgentNames | components/prototype/PrototypeOrdersPage.tsx | Resolves static payment-agent names for order display. | local helper | yes |
| createBlankLine | components/prototype/PrototypeOrdersPage.tsx | Creates visual placeholder line for order modal. | local helper | yes |
| PrototypeOrdersPage | components/prototype/PrototypeOrdersPage.tsx | Renders a visible static route/page. | local helper | yes |
| openComposer | components/prototype/PrototypeOrdersPage.tsx | Opens local visual order modal. | event handler | yes |
| formatMoney | components/prototype/PrototypePaymentAgentsPage.tsx | Formats local static money values for display. | formatting helper | yes |
| parseMoney | components/prototype/PrototypePaymentAgentsPage.tsx | Parses static values for local display sorting/grouping. | calculation | yes |
| buildAgentRows | components/prototype/PrototypePaymentAgentsPage.tsx | Builds static payment-agent display rows from JSON data. | calculation | yes |
| PrototypePaymentAgentsPage | components/prototype/PrototypePaymentAgentsPage.tsx | Renders a visible static route/page. | local helper | yes |
| formatMoney | components/prototype/PrototypeProductsPage.tsx | Formats local static money values for display. | formatting helper | yes |
| PrototypeProductsPage | components/prototype/PrototypeProductsPage.tsx | Renders a visible static route/page. | local helper | yes |
| PrototypeSimplePage | components/prototype/PrototypeSimplePage.tsx | Renders a visible static route/page. | local helper | yes |
| Sidebar | components/Sidebar.tsx | Renders or provides shared UI shell behavior. | reusable UI component | yes |
| ThemeProvider | components/ThemeProvider.tsx | Renders or provides shared UI shell behavior. | reusable UI component | yes |
| useTheme | components/ThemeProvider.tsx | Reads local theme context for the theme toggle. | event handler | yes |
| TopBar | components/TopBar.tsx | Renders or provides shared UI shell behavior. | reusable UI component | yes |
| handleWheel | components/ui/Input.tsx | Local input wheel handler for numeric input behavior. | reusable UI component | yes |
| Field | components/ui/Input.tsx | Unused label wrapper. | reusable UI component | no |
| cn | lib/cn.ts | Merges CSS class names. | local helper | yes |

## 5. Backend Scan

| file | line | match | source line |
| --- | --- | --- | --- |
| app/api-data-map/page.tsx | 3 | API | export default function ApiDataMapPage() { |
| app/api-data-map/page.tsx | 6 | API | title="API Data Map" |
| app/api-data-map/page.tsx | 7 | API | description="API Data Map is preserved only as a static prototype screen. All live export and inspection logic have been removed from the active route." |
| app/loading.tsx | 7 | fetch | <div className="mt-1 text-sm text-fg-subtle">Fetching the latest data...</div> |
| app/login/page.tsx | 8 | authentication | description="Authentication has been fully removed from this static prototype. This route remains only to preserve the visual app surface." |
| app/suppliers/page.tsx | 7 | services | description="Suppliers remains as a static visual route only. Supplier services, ledger logic, and external data calls are removed from the active app." |
| components/prototype/PrototypeSimplePage.tsx | 40 | authentication | This route is preserved visually in the prototype, but all live services, authentication, and write actions have been removed. |
| components/prototype/PrototypeSimplePage.tsx | 40 | services | This route is preserved visually in the prototype, but all live services, authentication, and write actions have been removed. |

These matches are naming/text-only in the static UI source; no live backend connection path was found in active application source.

## 6. Final Counts

| category | count |
| --- | --- |
| folders | 30 |
| files | 175 |
| active files | 33 |
| active functions | 44 |

## Validation

- npm run build: passed
- npm run check:type: passed

