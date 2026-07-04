# Phase 1 Final Report

Phase 1 stayed read-only.

- No write-path refactor was started.
- `saveOrder` behavior was not changed.
- Loading-date behavior was not changed.
- Ledger behavior was not changed.
- Payment-agent settlement behavior was not changed.

## Verification

- `npm run check:type`: passed
- `npm run verify:screen-models`: passed
- Banned UI-helper scan across `app/` and `components/`: zero matches

Parity report:

- [.tmp-screen-model-parity.json](/X:/mahant-order-track/.tmp-screen-model-parity.json)

Known live-data warnings from the verifier are still present, but they are data-quality warnings, not old-vs-new render mismatches:

- missing or inactive payment-agent references during order display fallback
- one settlement snapshot drift warning

## ScreenModel Ownership

| Screen | ScreenModel owner | UI usage reference |
|---|---|---|
| Payment Agents | `getPaymentAgentModels()` / `getPaymentAgentModel()` | [app/payment-agents/page.tsx](/X:/mahant-order-track/app/payment-agents/page.tsx:76), [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:60) |
| Payment Agent Ledger modal | `getPaymentAgentLedgerModel()` | [components/payment-agents/PaymentAgentLedgerModal.tsx](/X:/mahant-order-track/components/payment-agents/PaymentAgentLedgerModal.tsx:54), [services/models/paymentAgentLedgerModel.ts](/X:/mahant-order-track/services/models/paymentAgentLedgerModel.ts:72) |
| Orders | `getOrderModel()` / `getOrderModelMap()` | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:892), [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:126), [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:321) |
| Orders sidebar | `getOrderModels()` | [components/orders/OrdersSidebar.tsx](/X:/mahant-order-track/components/orders/OrdersSidebar.tsx:17), [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:311) |
| Customers | `getCustomerModels()` | [app/customers/page.tsx](/X:/mahant-order-track/app/customers/page.tsx:513), [services/models/customerModel.ts](/X:/mahant-order-track/services/models/customerModel.ts:143) |
| Customer Ledger | `getCustomerLedgerModel()` | [app/customers/page.tsx](/X:/mahant-order-track/app/customers/page.tsx:534), [services/models/customerLedgerModel.ts](/X:/mahant-order-track/services/models/customerLedgerModel.ts:11) |
| Products | `getProductModel()` | [app/products/page.tsx](/X:/mahant-order-track/app/products/page.tsx:65), [services/models/productModel.ts](/X:/mahant-order-track/services/models/productModel.ts:37) |
| Dashboard | `getDashboardModel()` | [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:53), [services/models/dashboardModel.ts](/X:/mahant-order-track/services/models/dashboardModel.ts:10) |

## Orders Completion

The remaining Orders-domain UI was centered in Phase 1 here:

- Active order models are built in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:892)
- Draft editor model is built in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:901)
- Filter/search now reads model search text in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:935)
- History rows now carry `OrderModel` instead of raw display-helper output in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1009)
- Draft table rows now read `draftRowModel` in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:3008)
- Composer payment events now read `draftOrderModel.paymentAgentPaymentEvents` in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:3292)
- Footer now reads `draftOrderModel.shippingAmount` and `draftOrderModel.paymentAgentSplits` in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:3385)
- Detail modal now reads model-backed payment events in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:3421)
- Sidebar rows now read `getOrderModels()` in [components/orders/OrdersSidebar.tsx](/X:/mahant-order-track/components/orders/OrdersSidebar.tsx:17)

The order model now owns:

- payment-agent display
- split snapshots
- payment-event snapshots
- line customer display
- line search text
- order search text
- payment breakdown
- remaining payable
- draft marka summary
- sidebar customer summary
- sidebar supplier summary

References:

- [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:126)
- [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:311)

## Remaining Duplicate Truths

These were not removed in Phase 1 because they are write-side or storage-side concerns.

