# Ownership Consolidation

This Phase 3 document assigns ownership only. It does not change calculations, save logic, loading-date behavior, ledger behavior, repair behavior, or schema.

Inputs:

- [Phase1_Final_Report.md](/X:/mahant-order-track/Phase1_Final_Report.md)
- [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md)

## Verification Baseline

- `npm run check:type`: passed
- `npm run verify:screen-models`: passed
- ScreenModel ownership baseline: [Phase1_Final_Report.md](/X:/mahant-order-track/Phase1_Final_Report.md)
- Truth classification baseline: [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md)

## Ownership Rules

- One business truth gets one owner.
- One screen render path gets one ScreenModel owner.
- One write orchestration path gets one future write owner, even if multiple legacy writers still exist today.
- One cache gets one producer owner.
- One snapshot gets one producer owner.
- Legacy readers and writers stay in place in this phase as wrappers, adapters, cache providers, compatibility layers, or deprecated paths.

## Domain Ownership

| Domain | Owner | What it owns | Reference |
|---|---|---|---|
| Orders | `getOrderModel()` for reads, `saveOrderCanonical()` for future write orchestration | order screen truth, order display derivations, future canonical order save entry | [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:126), [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:21) |
| Payment Agents | `getPaymentAgentModel()` for reads; `paymentAgentLedger` for financial truth | payment-agent screen truth, statement display, finance ownership routed from ledger truth | [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:60), [services/firebase/paymentAgentLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentLedgerFirebaseService.ts:11) |
| Payment Agent Ledger | `paymentAgentLedger` collection and settlement builders | settlement rows, agent payment rows, reversal lineage | [services/settlement/paymentAgentLedger.ts](/X:/mahant-order-track/services/settlement/paymentAgentLedger.ts:104), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449) |
| Customers | `getCustomerModel()` for reads; `customerLedger` for balance truth | customer screen truth, customer balance ownership, customer summary ownership | [services/models/customerModel.ts](/X:/mahant-order-track/services/models/customerModel.ts:59), [services/firebase/customerLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/customerLedgerFirebaseService.ts:16) |
| Customer Ledger | `customerLedger` collection and `getCustomerLedgerModel()` | receivable rows, payment rows, customer ledger display | [services/firebase/customerLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/customerLedgerFirebaseService.ts:16), [services/models/customerLedgerModel.ts](/X:/mahant-order-track/services/models/customerLedgerModel.ts:11) |
| Products | `getProductModel()` for reads; product docs plus source-order ids for storage truth | product screen truth, product/order-link truth | [services/models/productModel.ts](/X:/mahant-order-track/services/models/productModel.ts:37), [services/productCatalogSync.ts](/X:/mahant-order-track/services/productCatalogSync.ts:61) |
| Dashboard | `getDashboardModel()` | dashboard render truth only; no storage ownership | [services/models/dashboardModel.ts](/X:/mahant-order-track/services/models/dashboardModel.ts:10) |
| Lifecycle | `orderLifecycleService` | delete/restore orchestration, recycle-bin ownership, lifecycle mirrors | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:90) |
| References | `referenceRecordsFirebaseService` as searchable mirror owner | mirrored searchable values, not source truth | [services/firebase/referenceRecordsFirebaseService.ts](/X:/mahant-order-track/services/firebase/referenceRecordsFirebaseService.ts:24) |
| Order Number Series | `orderNumberSeriesFirebaseService` | series allocation state | [services/firebase/orderNumberSeriesFirebaseService.ts](/X:/mahant-order-track/services/firebase/orderNumberSeriesFirebaseService.ts:37) |

## Business Truth Ownership

