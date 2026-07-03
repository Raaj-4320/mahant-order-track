# Source-of-Truth Render/Write Trace Map

## Scope

This audit is based only on repository code. No runtime guessing was used.

Covered UI domains:

- Payment Agents
- Orders
- Customers
- Customer Ledger
- Payment Agent Ledger
- Products
- References / order-number series / lifecycle-linked reference records
- Order lifecycle, status, loading date
- Dashboard totals

Notes:

- There is no server-side order-save API/controller in this codebase. Order, customer, product, and payment-agent writes go from client hooks/services directly to Firestore services. See `hooks/useOrders.ts:7-30`, `services/ordersService.ts:5-27`, `services/firebase/ordersFirebaseService.ts:24-123`.
- There is no standalone "References" screen under `app/`. Reference records are created and updated as lifecycle side effects from order flows via `services/orderLifecycleService.ts:90-204` and `services/firebase/referenceRecordsFirebaseService.ts:24-113`.
- Canonical paths introduced during this refactor:
  - `services/models/paymentAgentModel.ts:30-69`
  - `services/models/orderModel.ts:63-126`
- Read-model phase only:
  - UI reads were routed through ScreenModel helpers.
  - Existing write logic was left in place for verification.
  - `services/orders/saveOrderCanonical.ts:21-43` exists but is not wired into UI writes in this phase.

## Payment-Agent Credit Graph

```mermaid
flowchart TD
  UI1[Payment Agents Save Payment]
  UI2[Orders Save / Row Save / Outside Edit / Dashboard Save]
  UI3[Payment Agent Opening Credit Form]

  UI1 --> W1[recordPaymentToAgent]
  UI3 --> W2[upsertPaymentAgent]
  UI2 --> W3[saveOrderCanonical]

  W1 --> DB1[paymentAgentLedger agent_payment]
  W1 --> DB2[paymentAgents opening/cache fields]
  W2 --> DB2
  W3 --> DB3[orders]
  W3 --> W4[repairPaymentAgentsFromSavedOrders]
  W4 --> DB1
  W4 --> DB2

  DB1 --> R1[listPaymentAgentLedger]
  DB2 --> R2[listPaymentAgents]
  DB3 --> R3[listOrders]

  R1 --> C1[getPaymentAgentModel]
  R2 --> C1
  R3 --> C1

  R1 --> C2[getOrderModel]
  R2 --> C2
  R3 --> C2

  C1 --> S1[Payment Agents screen]
  C1 --> S2[Payment Agent ledger modal]
  C2 --> S3[Orders screen credit displays]
```

## Deprecated wrappers

- `services/paymentAgentFinance.ts:21-39` `getPaymentAgentDirectFinance()`
- `services/paymentAgentSelectors.ts:9-22` `getPaymentAgentFinanceSummary()`
- `services/contracts.ts:28-47` `recalculatePaymentAgentsFromOrders()`, `applyOrderSettlement()`, `reverseOrderSettlement()`
- Existing incremental settlement mutators are now legacy wrappers around the old stored-summary approach:
  - `services/firebase/paymentAgentsFirebaseService.ts:304-309`
  - `services/firebase/paymentAgentsFirebaseService.ts:449-560`
  - `services/firebase/paymentAgentsFirebaseService.ts:562-625`

## System-wide flow

```mermaid
flowchart TD
  UI[Screen Component]
  UI --> Hook[use* hook]
  Hook --> Service[get*Service facade]
  Service --> Firebase[Firestore service]
  Firebase --> DB[(Firestore)]

  DB --> FirebaseRead[Firestore read service]
  FirebaseRead --> HookState[hook state]
  HookState --> Derive[screen/useMemo selector or accounting function]
  Derive --> Render[final rendered value]

  UI --> Input[form input / button / control]
  Input --> Handler[save handler]
  Handler --> ServiceWrite[get*Service facade]
  ServiceWrite --> FirebaseWrite[Firestore write service]
  FirebaseWrite --> SideEffects[ledger / lifecycle / series / product sync]
  SideEffects --> DB
```

## Screen summary