| Domain | Duplicate truth | Reference |
|---|---|---|
| Orders | `number` and `orderNumber` are both stored | [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:91) |
| Orders | `subtotal`, `grandTotal`, `paidAmount`, `dueAmount`, `paymentStatus` are stored derived values | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2316) |
| Orders / payment agent | `paymentAgentId`, `paymentBy`, `paymentByName`, `paymentAgentName`, `paymentAgentSnapshot`, `paymentAgentSettlementSnapshot`, `paymentAgentSplits`, `paymentAgentPaymentEvents` overlap | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2305) |
| Payment agents | `creditBalance`, `currentDuePayable`, `currentPayable`, `totalPaidAmount`, `totalUsedAmount`, `totalOrderAmount`, `totalOrdersPaid`, `totalPayableAmount` are stored cache plus recomputed truth | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:83), [services/settlement/paymentAgentAccounting.ts](/X:/mahant-order-track/services/settlement/paymentAgentAccounting.ts:176) |
| Customers | customer finance summaries are stored while customer ledger UI is derived from orders | [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:64), [app/customers/page.tsx](/X:/mahant-order-track/app/customers/page.tsx:513) |
| Products | product catalog fields and order-derived row facts still coexist | [services/models/productModel.ts](/X:/mahant-order-track/services/models/productModel.ts:37), [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:15) |

## Remaining Write Duplication

Phase 1 intentionally did not touch these.

| Area | Write duplication | Reference |
|---|---|---|
| Orders | order doc write plus payment-agent ledger sync plus customer ledger sync plus lifecycle sync plus product sync are still separate side effects | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2074), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2348) |
| Orders row save | row save still writes order doc and then payment-agent settlement apply/reverse separately | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1631) |
| Dashboard row save | dashboard row save still updates order doc separately from payment-agent settlement updates | [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:157) |
| Payment agents | payment-agent finance cache is still rewritten alongside ledger truth | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:304), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449) |

## Remaining Cached Fields

These remain stored but should still be treated as cache until Phase 2.

| Cached field group | Reference |
|---|---|
| Payment-agent finance summary fields on `paymentAgents` docs | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:83) |
| Customer finance summary fields on `customers` docs | [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:64) |
| Order totals and payment summary fields on `orders` docs | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2316) |

## UI Helper Calls Remaining

Result: `0`

Scan scope:

- `app/`
- `components/`

Banned helper names checked:

- `getOrderPaymentAgentDisplay`
- `getLineCustomerDisplay`
- `getOrderPaymentAgentPaymentEvents`
- `getOrderPaymentAgentSplits`
- `groupPaymentEventsToSplits`
- `getProductStats`
- `getDashboardStats`
- `getDashboardRows`
- `getPaymentAgentDirectFinance`
- `buildPaymentAgentAccountingSummary`
- `getOrderCustomerReceivableAmount`
- `getPaymentAgentDirectOrderFacts`

The zero-match result was verified after the final Orders refactor.

## Files Changed

- [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts)
- [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts)
- [services/models/paymentAgentLedgerModel.ts](/X:/mahant-order-track/services/models/paymentAgentLedgerModel.ts)
- [services/models/customerModel.ts](/X:/mahant-order-track/services/models/customerModel.ts)
- [services/models/customerLedgerModel.ts](/X:/mahant-order-track/services/models/customerLedgerModel.ts)
- [services/models/productModel.ts](/X:/mahant-order-track/services/models/productModel.ts)
- [services/models/dashboardModel.ts](/X:/mahant-order-track/services/models/dashboardModel.ts)
- [app/payment-agents/page.tsx](/X:/mahant-order-track/app/payment-agents/page.tsx)
- [components/payment-agents/PaymentAgentLedgerModal.tsx](/X:/mahant-order-track/components/payment-agents/PaymentAgentLedgerModal.tsx)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx)
- [components/orders/OrdersSidebar.tsx](/X:/mahant-order-track/components/orders/OrdersSidebar.tsx)
- [app/customers/page.tsx](/X:/mahant-order-track/app/customers/page.tsx)
- [app/products/page.tsx](/X:/mahant-order-track/app/products/page.tsx)
- [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx)

## Conclusion

Phase 1 is complete.

All scoped application screens now read through ScreenModel owners, parity remains intact, and no banned direct display/helper calls remain in UI code. The remaining problems are storage duplication, cached summary fields, and multi-step write orchestration. Those are Phase 2 concerns and were intentionally not changed here.