| Business Truth | Current Canonical | Current Writers | Current Readers | New Owner | Migration Strategy |
|----------------|-------------------|-----------------|-----------------|-----------|--------------------|
| Payment agent credit | `paymentAgentLedger` settlement/payment rows plus order eligibility rules in [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md) | `recordPaymentToAgent`, `applyOrderSettlement`, `reverseOrderSettlement`, `repairPaymentAgentsFromSavedOrders`, `writeRecomputedAgentFinance` in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:215) | `getPaymentAgentModel()`, `getPaymentAgentLedgerModel()`, `getOrderModel()` | `PaymentAgentLedger` | keep ledger rows canonical; keep `paymentAgents.creditBalance` as cache produced by one recompute owner later |
| Payment agent due | active `paymentAgentLedger.remainingPayable` | same payment-agent writer set in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449) | payment-agent and order screen models | `PaymentAgentLedger` | treat `currentDuePayable`, `currentPayable`, `totalPayableAmount` as cache only |
| Payment agent identity on orders | `orders.paymentAgentId` plus live agent lookup | order save paths in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2102), [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:157) | `getOrderModel()`, `getCustomerModel()`, `getProductModel()`, `getDashboardModel()` | `Orders` | keep snapshots and duplicate names as compatibility fields; owner remains order model for reads |
| Order totals | order lines plus shipping | order save paths via `upsertOrder` in [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86) | `getOrderModel()`, `getDashboardModel()` | `Orders` | keep stored totals as cache until `saveOrderCanonical()` becomes sole producer |
| Order payment events | `orders.paymentAgentPaymentEvents` | full save and draft save in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2138), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2328) | `getOrderModel()`, `getPaymentAgentLedgerModel()` | `Orders` | keep events canonical inside order; derived splits stay model-owned compatibility views |
| Order settlement rows | `paymentAgentLedger` rows keyed by `settlementHash`, `sourceOrderId`, `sourcePaymentAgentSplitId` | `applyOrderSettlement`, `reverseOrderSettlement`, repair in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449) | payment-agent models, repair logic, ledger logic | `PaymentAgentLedger` | keep order settlement snapshots read-only compatibility data |
| Loading date | `orders.loadingDate` | full save and row save in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1631), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2343) | `getOrderModel()`, `getDashboardModel()`, settlement eligibility | `OrderLifecycle` for behavior ownership, `Orders` for storage ownership | keep stored field on order; lifecycle owns downstream meaning |
| Order status | `orders.status` | full save, row save, archive/restore | `getOrderModel()`, `getDashboardModel()`, lifecycle and settlement helpers | `OrderLifecycle` for behavior ownership, `Orders` for storage ownership | no behavior move yet; document dual responsibility explicitly |
| Customer balance | `customerLedger` plus recompute helpers | `recordPaymentToCustomer`, `applyOrderCustomerReceivables`, `reverseOrderCustomerReceivables` | `getCustomerModel()`, `customerLedgerService`, order/product/dashboard joins | `CustomerLedger` | customer doc finance fields become cache owned by ledger recompute |
| Customer ledger rows | `customerLedger` collection | same customer-ledger writer set in [services/firebase/customerLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/customerLedgerFirebaseService.ts:87) | `getCustomerLedgerModel()` currently via compatibility projection | `CustomerLedger` | keep UI compatibility model until direct-ledger model switch is proven |
| Product/order-line links | `products.sourceOrderId`, `sourceLineId`, `sourceOrderIds`, `sourceLineIds` | `syncOrderLinesToProducts`, `upsertProduct`, archive helpers | `getProductModel()` | `Products` | keep heuristic rematching as compatibility layer only |
| Product price basis | product doc price fields | `upsertProduct`; order lines copy values | product and order models | `Products` | choose one canonical price basis later; no schema change now |
| Order number allocation state | `orderNumberSeries.prefix`, `lastUsedNumber`, `nextNumber` | `createOrderNumberSeries`, `syncOrderNumberSeriesFromOrder`, delete | orders hook and UI | `Order Number Series` | series remains owner of allocation state |
| Assigned order number display | `orders.number` and `orders.orderNumber` currently duplicated | `upsertOrder` | `getOrderModel()`, order UI, lifecycle references | `Orders` | future migration picks one field; keep both in compatibility phase |
| Searchable reference values | source domain fields mirrored into `referenceRecords` | `syncOrderLifecycleMetadata`, `ensureReferenceRecord`, `upsertReferenceRecord` | lifecycle and any references readers | `References` as mirror owner | never treat references as source truth |
| Deleted/restored lifecycle state | domain doc status plus recycle-bin entry | `softDeleteOrder`, `restoreOrder`, `safeDelete*` | recycle-bin UI and lifecycle services | `Lifecycle` | lifecycle keeps orchestration ownership; mirrors stay subordinate |
| Dashboard KPIs | upstream screen models over orders/customers/payment agents | no dedicated dashboard writer | `getDashboardModel()` | `Dashboard` for render ownership only | keep dashboard model as final reader, never as source of truth |