| Screen | Main render source | Final render function(s) | Main write entry points | Main DB collections |
|---|---|---|---|---|
| Payment Agents | `usePaymentAgents`, `useOrders`, `useCustomers`, `listPaymentAgentLedger` | `buildPaymentAgentAccountingSummary`, `getPaymentAgentDirectFinance`, local `buildLedgerTable` | `save`, `submitPayment`, `handleLedgerPaymentDelete`, auto repair effect | `paymentAgents`, `paymentAgentLedger`, `orders`, `customers` |
| Orders | `useOrders`, `useCustomers`, `usePaymentAgents`, `useOrderNumberSeries` | local `useMemo` filters/history, `orderTotal`, `orderLinesTotal`, split/payment-event calculators | `onSave`, `saveRowEdit`, `saveOutsideField`, archive/delete lifecycle | `orders`, `paymentAgentLedger`, `paymentAgents`, `customerLedger`, `customers`, `products`, `referenceRecords`, `orderNumberSeries` |
| Dashboard | `useOrders`, `useCustomers`, `usePaymentAgents` | `getDashboardStats`, `getDashboardRows` | `saveRowEdit` | `orders`, `paymentAgentLedger`, `paymentAgents` |
| Customers | `useCustomers`, `useOrders`, `usePaymentAgents` | local `summaries` `useMemo`, `getOrderCustomerReceivableAmount`, `getOrderPaymentAgentDisplay` | delete only from this screen; payment recording is service-supported but not rendered here | `customers`, `orders`, `paymentAgents` |
| Products | `useProducts`, `useOrders`, `usePaymentAgents`, `useCustomers` | `getProductStats`, local `productTableRows` matcher | `save`, `removeProduct` | `products`, `orders` |
| Payment Agent Ledger modal | props from Payment Agents screen + ledger fetch | local `transactionRows`, `paymentRows`, `orderRows`, `paymentEventRows` | `onAddPayment`, `onDeletePayment` | `paymentAgentLedger`, `orders` |
| Customer Ledger modal/view | `activeSummary.ledgerRows` built on Customers page | local `summaries` `useMemo` | no ledger write here | `orders`, `paymentAgents` |
| References / series / lifecycle | not directly rendered as its own page | `useOrderNumberSeries`, `orderLifecycleService.syncOrderLifecycleMetadata` | order save/edit/archive/restore flows | `orderNumberSeries`, `referenceRecords`, `recycleBin` |

References:

- Payment Agents page: `app/payment-agents/page.tsx:44-144`, `app/payment-agents/page.tsx:217-350`, `app/payment-agents/page.tsx:453-608`
- Orders page: `app/orders/page.tsx:883-1043`, `app/orders/page.tsx:1662-1690`, `app/orders/page.tsx:2074-2524`
- Dashboard page: `app/dashboard/page.tsx:40-87`, `app/dashboard/page.tsx:116-185`, `app/dashboard/page.tsx:192-260`
- Customers page: `app/customers/page.tsx:514-617`, `app/customers/page.tsx:885-1097`
- Products page: `app/products/page.tsx:59-200`, `app/products/page.tsx:246-288`, `app/products/page.tsx:309-423`

## Per-screen value lineage

### Payment Agents

| Screen | Displayed value | Component | Final render function | Derived from functions | DB collection | DB field(s) | DB write function | User input/source | Risk |
|---|---|---|---|---|---|---|---|---|---|
| Payment Agents | Agent name/code | `app/payment-agents/page.tsx` table | direct row mapping from `summary.agent` | `buildPaymentAgentAccountingSummary` | `paymentAgents` | `name`, `agentCode` | `paymentAgentsFirebaseService.upsertPaymentAgent` | agent form `save()` | low |
| Payment Agents | Available credit / current credit | `app/payment-agents/page.tsx` table/cards | `summary.currentCredit` | `buildPaymentAgentAccountingSummary` and `getPaymentAgentDirectFinance` | `paymentAgents`, `paymentAgentLedger`, `orders` | stored `creditBalance`, `openingCreditBalance`; ledger `amount`, `creditCreated`, `creditUsed`; order split snapshots | `applyOrderSettlement`, `reverseOrderSettlement`, `recordPaymentToAgent`, repair/recompute | order save/edit, row loading-date/status save, agent payment modal, auto repair | high: stored summary plus recalculated truth |
| Payment Agents | Due/pending payable | `app/payment-agents/page.tsx` | `summary.currentDuePayable` | `buildPaymentAgentAccountingSummary` and `getPaymentAgentDirectFinance` | `paymentAgents`, `paymentAgentLedger`, `orders` | stored `currentDuePayable`, `currentPayable`; ledger `remainingPayable`; order split snapshot | same as above | same as above | high: multiple truths |
| Payment Agents | Total used / total advanced / payments made | `app/payment-agents/page.tsx`, ledger modal | `summary.totalUsed`, `summary.totalAdvanced`, `summary.paymentsMade` | `buildPaymentAgentAccountingSummary` | `paymentAgents`, `paymentAgentLedger` | stored `totalUsedAmount`, `totalPaidAmount`; ledger `creditUsed`, `creditCreated`, `amount`, `type`, `active`, `isReversed` | `recordPaymentToAgent`, settlement apply/reverse, repair/recompute | payment modal, order save/edit | medium-high |
| Payment Agents | Order count / order amount | `app/payment-agents/page.tsx` | `summary.totalOrders`, `summary.totalOrderAmount` | `buildPaymentAgentAccountingSummary` | `orders`, `paymentAgents` | order linkage fields, stored `totalOrdersPaid`, `totalOrderAmount` | order save/edit, recompute | order composer inputs | medium |
| Payment Agent Ledger modal | Transactions / balance rows | `components/payment-agents/PaymentAgentLedgerModal.tsx` | local `transactionRows` and `paymentRows` | `getPaymentAgentDirectFinance`, raw ledger entries, saved orders, payment events | `paymentAgentLedger`, `orders` | ledger fields; order `paymentAgentPaymentEvents`, split snapshots | `recordPaymentToAgent`, `deletePaymentAgentLedgerEntry`, settlement apply/reverse | save payment/delete payment/order save | high: modal mixes direct order facts with ledger facts |

