# Phase 2: CRUD Inventory

## Orders
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | `onSave('saved')` -> `upsertOrder` | `app/orders/page.tsx`, `services/firebase/ordersFirebaseService.ts` | draft state, order series, customers, payment agents, existing order | order document via `setDoc(orderPath)` | `orders` | Rebuild payment-agent state, compute paid/due totals | `syncOrderNumberSeriesFromOrder`, `syncOrderLinesToProducts`, `applyOrderSettlement`, `applyOrderCustomerReceivables`, `syncOrderLifecycleMetadata`, reload orders/customers/paymentAgents/orderSeries |
| Read | `listOrders`, `getOrderById`, `useOrders.reload` | `services/firebase/ordersFirebaseService.ts`, `hooks/useOrders.ts` | Firestore order docs / local mock orders | None | `orders` | Sorts and maps to domain model | Hook state update |
| Update | `onSave('saved')`, `persistOutsideEditedOrder`, `saveLineLoadingDateModal`, `handleSaveCustomerRates` | `app/orders/page.tsx`, `app/dashboard/page.tsx` | existing order, latest Firestore order, split/event state | order document merge write | `orders` | May rebuild splits, settlement snapshot, lifecycle map | Same downstream side effects as create when finance fields changed |
| Delete | `confirmRemoveOrder` -> `softDeleteOrder` or local `deleteOrder` | `app/orders/page.tsx`, `services/orderLifecycleService.ts`, `lib/store.tsx` | order, dependent products/customers/references, active orders | order lifecycle update and recycle-bin entry; local mode removes from store | `orders`, `recycleBin`, plus dependent collections through lifecycle service | Reverses payment settlement and customer receivables in Firebase mode | reload orders/customers/payment agents |

## Order Lines
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | `onSave` line normalization path | `app/orders/page.tsx` | draft lines, customer resolution, payment events | embedded `lines[]` inside order document | `orders` | Generated product candidates are built from lines | `syncOrderLinesToProducts`, customer receivables, lifecycle dependency map |
| Read | page render, `OrderLinesDetailModal`, dashboard grouping | `app/orders/page.tsx`, `app/dashboard/page.tsx`, `app/customers/page.tsx` | embedded order lines | None | `orders` | Derived totals, loading-date grouping, customer ledgers | UI only |
| Update | `onSave`, outside-edit save, `saveLineLoadingDateModal`, `handleSaveCustomerRates` | `app/orders/page.tsx`, `app/dashboard/page.tsx` | previous order, draft lines | embedded `lines[]` rewrite | `orders` | May alter generated products, customer receivables, payment settlement eligibility | product sync, settlement/customer ledger sync |
| Delete | `handleRemoveLine`, final persist in `onSave`, local `deleteLine` | `app/orders/page.tsx`, `lib/store.tsx` | current order state | embedded `lines[]` rewrite | `orders` | Removed generated products archived by line id | `archiveProductsForRemovedOrderLines`, product sync |

## Payment Agents
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | `save` -> `upsertPaymentAgent` | `app/payment-agents/page.tsx`, `services/firebase/paymentAgentsFirebaseService.ts` | form state, optional existing agent | payment-agent document merge write | `paymentAgents` | Initializes aggregate cache fields | hook state update |
| Read | `listPaymentAgents`, `getPaymentAgentById`, `usePaymentAgents.reload` | `services/firebase/paymentAgentsFirebaseService.ts`, `hooks/usePaymentAgents.ts` | Firestore agent docs | None | `paymentAgents` | Later paired with ledger + orders for live finance | hook state update |
| Update | `save`, `writeRecomputedAgentFinance`, `applyOrderSettlement`, `reverseOrderSettlement` | `app/payment-agents/page.tsx`, `services/firebase/paymentAgentsFirebaseService.ts` | agent doc, orders, ledger | agent merge write | `paymentAgents` | Recomputes cached aggregate finance fields | reload payment agents / refresh ledger view |
| Delete | `confirmDeletePaymentAgent`, `safeDeletePaymentAgent`, `deletePaymentAgent` | `app/payment-agents/page.tsx`, `services/orderLifecycleService.ts`, `services/firebase/paymentAgentsFirebaseService.ts` | agent, live orders, ledger history | either lifecycle inactive+recycle-bin or hard delete | `paymentAgents`, optionally `recycleBin` | Order-created agents go through lifecycle path | reload payment agents |