## ScreenModel Ownership

| Screen / Read Surface | Owner | Role | Reference |
|---|---|---|---|
| Payment Agents screen | `getPaymentAgentModel()` / `getPaymentAgentModels()` | final payment-agent render owner | [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:60) |
| Payment Agent Ledger modal | `getPaymentAgentLedgerModel()` | final ledger modal render owner | [services/models/paymentAgentLedgerModel.ts](/X:/mahant-order-track/services/models/paymentAgentLedgerModel.ts:72) |
| Orders screen | `getOrderModel()` / `getOrderModelMap()` | final order render owner | [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:126), [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:321) |
| Orders sidebar | `getOrderModels()` | final sidebar render owner | [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:311) |
| Customers screen | `getCustomerModel()` / `getCustomerModels()` | final customer render owner | [services/models/customerModel.ts](/X:/mahant-order-track/services/models/customerModel.ts:59), [services/models/customerModel.ts](/X:/mahant-order-track/services/models/customerModel.ts:143) |
| Customer Ledger modal | `getCustomerLedgerModel()` | final ledger render owner | [services/models/customerLedgerModel.ts](/X:/mahant-order-track/services/models/customerLedgerModel.ts:11) |
| Products screen | `getProductModel()` | final product render owner | [services/models/productModel.ts](/X:/mahant-order-track/services/models/productModel.ts:37) |
| Dashboard | `getDashboardModel()` | final dashboard render owner | [services/models/dashboardModel.ts](/X:/mahant-order-track/services/models/dashboardModel.ts:10) |

## Write Ownership

| Write Surface | Current writers | New owner | Notes | Reference |
|---|---|---|---|---|
| Order save | `onSave`, draft save, row save, dashboard row save, `ordersFirebaseService.upsertOrder` | `saveOrderCanonical()` | owner assigned now, not yet wired as sole path | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:21), [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86) |
| Payment-agent finance write | `recordPaymentToAgent`, settlement apply/reverse, repair, recompute | `PaymentAgentLedger` with agent-doc cache producer later | finance cache stays legacy until centralization | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:215) |
| Customer balance write | customer payment plus order receivable apply/reverse | `CustomerLedger` | customer-doc summary fields become cache | [services/firebase/customerLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/customerLedgerFirebaseService.ts:116), [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:57) |
| Product lineage write | product upsert plus order sync | `Products` | source ids own lineage; manual edits are compatibility | [services/productCatalogSync.ts](/X:/mahant-order-track/services/productCatalogSync.ts:61), [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:68) |
| Lifecycle write | delete/restore/safe-delete flows | `orderLifecycleService` | lifecycle already owns orchestration | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:90) |
| Reference write | ensure/upsert reference record | `referenceRecordsFirebaseService` | mirror owner only | [services/firebase/referenceRecordsFirebaseService.ts](/X:/mahant-order-track/services/firebase/referenceRecordsFirebaseService.ts:24) |
| Series write | create/sync/delete series | `orderNumberSeriesFirebaseService` | owner of allocation state | [services/firebase/orderNumberSeriesFirebaseService.ts](/X:/mahant-order-track/services/firebase/orderNumberSeriesFirebaseService.ts:37) |

## Cache Ownership

