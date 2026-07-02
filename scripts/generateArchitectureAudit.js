const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const docsDir = path.join(root, "docs", "architecture-audit");
fs.mkdirSync(docsDir, { recursive: true });

const modules = JSON.parse(fs.readFileSync(path.join(root, "audit-modules.json"), "utf8"));
const functions = JSON.parse(fs.readFileSync(path.join(root, "audit-functions.json"), "utf8"));
const byPath = new Map(modules.map((module) => [module.path, module]));

const purposeMap = {
  "app/orders/page.tsx": "Primary order booking, editing, inline edit, loading-date, settlement trigger, and side-effect orchestration screen.",
  "app/dashboard/page.tsx": "Dashboard screen grouping saved orders by loading date and exporting/loading customer-rate updates.",
  "app/payment-agents/page.tsx": "Payment-agent finance, ledger, payment, delete, and repair/audit screen.",
  "app/customers/page.tsx": "Customer summary and ledger report screen derived from orders and customer receivable data.",
  "app/products/page.tsx": "Product catalog maintenance screen plus order-derived product analytics.",
  "app/suppliers/page.tsx": "Supplier activity screen derived from saved order lines and WeChat headers.",
  "app/recycle-bin/page.tsx": "Lifecycle recovery screen for deleted orders/products/customers/payment agents/reference records.",
  "app/product-discovery/page.tsx": "Manual product-discovery capture screen stored in the products collection.",
  "app/settings/page.tsx": "Workspace password settings screen backed by app access Firebase service.",
  "services/orderLifecycleService.ts": "Lifecycle orchestrator for recycle-bin, soft-delete, restore, and order dependency metadata.",
  "services/productCatalogSync.ts": "Maps saved order lines to generated product records and archives removed/generated products.",
  "services/paymentAgentDirectFinanceSync.ts": "Live payment-agent finance recomputation from saved order splits and ledger facts.",
  "services/settlement/paymentAgentAccounting.ts": "Ledger replay and accounting-summary builder for payment-agent views.",
  "services/settlement/paymentAgentSplits.ts": "Normalization, virtual legacy split fallback, validation, and settlement-entry id helpers for payment-agent splits.",
  "services/settlement/paymentAgentLedger.ts": "Builds payment-agent settlement ledger rows and reversal rows.",
  "services/settlement/paymentAgentSettlement.ts": "Pure settlement calculator for credit-used, remaining-payable, and resulting-credit fields.",
  "services/settlement/customerReceivableLedger.ts": "Builds per-line customer receivable amounts, hashes, ledger rows, and payment rows.",
  "services/firebase/ordersFirebaseService.ts": "Firestore adapter for orders and order-number counter reads/writes.",
  "services/firebase/paymentAgentsFirebaseService.ts": "Firestore adapter for payment agents, payment ledger, settlement application/reversal, and repair flows.",
  "services/firebase/customerLedgerFirebaseService.ts": "Firestore adapter for customer ledger application, reversal, repair, and customer aggregate reconciliation.",
  "services/firebase/customersFirebaseService.ts": "Firestore adapter for customer CRUD and receive-payment posting.",
  "services/firebase/productsFirebaseService.ts": "Firestore adapter for product CRUD/archive.",
  "services/firebase/referenceRecordsFirebaseService.ts": "Firestore adapter for reusable reference-record registry entries.",
  "services/firebase/recycleBinFirebaseService.ts": "Firestore adapter for recycle-bin storage.",
  "lib/firebase/mappers.ts": "Canonical Firestore<->domain mapper and payload sanitizer for all persisted entities.",
  "lib/firebase/paths.ts": "Central Firestore collection/document path registry.",
  "hooks/useOrders.ts": "Orders data hook wrapping the selected orders service.",
  "hooks/usePaymentAgents.ts": "Payment agents data hook wrapping service CRUD, ledger, settlement, and repair methods.",
  "hooks/useCustomers.ts": "Customers data hook wrapping customer CRUD and receive-payment methods.",
  "hooks/useProducts.ts": "Products data hook wrapping product CRUD/archive.",
  "hooks/useSuppliers.ts": "Supplier hook; mock-only supplier list in non-Firebase mode.",
  "services/selectors.ts": "Dashboard/product/customer/payment-agent aggregate selectors derived from in-memory orders.",
};

function inferPurpose(filePath) {
  if (purposeMap[filePath]) return purposeMap[filePath];
  if (filePath.startsWith("app/") && filePath.endsWith("/page.tsx")) return "Route page component for this screen.";
  if (filePath.startsWith("components/")) return "Reusable UI component used by pages or other components.";
  if (filePath.startsWith("hooks/")) return "React hook encapsulating stateful data loading or UI behavior.";
  if (filePath.startsWith("services/firebase/")) return "Firebase service adapter for Firestore/auth/business access operations.";
  if (filePath.startsWith("services/settlement/")) return "Settlement/ledger helper used by order, payment-agent, or customer finance flows.";
  if (filePath.startsWith("services/customers/")) return "Customer-domain helper for identity, resolution, or finance calculation.";
  if (filePath.startsWith("services/mock/")) return "Mock service implementation used when Firebase mode is disabled.";
  if (filePath.startsWith("services/")) return "Domain/service-layer module.";
  if (filePath.startsWith("lib/firebase/")) return "Firebase helper or mapper module.";
  if (filePath.startsWith("lib/")) return "Helper/utility module.";
  return "Module in the current repository.";
}

function markdownList(values) {
  return values.length ? values.map((value) => `\`${value}\``).join(", ") : "None found";
}