## Payment Agent Payments
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | `submitPayment`, `handleLedgerPayment` -> `recordPaymentToAgent` | `app/payment-agents/page.tsx`, `services/firebase/paymentAgentsFirebaseService.ts` | agent, existing ledger, idempotency key | ledger entry write and agent aggregate update | `paymentAgentLedger`, `paymentAgents` | manual payment increases available advance / reduces due depending on ledger replay | refresh ledger rows and payment-agent summaries |
| Read | `listPaymentAgentLedger`, ledger modal load | `hooks/usePaymentAgents.ts`, `services/firebase/paymentAgentsFirebaseService.ts` | ledger docs | None | `paymentAgentLedger` | feeds accounting summary and live-finance comparison | modal state update |
| Update | N/A separate update path not found; edits are modeled as delete/re-add or order settlement rewrite | Evidence in codebase uses immutable ledger rows plus reversals | Existing ledger rows | Reversal + replacement rows instead of in-place finance edit | `paymentAgentLedger` | preserves audit trail | recompute agents |
| Delete | `handleLedgerPaymentDelete` -> `deletePaymentAgentLedgerEntry` | `app/payment-agents/page.tsx`, `services/firebase/paymentAgentsFirebaseService.ts` | ledger row, agent, orders | marks/reverses ledger row and recomputes agent | `paymentAgentLedger`, `paymentAgents` | preserves reversal trail | refresh payment-agent finance view |

## Customers
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | `resolveCustomersForOrderLines` -> `resolveOrCreateCustomerByName` -> `upsertCustomer` | `app/orders/page.tsx`, `services/firebase/customersFirebaseService.ts` | typed customer names, existing customers | customer merge write | `customers` | links order lines to customer ids and snapshots | later customer receivable writes + lifecycle sync |
| Read | `listCustomers`, `getCustomerById`, `useCustomers.reload` | `services/firebase/customersFirebaseService.ts`, `hooks/useCustomers.ts` | customer docs | None | `customers` | used by orders/customers/dashboard/products/payment-agents pages | hook state update |
| Update | `upsertCustomer`, `recordPaymentToCustomer`, `recalculateCustomerFromLedger` | `services/firebase/customersFirebaseService.ts`, `services/firebase/customerLedgerFirebaseService.ts` | customer doc, customer ledger, payment input | customer merge write | `customers`, `customerLedger` | updates receivable/store-credit aggregates | reload customers or transaction commit |
| Delete | `removeCustomer` -> `safeDeleteCustomer` | `app/customers/page.tsx`, `services/orderLifecycleService.ts` | customer, related orders | inactive lifecycle write + recycle-bin entry | `customers`, `recycleBin` | blocked if active orders still reference customer | reload customers |

## Products
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | `save`, `saveDiscovery`, `syncOrderLinesToProducts` -> `upsertProduct` | `app/products/page.tsx`, `app/product-discovery/page.tsx`, `services/productCatalogSync.ts`, `services/firebase/productsFirebaseService.ts` | form state or order lines, existing product | product merge write | `products` | optional Cloudinary upload; generated product IDs derived from order+line ids | reload products/hook state |
| Read | `listProducts`, `getProductById`, `useProducts.reload` | `services/firebase/productsFirebaseService.ts`, `hooks/useProducts.ts` | product docs | None | `products` | products page joins products back to orders for analytics | hook state update |
| Update | `save`, `saveDiscovery`, generated-product resync | same as create paths | existing product, uploaded photo url | product merge write | `products` | generated product sourceOrderIds/sourceLineIds updated | reload/hook state |
| Delete | `removeProduct` -> `safeDeleteProduct`; generated product archive via `archiveProductsForRemovedOrderLines` | `app/products/page.tsx`, `services/orderLifecycleService.ts`, `services/productCatalogSync.ts` | product, active orders | inactive lifecycle write or archive status update | `products`, optional `recycleBin` | blocks when active order still uses product | reload products |