| Cache / stored summary | Producer owner | Current producers still present | Reference |
|---|---|---|---|
| `paymentAgents.creditBalance`, `currentDuePayable`, `currentPayable`, `totalPaidAmount`, `totalUsedAmount`, `totalOrderAmount`, `totalOrdersPaid`, `totalPayableAmount` | `PaymentAgentLedger` | yes; settlement/payment/repair/recompute all still write them | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:83) |
| `customers.currentReceivable`, `outstandingAmount`, `totalReceived`, `totalReceivableGenerated`, `storeCreditBalance`, `totalSpent` | `CustomerLedger` | yes; payment and order receivable flows still write them | [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:83), [services/firebase/customerLedgerFirebaseService.ts](/X:/mahant-order-track/services/firebase/customerLedgerFirebaseService.ts:143) |
| `orders.subtotal`, `grandTotal`, `paidAmount`, `dueAmount`, `paymentStatus` | `Orders` through future `saveOrderCanonical()` | yes; save paths still produce them inline | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2346) |

## Snapshot Ownership

| Snapshot | Producer owner | Producer function(s) | Reader(s) | Reference |
|---|---|---|---|---|
| `orders.paymentAgentSnapshot` | `Orders` | order save paths | order, customer, product, dashboard models | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2353) |
| `orders.paymentAgentSettlementSnapshot` | `Orders` | order save paths | order model, verifier, audits | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2356) |
| split-level and event-level `paymentAgentSnapshot` | `Orders` | order save normalization | order model | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:372), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:389) |
| `orders.lines[].customerSnapshot` | `Orders` | order save/editor path | order and customer/product models | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:151) |
| recycle-bin entries | `Lifecycle` | `softDeleteOrder`, `safeDelete*` | recycle-bin UI and restore flow | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:216), [services/firebase/recycleBinFirebaseService.ts](/X:/mahant-order-track/services/firebase/recycleBinFirebaseService.ts:33) |
| `referenceRecords.lifecycle.*` and `sourceOrderId` | `References` | lifecycle sync and restore/delete updates | lifecycle and reference readers | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:354), [services/firebase/referenceRecordsFirebaseService.ts](/X:/mahant-order-track/services/firebase/referenceRecordsFirebaseService.ts:100) |

## Function Ownership

