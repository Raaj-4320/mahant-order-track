# Truth Ownership

This Phase 2 document is documentation only. No UI, save, ledger, loading-date, or settlement behavior was changed while producing it.

## Verification Baseline

- `npm run check:type`: passed
- `npm run verify:screen-models`: passed
- Phase 1 read-centering baseline: [Phase1_Final_Report.md](/X:/mahant-order-track/Phase1_Final_Report.md)
- System-wide render/write lineage baseline: [docs/source-of-truth-render-write-trace-map.md](/X:/mahant-order-track/docs/source-of-truth-render-write-trace-map.md)

## Duplicate-Truth Graph

```mermaid
flowchart TD
  O[orders]
  PA[paymentAgents]
  PAL[paymentAgentLedger]
  C[customers]
  CL[customerLedger]
  P[products]
  R[referenceRecords]
  S[orderNumberSeries]

  O -->|paymentAgentId / paymentBy / paymentAgentName / snapshot / splits / events| PA
  O -->|paymentAgentSettlementSnapshot mirrors settlement facts| PAL
  PA -->|creditBalance / due / totals cache| PAL
  C -->|currentReceivable / totalReceived / storeCredit cache| CL
  P -->|sourceOrderId / sourceLineId / source arrays mirror order lines| O
  O -->|number / orderNumber mirrors| S
  O -->|orderNumber / wechat / marka / detail mirrors| R
  O -->|status / loadingDate drive lifecycle and settlement eligibility| PAL
```

## Ownership Matrix