## Loading Dates
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create/Set | `saveLineLoadingDateModal` | `app/orders/page.tsx` | selected order, line-level date map | order merge write with per-line `loadingDate` and derived order `loadingDate` | `orders` | may rebuild payment-agent state and settlement eligibility | `applyOrderSettlement` / `reverseOrderSettlement`, recalc/reload |
| Read | dashboard grouping and order render helpers | `app/dashboard/page.tsx`, `app/orders/page.tsx` | line/order loadingDate values | None | `orders` | drives dashboard grouping/export | UI only |
| Update | same as set path and outside-edit persist | `app/orders/page.tsx` | order + lines | order merge write | `orders` | same as set path | same as set path |
| Delete/Clear | `saveLineLoadingDateModal` with blank date | `app/orders/page.tsx` | selected order | order merge write clearing line/order loadingDate | `orders` | same downstream settlement recalculation rule | same as set path |

## Dashboard
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | No dashboard-owned persistence path found | N/A | N/A | N/A | N/A | N/A | N/A |
| Read | `DashboardPage`, `getDashboardStats`, `getDashboardRows` | `app/dashboard/page.tsx`, `services/selectors.ts` | orders, customers, payment agents | None | `orders`, `customers`, `paymentAgents` | groups by loading date, computes counts and PDF rows | UI render/export |
| Update | `handleSaveCustomerRates` | `app/dashboard/page.tsx` | latest order, reviewed rows | order merge write for `line.customerRate` | `orders` | preserves payment-agent/settlement fields while changing customer rate only | updates local store / remote order hook |
| Delete | No dashboard-owned delete path found | N/A | N/A | N/A | N/A | N/A | N/A |

## Settlement
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | `applyOrderSettlement`, `buildOrderSplitSettlementEntry` | `services/firebase/paymentAgentsFirebaseService.ts`, `services/settlement/paymentAgentLedger.ts` | order splits, existing settlement entries, payment-agent docs | settlement ledger rows, reversal rows, agent aggregate updates | `paymentAgentLedger`, `paymentAgents` | recalculates credit/due caches | `writeRecomputedAgentFinance` |
| Read | `buildPaymentAgentAccountingSummary`, `calculatePaymentAgentLiveFinance` | `services/settlement/paymentAgentAccounting.ts`, `services/paymentAgentDirectFinanceSync.ts` | orders, splits, ledger | None | `orders`, `paymentAgentLedger`, `paymentAgents` | detects drift and fallback settlement rows | supplies payment-agent UI |
| Update | re-apply settlement on edit/loading-date/outside edit | same modules | previous active settlement entries, desired split settlement hash | deactivates stale rows, writes new rows, adjusts agent caches | `paymentAgentLedger`, `paymentAgents` | preserves reversal history | recompute caches |
| Delete | `reverseOrderSettlement` | `services/firebase/paymentAgentsFirebaseService.ts` | active settlement rows referenced by order | reversal rows + deactivation + agent updates | `paymentAgentLedger`, `paymentAgents` | restores credit and due | `writeRecomputedAgentFinance` |

## Ledger
| Operation | Function name | File | Reads | Writes | Collections affected | Side effects | Calls made afterwards |
|---|---|---|---|---|---|---|---|
| Create | `recordPaymentToAgent`, `applyOrderCustomerReceivables`, `buildOrderSplitSettlementEntry`, `buildOrderReceivableEntry` | payment-agent/customer ledger services | customer/agent/order facts | append-style ledger writes | `paymentAgentLedger`, `customerLedger` | updates aggregate caches and source dependency maps | reload/recalc services |
| Read | `listPaymentAgentLedger`, `listCustomerLedgerEntries`, accounting-summary builders | hooks + Firebase services + accounting modules | ledger docs | None | `paymentAgentLedger`, `customerLedger` | replay-style summaries | modal/report rendering |
| Update | replay/repair flows write replacement + deactivate old rows | `paymentAgentsFirebaseService.applyTestingPaymentAgentRepair`, `repairOrderSettlementEntriesFromSplits` | orders, ledger, agents | deactivation, reversals, replacement rows | `paymentAgentLedger`, `orders`, `paymentAgents` | rebuilds caches and settlement rows | rescan report |
| Delete | payment ledger delete and order/customer reversal flows | payment-agent/customer ledger services | active ledger entries | mark inactive + reversal row instead of hard delete | `paymentAgentLedger`, `customerLedger` | preserves audit trail | aggregate recompute |