| Function | Current Role | Keep | Wrap | Merge | Remove Later |
|----------|--------------|------|------|-------|--------------|
| `getOrderModel()` | final order read owner | yes | no | no | no |
| `getOrderModels()` | batch order read wrapper around `getOrderModel()` | yes | yes | no | no |
| `getOrderModelMap()` | batch lookup wrapper around `getOrderModel()` | yes | yes | no | no |
| `getPaymentAgentModel()` | final payment-agent read owner | yes | no | no | no |
| `getPaymentAgentModels()` | batch payment-agent model wrapper | yes | yes | no | no |
| `getPaymentAgentModelMap()` | payment-agent lookup wrapper | yes | yes | no | no |
| `getPaymentAgentLedgerModel()` | final payment-agent ledger read owner | yes | no | no | no |
| `getCustomerModel()` | final customer read owner | yes | no | no | no |
| `getCustomerModels()` | batch customer read wrapper | yes | yes | no | no |
| `getCustomerLedgerModel()` | final customer-ledger render owner | yes | no | no | no |
| `getProductModel()` | final product read owner | yes | no | no | no |
| `getDashboardModel()` | final dashboard read owner | yes | no | no | no |
| `saveOrderCanonical()` | future canonical order write owner | yes | no | no | no |
| `ordersFirebaseService.upsertOrder()` | raw order persistence | yes | yes | yes into canonical order writer pipeline later | no |
| `paymentAgentsFirebaseService.recordPaymentToAgent()` | writes agent payment ledger row plus cache updates | yes | yes | yes into payment-agent write owner later | no |
| `paymentAgentsFirebaseService.applyOrderSettlement()` | writes settlement ledger rows plus cache updates | yes | yes | yes into payment-agent/order canonical pipeline later | no |
| `paymentAgentsFirebaseService.reverseOrderSettlement()` | reversal writer | yes | yes | yes into payment-agent/order canonical pipeline later | no |
| `paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders()` | repair/recompute orchestration | yes | yes | maybe with recompute owner later | no |
| `customerLedgerFirebaseService.applyOrderCustomerReceivables()` | canonical customer-ledger write path for order receivables | yes | no | no | no |
| `customerLedgerFirebaseService.reverseOrderCustomerReceivables()` | canonical customer-ledger reversal path | yes | no | no | no |
| `customersFirebaseService.recordPaymentToCustomer()` | customer payment writer touching ledger plus cache | yes | yes | yes under customer-ledger ownership later | no |
| `syncOrderLinesToProducts()` | canonical product lineage writer from orders | yes | no | no | no |
| `productsFirebaseService.upsertProduct()` | raw product persistence | yes | yes | no | no |
| `orderLifecycleService.syncOrderLifecycleMetadata()` | lifecycle mirror writer | yes | no | no | no |
| `orderLifecycleService.softDeleteOrder()` | lifecycle delete owner | yes | no | no | no |
| `orderLifecycleService.restoreOrder()` | lifecycle restore owner | yes | no | no | no |
| `referenceRecordsFirebaseService.ensureReferenceRecord()` | mirrored reference upsert for derived refs | yes | no | no | no |
| `referenceRecordsFirebaseService.upsertReferenceRecord()` | raw reference persistence | yes | yes | no | no |
| `orderNumberSeriesFirebaseService.createOrderNumberSeries()` | series allocation write owner | yes | no | no | no |
| `orderNumberSeriesFirebaseService.syncOrderNumberSeriesFromOrder()` | series sync write owner | yes | no | no | no |
| `getPaymentAgentsService()` | data-source adapter/facade | yes | yes | no | no |
| `getCustomersService()` | data-source adapter/facade | yes | yes | no | no |
| `getOrderNumberSeriesService()` | data-source adapter/facade | yes | yes | no | no |
| `customerLedgerService` | runtime wrapper around firebase ledger service | yes | yes | no | no |
| `getPaymentAgentFinanceSummary()` | compatibility selector around accounting/model-era logic | yes | yes | yes into payment-agent model internals later | yes |
| `getPaymentAgentDirectFinance()` | legacy direct agent-doc finance reader | yes | yes | yes into payment-agent model internals later | yes |
| `computePaymentAgentDirectFinance()` | compatibility calculator over order splits | yes | yes | maybe with payment-agent model internals | yes |
| `buildPaymentAgentAccountingSummary()` | compatibility aggregator used by models and audits | yes | yes | yes into payment-agent model internals later | yes |
| `getOrderPaymentAgentPaymentEvents()` | compatibility extractor | yes | yes | yes into order-model internals later | yes |
| `getOrderPaymentAgentSplits()` | compatibility extractor | yes | yes | yes into order-model internals later | yes |
| `groupPaymentEventsToSplits()` | compatibility derivation helper | yes | yes | yes into order-model internals later | yes |
| `getOrderCustomerReceivableAmount()` | compatibility derivation helper | yes | yes | yes into customer-ledger/product/customer model internals later | yes |
| `useOrders()` | UI hook wrapper over service and local cache | yes | yes | no | no |
| `usePaymentAgents()` | UI hook wrapper over service and local cache | yes | yes | no | no |
| `useCustomers()` | UI hook wrapper over service and local cache | yes | yes | no | no |
| `useProducts()` | UI hook wrapper over service and local cache | yes | yes | no | no |
| `useOrderNumberSeries()` | UI hook wrapper over service | yes | yes | no | no |

## Read Ownership