References:

- Screen composition: `app/payment-agents/page.tsx:44-144`, `app/payment-agents/page.tsx:453-608`
- Ledger table rows: `app/payment-agents/page.tsx:217-231`
- Ledger modal derivations: `components/payment-agents/PaymentAgentLedgerModal.tsx:108-260`
- Accounting summary: `services/settlement/paymentAgentAccounting.ts:176-323`
- Direct finance snapshot: `services/paymentAgentFinance.ts:17-62`

### Orders

| Screen | Displayed value | Component | Final render function | Derived from functions | DB collection | DB field(s) | DB write function | User input/source | Risk |
|---|---|---|---|---|---|---|---|---|---|
| Orders | Order number | `app/orders/page.tsx` | direct `draft.number/orderNumber` and history row render | `deriveOrderSeriesFields`, `normalizeEditableOrderNumber`, `getSeriesSuggestion` | `orders`, `orderNumberSeries`, `referenceRecords` | `number`, `orderNumber`, series fields, reference record `value` | `ordersFirebaseService.upsertOrder`, `orderNumberSeriesFirebaseService.syncOrderNumberSeriesFromOrder`, `referenceRecords.ensureReferenceRecord` | order number input / series picker | medium: stored on order and mirrored into series/reference records |
| Orders | Grand total | `app/orders/page.tsx` footer/history | `orderTotal(draft)` and saved `grandTotal` | `orderLinesTotal`, `orderTotal` | `orders` | line qty/rate/shipping; stored `subtotal`, `grandTotal` | `ordersFirebaseService.upsertOrder` | line editors, shipping field | high: derived but stored |
| Orders | Paid amount / due amount / payment status | composer/footer/history | local save payload fields | `calculateOrderAgentPaidTotal`, `calculateOrderRemainingPayable`, `getOrderPaymentStatusFromDue` | `orders` | `paidAmount`, `dueAmount`, `paymentStatus`, split settlement snapshot | `ordersFirebaseService.upsertOrder` | payment-agent split inputs / payment events | high: derived but stored |
| Orders | Payment agent display | table/history/details | `getOrderPaymentAgentDisplay` | legacy fields plus split/event data | `orders`, `paymentAgents` | `paymentAgentId`, `paymentBy`, `paymentAgentName`, `paymentByName`, snapshot fields | `ordersFirebaseService.upsertOrder`; agent docs updated separately | payment-agent selection / split editor | high: duplicated identity fields |
| Orders | Loading date | row table, dashboard, details | direct `order.loadingDate` / row-edit state | local `setRowEdit` coercion | `orders` | `loadingDate` | `ordersFirebaseService.upsertOrder` | `LoadingDateControl` | medium; triggers ledger eligibility changes |
| Orders | Status | row table, dashboard, details | direct `order.status` / row-edit state | local `setRowEdit` coercion | `orders` | `status` | `ordersFirebaseService.upsertOrder` | `OrderStatusControl`, save button | high: drives lifecycle and settlement eligibility |