| Domain | Business value | Canonical truth | Cache | Snapshot | Legacy duplicate | Writers | Readers | Risk | Decision |
|---|---|---|---|---|---|---|---|---|---|
| Payment Agents | Available credit | `paymentAgentLedger` active unreversed entries plus saved eligible order settlements; canonical keys are ledger `agentId`, `type`, `active`, `isReversed`, `creditCreated`, `creditUsed` in [services/settlement/paymentAgentLedger.ts](/X:/mahant-order-track/services/settlement/paymentAgentLedger.ts:104) and repair/apply/reverse in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449) | `paymentAgents.creditBalance` in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:83) | order split settlement snapshots inside `orders.paymentAgentSettlementSnapshot` and `orders.paymentAgentSplits` in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2356) | `paymentAgents.openingCreditBalance` is identity/opening-state, but current screen truth also reads cached `creditBalance` in [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:95) | `upsertPaymentAgent`, `recordPaymentToAgent`, `applyOrderSettlement`, `reverseOrderSettlement`, `repairPaymentAgentsFromSavedOrders`, `writeRecomputedAgentFinance` in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:184) | payment-agent model and ledger model in [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:60), [services/models/paymentAgentLedgerModel.ts](/X:/mahant-order-track/services/models/paymentAgentLedgerModel.ts:72) | high: multiple writers touch both ledger truth and cached summary fields | keep ledger entries canonical; treat agent summary fields as cache only |
| Payment Agents | Due / pending payable | `paymentAgentLedger.remainingPayable` across active unreversed settlement rows in [services/settlement/paymentAgentAccounting.ts](/X:/mahant-order-track/services/settlement/paymentAgentAccounting.ts:244) | `paymentAgents.currentDuePayable`, `currentPayable`, `totalPayableAmount` in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:163) | `orders.paymentAgentSettlementSnapshot.remainingPayable` in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2366) | `currentPayable` duplicates `currentDuePayable` updates in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:164) | same writer set as available credit | payment-agent screen and modal through screen models; accounting audit compares cache vs recompute in [services/settlement/paymentAgentAccounting.ts](/X:/mahant-order-track/services/settlement/paymentAgentAccounting.ts:279) | high: same business value stored on agent doc in three forms | keep ledger-derived due canonical; classify agent due fields as cache |
| Payment Agents | Orders count / order amount / used credit / advance payments | settlement ledger rows and eligible saved orders in [services/settlement/paymentAgentAccounting.ts](/X:/mahant-order-track/services/settlement/paymentAgentAccounting.ts:176) | `paymentAgents.totalOrdersPaid`, `totalOrderAmount`, `totalUsedAmount`, `totalPaidAmount` in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:159) | order-level settlement snapshot and payment events in [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:136) | agent-doc counters can drift from ledger and orders | same payment-agent writer set plus order save side effects in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2449) | payment-agent screen, order model, dashboard model | high | keep ledger/orders canonical; keep agent totals as cache during Phase 3 transition |
| Orders | Order totals | `orders.lines`, `shippingPrice`; calculations live in `orderLinesTotal`, `orderTotal`, split math reused by order model in [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:224) | stored `orders.subtotal`, `grandTotal`, `paidAmount`, `dueAmount`, `paymentStatus` written in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2346) | none | derived totals stored back onto the order document | `onSave`, draft save, row saves, dashboard row save through `ordersFirebaseService.upsertOrder` in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2102), [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86) | orders model, dashboard model, customers/product projections via order reads | high: stored derived fields can be stale | keep lines and shipping canonical; classify saved totals as cache |
| Orders | Payment-agent identity on order | canonical link should be `paymentAgentId` plus live agent doc in [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:120) | none | `paymentAgentSnapshot`, `paymentAgentSettlementSnapshot`, `paymentAgentSplits`, `paymentAgentPaymentEvents` in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2353) | `paymentBy`, `paymentByName`, `paymentAgentName` duplicate identity in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2349) | full save, draft save, row save preserve these fields via `upsertOrder`; side effects also use them in settlement apply/reverse in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449) | order model, dashboard model, customers model, products model | high: deleted or renamed agents can reappear from stale identity fields | keep `paymentAgentId` canonical; keep snapshots for audit/history only; mark name duplicates legacy |
| Orders | Settlement snapshot | payment-agent ledger rows keyed by `settlementHash`, `sourceOrderId`, `sourcePaymentAgentSplitId` in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:550) | none | `orders.paymentAgentSettlementSnapshot` and split-level settlement snapshots in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2356) | order snapshot can differ from ledger recompute; verifier already warns about drift | `onSave` builds snapshot in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2356) | order model reads snapshots for display in [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:136) | high | keep ledger canonical; keep order snapshot as historical snapshot, not truth |
| Orders | Payment events | `orders.paymentAgentPaymentEvents` in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2328) | grouped splits derived from events in [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:351) | `paymentAgentSnapshot` on each event in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:389) | `paymentBy`, `paymentAgentName` inside each event duplicate identity | full save and draft save write normalized events in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2138), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2328) | order model and payment-agent ledger model | medium-high | keep payment events canonical within the order; classify per-event names as snapshot/legacy identity |
| Orders | Order number | `orders.number` and `orders.orderNumber` are written together in [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:92) | `orderNumberSeries.lastUsedNumber` and `nextNumber` track allocation in [services/firebase/orderNumberSeriesFirebaseService.ts](/X:/mahant-order-track/services/firebase/orderNumberSeriesFirebaseService.ts:78) | reference record `type=orderNumber` mirrors it in [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:112) | `number` and `orderNumber` are direct duplicates | `upsertOrder`, `syncOrderNumberSeriesFromOrder`, `ensureReferenceRecord` | order model, orders UI, lifecycle, references | high | choose one order field later; keep series canonical for numbering state; keep reference record as searchable mirror |
| Orders | Status | `orders.status` in [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:93) | none | mirrored into lifecycle/reference metadata during delete/restore in [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:216) | no direct duplicate field, but many downstream effects depend on it | full save, row save, archive/restore in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2343), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1631) | order model, dashboard model, payment-agent settlement eligibility in [services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:16) | medium-high because many side effects depend on a single field | keep canonical |
| Orders | Loading date | `orders.loadingDate` in [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:93) | none | reflected into UI row state and dashboard groupings | no duplicate storage, but coupled behavior exists because eligibility checks read it | full save and row save in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1631), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2343) | orders model, dashboard model, settlement eligibility checks | medium-high | keep canonical; decouple write side later, not in Phase 2 |
| Payment Agent Ledger | Settlement rows | `paymentAgentLedger` documents with `type=order_settlement`, `active`, `isReversed`, `reversalOfId`, `settlementHash` in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:537) | agent doc counters recomputed from them | order snapshots mirror them | legacy rows without `sourcePaymentAgentSplitId` are still tolerated in apply/reverse | `applyOrderSettlement`, `reverseOrderSettlement`, repair, payment delete | payment-agent model, ledger model, repair logic | high: multiple mutators and reversal logic | keep ledger rows canonical |
| Payment Agent Ledger | Agent payment rows | `paymentAgentLedger` documents with `type=agent_payment` from [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:215) | agent doc `creditBalance`, `currentDuePayable`, `totalPaidAmount` updates | none | none | `recordPaymentToAgent`, `deletePaymentAgentLedgerEntry` | payment-agent model and ledger model | medium-high | keep ledger row canonical; cached agent fields remain temporary |
| Customers | Customer balance | `customerLedger` entries and per-customer recompute helpers in [services/firebase/customerLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/customerLedgerFirebaseService.ts:38) | `customers.currentReceivable`, `storeCreditBalance`, `totalReceived`, `totalReceivableGenerated`, `outstandingAmount`, `totalSpent` in [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:83) | order line customer snapshots in `orders.lines[].customerSnapshot` paths used by order model | `outstandingAmount` duplicates `currentReceivable`; `totalSpent` duplicates `totalReceivableGenerated` | `upsertCustomer`, `recordPaymentToCustomer`, `applyOrderCustomerReceivables`, `reverseOrderCustomerReceivables` | customer model, order model, dashboard/product joins, customer ledger service | high | keep customer ledger canonical; customer doc finance fields are cache |
| Customers | Customer ledger UI | currently rebuilt from orders via customer model in [services/models/customerLedgerModel.ts](/X:/mahant-order-track/services/models/customerLedgerModel.ts:11) | backend also stores `customerLedger` collection | none | UI ledger and DB ledger are separate truths today | order save side effects and customer payments write `customerLedger`; customers UI reads orders instead | customer screen and modal | high | keep DB customer ledger canonical in Phase 3; current UI model is read-only compatibility layer |
| Products | Product/order-line link | `products.sourceOrderId`, `sourceLineId`, `sourceOrderIds`, `sourceLineIds` written by [services/productCatalogSync.ts](/X:/mahant-order-track/services/productCatalogSync.ts:47) | none | product carries order-line discovery snapshot fields preserved by `upsertProduct` in [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:76) | product page also heuristically re-matches rows to order lines in [services/models/productModel.ts](/X:/mahant-order-track/services/models/productModel.ts:76) | `syncOrderLinesToProducts`, `archiveProductsForRemovedOrderLines`, manual `upsertProduct` | product model, product page | high | keep source ids canonical; mark heuristic rematching as compatibility logic |
| Products | Price basis | product catalog price fields in [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:68) | none | order lines copy rates at order time | `defaultRmbPerPcs` and `sellingPrice` are normalized interchangeably in [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:15) | `upsertProduct`, order line creation copies values into orders | product model, orders model, dashboard/product stats | medium | choose one canonical price basis later |
| Dashboard | KPI totals | live orders rendered through [services/models/dashboardModel.ts](/X:/mahant-order-track/services/models/dashboardModel.ts:10) | stored order caches such as `paymentStatus`, `grandTotal` can influence KPI values | none | dashboard is a reader of upstream duplicate truths, not its own storage domain | no dashboard writer; row save delegates to order writes in [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:157) | dashboard model only | medium | no new canonical storage; consume canonical order/customer/agent models |
| Lifecycle | Deleted/restored state | lifecycle metadata and recycle-bin entries updated by [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:216) and [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:414) | mirrored lifecycle flags on reference records in [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:354) | recycle-bin entry is an archival snapshot | same deletion state can exist on domain doc, recycle bin, and reference record | `softDeleteOrder`, `restoreOrder`, `safeDelete*` | recycle-bin UI, lifecycle sync, references | high | keep domain doc status and recycle-bin entry canonical for lifecycle; keep reference flags as mirror |
| References | Searchable reference values | source values originate on orders and related entities; records are mirrored through `ensureReferenceRecord` in [services/firebase/referenceRecordsFirebaseService.ts](/X:/mahant-order-track/services/firebase/referenceRecordsFirebaseService.ts:45) | none | `referenceRecords.lifecycle.*`, `sourceOrderId` preserve origin snapshot | order number, WeChat, marka, detail all duplicate source-doc fields | `syncOrderLifecycleMetadata`, `upsertReferenceRecord`, restore/delete flows | lifecycle service and any references consumers | medium-high | keep source domain fields canonical; keep reference records as searchable mirror only |
| Order Number Series | Series allocation state | `orderNumberSeries.prefix`, `lastUsedNumber`, `nextNumber` in [services/firebase/orderNumberSeriesFirebaseService.ts](/X:/mahant-order-track/services/firebase/orderNumberSeriesFirebaseService.ts:61) | order docs mirror allocated numbers | none | order doc `number/orderNumber` duplicates rendered series output | `createOrderNumberSeries`, `syncOrderNumberSeriesFromOrder`, delete | orders UI, hook, service | medium | keep series document canonical for allocation state; keep order number as assigned output |

