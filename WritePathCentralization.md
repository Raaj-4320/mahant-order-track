# Write Path Centralization

This phase routed app-facing writes through canonical owners without changing calculations, schema, loading-date behavior, ledger behavior, repair behavior, or save behavior.

## Verification

- `npm run check:type`: passed
- `npm run verify:write-paths`: passed
- `npm run verify:screen-models`: passed
- write-path report: [.tmp-write-path-centralization.json](/X:/mahant-order-track/.tmp-write-path-centralization.json)
- screen-model parity report: [.tmp-screen-model-parity.json](/X:/mahant-order-track/.tmp-screen-model-parity.json)

Known existing live-data warnings remain unchanged in screen-model verification:

- missing or inactive payment-agent links on some saved orders
- one payment-agent settlement snapshot drift warning

## Canonical Owners

| Canonical owner | File | Purpose |
|---|---|---|
| `saveOrderCanonical()` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:32) | canonical order write wrapper and existing order-save orchestration owner |
| `savePaymentAgentCanonical()` | [services/paymentAgents/savePaymentAgentCanonical.ts](/X:/mahant-order-track/services/paymentAgents/savePaymentAgentCanonical.ts:13) | canonical payment-agent write wrapper |
| `saveCustomerCanonical()` | [services/customers/saveCustomerCanonical.ts](/X:/mahant-order-track/services/customers/saveCustomerCanonical.ts:10) | canonical customer write wrapper |
| `saveProductCanonical()` | [services/products/saveProductCanonical.ts](/X:/mahant-order-track/services/products/saveProductCanonical.ts:8) | canonical product write wrapper |
| `saveLifecycleCanonical()` | [services/lifecycle/saveLifecycleCanonical.ts](/X:/mahant-order-track/services/lifecycle/saveLifecycleCanonical.ts:13) | canonical lifecycle write wrapper |

## Routing Map

| Current write surface | Old implementation still used | Canonical owner now used first | Wrapper entrypoint |
|---|---|---|---|
| `OrdersService.upsertOrder()` | `ordersFirebaseService.upsertOrder()` / `ordersMockService.upsertOrder()` | `saveOrderCanonical("upsertOrder", ...)` | [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:30) |
| `OrdersService.archiveOrder()` | `ordersFirebaseService.archiveOrder()` / `ordersMockService.archiveOrder()` | `saveOrderCanonical("archiveOrder", ...)` | [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:35) |
| `OrdersService.deleteOrder()` | archive-as-delete legacy path | `saveOrderCanonical("deleteOrder", ...)` | [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:40) |
| `OrdersService.autosaveDraft()` | `ordersFirebaseService.autosaveDraft()` / mock fallback | `saveOrderCanonical("autosaveDraft", ...)` | [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:46) |
| `PaymentAgentsService.upsertPaymentAgent()` | `paymentAgentsFirebaseService.upsertPaymentAgent()` / mock equivalent | `savePaymentAgentCanonical("upsertPaymentAgent", ...)` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:43) |
| `PaymentAgentsService.repairPaymentAgentsFromSavedOrders()` | existing repair flow | `savePaymentAgentCanonical("repairPaymentAgentsFromSavedOrders", ...)` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:48) |
| `PaymentAgentsService.recordPaymentToAgent()` | `paymentAgentsFirebaseService.recordPaymentToAgent()` / mock equivalent | `savePaymentAgentCanonical("recordPaymentToAgent", ...)` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:58) |
| `PaymentAgentsService.deletePaymentAgentLedgerEntry()` | `paymentAgentsFirebaseService.deletePaymentAgentLedgerEntry()` / mock equivalent | `savePaymentAgentCanonical("deletePaymentAgentLedgerEntry", ...)` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:63) |
| `PaymentAgentsService.recalculatePaymentAgentsFromOrders()` | existing recompute path | `savePaymentAgentCanonical("recalculatePaymentAgentsFromOrders", ...)` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:72) |
| `PaymentAgentsService.deletePaymentAgent()` | existing delete path | `savePaymentAgentCanonical("deletePaymentAgent", ...)` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:77) |
| `PaymentAgentsService.applyOrderSettlement()` | `paymentAgentsFirebaseService.applyOrderSettlement()` | `savePaymentAgentCanonical("applyOrderSettlement", ...)` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:85) |
| `PaymentAgentsService.reverseOrderSettlement()` | `paymentAgentsFirebaseService.reverseOrderSettlement()` | `savePaymentAgentCanonical("reverseOrderSettlement", ...)` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:93) |
| `CustomersService.upsertCustomer()` | `customersFirebaseService.upsertCustomer()` / mock equivalent | `saveCustomerCanonical("upsertCustomer", ...)` | [services/customersService.ts](/X:/mahant-order-track/services/customersService.ts:33) |
| `CustomersService.recordPaymentToCustomer()` | `customersFirebaseService.recordPaymentToCustomer()` / mock equivalent | `saveCustomerCanonical("recordPaymentToCustomer", ...)` | [services/customersService.ts](/X:/mahant-order-track/services/customersService.ts:41) |
| `CustomersService.deleteCustomer()` | `customersFirebaseService.deleteCustomer()` / mock equivalent | `saveCustomerCanonical("deleteCustomer", ...)` | [services/customersService.ts](/X:/mahant-order-track/services/customersService.ts:49) |
| `ProductsService.upsertProduct()` | `productsFirebaseService.upsertProduct()` / mock equivalent | `saveProductCanonical("upsertProduct", ...)` | [services/productsService.ts](/X:/mahant-order-track/services/productsService.ts:25) |
| `ProductsService.archiveProduct()` | `productsFirebaseService.archiveProduct()` / mock equivalent | `saveProductCanonical("archiveProduct", ...)` | [services/productsService.ts](/X:/mahant-order-track/services/productsService.ts:30) |
| `orderLifecycleService.syncOrderLifecycleMetadata()` | same lifecycle body | `saveLifecycleCanonical("syncOrderLifecycleMetadata", ...)` | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:99) |
| `orderLifecycleService.softDeleteOrder()` | same lifecycle body | `saveLifecycleCanonical("softDeleteOrder", ...)` | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:222) |
| `orderLifecycleService.restoreOrder()` | same lifecycle body | `saveLifecycleCanonical("restoreOrder", ...)` | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:424) |
| `orderLifecycleService.restoreRecycleBinItem()` | same lifecycle body | `saveLifecycleCanonical("restoreRecycleBinItem", ...)` | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:555) |
| `orderLifecycleService.safeDeleteProduct()` | same lifecycle body | `saveLifecycleCanonical("safeDeleteProduct", ...)` | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:647) |
| `orderLifecycleService.safeDeleteCustomer()` | same lifecycle body | `saveLifecycleCanonical("safeDeleteCustomer", ...)` | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:688) |
| `orderLifecycleService.safeDeletePaymentAgent()` | same lifecycle body | `saveLifecycleCanonical("safeDeletePaymentAgent", ...)` | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:804) |