References:

- Order list/filter/history render: `app/orders/page.tsx:918-991`, `app/orders/page.tsx:2941-3219`
- Full save flow: `app/orders/page.tsx:2074-2524`
- Row loading-date/status save: `app/orders/page.tsx:1631-1690`
- Order Firestore writes: `services/firebase/ordersFirebaseService.ts:86-123`

### Dashboard

| Screen | Displayed value | Component | Final render function | Derived from functions | DB collection | DB field(s) | DB write function | User input/source | Risk |
|---|---|---|---|---|---|---|---|---|---|
| Dashboard | Total orders | `app/dashboard/page.tsx` stat card | `getDashboardStats` | `isDashboardOrder` | `orders` | `status` | order save/edit/archive | order composer / row save | low |
| Dashboard | Total amount | stat card | `getDashboardStats` | `orderTotal` | `orders` | line qty/rate/shipping, stored totals | order save/edit | order composer | medium |
| Dashboard | Orders loading today | stat card | `getDashboardStats` | compare `loadingDate` to current ISO date | `orders` | `loadingDate` | row save/order save | loading date input | medium |
| Dashboard | Pending payments | stat card | `getDashboardStats` | filter `paymentStatus` | `orders` | `paymentStatus` | order save/edit | payment split inputs | medium-high |
| Dashboard | Table paid-by/customer summary | dashboard row table | `getDashboardRows` | `getOrderPaymentAgentDisplay`, `getLineCustomerDisplay` | `orders`, `customers`, `paymentAgents` | line customer ids/names, payment-agent ids/names | order save + customer/agent upserts | order composer | high: joins multiple duplicated identity fields |

References:

- `app/dashboard/page.tsx:40-87`, `app/dashboard/page.tsx:116-185`, `app/dashboard/page.tsx:192-260`
- `services/selectors.ts:10-43`

### Customers and customer ledger

| Screen | Displayed value | Component | Final render function | Derived from functions | DB collection | DB field(s) | DB write function | User input/source | Risk |
|---|---|---|---|---|---|---|---|---|---|
| Customers | Total orders per customer | `app/customers/page.tsx` table | `summaries` `useMemo` | `sameCustomer`, `sortLedgerRowsNewestFirst` | `orders` | line `customerId`, `customerName`; order ids | order save/edit | customer assignment in order lines | medium |
| Customers | Total purchase amount | customers table/modal | `summaries` `useMemo` | `getOrderCustomerReceivableAmount` | `orders` | line qty/rate/shipping allocation | order save/edit and customer ledger apply | order lines | high: derived from orders but customer doc also stores finance summaries elsewhere |
| Customers | Last order / last paid by / last wechat | customers table | `summaries` `useMemo` | `getOrderPaymentAgentDisplay`, timeline helper | `orders`, `paymentAgents` | order date/loadingDate/status/wechat/payment-agent fields | order save/edit | order composer | medium |
| Customer Ledger | Ledger rows in modal | `app/customers/page.tsx` modal | `activeSummary.ledgerRows` | order-to-ledger-row projection | `orders`, `paymentAgents` | order/line fields, payment-agent display | order save/edit only | order line edits | high: UI ledger is derived from orders, not `customerLedger` collection |

References:

- Summary builder: `app/customers/page.tsx:514-617`
- Customer table and modal render: `app/customers/page.tsx:885-1097`

### Products

| Screen | Displayed value | Component | Final render function | Derived from functions | DB collection | DB field(s) | DB write function | User input/source | Risk |
|---|---|---|---|---|---|---|---|---|---|
| Products | Total qty / total amount / catalog value / low-stock KPIs | `app/products/page.tsx` stats | `getProductStats` | order-line aggregation + product stock/rate fields | `products`, `orders` | product `stockQty`, `sellingPrice`, `defaultRmbPerPcs`; order line qty/rate/productId | product save, order->product sync | product form / order save | high: product page mixes catalog truth and order-derived truth |
| Products | Payment agent / customer / wechat / amount per row | product table | local `productTableRows` | line-to-product matcher, `getOrderPaymentAgentDisplay`, `getLineCustomerDisplay`, `joinLineDetails` | `products`, `orders`, `customers`, `paymentAgents` | source ids arrays, order line snapshots, customer/payment-agent ids/names | product sync from order lines, product save, order save | order lines and product form | high: heuristic matcher can drift |
| Products | Product identity fields | add/edit modal and table | direct product fields | `normalizeProduct` in Firebase service | `products` | `name`, `productCode`, `sku`, `marka`, `category`, `unit`, `defaultDim`, prices, stock/status | `productsFirebaseService.upsertProduct` | product form inputs | low-medium |