## Writer Ownership Table

| Domain | Value / field group | Writers | Multiple writers? | Dangerous? | Reference |
|---|---|---|---|---|---|
| Orders | `number`, `orderNumber`, `status`, `loadingDate`, totals, payment-agent snapshots, splits, events | `onSave`, draft save, row save, dashboard row save via `ordersFirebaseService.upsertOrder` | yes | yes | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2102), [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86), [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:157) |
| Payment Agents | finance summary cache fields | `upsertPaymentAgent`, `recordPaymentToAgent`, `applyOrderSettlement`, `reverseOrderSettlement`, `repairPaymentAgentsFromSavedOrders`, `writeRecomputedAgentFinance` | yes | yes | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:83) |
| Payment Agent Ledger | settlement rows | `applyOrderSettlement`, `reverseOrderSettlement`, repair flow | yes | yes | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449) |
| Payment Agent Ledger | payment rows | `recordPaymentToAgent`, `deletePaymentAgentLedgerEntry` | yes | medium | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:215) |
| Customers | finance summary cache fields | `recordPaymentToCustomer`, `applyOrderCustomerReceivables`, `reverseOrderCustomerReceivables`, manual `upsertCustomer` | yes | yes | [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:35), [services/firebase/customerLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/customerLedgerFirebaseService.ts:87) |
| Customer Ledger | ledger rows | `recordPaymentToCustomer`, `applyOrderCustomerReceivables`, `reverseOrderCustomerReceivables` | yes | yes | [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:57), [services/firebase/customerLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/customerLedgerFirebaseService.ts:116) |
| Products | source-order/source-line links | `syncOrderLinesToProducts`, manual `upsertProduct`, archive helpers | yes | medium-high | [services/productCatalogSync.ts](/X:/mahant-order-track/services/productCatalogSync.ts:61), [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:68) |
| References | mirrored reference rows | `syncOrderLifecycleMetadata`, `upsertReferenceRecord`, restore/delete lifecycle updates | yes | medium | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:97), [services/firebase/referenceRecordsFirebaseService.ts](/X:/mahant-order-track/services/firebase/referenceRecordsFirebaseService.ts:100) |
| Order Number Series | series allocation | `createOrderNumberSeries`, `syncOrderNumberSeriesFromOrder`, delete | yes | medium | [services/firebase/orderNumberSeriesFirebaseService.ts](/X:/mahant-order-track/services/firebase/orderNumberSeriesFirebaseService.ts:47) |