| Read concern | Owner | Compatibility layers still allowed | Reference |
|---|---|---|---|
| Payment-agent screen values | `getPaymentAgentModel()` | `buildPaymentAgentAccountingSummary()`, `getPaymentAgentDirectFinance()`, `getPaymentAgentFinanceSummary()` inside model stack only | [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:60) |
| Payment-agent ledger modal values | `getPaymentAgentLedgerModel()` | raw ledger rows and order events may still be combined internally | [services/models/paymentAgentLedgerModel.ts](/X:/mahant-order-track/services/models/paymentAgentLedgerModel.ts:72) |
| Order screen values | `getOrderModel()` | split/event/customer helpers remain internal compatibility helpers | [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:126) |
| Customer screen values | `getCustomerModel()` | order-derived compatibility logic remains internal for now | [services/models/customerModel.ts](/X:/mahant-order-track/services/models/customerModel.ts:59) |
| Customer ledger modal values | `getCustomerLedgerModel()` | customer model remains upstream compatibility source | [services/models/customerLedgerModel.ts](/X:/mahant-order-track/services/models/customerLedgerModel.ts:11) |
| Product screen values | `getProductModel()` | source-id plus heuristic fallback remains internal | [services/models/productModel.ts](/X:/mahant-order-track/services/models/productModel.ts:37) |
| Dashboard values | `getDashboardModel()` | upstream order/customer/agent models remain dependencies | [services/models/dashboardModel.ts](/X:/mahant-order-track/services/models/dashboardModel.ts:10) |

## Adapter List

| Function | Adapter type | Why |
|---|---|---|
| `getPaymentAgentsService()` | data-source adapter | selects mock vs firebase payment-agent implementation |
| `getCustomersService()` | data-source adapter | selects mock vs firebase customer implementation |
| `getOrderNumberSeriesService()` | data-source adapter | selects mock vs firebase series implementation |
| `useOrders()` | UI/service adapter | adapts order service to React state |
| `usePaymentAgents()` | UI/service adapter | adapts payment-agent service to React state |
| `useCustomers()` | UI/service adapter | adapts customer service to React state |
| `useProducts()` | UI/service adapter | adapts product service to React state |
| `useOrderNumberSeries()` | UI/service adapter | adapts series service to React state |

## Wrapper List

| Function | Wraps | Reference |
|---|---|---|
| `getOrderModels()` | repeated `getOrderModel()` calls | [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:311) |
| `getOrderModelMap()` | repeated `getOrderModel()` calls | [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:321) |
| `getPaymentAgentModels()` | repeated `getPaymentAgentModel()` calls | [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:107) |
| `getPaymentAgentModelMap()` | repeated `getPaymentAgentModel()` calls | [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:116) |
| `getCustomerModels()` | repeated `getCustomerModel()` calls | [services/models/customerModel.ts](/X:/mahant-order-track/services/models/customerModel.ts:143) |
| `customerLedgerService` | firebase customer-ledger service | [services/customerLedgerService.ts](/X:/mahant-order-track/services/customerLedgerService.ts:6) |
| `ordersFirebaseService.upsertOrder()` | raw Firestore set/merge for orders | [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86) |
| `productsFirebaseService.upsertProduct()` | raw Firestore set/merge for products | [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:68) |
| `referenceRecordsFirebaseService.upsertReferenceRecord()` | raw Firestore set/merge for references | [services/firebase/referenceRecordsFirebaseService.ts](/X:/mahant-order-track/services/firebase/referenceRecordsFirebaseService.ts:100) |

## Deprecated List

These are not deleted in Phase 3. They are ownership-deprecated, meaning they should stop being treated as primary truth owners once migration begins.