## Raw Implementations Preserved

These functions were not deleted or behavior-changed. They remain the raw implementations under the new wrappers.

| Raw implementation | File |
|---|---|
| `ordersFirebaseService.upsertOrder()` | [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86) |
| `ordersFirebaseService.archiveOrder()` | [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:112) |
| `ordersFirebaseService.autosaveDraft()` | [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:123) |
| `paymentAgentsFirebaseService.upsertPaymentAgent()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:184) |
| `paymentAgentsFirebaseService.recordPaymentToAgent()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:215) |
| `paymentAgentsFirebaseService.deletePaymentAgentLedgerEntry()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:245) |
| `paymentAgentsFirebaseService.applyOrderSettlement()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449) |
| `paymentAgentsFirebaseService.reverseOrderSettlement()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:562) |
| `customersFirebaseService.upsertCustomer()` | [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:35) |
| `customersFirebaseService.recordPaymentToCustomer()` | [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:57) |
| `customersFirebaseService.deleteCustomer()` | [services/firebase/customersFirebaseService.ts](/X:/mahant-order-track/services/firebase/customersFirebaseService.ts:91) |
| `productsFirebaseService.archiveProduct()` | [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:62) |
| `productsFirebaseService.upsertProduct()` | [services/firebase/productsFirebaseService.ts](/X:/mahant-order-track/services/firebase/productsFirebaseService.ts:68) |

## Payload Preservation Verifier

`npm run verify:write-paths` now proves two things:

1. Each canonical owner forwards the payload unchanged to its delegated implementation.
2. Each app-facing service/lifecycle wrapper file contains a call into its canonical owner.

References:

- verifier script: [scripts/verify-write-path-centralization.cjs](/X:/mahant-order-track/scripts/verify-write-path-centralization.cjs:1)
- npm script: [package.json](/X:/mahant-order-track/package.json:13)
- verifier output: [.tmp-write-path-centralization.json](/X:/mahant-order-track/.tmp-write-path-centralization.json)

Current verifier result:

- `saveOrderCanonical`: payload matched, one call
- `savePaymentAgentCanonical`: payload matched, one call
- `saveCustomerCanonical`: payload matched, one call
- `saveProductCanonical`: payload matched, one call
- `saveLifecycleCanonical`: payload matched, one call

## Behavior Guardrails Kept

- No schema changes were made.
- No raw implementation was deleted.
- No payment-agent ledger calculations were changed.
- No customer ledger calculations were changed.
- No order total calculations were changed.
- No loading-date behavior was changed.
- No repair behavior was changed.
- No screen-model parity regressions were introduced.

## Files Changed

- [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts)
- [services/paymentAgents/savePaymentAgentCanonical.ts](/X:/mahant-order-track/services/paymentAgents/savePaymentAgentCanonical.ts)
- [services/customers/saveCustomerCanonical.ts](/X:/mahant-order-track/services/customers/saveCustomerCanonical.ts)
- [services/products/saveProductCanonical.ts](/X:/mahant-order-track/services/products/saveProductCanonical.ts)
- [services/lifecycle/saveLifecycleCanonical.ts](/X:/mahant-order-track/services/lifecycle/saveLifecycleCanonical.ts)
- [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts)
- [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts)
- [services/customersService.ts](/X:/mahant-order-track/services/customersService.ts)
- [services/productsService.ts](/X:/mahant-order-track/services/productsService.ts)
- [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts)
- [scripts/verify-write-path-centralization.cjs](/X:/mahant-order-track/scripts/verify-write-path-centralization.cjs)
- [package.json](/X:/mahant-order-track/package.json)

## Conclusion

All app-facing write entrypoints in scope now route through canonical owners first, while the previous raw write implementations remain intact underneath as delegated behavior-preserving implementations. The new verifier proves payload passthrough and source routing, and the existing screen-model parity check confirms no client-visible read regressions were introduced.