## Reader Ownership Table

| Domain | Value / field group | Primary readers | Direct stored-summary read still present? | Reference |
|---|---|---|---|---|
| Payment Agents | credit, due, totals, order count | `getPaymentAgentModel()`, `getPaymentAgentLedgerModel()` | yes; model still reads agent cache fields for parity and drift checks | [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:60), [services/models/paymentAgentLedgerModel.ts](/X:/mahant-order-track/services/models/paymentAgentLedgerModel.ts:72) |
| Orders | totals, payment-agent display, events, customer display, search text | `getOrderModel()` | yes; order model still consumes stored order summaries for parity fallback | [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:126) |
| Customers | balance summary, last order, order counts | `getCustomerModels()` | yes; customer model is still compatibility-shaped around order-derived and customer-doc summary values | [services/models/customerModel.ts](/X:/mahant-order-track/services/models/customerModel.ts:143) |
| Customer Ledger | modal ledger rows | `getCustomerLedgerModel()` | no direct customer-doc summary read in UI; but source is order-derived compatibility model, not DB ledger | [services/models/customerLedgerModel.ts](/X:/mahant-order-track/services/models/customerLedgerModel.ts:11) |
| Products | KPIs and product rows | `getProductModel()` | yes; product model reads catalog plus source-order link fields | [services/models/productModel.ts](/X:/mahant-order-track/services/models/productModel.ts:37) |
| Dashboard | KPIs and row summaries | `getDashboardModel()` | indirectly yes; it consumes order fields that include stored payment/totals cache | [services/models/dashboardModel.ts](/X:/mahant-order-track/services/models/dashboardModel.ts:10) |
| References / Series / Lifecycle | suggestions and mirrored search values | hooks and lifecycle services | yes, by design; these are mirror domains | [hooks/useOrderNumberSeries.ts](/X:/mahant-order-track/hooks/useOrderNumberSeries.ts:6), [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:97) |

## Dangerous Multi-Writer Fields