function escapeCell(value) {
  return String(value).replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function moduleTable(paths) {
  const rows = paths
    .map((filePath) => byPath.get(filePath))
    .filter(Boolean)
    .sort((left, right) => left.path.localeCompare(right.path));

  return [
    "| Path | Purpose | Who calls it | What it calls |",
    "|---|---|---|---|",
    ...rows.map((module) =>
      `| \`${module.path}\` | ${escapeCell(inferPurpose(module.path))} | ${escapeCell(markdownList(module.callers))} | ${escapeCell(markdownList(module.callees))} |`,
    ),
  ].join("\n");
}

const pages = modules.filter((module) => module.path.startsWith("app/") && module.path.endsWith("/page.tsx")).map((module) => module.path);
const components = modules.filter((module) => module.path.startsWith("components/")).map((module) => module.path);
const hooks = modules.filter((module) => module.path.startsWith("hooks/")).map((module) => module.path);
const services = modules.filter((module) => module.path.startsWith("services/") && !module.path.startsWith("services/firebase/")).map((module) => module.path);
const firebaseServices = modules.filter((module) => module.path.startsWith("services/firebase/")).map((module) => module.path);
const libs = modules.filter((module) => module.path.startsWith("lib/")).map((module) => module.path);
const dataMappers = ["lib/firebase/mappers.ts"];
const financeModules = modules.filter((module) => /payment|finance|ledger|receivable/.test(module.path)).map((module) => module.path);
const paymentAgentModules = modules.filter((module) => /payment-agent|paymentAgent|paymentAgents/.test(module.path)).map((module) => module.path);
const settlementModules = modules.filter((module) => /settlement|ledger/.test(module.path)).map((module) => module.path);
const dashboardModules = modules.filter((module) => /dashboard/.test(module.path) || module.path === "services/selectors.ts").map((module) => module.path);

const phase1 = `# Phase 1: System Inventory

## Pages
${moduleTable(pages)}

## Components
${moduleTable(components)}

## Hooks
${moduleTable(hooks)}

## Services
${moduleTable(services)}

## Firebase Services
${moduleTable(firebaseServices)}

## Helpers and Utility Modules
${moduleTable(libs)}

## Data Mappers
${moduleTable(dataMappers)}

## Finance Modules
${moduleTable([...new Set(financeModules)])}

## Payment Agent Modules
${moduleTable([...new Set(paymentAgentModules)])}

## Settlement Modules
${moduleTable([...new Set(settlementModules)])}

## Dashboard Modules
${moduleTable([...new Set(dashboardModules)])}
`;

const phase2 = `# Phase 2: CRUD Inventory

## Orders
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | \`onSave('saved')\` -> \`upsertOrder\` | \`app/orders/page.tsx\`, \`services/firebase/ordersFirebaseService.ts\` | draft state, order series, customers, payment agents, existing order | order document via \`setDoc(orderPath)\` | \`orders\` | Rebuild payment-agent state, compute paid/due totals | \`syncOrderNumberSeriesFromOrder\`, \`syncOrderLinesToProducts\`, \`applyOrderSettlement\`, \`applyOrderCustomerReceivables\`, \`syncOrderLifecycleMetadata\`, reload orders/customers/paymentAgents/orderSeries |
| Read | \`listOrders\`, \`getOrderById\`, \`useOrders.reload\` | \`services/firebase/ordersFirebaseService.ts\`, \`hooks/useOrders.ts\` | Firestore order docs / local mock orders | None | \`orders\` | Sorts and maps to domain model | Hook state update |
| Update | \`onSave('saved')\`, \`persistOutsideEditedOrder\`, \`saveLineLoadingDateModal\`, \`handleSaveCustomerRates\` | \`app/orders/page.tsx\`, \`app/dashboard/page.tsx\` | existing order, latest Firestore order, split/event state | order document merge write | \`orders\` | May rebuild splits, settlement snapshot, lifecycle map | Same downstream side effects as create when finance fields changed |
| Delete | \`confirmRemoveOrder\` -> \`softDeleteOrder\` or local \`deleteOrder\` | \`app/orders/page.tsx\`, \`services/orderLifecycleService.ts\`, \`lib/store.tsx\` | order, dependent products/customers/references, active orders | order lifecycle update and recycle-bin entry; local mode removes from store | \`orders\`, \`recycleBin\`, plus dependent collections through lifecycle service | Reverses payment settlement and customer receivables in Firebase mode | reload orders/customers/payment agents |

## Order Lines
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | \`onSave\` line normalization path | \`app/orders/page.tsx\` | draft lines, customer resolution, payment events | embedded \`lines[]\` inside order document | \`orders\` | Generated product candidates are built from lines | \`syncOrderLinesToProducts\`, customer receivables, lifecycle dependency map |
| Read | page render, \`OrderLinesDetailModal\`, dashboard grouping | \`app/orders/page.tsx\`, \`app/dashboard/page.tsx\`, \`app/customers/page.tsx\` | embedded order lines | None | \`orders\` | Derived totals, loading-date grouping, customer ledgers | UI only |
| Update | \`onSave\`, outside-edit save, \`saveLineLoadingDateModal\`, \`handleSaveCustomerRates\` | \`app/orders/page.tsx\`, \`app/dashboard/page.tsx\` | previous order, draft lines | embedded \`lines[]\` rewrite | \`orders\` | May alter generated products, customer receivables, payment settlement eligibility | product sync, settlement/customer ledger sync |
| Delete | \`handleRemoveLine\`, final persist in \`onSave\`, local \`deleteLine\` | \`app/orders/page.tsx\`, \`lib/store.tsx\` | current order state | embedded \`lines[]\` rewrite | \`orders\` | Removed generated products archived by line id | \`archiveProductsForRemovedOrderLines\`, product sync |

## Payment Agents
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | \`save\` -> \`upsertPaymentAgent\` | \`app/payment-agents/page.tsx\`, \`services/firebase/paymentAgentsFirebaseService.ts\` | form state, optional existing agent | payment-agent document merge write | \`paymentAgents\` | Initializes aggregate cache fields | hook state update |
| Read | \`listPaymentAgents\`, \`getPaymentAgentById\`, \`usePaymentAgents.reload\` | \`services/firebase/paymentAgentsFirebaseService.ts\`, \`hooks/usePaymentAgents.ts\` | Firestore agent docs | None | \`paymentAgents\` | Later paired with ledger + orders for live finance | hook state update |
| Update | \`save\`, \`writeRecomputedAgentFinance\`, \`applyOrderSettlement\`, \`reverseOrderSettlement\` | \`app/payment-agents/page.tsx\`, \`services/firebase/paymentAgentsFirebaseService.ts\` | agent doc, orders, ledger | agent merge write | \`paymentAgents\` | Recomputes cached aggregate finance fields | reload payment agents / refresh ledger view |
| Delete | \`confirmDeletePaymentAgent\`, \`safeDeletePaymentAgent\`, \`deletePaymentAgent\` | \`app/payment-agents/page.tsx\`, \`services/orderLifecycleService.ts\`, \`services/firebase/paymentAgentsFirebaseService.ts\` | agent, live orders, ledger history | either lifecycle inactive+recycle-bin or hard delete | \`paymentAgents\`, optionally \`recycleBin\` | Order-created agents go through lifecycle path | reload payment agents |

## Payment Agent Payments
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | \`submitPayment\`, \`handleLedgerPayment\` -> \`recordPaymentToAgent\` | \`app/payment-agents/page.tsx\`, \`services/firebase/paymentAgentsFirebaseService.ts\` | agent, existing ledger, idempotency key | ledger entry write and agent aggregate update | \`paymentAgentLedger\`, \`paymentAgents\` | manual payment increases available advance / reduces due depending on ledger replay | refresh ledger rows and payment-agent summaries |
| Read | \`listPaymentAgentLedger\`, ledger modal load | \`hooks/usePaymentAgents.ts\`, \`services/firebase/paymentAgentsFirebaseService.ts\` | ledger docs | None | \`paymentAgentLedger\` | feeds accounting summary and live-finance comparison | modal state update |
| Update | N/A separate update path not found; edits are modeled as delete/re-add or order settlement rewrite | Evidence in codebase uses immutable ledger rows plus reversals | Existing ledger rows | Reversal + replacement rows instead of in-place finance edit | \`paymentAgentLedger\` | preserves audit trail | recompute agents |
| Delete | \`handleLedgerPaymentDelete\` -> \`deletePaymentAgentLedgerEntry\` | \`app/payment-agents/page.tsx\`, \`services/firebase/paymentAgentsFirebaseService.ts\` | ledger row, agent, orders | marks/reverses ledger row and recomputes agent | \`paymentAgentLedger\`, \`paymentAgents\` | preserves reversal trail | refresh payment-agent finance view |

## Customers
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | \`resolveCustomersForOrderLines\` -> \`resolveOrCreateCustomerByName\` -> \`upsertCustomer\` | \`app/orders/page.tsx\`, \`services/firebase/customersFirebaseService.ts\` | typed customer names, existing customers | customer merge write | \`customers\` | links order lines to customer ids and snapshots | later customer receivable writes + lifecycle sync |
| Read | \`listCustomers\`, \`getCustomerById\`, \`useCustomers.reload\` | \`services/firebase/customersFirebaseService.ts\`, \`hooks/useCustomers.ts\` | customer docs | None | \`customers\` | used by orders/customers/dashboard/products/payment-agents pages | hook state update |
| Update | \`upsertCustomer\`, \`recordPaymentToCustomer\`, \`recalculateCustomerFromLedger\` | \`services/firebase/customersFirebaseService.ts\`, \`services/firebase/customerLedgerFirebaseService.ts\` | customer doc, customer ledger, payment input | customer merge write | \`customers\`, \`customerLedger\` | updates receivable/store-credit aggregates | reload customers or transaction commit |
| Delete | \`removeCustomer\` -> \`safeDeleteCustomer\` | \`app/customers/page.tsx\`, \`services/orderLifecycleService.ts\` | customer, related orders | inactive lifecycle write + recycle-bin entry | \`customers\`, \`recycleBin\` | blocked if active orders still reference customer | reload customers |

## Products
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | \`save\`, \`saveDiscovery\`, \`syncOrderLinesToProducts\` -> \`upsertProduct\` | \`app/products/page.tsx\`, \`app/product-discovery/page.tsx\`, \`services/productCatalogSync.ts\`, \`services/firebase/productsFirebaseService.ts\` | form state or order lines, existing product | product merge write | \`products\` | optional Cloudinary upload; generated product IDs derived from order+line ids | reload products/hook state |
| Read | \`listProducts\`, \`getProductById\`, \`useProducts.reload\` | \`services/firebase/productsFirebaseService.ts\`, \`hooks/useProducts.ts\` | product docs | None | \`products\` | products page joins products back to orders for analytics | hook state update |
| Update | \`save\`, \`saveDiscovery\`, generated-product resync | same as create paths | existing product, uploaded photo url | product merge write | \`products\` | generated product sourceOrderIds/sourceLineIds updated | reload/hook state |
| Delete | \`removeProduct\` -> \`safeDeleteProduct\`; generated product archive via \`archiveProductsForRemovedOrderLines\` | \`app/products/page.tsx\`, \`services/orderLifecycleService.ts\`, \`services/productCatalogSync.ts\` | product, active orders | inactive lifecycle write or archive status update | \`products\`, optional \`recycleBin\` | blocks when active order still uses product | reload products |

## Loading Dates
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create/Set | \`saveLineLoadingDateModal\` | \`app/orders/page.tsx\` | selected order, line-level date map | order merge write with per-line \`loadingDate\` and derived order \`loadingDate\` | \`orders\` | may rebuild payment-agent state and settlement eligibility | \`applyOrderSettlement\` / \`reverseOrderSettlement\`, recalc/reload |
| Read | dashboard grouping and order render helpers | \`app/dashboard/page.tsx\`, \`app/orders/page.tsx\` | line/order loadingDate values | None | \`orders\` | drives dashboard grouping/export | UI only |
| Update | same as set path and outside-edit persist | \`app/orders/page.tsx\` | order + lines | order merge write | \`orders\` | same as set path | same as set path |
| Delete/Clear | \`saveLineLoadingDateModal\` with blank date | \`app/orders/page.tsx\` | selected order | order merge write clearing line/order loadingDate | \`orders\` | same downstream settlement recalculation rule | same as set path |

## Dashboard
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | No dashboard-owned persistence path found | N/A | N/A | N/A | N/A | N/A | N/A |
| Read | \`DashboardPage\`, \`getDashboardStats\`, \`getDashboardRows\` | \`app/dashboard/page.tsx\`, \`services/selectors.ts\` | orders, customers, payment agents | None | \`orders\`, \`customers\`, \`paymentAgents\` | groups by loading date, computes counts and PDF rows | UI render/export |
| Update | \`handleSaveCustomerRates\` | \`app/dashboard/page.tsx\` | latest order, reviewed rows | order merge write for \`line.customerRate\` | \`orders\` | preserves payment-agent/settlement fields while changing customer rate only | updates local store / remote order hook |
| Delete | No dashboard-owned delete path found | N/A | N/A | N/A | N/A | N/A | N/A |

## Settlement
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | \`applyOrderSettlement\`, \`buildOrderSplitSettlementEntry\` | \`services/firebase/paymentAgentsFirebaseService.ts\`, \`services/settlement/paymentAgentLedger.ts\` | order splits, existing settlement entries, payment-agent docs | settlement ledger rows, reversal rows, agent aggregate updates | \`paymentAgentLedger\`, \`paymentAgents\` | recalculates credit/due caches | \`writeRecomputedAgentFinance\` |
| Read | \`buildPaymentAgentAccountingSummary\`, \`calculatePaymentAgentLiveFinance\` | \`services/settlement/paymentAgentAccounting.ts\`, \`services/paymentAgentDirectFinanceSync.ts\` | orders, splits, ledger | None | \`orders\`, \`paymentAgentLedger\`, \`paymentAgents\` | detects drift and fallback settlement rows | supplies payment-agent UI |
| Update | re-apply settlement on edit/loading-date/outside edit | same modules | previous active settlement entries, desired split settlement hash | deactivates stale rows, writes new rows, adjusts agent caches | \`paymentAgentLedger\`, \`paymentAgents\` | preserves reversal history | recompute caches |
| Delete | \`reverseOrderSettlement\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | active settlement rows referenced by order | reversal rows + deactivation + agent updates | \`paymentAgentLedger\`, \`paymentAgents\` | restores credit and due | \`writeRecomputedAgentFinance\` |

## Ledger
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | \`recordPaymentToAgent\`, \`applyOrderCustomerReceivables\`, \`buildOrderSplitSettlementEntry\`, \`buildOrderReceivableEntry\` | payment-agent/customer ledger services | customer/agent/order facts | append-style ledger writes | \`paymentAgentLedger\`, \`customerLedger\` | updates aggregate caches and source dependency maps | reload/recalc services |
| Read | \`listPaymentAgentLedger\`, \`listCustomerLedgerEntries\`, accounting-summary builders | hooks + Firebase services + accounting modules | ledger docs | None | \`paymentAgentLedger\`, \`customerLedger\` | replay-style summaries | modal/report rendering |
| Update | replay/repair flows write replacement + deactivate old rows | \`paymentAgentsFirebaseService.applyTestingPaymentAgentRepair\`, \`repairOrderSettlementEntriesFromSplits\` | orders, ledger, agents | deactivation, reversals, replacement rows | \`paymentAgentLedger\`, \`orders\`, \`paymentAgents\` | rebuilds caches and settlement rows | rescan report |
| Delete | payment ledger delete and order/customer reversal flows | payment-agent/customer ledger services | active ledger entries | mark inactive + reversal row instead of hard delete | \`paymentAgentLedger\`, \`customerLedger\` | preserves audit trail | aggregate recompute |
`;

const phase3Rows = functions
  .slice()
  .sort((left, right) => left.file.localeCompare(right.file) || left.functionName.localeCompare(right.functionName))
  .map((fn) => {
    const inputs = (fn.inputs || []).join(", ") || "-";
    const outputs = fn.outputs || "-";
    const reads = (fn.reads || []).join(", ") || "-";
    const writes = (fn.writes || []).join(", ") || "-";
    const mutates = (fn.mutates || []).join(", ") || "-";
    return `| \`${escapeCell(fn.functionName)}\` | \`${fn.file}\` | ${fn.public ? "Public" : "Private"} | ${escapeCell(inputs)} | ${escapeCell(outputs)} | ${escapeCell(reads)} | ${escapeCell(writes)} | ${escapeCell(mutates)} | ${fn.pureCalculation ? "Yes" : "No"} | ${fn.networkCall ? "Yes" : "No"} | ${fn.firestoreCall ? "Yes" : "No"} | ${fn.uiOnly ? "Yes" : "No"} | ${fn.financeRelated ? "Yes" : "No"} | ${fn.settlementRelated ? "Yes" : "No"} |`;
  })
  .join("\n");

const phase3 = `# Phase 3: Function Inventory

| Function Name | File | Public / Private | Inputs | Outputs | Reads | Writes | Mutates | Pure calculation | Network call | Firestore call | UI only | Finance related | Settlement related |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
${phase3Rows}
`;

const phase4 = `# Phase 4: Read Graph

## Dashboard
Dashboard page \`app/dashboard/page.tsx\`
↓
Hooks: \`useOrders\`, \`useCustomers\`, \`usePaymentAgents\`, \`useDashboardVisibility\`
↓
Services/helpers: \`ordersService.getOrderById\` (save-customer-rate refresh), \`isDashboardOrder\`, \`getLineCustomerDisplay\`, \`getOrderPaymentAgentDisplay\`, \`lineTotalPcs\`, \`lineTotalRmb\`, \`formatAmount\`, \`formatDate\`, \`getCloudinaryOptimizedUrl\`
↓
Collections: \`orders\`, \`customers\`, \`paymentAgents\`
↓
Calculations: loading-date grouping, customer/payment-agent de-duplication, CTNS totals, amount totals, PDF row construction, search token normalization
↓
UI: loading-date summary grid, expanded order table, export review modal, order detail modal

## Orders
Orders page \`app/orders/page.tsx\`
↓
Hooks: \`useOrders\`, \`usePaymentAgents\`, \`useOrderNumberSeries\`, \`useDraftAutosave\`, \`useCustomers\`, \`useStore\`
↓
Services/helpers: \`getOrdersService\`, \`getPaymentAgentsService\`, \`customerLedgerService\`, \`orderLifecycleService\`, \`syncOrderLinesToProducts\`, \`resolveCustomersForOrderLines\`, \`resolvePaymentAgentEventsForSave\`, \`getOrderPaymentAgentSplits\`, \`calculatePaymentAgentLiveFinance\`, \`isOrderEligibleForCreditSettlement\`, \`orderNumberSeriesService\`, \`orderValidation\`
↓
Collections: \`orders\`, \`paymentAgents\`, \`paymentAgentLedger\`, \`customers\`, \`customerLedger\`, \`products\`, \`orderNumberSeries\`, \`referenceRecords\`, \`recycleBin\`
↓
Calculations: line totals, due/paid totals, split normalization, legacy split fallback, live-finance preview, order-series parsing, customer normalization, loading-date derivation
↓
UI: history table, composer modal, loading-date modal, detail modal, inline edit popups, delete confirmation, payment breakdown footer

## Payment Agent
Payment agents page \`app/payment-agents/page.tsx\`
↓
Hooks: \`usePaymentAgents\`, \`useCustomers\`, \`useOrders\`, \`useStore\`
↓
Services/helpers: \`buildPaymentAgentAccountingSummary\`, \`calculatePaymentAgentLiveFinance\`, \`orderLifecycleService\`, \`openStatementPdfPrint\`, \`getOrderPaymentAgentSplits\`, \`getOrderPaymentAgentLinkedAgentIds\`, \`getLineCustomerDisplay\`
↓
Collections: \`paymentAgents\`, \`paymentAgentLedger\`, \`orders\`, \`customers\`, \`recycleBin\`
↓
Calculations: ledger replay, live-finance cache comparison, repair findings, CSV export rows, statement print rows
↓
UI: payment-agent KPI table, live-order audit table, ledger modal, standalone payment modal, repair modal, delete modal

## Customer
Customers page \`app/customers/page.tsx\`
↓
Hooks: \`useCustomers\`, \`useOrders\`, \`usePaymentAgents\`, \`useStore\`
↓
Services/helpers: \`getOrderCustomerReceivableAmount\`, \`getOrderPaymentAgentDisplay\`, \`joinLineDetails\`, \`orderLifecycleService.safeDeleteCustomer\`, \`getCloudinaryOptimizedUrl\`
↓
Collections: \`customers\`, \`orders\`, \`paymentAgents\`, \`customerLedger\`, \`recycleBin\`
↓
Calculations: customer ledger row derivation from order lines, total purchase aggregation, latest-line extraction, printable ledger HTML assembly
↓
UI: customer summary table, ledger modal, image lightbox, recycle-bin delete dialog

## Products
Products page \`app/products/page.tsx\`
↓
Hooks: \`useProducts\`, \`usePaymentAgents\`, \`useSuppliers\`, \`useCustomers\`, \`useOrders\`, \`useStore\`
↓
Services/helpers: \`getProductStats\`, \`orderLifecycleService.safeDeleteProduct\`, \`uploadImageUnsigned\`, \`getOrderPaymentAgentDisplay\`, \`getLineCustomerDisplay\`, \`joinLineDetails\`
↓
Collections: \`products\`, \`orders\`, \`paymentAgents\`, \`customers\`, \`recycleBin\`
↓
Calculations: product/order matching, total quantity/amount derivation, low-stock detection, catalog value calculation
↓
UI: product KPI cards, table, add/edit modal, image preview, delete confirmation

## Reports
No dedicated \`app/reports/page.tsx\` route was found in the repository. Report-generation logic is embedded inside: \`app/dashboard/page.tsx\` (loading-date PDF export), \`app/customers/page.tsx\` (customer ledger print/export), \`app/payment-agents/page.tsx\` + \`services/statementPdf.ts\` (payment-agent statement print/export).
`;

const phase5 = `# Phase 5: Write Graph

## Create Order
Create Order action in \`app/orders/page.tsx:onSave('saved')\`
↓
Normalize draft, lines, paymentAgentPaymentEvents, paymentAgentSplits
↓
\`resolveCustomersForOrderLines\`
↓
\`resolvePaymentAgentEventsForSave\`
↓
\`upsertFirebaseOrder\` / \`upsertOrder\`
↓
\`orderNumberSeriesService.syncOrderNumberSeriesFromOrder\`
↓
\`syncOrderLinesToProducts\`
↓
\`paymentAgentsService.applyOrderSettlement\` when Firebase + eligible + linked agents
↓
\`customerLedgerService.applyOrderCustomerReceivables\`
↓
\`orderLifecycleService.syncOrderLifecycleMetadata\`
↓
reload orders / payment agents / customers / order series
↓
Dashboard reads new order grouping on next render
↓
Ledger collections now include customer receivable and payment-agent settlement rows

## Edit Order
Edit Order action in \`app/orders/page.tsx:onSave('saved')\` with \`editingOrderId\` set
↓
Same normalization and resolution path as create
↓
If finance fields changed: rebuild split/event state; else preserve prior split/snapshot state
↓
order write
↓
archive removed generated products by removed line ids
↓
re-sync generated products for retained lines
↓
apply settlement or reverse prior settlement depending on eligibility and linked agents
↓
re-apply customer receivables
↓
lifecycle metadata sync
↓
reload dependent state

## Delete Order
Delete Order action in \`app/orders/page.tsx:confirmRemoveOrder\`
↓
Firebase mode: \`orderLifecycleService.softDeleteOrder\`
↓
inside lifecycle service: \`reverseOrderSettlement\`, \`reverseOrderCustomerReceivables\`, dependent product/customer/paymentAgent/reference recycle writes, order recycle write
↓
reload orders/customers/payment agents

Local mode
↓
\`deleteOrder\` from store
↓
\`recalculateFromOrders\`
↓
\`archiveProductsForOrder\`

## Set Loading Date
User action in loading-date modal -> \`saveLineLoadingDateModal\`
↓
rewrite embedded order lines with per-line \`loadingDate\`
↓
derive top-level order \`loadingDate\` via \`derivePersistedOrderLoadingDate\`
↓
if finance fields changed: \`rebuildOrderPaymentAgentStateForSave\`
↓
order write
↓
if settlement eligibility changed or rebuilt: \`applyOrderSettlement\` or \`reverseOrderSettlement\`
↓
reload/recalculate state

## Edit Loading Date
Same execution path as Set Loading Date; clear button feeds blank strings into the same \`saveLineLoadingDateModal\` path.

## Change Payment Agent
Composer/header change updates draft event/split state in memory
↓
persist occurs only on \`onSave\`, outside-edit save, or loading-date/order save paths
↓
\`resolvePaymentAgentEventsForSave\` selects/validates agents and builds resolved splits
↓
order write
↓
\`applyOrderSettlement\` or \`reverseOrderSettlement\`
↓
reload payment agents and ledger-derived views

## Edit Payment Split
No direct split editor persists split rows independently. UI edits happen through payment events in \`PaymentAgentSplitsEditor\`
↓
\`onPaymentAgentEventsChange\` updates draft \`paymentAgentPaymentEvents\`
↓
persist on \`onSave\` / outside-edit save
↓
\`resolvePaymentAgentEventsForSave\` rebuilds normalized splits
↓
order write
↓
settlement + ledger + customer/product/lifecycle side effects as in Edit Order

## Delete Payment Split
Delete button in \`PaymentAgentSplitsEditor\` removes an event row from draft state
↓
persist on save
↓
resolved split groups shrink or disappear
↓
order write
↓
settlement application/reversal updates payment-agent ledger and caches

## Receive Payment
Payment Agents screen -> \`submitPayment\` or ledger modal \`handleLedgerPayment\`
↓
\`recordPaymentToAgent\`
↓
payment-agent ledger write + payment-agent aggregate/cache update in Firebase service
↓
refresh ledger rows and payment-agent summaries
↓
payment-agent accounting summary and live-finance views read updated ledger

## Opening Credit
Payment Agent create/edit path stores \`openingCreditBalance\` on agent create
↓
repair/reconciliation flows in \`paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders\` may backfill canonical \`opening_credit\` ledger rows
↓
accounting summary replays opening balance as the first credit event

## Repair
Payment Agents screen -> \`applyRepairReport\`
↓
\`applyTestingPaymentAgentRepair\`
↓
rebuild order splits from payment events where stale
↓
create missing settlement ledger rows
↓
repair active settlement entries from split snapshots
↓
rewrite payment-agent aggregate cache fields
↓
reload orders/payment agents/ledger
↓
rescan repair report
`;

const phase6 = `# Phase 6: Payment Agent Audit

| Function | File | Reads | Writes | Derived fields | Cached fields |
|---|---|---|---|---|---|
| \`getOrderPaymentAgentSplits\` | \`services/settlement/paymentAgentSplits.ts\` | \`order.paymentAgentSplits\`, legacy header fields, legacy \`paymentAgentSettlementSnapshot\` | returns normalized split array in memory | virtual legacy split, normalized settlement numbers | reads legacy snapshot as fallback cache |
| \`resolvePaymentAgentEventsForSave\` | \`app/orders/page.tsx\` | draft \`paymentAgentPaymentEvents\`, draft \`paymentAgentPaymentEvents\`, live available credit by agent | writes resolved split/event arrays into save payload | \`assignedAmount\`, \`creditUsed\`, \`remainingPayable\`, \`resultingCreditBalance\`, primary agent | uses live-finance preview cache from \`calculatePaymentAgentLiveFinance\` |
| \`rebuildOrderPaymentAgentStateForSave\` | \`app/orders/page.tsx\` | current order totals + resolved split/event output | rebuilds in-memory order payment fields before order write | \`paidAmount\`, \`dueAmount\`, \`paymentStatus\` | preserves or clears \`paymentAgentSettlementSnapshot\` depending on flow |
| \`calculatePaymentAgentLiveFinance\` | \`services/paymentAgentDirectFinanceSync.ts\` | live orders, normalized splits, payment-agent ledger | None | \`advance\`, \`assigned\`, \`creditUsed\`, \`pending\`, \`available\`, \`ordersCount\`, order rows | compares against agent aggregate cache fields but does not write them |
| \`computePaymentAgentDirectFinance\` | \`services/paymentAgentDirectFinanceSync.ts\` | agent, orders, ledger | None | recomputed agent finance field set | same field family later persisted as cache |
| \`buildPaymentAgentAccountingSummary\` | \`services/settlement/paymentAgentAccounting.ts\` | orders, ledger, customers, fallback order snapshots | None | canonical transaction rows, payment rows, order rows, final running credit/used/due | explicitly audits \`creditBalance\`, \`currentDuePayable\`, \`totalOrderAmount\`, \`totalPaidAmount\` cache drift |
| \`buildOrderSplitSettlementEntry\` | \`services/settlement/paymentAgentLedger.ts\` | order split \`settlementSnapshot\` | returns ledger entry payload | \`settlementHash\`, ledger row ids, copied split settlement numbers | snapshot is source of truth for row generation |
| \`applyOrderSettlement\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | order, dependencyMap paymentAgentLedgerEntryIds, existing ledger rows, agent docs, split snapshots | writes settlement rows, reversal rows, deactivates stale rows, updates agents | settlement-entry ids, affectedAgentIds, recomputed agent finance | writes agent aggregate caches and persists split snapshot-derived rows |
| \`reverseOrderSettlement\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | order dependencyMap + ledger ids, active settlement rows, agent docs | writes reversal rows, deactivates active settlements, updates agents | reversal rows and recomputed finance | rewrites agent caches after reversal |
| \`recordPaymentToAgent\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | agent, existing ledger, idempotency input | writes manual payment ledger row and agent finance | \`creditCreated\`, \`dueReduced\`, resulting balances | updates \`totalPaidAmount\`, \`creditBalance\`, due caches |
| \`deletePaymentAgentLedgerEntry\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | target ledger row, agent | writes reversal/deactivation and recomputed agent | reversal ids, adjusted running balances | rewrites agent cache fields |
| \`repairOrderSettlementEntriesFromSplits\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | order split snapshots, all ledger rows | writes missing/replacement settlement rows and reversals | desired settlement rows from split snapshot | reconciles ledger to snapshot cache |
| \`rebuildOrderSplitsFromEvents\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | \`paymentAgentPaymentEvents\`, saved splits | rewrites order \`paymentAgentSplits\` during repair apply | grouped event totals, repaired split snapshot totals | treats payment events as repair source for split cache |
| \`getMissingSettlementLedgerRepairs\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | orders, splits, active ledger ids | None directly; feeds repair apply | expected settlement entry ids | compares split snapshots against ledger presence |
| \`getCacheMismatchAgents\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | agents, orders, ledger, live-finance recomputation | None directly; feeds repair apply | expected live-vs-stored cache delta | targets stored finance caches |
| \`writeRecomputedAgentFinance\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | current agent, orders, ledger | rewrites payment-agent aggregate fields | full recomputed finance block from live data | authoritative writer for aggregate cache fields |
| \`repairPaymentAgentsFromSavedOrders\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | agents, saved orders, ledger, opening balance heuristics | backfills canonical opening-credit rows and recomputes agents | opening-credit canonicalization | normalizes cache and opening-credit snapshot state |
| \`applyTestingPaymentAgentRepair\` | \`services/firebase/paymentAgentsFirebaseService.ts\` | live orders, splits, events, ledger, agents | writes orders, ledger, and paymentAgents during testing repair | repaired split rows, repaired ledger rows, recomputed caches | touches all payment-agent caches and split snapshots |
| \`buildRepairReport\` | \`app/payment-agents/page.tsx\` | orders, paymentAgentSplits, paymentAgentPaymentEvents, live finance, ledger ids | None | drift findings: events-vs-splits, remaining mismatch, missing ledger, cache mismatch | compares saved split and agent cache fields against live derivation |
| \`onSave\` payment-agent branch | \`app/orders/page.tsx\` | draft splits/events and live credit preview | persists order \`paymentAgentSplits\` and \`paymentAgentPaymentEvents\` | paid/due totals, paymentStatus | may preserve previous \`paymentAgentSettlementSnapshot\` if finance fields unchanged |
| \`saveLineLoadingDateModal\` | \`app/orders/page.tsx\` | order lines + loading-date edits + eligibility | rewrites order then optionally settlement rows via service | derived top-level loadingDate, rebuilt payment-agent state | may preserve or rebuild cached settlement snapshot |
`;

const phase7 = `# Phase 7: Dependency Graph

## Orders Page
Orders Page
↓
\`onSave\`
↓
\`ordersFirebaseService.upsertOrder\`
↓
\`paymentAgentsFirebaseService.applyOrderSettlement\` or \`reverseOrderSettlement\`
↓
\`customerLedgerFirebaseService.applyOrderCustomerReceivables\`
↓
\`orderLifecycleService.syncOrderLifecycleMetadata\`
↓
\`productsFirebaseService.upsertProduct\` through \`syncOrderLinesToProducts\`
↓
reload orders / customers / payment agents / order series
↓
Dashboard / Products / Customers / Payment Agent summaries re-read updated state

## Dashboard Page
Dashboard Page
↓
\`useOrders\` / \`useCustomers\` / \`usePaymentAgents\`
↓
\`ordersService.listOrders\`, \`customersService.listCustomers\`, \`paymentAgentsService.listPaymentAgents\`
↓
Dashboard grouping + totals
↓
Loading-date export review
↓
\`handleSaveCustomerRates\`
↓
\`ordersService.getOrderById\` + \`upsertOrder\`
↓
Orders collection refresh

## Payment Agents Page
Payment Agents Page
↓
\`usePaymentAgents.reload\` + \`listPaymentAgentLedger\` + \`useOrders.reload\`
↓
\`buildPaymentAgentAccountingSummary\` + \`calculatePaymentAgentLiveFinance\`
↓
agent table / ledger modal / live-order audit table
↓
manual payment -> \`recordPaymentToAgent\`
↓
\`paymentAgentLedger\` + \`paymentAgents\`
↓
finance refresh

## Customer Page
Customer Page
↓
\`useCustomers\` + \`useOrders\` + \`usePaymentAgents\`
↓
customer summary rows derived from orders
↓
ledger report HTML generation
↓
customer delete -> \`orderLifecycleService.safeDeleteCustomer\`
↓
\`customers\` + \`recycleBin\`

## Product Page
Products Page
↓
\`useProducts\` + \`useOrders\` + supporting hooks
↓
\`getProductStats\` + order/product matching
↓
product save -> \`uploadImageUnsigned\` (optional) -> \`upsertProduct\`
↓
product delete -> \`safeDeleteProduct\`
↓
\`products\` + optional \`recycleBin\`

## Recycle Bin Flow
Recycle Bin Page
↓
\`orderLifecycleService.listRecycleBin\`
↓
restore action -> \`restoreRecycleBinItem\`
↓
entity-specific restore + recycle-bin status update
↓
for orders: settlement + customer receivable re-application

## Payment Agent Repair Flow
Payment Agents Page
↓
\`buildRepairReport\`
↓
\`applyTestingPaymentAgentRepair\`
↓
orders.split rebuild
↓
settlement-ledger rebuild
↓
agent cache rewrite
↓
reload + rescan
`;

const phase8 = `# Phase 8: Collection Map

| Collection | Purpose | Who writes | Who reads |
|---|---|---|---|
| \`businesses/{businessId}/orders\` | Primary persisted orders, embedded order lines, payment-agent splits/events, lifecycle map | \`ordersFirebaseService.upsertOrder\`, dashboard customer-rate save, order repair apply | orders/dashboard/payment-agents/customers/products/suppliers pages; lifecycle service; repair flows |
| \`businesses/{businessId}/orderNumberSeries\` | Order-number series registry and next-number metadata | \`orderNumberSeriesFirebaseService.create/delete/sync\` | orders page series picker; order-series reload |
| \`businesses/{businessId}/counters/orderNumbers\` | Legacy/simple YY order-number counter | \`ordersFirebaseService.allocateNextOrderNumber\` | \`peekNextOrderNumber\`, \`allocateNextOrderNumber\` |
| \`businesses/{businessId}/paymentAgents\` | Payment-agent master records plus cached aggregate finance fields | payment-agent create/edit, settlement apply/reverse, manual payment, repair/recompute, lifecycle delete/restore | payment-agents/orders/dashboard/customers pages; accounting/live-finance helpers |
| \`businesses/{businessId}/paymentAgentLedger\` | Manual payment rows, opening credit rows, order settlement rows, reversal rows | \`recordPaymentToAgent\`, \`applyOrderSettlement\`, \`reverseOrderSettlement\`, repair flows, payment delete reversal | payment-agents page/modals, live-finance recompute, accounting summary, repair report |
| \`businesses/{businessId}/customers\` | Customer master records plus cached receivable/store-credit aggregates | order customer resolution/create, receive payment, customer ledger reconciliation, lifecycle delete/restore | orders/customers/dashboard/products/payment-agents pages |
| \`businesses/{businessId}/customerLedger\` | Customer receivable ledger rows and customer payment rows | \`applyOrderCustomerReceivables\`, \`reverseOrderCustomerReceivables\`, \`recordPaymentToCustomer\`, repair flow | customer ledger service, reconciliation, customers page reports |
| \`businesses/{businessId}/products\` | Manual products, generated order-line products, product-discovery records | products page save, product-discovery save, productCatalogSync, lifecycle delete/restore | products page, orders page generated-product lookup, lifecycle service |
| \`businesses/{businessId}/referenceRecords\` | Normalized registry for WeChat IDs, marka values, detail values, and order numbers | \`referenceRecordsFirebaseService.ensure/upsert\`, lifecycle delete/restore | lifecycle sync and restore flows |
| \`businesses/{businessId}/recycleBin\` | Soft-deleted snapshots for orders/products/customers/paymentAgents/reference records | lifecycle service and recycle-bin service | recycle-bin page and restore flows |
| \`businesses/{businessId}/members\` | business member records for app access / auth bootstrapping | app access/bootstrap services | business access/auth hooks and shells |
| \`businesses/{businessId}/settings\` | app settings documents including workspace password metadata | \`appAccessFirebaseService.saveAppAccessPassword\` and related setup services | settings page, app access shell/business access |
| \`businesses/{businessId}/suppliers\` | Path helper exists, but active supplier page derives suppliers from orders instead of using this collection | No active write path found in current app code | No active read path found in current app screens |
`;

const phase9 = `# Phase 9: Business Event Map

## Create Order
Draft state
↓
validate lines / order number / customer linkage / payment events
↓
resolve customers
↓
resolve payment agents into normalized payment events + splits
↓
write order
↓
update order-number series
↓
generate/update products from lines
↓
apply payment-agent settlement if eligible
↓
apply customer receivable ledger
↓
sync lifecycle dependency map + reference records
↓
reload dependent screens

## Edit Order
Load existing order
↓
edit draft / inline fields / lines / loading dates / payment events
↓
if finance fields unchanged preserve prior payment-agent snapshot state else rebuild it
↓
write order
↓
archive removed generated products
↓
rebuild product catalog rows for remaining lines
↓
apply or reverse settlement
↓
re-apply customer receivables
↓
refresh dependent screens

## Delete Order
Select order
↓
soft delete through lifecycle service in Firebase mode
↓
reverse payment-agent settlement
↓
reverse customer receivables
↓
mark dependent products/customers/payment agents/reference records deleted when no active orders still use them
↓
write recycle-bin snapshots
↓
mark order archived/deleted
↓
reload state

## Loading Date
Open loading-date modal
↓
edit per-line dates
↓
derive top-level loading date
↓
write order
↓
if settlement eligibility changes, re-apply/reverse payment-agent settlement
↓
refresh state

## Payment Agent Assignment
User edits payment breakdown rows in footer/editor
↓
persist only on order save or outside-edit save
↓
resolve event agent names/ids to master payment-agent records
↓
group by agent and compute split snapshot values
↓
write order with normalized paymentAgentSplits/paymentAgentPaymentEvents
↓
apply or reverse settlement
↓
refresh payment-agent summaries

## Payment Agent Payment
Open payment modal or ledger modal
↓
submit manual payment amount/date/method/note
↓
write ledger row
↓
update payment-agent aggregate cache fields
↓
refresh ledger and payment-agent summaries

## Settlement
Order is saved and eligible
↓
normalize payment-agent splits
↓
build desired settlement ledger rows from split snapshots
↓
compare with active settlement rows
↓
reverse stale rows and deactivate them
↓
write desired settlement rows
↓
recompute and persist payment-agent aggregate caches

## Ledger Replay
Read payment-agent or customer ledger
↓
sort active rows
↓
replay opening/payment/usage/pending/reversal/adjustment events in order
↓
compute running balances and transaction rows
↓
render modal/report table

## Dashboard Refresh
Read orders/customers/payment agents
↓
filter dashboard statuses
↓
group lines by effective loading date
↓
compute customer/payment-agent/order/amount summaries
↓
render summary and export rows

## Customer Balance Update
Save order or receive customer payment
↓
for orders: build per-line receivable entries including shipping allocation
↓
for payments: compute receivable reduced vs store credit created
↓
write ledger row
↓
update customer aggregate cache fields
↓
optional later reconciliation from ledger

## Inventory Update
Save order
↓
for each meaningful order line build generated product payload
↓
upsert generated product with sourceOrderIds/sourceLineIds and stock snapshot
↓
on removed lines archive generated products
↓
products page reads updated catalog
`;

const phase10 = `# Phase 10: Risk Map

| Risk type | Concrete evidence from codebase |
|---|---|
| Duplicate calculations | Payment-agent finance is calculated in at least three places: \`calculatePaymentAgentLiveFinance\`, \`computePaymentAgentDirectFinance\`, and \`buildPaymentAgentAccountingSummary\`; customer balance fields are computed both during customer-ledger application/reversal and during \`recalculateCustomerFromLedger\`. |
| Duplicate writes | Order save writes \`orders\` first, then separately writes \`products\`, \`paymentAgentLedger\`, \`paymentAgents\`, \`customerLedger\`, \`customers\`, \`referenceRecords\`; repair flows may rewrite the same order splits and ledger rows again. |
| Duplicate reads | Orders, payment agents, customers, and ledger rows are repeatedly reloaded after save/delete/payment/repair; payment-agents page separately loads orders, agents, and all ledger rows to derive the same finance view. |
| Whole-document writes | \`ordersFirebaseService.upsertOrder\`, \`productsFirebaseService.upsertProduct\`, \`customersFirebaseService.upsertCustomer\`, and most lifecycle writes use \`setDoc(..., { merge: true })\` with full mapped entity payloads rather than narrow field patches. |
| Partial writes | Settlement reversal/deactivation writes only \`active\`, \`isReversed\`, \`updatedAt\`; recycle-bin restore writes lifecycle/status fields only; dashboard customer-rate save rewrites selected line \`customerRate\` values while preserving payment fields. |
| Cached fields | Payment-agent docs store \`creditBalance\`, \`currentDuePayable\`, \`totalOrderAmount\`, \`totalPaidAmount\`, \`totalUsedAmount\`; customer docs store \`currentReceivable\`, \`storeCreditBalance\`, \`totalReceivableGenerated\`, \`totalReceived\`; product docs store generated/order-derived metadata. |
| Snapshot fields | Orders persist \`paymentAgentSplits[].settlementSnapshot\`, optional legacy \`paymentAgentSettlementSnapshot\`, line \`customerSnapshot\`, line \`supplierSnapshot\`, line \`productSnapshot\`, and lifecycle \`dependencyMap\`. |
| Fallbacks | Payment-agent resolution falls back from ids to names but blocks some name fallback cases; \`getOrderPaymentAgentSplits\` fabricates a virtual legacy split from header fields; accounting summary fabricates fallback settlement entries from order snapshots when ledger rows are missing. |
| Repair paths | \`repairPaymentAgentsFromSavedOrders\`, \`applyTestingPaymentAgentRepair\`, \`repairOrderSettlementEntriesFromSplits\`, \`repairCustomerLedgerFromSavedOrders\`, \`recalculateCustomerFromLedger\`, \`recalculateAllCustomersFromLedger\` all exist as explicit repair/rebuild flows. |
| Background syncs | Order save closes UI before background side effects complete, then launches asynchronous series sync, product sync, settlement sync, customer receivable sync, lifecycle sync, and final reload tasks. |
| Multiple implementations of same business rule | Payment-agent order matching appears in \`resolveOrderPaymentAgentMatch\`, \`isOrderMatchedToPaymentAgent\`, and split-based live-finance grouping; order amount/paid/due logic exists in order page helpers and settlement/accounting modules; customer totals exist in page-derived summaries and ledger-derived reconciliation. |
| Embedded aggregate drift risk | Payment-agent accounting module explicitly warns when order snapshot totals differ from active ledger entries and when payment-agent aggregate cache fields differ from ledger-derived totals. |
| Embedded-child write risk | Order lines, loading dates, customer rates, payment-agent splits, and payment-agent events are all embedded inside the order document, so a single order merge write rewrites multiple business sub-domains at once. |
| Mixed source-of-truth risk | Payment-agent state spans order header fields, \`paymentAgentSplits\`, legacy \`paymentAgentSettlementSnapshot\`, \`paymentAgentLedger\`, and payment-agent aggregate caches; customer state spans order lines, \`customerLedger\`, and customer aggregate caches. |
`;

const outputs = {
  "phase-01-system-inventory.md": phase1,
  "phase-02-crud-inventory.md": phase2,
  "phase-03-function-inventory.md": phase3,
  "phase-04-read-graph.md": phase4,
  "phase-05-write-graph.md": phase5,
  "phase-06-payment-agent-audit.md": phase6,
  "phase-07-dependency-graph.md": phase7,
  "phase-08-collection-map.md": phase8,
  "phase-09-business-event-map.md": phase9,
  "phase-10-risk-map.md": phase10,
};

for (const [name, contents] of Object.entries(outputs)) {
  fs.writeFileSync(path.join(docsDir, name), contents);
}

console.log(`Wrote architecture audit docs to ${docsDir}`);