| Function or field family | Deprecated as | Reference |
|---|---|---|
| `getPaymentAgentDirectFinance()` | primary finance reader | [services/paymentAgentFinance.ts](/X:/mahant-order-track/services/paymentAgentFinance.ts:21) |
| `getPaymentAgentFinanceSummary()` | primary payment-agent selector | [services/paymentAgentSelectors.ts](/X:/mahant-order-track/services/paymentAgentSelectors.ts:9) |
| `computePaymentAgentDirectFinance()` | primary payment-agent credit source | [services/paymentAgentDirectFinanceSync.ts](/X:/mahant-order-track/services/paymentAgentDirectFinanceSync.ts:68) |
| `buildPaymentAgentAccountingSummary()` | top-level public truth owner | [services/settlement/paymentAgentAccounting.ts](/X:/mahant-order-track/services/settlement/paymentAgentAccounting.ts:176) |
| `getOrderPaymentAgentPaymentEvents()` | direct UI/business entrypoint | [services/settlement/paymentAgentSplits.ts](/X:/mahant-order-track/services/settlement/paymentAgentSplits.ts:154) |
| `getOrderPaymentAgentSplits()` | direct UI/business entrypoint | [services/settlement/paymentAgentSplits.ts](/X:/mahant-order-track/services/settlement/paymentAgentSplits.ts:273) |
| `groupPaymentEventsToSplits()` | direct UI/business entrypoint | [services/settlement/paymentAgentSplits.ts](/X:/mahant-order-track/services/settlement/paymentAgentSplits.ts:205) |
| `getOrderCustomerReceivableAmount()` | direct screen/business truth owner | [services/settlement/customerReceivableLedger.ts](/X:/mahant-order-track/services/settlement/customerReceivableLedger.ts:9) |
| `paymentAgents.*` finance summary fields | canonical truth | [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md) |
| `customers.*` finance summary fields | canonical truth | [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md) |
| `orders.subtotal`, `grandTotal`, `paidAmount`, `dueAmount`, `paymentStatus` | canonical truth | [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md) |
| `orders.paymentBy`, `paymentByName`, `paymentAgentName` | canonical identity truth | [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md) |

## Safe Migration Order

This order is reversible because each step keeps the previous layer intact and demotes it only after the next owner is proven.

1. Freeze owner names.
   - Use this document as the naming contract.
   - No code movement yet.

2. Route read assertions through ScreenModel owners only.
   - Keep existing compatibility helpers internal.
   - Reversible because UI already reads through ScreenModels from Phase 1.

3. Promote write-entry ownership without removing legacy writers.
   - `saveOrderCanonical()` becomes the declared owner for order writes.
   - Payment-agent and customer ledger ownership is documented before wiring changes.

4. Isolate cache producers.
   - Payment-agent cached summaries get one producer owner: ledger recompute layer.
   - Customer cached summaries get one producer owner: customer-ledger recompute layer.
   - Reversible because fields remain stored.

5. Isolate snapshot producers.
   - Order snapshots stay produced only by order-save ownership.
   - Lifecycle/reference snapshots stay produced only by lifecycle/reference ownership.

6. Merge compatibility helpers inward.
   - Move deprecated public helpers behind model or owner boundaries without changing math.
   - Reversible because function bodies can still delegate outward until parity is proven.

7. Demote service facades to stable adapters.
   - `getPaymentAgentsService()`, `getCustomersService()`, `getOrderNumberSeriesService()` remain adapter-only.
   - Reversible because they already only forward.

8. Retire duplicated truth status last.
   - Only after owner paths are proven should legacy fields/functions become removal candidates.
   - Reversible because no field or function is deleted in this phase.

## Conclusion

Phase 3 ownership assignment is:

- `PaymentAgentLedger` owns payment-agent financial truth.
- `getPaymentAgentModel()` owns payment-agent screen truth.
- `Orders` owns order display truth through `getOrderModel()`.
- `saveOrderCanonical()` is the assigned owner of future order write orchestration.
- `CustomerLedger` owns customer balance truth.
- `getCustomerModel()` and `getCustomerLedgerModel()` own customer screen truth.
- `Products` owns product lineage truth through explicit source ids.
- `Dashboard` owns dashboard render truth only.
- `OrderLifecycle` owns status/loading-date downstream meaning and delete/restore orchestration.
- `References` own mirrored searchable values only.
- `Order Number Series` owns numbering allocation state.

Everything else in scope now has an assigned role as wrapper, adapter, cache provider, compatibility layer, or ownership-deprecated path.