| Field or field group | Why dangerous | Writers | Reference |
|---|---|---|---|
| `paymentAgents.creditBalance` | changes from manual payment, settlement apply/reverse, repair, and recompute; can disagree with ledger | `recordPaymentToAgent`, `applyOrderSettlement`, `reverseOrderSettlement`, `writeRecomputedAgentFinance` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:83) |
| `paymentAgents.currentDuePayable` / `currentPayable` | updated incrementally and also recomputed from ledger | same as above | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:163) |
| `orders.paymentAgentId` / `paymentBy` / `paymentAgentName` | same business identity is written from multiple save paths and preserved in snapshots/events | full save, draft save, row save, dashboard row save | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2349) |
| `orders.paidAmount` / `dueAmount` / `paymentStatus` | calculated at save time and then reused as if canonical later | full save and draft save | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2185), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2346) |
| `customers.currentReceivable` / `outstandingAmount` | customer payment flow and order receivable apply/reverse all rewrite them | `recordPaymentToCustomer`, `applyOrderCustomerReceivables`, `reverseOrderCustomerReceivables` | [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:83), [services/firebase/customerLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/customerLedgerFirebaseService.ts:143) |
| `products.sourceOrderIds` / `sourceLineIds` | manual product edits coexist with order-sync ownership | `syncOrderLinesToProducts`, `upsertProduct` | [services/productCatalogSync.ts](/X:/mahant-order-track/services/productCatalogSync.ts:61), [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:68) |

## Reader/Writer Notes By Requested Example

### Payment agent credit

- Canonical later: ledger rows plus saved-order eligibility logic.
- Current cache: `paymentAgents.creditBalance`.
- Writers: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:215), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:562).
- Readers: [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:60), [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:136).

### Payment agent due

- Canonical later: active settlement ledger `remainingPayable`.
- Current cache: `paymentAgents.currentDuePayable`, `currentPayable`, `totalPayableAmount`.
- Drift/audit comparison exists in [services/settlement/paymentAgentAccounting.ts](/X:/mahant-order-track/services/settlement/paymentAgentAccounting.ts:279).

### Payment-agent identity on orders

- Canonical later: `paymentAgentId` plus live agent lookup.
- Snapshots kept: `paymentAgentSnapshot`, split snapshots, event snapshots.
- Legacy duplicates: `paymentBy`, `paymentByName`, `paymentAgentName`.

### Settlement snapshots

- Canonical later: ledger entries with `settlementHash` and reversal state.
- Current order snapshot is historical compatibility only.

### Order totals

- Canonical later: line math plus shipping.
- Current stored order summary fields are cache.

### Customer balance / customer ledger

- Canonical later: `customerLedger` plus recompute.
- Current customer screen still mixes stored customer summary fields and order-derived ledger rows.

### Product/order-line links

- Canonical later: explicit source ids.
- Current product screen still tolerates heuristic rematching for older or incomplete rows.

### Order status / loading date

- Canonical now and later: order document fields.
- No Phase 2 behavior change was made; settlement and lifecycle coupling remains write-side debt.

### Order number / series / reference records

- Canonical later:
  - numbering state: `orderNumberSeries`
  - assigned order value: one order field, not two
  - searchable copies: `referenceRecords`

## Phase 3 Recommendation List

1. Centralize payment-agent truth on ledger plus order eligibility, then demote all `paymentAgents` finance summary fields to cache-only writes.
2. Choose one canonical order identity field between `number` and `orderNumber`, then migrate readers and keep the other as a write-through legacy field until cleanup.
3. Split order payment-agent storage into canonical link, historical snapshots, and derived display values. Stop treating snapshots as active truth.
4. Rebuild customer screen truth from `customerLedger` plus customer doc identity, not from orders alone.
5. Treat order totals and payment summary fields as cache until `saveOrderCanonical()` owns a single recompute/write path.
6. Lock product/order linkage to explicit source ids and retire heuristic row rematching once legacy rows are migrated.
7. Keep order `status` and `loadingDate` canonical, but remove their indirect settlement mutations only after write centralization is in place.
8. Keep reference records and lifecycle mirrors searchable and auditable, but never authoritative over source domain fields.

## Conclusion

The largest duplicated-truth clusters are:

- payment-agent finance: ledger truth versus `paymentAgents` cached summaries
- order payment identity: live agent link versus multiple stored names/snapshots/events
- customer balance: `customerLedger` truth versus `customers` summary caches and order-derived UI ledger
- product lineage: explicit source ids versus heuristic product-to-order matching
- numbering: `orders.number`, `orders.orderNumber`, `orderNumberSeries`, and mirrored `referenceRecords`

That makes Phase 3 ownership work straightforward:

- keep ledgers, explicit ids, order status/loading date, and series allocation state canonical
- treat summary counters and mirrored reference/search fields as cache or snapshot
- remove legacy duplicates only after writer ownership is centralized