References:

- Product KPI and row derivations: `app/products/page.tsx:59-200`
- Product save/remove: `app/products/page.tsx:246-288`
- Product reads/writes: `services/firebase/productsFirebaseService.ts:13-97`
- Selector: `services/selectors.ts:69-78`

### References / lifecycle / series

| Screen | Displayed value | Component | Final render function | Derived from functions | DB collection | DB field(s) | DB write function | User input/source | Risk |
|---|---|---|---|---|---|---|---|---|---|
| Orders | series picker suggestion | `app/orders/page.tsx` | `getSeriesSuggestion` | `useOrderNumberSeries`, `mergeOrderSeries`, `backfillSeriesFromOrders` | `orderNumberSeries`, `orders` | series `prefix`, `nextNumber`, `lastUsedNumber`; order `number/orderNumber` | `createOrderNumberSeries`, `syncOrderNumberSeriesFromOrder` | series modal, order save | medium: series partially derived from orders |
| Recycle Bin / lifecycle | deleted/restored reference/product/customer/order state | lifecycle services, recycle-bin screen | lifecycle metadata + recycle entry render | `orderLifecycleService` | `referenceRecords`, `recycleBin`, domain collections | `lifecycle.*`, `status`, recycle timestamps | `syncOrderLifecycleMetadata`, `softDeleteOrder`, `restoreOrder`, `safeDelete*` | order delete/restore and delete buttons | high: lifecycle duplicated across many docs |

References:

- Series hook/service: `hooks/useOrderNumberSeries.ts:7-40`, `services/firebase/orderNumberSeriesFirebaseService.ts:37-109`
- Lifecycle sync: `services/orderLifecycleService.ts:90-204`
- Soft delete / restore: `services/orderLifecycleService.ts:206-544`
- Reference records service: `services/firebase/referenceRecordsFirebaseService.ts:24-113`

## DB read/write trace table

| Collection | Read functions | Write functions | Main screens using it |
|---|---|---|---|
| `businesses/{biz}/orders` | `ordersFirebaseService.listOrders`, `getOrderById`, `listDraftOrders`, `peekNextOrderNumber`, `allocateNextOrderNumber` | `ordersFirebaseService.upsertOrder`, `archiveOrder`, lifecycle `softDeleteOrder`/`restoreOrder` via `upsertOrder` | Orders, Dashboard, Customers, Products, Payment Agents |
| `businesses/{biz}/paymentAgents` | `paymentAgentsFirebaseService.listPaymentAgents`, `getPaymentAgentById` | `upsertPaymentAgent`, `recordPaymentToAgent`, `deletePaymentAgentLedgerEntry` agent update, `applyOrderSettlement`, `reverseOrderSettlement`, `repairPaymentAgentsFromSavedOrders`, `deletePaymentAgent` | Payment Agents, Orders, Dashboard |
| `businesses/{biz}/paymentAgentLedger` | `paymentAgentLedgerFirebaseService.listPaymentAgentLedgerEntries`, `paymentAgentsFirebaseService.listPaymentAgentLedger` | `recordPaymentToAgent`, `deletePaymentAgentLedgerEntry`, `applyOrderSettlement`, `reverseOrderSettlement`, `repairPaymentAgentsFromSavedOrders`, `paymentAgentLedgerFirebaseService.createPaymentAgentLedgerEntry` | Payment Agents, ledger modal |
| `businesses/{biz}/customers` | `customersFirebaseService.listCustomers`, `getCustomerById`; `customerLedgerFirebaseService.recalculate*` also reads | `upsertCustomer`, `recordPaymentToCustomer`, `deleteCustomer`, lifecycle restore/delete | Customers, Orders, Dashboard, Products |
| `businesses/{biz}/customerLedger` | `customerLedgerFirebaseService.listCustomerLedgerEntries` | `customerLedgerService.applyOrderCustomerReceivables` via Firebase service, `reverseOrderCustomerReceivables`, `repairCustomerLedgerFromOrders` | backend/side effects; not the main Customers UI ledger |
| `businesses/{biz}/products` | `productsFirebaseService.listProducts`, `getProductById` | `upsertProduct`, `archiveProduct`, lifecycle safe delete/restore, order product sync | Products, Orders |
| `businesses/{biz}/orderNumberSeries` | `orderNumberSeriesFirebaseService.listOrderNumberSeries` | `createOrderNumberSeries`, `syncOrderNumberSeriesFromOrder`, `deleteOrderNumberSeries` | Orders |
| `businesses/{biz}/referenceRecords` | `referenceRecordsFirebaseService.listReferenceRecords`, `getReferenceRecordById` | `ensureReferenceRecord`, `upsertReferenceRecord` | lifecycle/order side effects |
| `businesses/{biz}/recycleBin` | `recycleBinFirebaseService.listRecycleBinEntries`, `getRecycleBinEntryById` | `upsertRecycleBinEntry` | Recycle Bin, lifecycle |

References:

- Orders: `services/firebase/ordersFirebaseService.ts:24-123`
- Payment agents: `services/firebase/paymentAgentsFirebaseService.ts:170-625`
- Payment-agent ledger: `services/firebase/paymentAgentLedgerFirebaseService.ts:11-31`
- Customers: `services/firebase/customersFirebaseService.ts:20-99`
- Customer ledger: `services/firebase/customerLedgerFirebaseService.ts:16-151`
- Products: `services/firebase/productsFirebaseService.ts:45-97`
- Series: `services/firebase/orderNumberSeriesFirebaseService.ts:37-109`
- Reference records: `services/firebase/referenceRecordsFirebaseService.ts:24-113`
- Recycle bin: `services/firebase/recycleBinFirebaseService.ts:17-39`

## Mediator functions

| Function | File | Type | Reads | Writes | Calculates | Can be removed? | Should be centralized? |
|---|---|---|---|---|---|---|---|
| `buildPaymentAgentAccountingSummary` | `services/settlement/paymentAgentAccounting.ts:176-323` | aggregator | orders, agents, ledger, customers | no | yes | no | yes |
| `getPaymentAgentDirectFinance` | `services/paymentAgentFinance.ts:17-62` | summary adapter | agent doc only | no | yes | maybe folded into canonical model | yes |
| `getPaymentAgentFinanceSummary` | `services/paymentAgentSelectors.ts:5-20` | selector wrapper | agents, orders | no | yes | yes, thin wrapper | yes |
| `getDashboardStats` | `services/selectors.ts:12-24` | selector | orders | no | yes | maybe | yes |
| `getDashboardRows` | `services/selectors.ts:26-43` | selector | orders, customers, paymentAgents | no | yes | maybe | yes |
| `getProductStats` | `services/selectors.ts:69-78` | selector | products, orders | no | yes | maybe | yes |
| Customers `summaries` `useMemo` | `app/customers/page.tsx:514-594` | screen-only projector | customers, orders, paymentAgents | no | yes | yes, should move out of page | yes |
| Products `productTableRows` `useMemo` | `app/products/page.tsx:119-200` | screen-only projector | products, orders, customers, paymentAgents | no | yes | yes | yes |
| Dashboard `filtered` local memo | `app/dashboard/page.tsx:66-84` | view filter | rows | no | yes | keep local | no |
| Orders `onSave` payload builder | `app/orders/page.tsx:2074-2524` | orchestration | draft state, customers, agents, series | yes | yes | no | yes |
| Orders `saveRowEdit` | `app/orders/page.tsx:1662-1690` | shortcut writer | order row state | yes | limited | maybe fold into canonical save path | yes |
| `orderLifecycleService.syncOrderLifecycleMetadata` | `services/orderLifecycleService.ts:90-204` | side-effect orchestrator | orders/products/customers/paymentAgents/reference records | yes | yes | no | yes |

## Duplicate truths in DB

| Domain | Duplicate/conflicting truth |
|---|---|
| Orders | `number` and `orderNumber` are both written together in `ordersFirebaseService.upsertOrder` after normalization. `services/firebase/ordersFirebaseService.ts:91-106` |
| Orders | `subtotal`, `grandTotal`, `paidAmount`, `dueAmount`, `paymentStatus` are stored even though they are recalculated from lines/splits during save. `app/orders/page.tsx:2315-2344` |
| Orders / payment agent | `paymentAgentId`, `paymentBy`, `paymentByName`, `paymentAgentName`, `paymentAgentSnapshot`, `paymentAgentSettlementSnapshot`, `paymentAgentSplits`, and `paymentAgentPaymentEvents` all represent overlapping payment-agent truth. `app/orders/page.tsx:2305-2344` |
| Payment agents | `creditBalance`, `currentDuePayable`, `currentPayable`, `totalPaidAmount`, `totalUsedAmount`, `totalOrderAmount`, `totalOrdersPaid`, `totalPayableAmount` are stored on the agent doc but recomputed from ledger/orders by `writeRecomputedAgentFinance`. `services/firebase/paymentAgentsFirebaseService.ts:83-113`, `services/settlement/paymentAgentAccounting.ts:176-323` |
| Customers | `outstandingAmount`, `totalSpent`, `currentReceivable`, `storeCreditBalance`, `totalReceived`, `totalReceivableGenerated` are stored on customer docs while customer-screen ledger view is recomputed from orders. `services/firebase/customersFirebaseService.ts:64-88`, `app/customers/page.tsx:514-594` |
| Products | `defaultRmbPerPcs` and `sellingPrice` are normalized to each other and used interchangeably. `services/firebase/productsFirebaseService.ts:15-37` |
| Products | order-linked products store both catalog fields and source-order/source-line arrays; product page also heuristically re-matches rows back to orders. `app/products/page.tsx:119-173` |
| References | order number, WeChat, marka, and detail values exist on orders and in `referenceRecords`. `services/orderLifecycleService.ts:104-125` |

## Derived fields that should not be stored

- Order `subtotal`, `grandTotal`, `paidAmount`, `dueAmount`, `paymentStatus` should be calculated from lines, shipping, splits, and payment events at read time or in one canonical save function. Current write path: `app/orders/page.tsx:2315-2344`.
- Payment-agent finance summary fields on the agent doc should be treated as cache only, because `writeRecomputedAgentFinance` can regenerate them from ledger/orders. `services/firebase/paymentAgentsFirebaseService.ts:83-113`.
- Customer finance summary fields should be treated as cache only, because receivable/credit truth is ledger-driven. `services/firebase/customersFirebaseService.ts:64-88`, `services/firebase/customerLedgerFirebaseService.ts:34-48`.
- Product `totalAmount`-style screen values should not be stored on product docs; screen already derives them from order lines. `services/selectors.ts:69-78`, `app/products/page.tsx:174-200`.

## Stored fields that should become canonical

- Order `status` and `loadingDate` should stay canonical because downstream settlement eligibility depends on them. `services/settlement/orderCreditEligibility.ts:16-31`.
- Payment-agent ledger entry `id`, `agentId`, `type`, `active`, `isReversed`, `reversalOfId`, `settlementHash`, `sourceOrderId`, `sourcePaymentAgentSplitId` should remain canonical because settlement repair/apply/reverse logic keys off them. `services/settlement/paymentAgentLedger.ts:104-172`, `services/firebase/paymentAgentsFirebaseService.ts:327-359`, `services/firebase/paymentAgentsFirebaseService.ts:490-620`.
- Customer ledger entry ids per order line should stay canonical for reversal and lifecycle dependency mapping. `services/orderLifecycleService.ts:164-203`, `services/firebase/customerLedgerFirebaseService.ts:90-151`.
- Order-number series `prefix`, `lastUsedNumber`, `nextNumber` should stay canonical if the series feature remains separate. `services/firebase/orderNumberSeriesFirebaseService.ts:64-98`.

## Architecture proposal

### Target centralized functions

1. `getPaymentAgentScreenModel(agentId)`
   - Read agent doc, active ledger rows, eligible saved orders, optionally customer joins.
   - Ignore stored agent summary fields except as cache/debug.
   - Recalculate credit, due, used, advanced, payments, order count, warnings.
   - Return screen-ready cards plus ledger rows plus drift diagnostics.

2. `getOrderScreenModel(orderId)`
   - Read one order, referenced customers/agents/products/series.
   - Recalculate totals, paid/due/payment status, payment-agent display, lifecycle warnings.
   - Return canonical render payload for Orders and Dashboard rows.

3. `getCustomerScreenModel(customerId)`
   - Read customer doc, related order lines, customer ledger rows.
   - Return one canonical customer ledger summary and customer-finance diagnostics.

4. `getLedgerScreenModel(entityId, entityType)`
   - Read raw ledger entries only.
   - Build normalized transaction rows shared by customer/payment-agent ledger UIs.

5. `saveOrderCanonical(input)`
   - Validate order number, lines, customers, payment-agent splits/events.
   - Persist order doc.
   - In one transaction-orchestrated pipeline: settlement apply/reverse, customer receivables, lifecycle refs, series sync, product sync.
   - Replace `onSave`, `saveRowEdit`, and `saveOutsideField` ad hoc field writers.

6. `savePaymentAgentCanonical(input)`
   - Persist only identity/opening-credit canonical fields directly.
   - Recompute finance fields from ledger after every write.
   - Enforce single opening-credit row.

### Centralization opportunities

- Move Customers page `summaries` projection out of `app/customers/page.tsx` into `services/customers/customerScreenModel.ts`.
- Move Products page `productTableRows` matcher out of the page into a dedicated screen-model builder; current heuristic matcher should be testable and shared. `app/products/page.tsx:119-200`.
- Fold `getPaymentAgentDirectFinance`, `getPaymentAgentFinanceSummary`, and parts of `buildPaymentAgentAccountingSummary` into one canonical payment-agent screen model.
- Unify dashboard row rendering with Orders row rendering through a single `getOrderScreenModel`.

## Migration / refactor plan

1. Create read-side screen-model builders first.
   - No behavior change.
   - Replace page-local `useMemo` projections with shared pure functions.

2. Introduce canonical write orchestration for orders.
   - Start by wrapping existing `onSave` and `saveRowEdit`.
   - Make row loading-date/status updates call the same canonical order save path with a narrowed patch.

3. Reclassify stored summary fields as cache.
   - Keep writing them temporarily.
   - Add assertions comparing stored values against canonical computed values.

4. Normalize payment-agent truth.
   - Prefer ledger entries + order eligibility as source of truth.
   - Keep agent doc totals as derived cache only.

5. Normalize customer truth.
   - Pick one ledger-backed receivable model and make customer-screen UI use it instead of recomputing only from orders.

6. Remove overlapping identity fields gradually.
   - Start with order payment-agent identity fields and product order-link matcher fields.

## Risks and bugs

- Unchanged order saves still write because `ordersFirebaseService.upsertOrder` always stamps a fresh `updatedAt` before noop comparison. `services/firebase/ordersFirebaseService.ts:90-101`. That defeats true noop save detection.
- Payment-agent screen auto-repair runs in a page `useEffect`, not behind an explicit admin action. `app/payment-agents/page.tsx:91-103`. That can surprise users and mutate data on page load.
- Payment-agent screen values come from both stored agent summary fields and recomputed ledger/order values. `services/paymentAgentFinance.ts:17-62`, `services/settlement/paymentAgentAccounting.ts:176-323`.
- Customers screen "ledger" is not sourced from `customerLedger`; it is rebuilt from orders. `app/customers/page.tsx:514-594`. This can diverge from backend receivable ledger truth.
- Products screen matches products back to order lines using heuristics beyond canonical ids. `app/products/page.tsx:129-154`. Drift is possible if marka/details collide.
- Order side effects are not one atomic transaction across order doc, customer ledger, payment-agent ledger, lifecycle refs, and product sync. `app/orders/page.tsx:2348-2524`. Partial success is explicitly tolerated with warnings.

## Final conclusions

- Payment Agents screen truth is not single-source today. It renders a hybrid of agent-doc caches, payment-agent ledger rows, and eligible saved orders. Main derivation lives in `services/settlement/paymentAgentAccounting.ts:176-323`.
- Orders screen writes directly to Firestore, then performs background side effects for series, products, payment-agent ledger, customer ledger, and lifecycle metadata. Main save path is `app/orders/page.tsx:2074-2524`.
- Dashboard row "Save" is a shortcut order write that updates only the order doc plus payment-agent settlement apply/reverse. It does not run customer receivable or lifecycle sync. `app/dashboard/page.tsx:157-185`.
- Orders row "Save" inside Orders screen behaves the same pattern as Dashboard row save: order write plus payment-agent settlement apply/reverse only. `app/orders/page.tsx:1662-1690`.
- Customer ledger UI is currently an order-derived view, not a direct render of the `customerLedger` collection. `app/customers/page.tsx:514-594`.
- The highest-value centralization target is one canonical order read model plus one canonical order save pipeline, because Orders is the upstream writer for Payment Agents, Customers, Products, References, and Dashboard.
