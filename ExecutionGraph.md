# Execution Graph

Scope: execution-graph audit for `saveOrderCanonical()`.

Inputs:

- [Phase1_Final_Report.md](/X:/mahant-order-track/Phase1_Final_Report.md)
- [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md)
- [OwnershipConsolidation.md](/X:/mahant-order-track/OwnershipConsolidation.md)
- [WritePathCentralization.md](/X:/mahant-order-track/WritePathCentralization.md)
- [BehaviorCleanupPlan.md](/X:/mahant-order-track/BehaviorCleanupPlan.md)
- [LoadingDateLedgerCoupling.md](/X:/mahant-order-track/LoadingDateLedgerCoupling.md)
- [SettlementOwnership.md](/X:/mahant-order-track/SettlementOwnership.md)

No code changes were made in this phase.

## Executive Summary

There are currently two different graphs to understand:

1. The **actual callable graph of `saveOrderCanonical()` itself**
2. The **real full order-save graph used by the Orders screen**, which still mostly lives in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2103)

That distinction matters because:

- service-level order writes already route through `saveOrderCanonical()` ([services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:29))
- the main Orders screen Firebase save path still calls `upsertFirebaseOrder` from `useOrders()` directly instead of the canonical service wrapper ([hooks/useOrders.ts](/X:/mahant-order-track/hooks/useOrders.ts:12), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2379))

So `saveOrderCanonical()` is the named write owner, but not yet the sole execution owner.

## Current Graphs

### 1. Service wrapper graph

```mermaid
flowchart TD
  UI[Hook or service caller]
  UI --> Service[getOrdersService]
  Service --> Canon[saveOrderCanonical action overload]
  Canon --> Normalize[normalizeOrderPaymentAgentOwnership]
  Normalize --> Perform[perform payload delegate]
  Perform --> Base[ordersFirebaseService or ordersMockService]
  Base --> DB[(DB)]
```

References:

- service wrapper entry: [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:29)
- action overload branch: [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:126)

### 2. Direct order overload graph

```mermaid
flowchart TD
  Caller[Direct canonical caller]
  Caller --> Canon[saveOrderCanonical order overload]
  Canon --> Normalize[normalizeOrderPaymentAgentOwnership]
  Normalize --> Persist[upsertFirebaseOrder or upsertLocalOrder]
  Persist --> MaybeRecon[reconcilePaymentAgents or recalculateFromOrders]
  MaybeRecon --> DB[(DB / derived state)]
```

References:

- order overload branch: [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:141)

### 3. Actual Orders page full save graph today

```mermaid
flowchart TD
  UI[Orders save button]
  UI --> Save[app/orders onSave]
  Save --> Validate[validate + normalize + resolve]
  Validate --> Persist[upsertFirebaseOrder]
  Persist --> Noop[getOrderSaveExecutionPlan]
  Noop --> Series[syncOrderNumberSeriesFromOrder]
  Noop --> Products[syncOrderLinesToProducts]
  Noop --> Settlement[applyOrderSettlement or reverseOrderSettlement]
  Noop --> Customer[applyOrderCustomerReceivables]
  Noop --> Lifecycle[syncOrderLifecycleMetadata]
  Settlement --> Ledger[(paymentAgentLedger + paymentAgents cache)]
  Customer --> CustomerLedger[(customerLedger + customer cache)]
  Lifecycle --> Refs[(referenceRecords / recycle)]
```

References:

- full save entry: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2103)
- direct Firebase persist: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2379)
- canonical noop planner only: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2399)
- side effects: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2421), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2461), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2492), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2508)

## `saveOrderCanonical()` Function Table

### Action overload branch

| Function | Caller | Purpose | Owner | Can Merge | Can Inline | Wrapper | Adapter | Legacy |
|---|---|---|---|---|---|---|---|---|
| `getOrdersService().upsertOrder()` | UI hooks and consumers of `OrdersService` | canonical service entry for upsert | `saveOrderCanonical()` | no | no | yes | yes | no |
| `getOrdersService().autosaveDraft()` | `useOrders()` autosave callers | canonical service entry for draft autosave | `saveOrderCanonical()` | no | no | yes | yes | no |
| `getOrdersService().archiveOrder()` | service consumers | canonical service entry for archive | `saveOrderCanonical()` | no | no | yes | yes | no |
| `getOrdersService().deleteOrder()` | service consumers | canonical service entry for delete/archive fallback | `saveOrderCanonical()` | no | no | yes | yes | no |
| `saveOrderCanonical(action, payload, deps)` | `services/ordersService.ts` | canonical action wrapper; normalizes order payload for `upsertOrder` and `autosaveDraft` | `saveOrderCanonical()` | no | no | no | yes | no |
| `isOrderLike()` | `saveOrderCanonical(action, ...)` | detects whether payload should receive order normalization | `saveOrderCanonical()` | yes | yes | no | no | no |
| `normalizeOrderPaymentAgentOwnership()` | `saveOrderCanonical(action, ...)` | strips empty payment-agent identity and clears related legacy/snapshot fields when link is absent | `saveOrderCanonical()` | yes | no | no | no | no |
| `baseService.upsertOrder()` | service wrapper delegate | hands off to Firebase or mock order persistence | `OrdersService` base adapter | no | no | yes | yes | no |
| `baseService.autosaveDraft()` | service wrapper delegate | hands off to Firebase autosave or upsert fallback | `OrdersService` base adapter | no | no | yes | yes | no |
| `baseService.archiveOrder()` | service wrapper delegate | hands off to Firebase/mock archive | `OrdersService` base adapter | no | no | yes | yes | no |
| `baseService.deleteOrder()` | service wrapper delegate | hands off to delete implementation or archive fallback | `OrdersService` base adapter | no | no | yes | yes | no |
| `ordersFirebaseService.upsertOrder()` | base service | Firestore write with id/number normalization and noop detection | `ordersFirebaseService` raw persistence | maybe | no | no | no | yes |
| `ordersFirebaseService.autosaveDraft()` | base service | stamps draft timestamps and reuses `upsertOrder()` | `ordersFirebaseService` raw persistence | yes | yes | no | no | yes |
| `ordersFirebaseService.archiveOrder()` | base service | loads existing order and reuses `upsertOrder()` | `ordersFirebaseService` raw persistence | yes | yes | no | no | yes |
| `areBusinessValuesEqual()` | `ordersFirebaseService.upsertOrder()` | Firestore-level noop compare after mapping/sanitizing | shared persistence utility | maybe | no | no | no | no |

### Order overload branch

| Function | Caller | Purpose | Owner | Can Merge | Can Inline | Wrapper | Adapter | Legacy |
|---|---|---|---|---|---|---|---|---|
| `saveOrderCanonical(order, deps, options)` | any direct caller; currently documentation-level owner more than UI owner | normalize order and delegate to persistence plus reconciliation | `saveOrderCanonical()` | no | no | no | yes | no |
| `normalizeOrderPaymentAgentOwnership()` | direct order overload | canonical order-link normalization | `saveOrderCanonical()` | yes | no | no | no | no |
| `deps.upsertFirebaseOrder()` | direct order overload | persistence in Firebase mode | direct caller supplying deps | yes | no | yes | yes | no |
| `deps.reconcilePaymentAgents?.()` | direct order overload | optional full payment-agent reconcile after save | direct caller supplying deps | yes | no | yes | yes | no |
| `deps.upsertLocalOrder()` | direct order overload | persistence in local/mock mode | direct caller supplying deps | yes | no | yes | yes | no |
| `mergeOrder()` | local/mock branch | merges saved order into existing order array for recalculation input | `saveOrderCanonical()` | yes | yes | no | no | no |
| `deps.recalculateFromOrders()` | local/mock branch | recalculates local derived payment-agent state | direct caller supplying deps | yes | no | yes | yes | no |

### Current end-to-end order save graph still outside the canonical owner

These functions are not called by `saveOrderCanonical()` today, but they are part of the real full-save execution graph that Phase 6 must eventually fold under the canonical owner.

| Function | Caller | Purpose | Owner | Can Merge | Can Inline | Wrapper | Adapter | Legacy |
|---|---|---|---|---|---|---|---|---|
| `onSave()` | Orders page save buttons | full create/edit save orchestration | currently `app/orders/page.tsx` | yes | no | no | no | yes |
| `getMeaningfulOrderLines()` | `onSave()` | line filtering before validation and totals | order validation helpers | yes | no | no | no | no |
| `validatePaymentAgentEventsForSave()` | `onSave()` | payment event validation and normalization planning | Orders page helper | yes | no | no | no | yes |
| `applyPaymentAgentEventsToOrder()` | `onSave()` | projects events back onto order | Orders page helper | yes | no | no | no | yes |
| `normalizeEditableOrderNumber()` | `onSave()` | order-number string normalization | Orders page helper | yes | no | no | no | yes |
| `deriveOrderSeriesFields()` | `onSave()` | derives series metadata from chosen order number | order number helpers | yes | no | no | no | no |
| `resolveCustomersForOrderLines()` | `onSave()` | customer lookup/create during save | customer resolution service | maybe | no | no | no | no |
| `resolvePaymentAgentSplitsForSave()` | `onSave()` and payment-event save | resolves primary agent and split settlements | Orders page helper | yes | no | no | no | yes |
| `applyLegacyPaymentAgentFromSplits()` | `onSave()` and payment-event save | backfills legacy single-agent fields from split data | Orders page helper | yes | no | no | no | yes |
| `orderTotal()` | `onSave()` repeatedly | derives total amount | shared financial helper | maybe | no | no | no | no |
| `orderLinesTotal()` | `onSave()` | derives subtotal | shared financial helper | maybe | no | no | no | no |
| `calculateOrderAgentPaidTotal()` | `onSave()` and payment-event save | derives paid amount from splits | Orders page helper | yes | no | no | no | yes |
| `calculateOrderRemainingPayable()` | `onSave()` and payment-event save | derives due from total and splits | Orders page helper | yes | no | no | no | yes |
| `getOrderPaymentStatusFromDue()` | `onSave()` and payment-event save | derives payment status from due amount | Orders page helper | yes | no | no | no | yes |
| `upsertFirebaseOrder` from `useOrders()` | `onSave()` | direct Firebase persistence path used by Orders page | `useOrders()` | yes | no | yes | yes | yes |
| `getOrderSaveExecutionPlan()` | `onSave()` | no-op side-effect gate | `saveOrderCanonical()` utility | maybe | no | no | no | no |
| `orderNumberSeriesService.syncOrderNumberSeriesFromOrder()` | `onSave()` background sync | updates series state from saved order | order-number-series owner | no | no | no | yes | no |
| `syncOrderLinesToProducts()` | `onSave()` background sync | product sync side effect | product sync owner | no | no | no | no | no |
| `paymentAgentsService.applyOrderSettlement()` | `onSave()` background sync | settlement apply wrapper | settlement executor path | maybe | no | yes | yes | yes |
| `paymentAgentsService.reverseOrderSettlement()` | `onSave()` background sync | settlement reverse wrapper | settlement executor path | maybe | no | yes | yes | yes |
| `customerLedgerService.applyOrderCustomerReceivables()` | `onSave()` background sync | customer ledger side effect | customer-ledger owner | no | no | yes | yes | no |
| `orderLifecycleService.syncOrderLifecycleMetadata()` | `onSave()` background sync | lifecycle/reference side effect | lifecycle owner | no | no | no | yes | no |
| `reloadFirebaseOrders()` | `onSave()` refresh stage | reloads saved orders after background sync | UI refresh path | no | no | yes | yes | no |
| `reloadCustomers()` | `onSave()` refresh stage | reloads customers | UI refresh path | no | no | yes | yes | no |
| `reloadPaymentAgents()` | `onSave()` refresh stage | reloads payment agents | UI refresh path | no | no | yes | yes | no |
| `reloadOrderSeries()` | `onSave()` refresh stage | reloads order-number series | UI refresh path | no | no | yes | yes | no |

## Duplicate Execution Findings

### Duplicate validation

| Duplicate step | Current locations | Evidence |
|---|---|---|
| business-noop detection | `getOrderSaveExecutionPlan()` and `ordersFirebaseService.upsertOrder()` | canonical utility: [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:108); persistence utility: [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:98) |
| payment-agent event validation vs split resolution validation | `validatePaymentAgentEventsForSave()` and `resolvePaymentAgentSplitsForSave()` | both run in `onSave()`: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2118), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2311) |
| draft save vs final save payment-agent validation | same helper pipeline repeated in draft and final branches | draft branch: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2154); final branch: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2308) |

### Duplicate normalization

| Duplicate step | Current locations | Evidence |
|---|---|---|
| payment-agent ownership normalization | `normalizeOrderPaymentAgentOwnership()` and page-level `applyLegacyPaymentAgentFromSplits()` / `applyPaymentAgentEventsToOrder()` | canonical helper: [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:69); page helpers: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:461), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:481) |
| order-number normalization | page-level `normalizeEditableOrderNumber()` plus Firestore `ordersFirebaseService.upsertOrder()` normalizing `number/orderNumber` from order or existing record | page helper: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:496); Firestore persistence: [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:93) |
| series-field derivation | repeated draft initialization / edit-save derivation through `deriveOrderSeriesFields()` | examples: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2135), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2334) |

### Duplicate settlement eligibility

| Duplicate step | Current locations | Evidence |
|---|---|---|
| eligibility check in screen save handlers and settlement executor | Orders row save, Dashboard row save, `paymentAgentsFirebaseService.applyOrderSettlement()` | Orders row save: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1702); Dashboard row save: [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:174); executor recheck: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:450) |
| eligibility check in repair/recompute paths and executor | repair loop and settlement accounting helpers | repair: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:328); ledger helper: [services/settlement/paymentAgentLedger.ts](/X:/mahant-order-track/services/settlement/paymentAgentLedger.ts:34) |

### Duplicate ledger lookup

| Duplicate step | Current locations | Evidence |
|---|---|---|
| payment-agent ledger read after settlement mutation | `applyOrderSettlement()`, `reverseOrderSettlement()`, `repairPaymentAgentsFromSavedOrders()`, `recalculatePaymentAgentsFromOrders()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:306), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:317), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:559), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:620) |

### Duplicate order lookup

| Duplicate step | Current locations | Evidence |
|---|---|---|
| order read before write/noop | `ordersFirebaseService.upsertOrder()` calls `getOrderById()`, while `onSave()` already has `editingOrder` / active orders in memory and also calls `getOrderSaveExecutionPlan()` after save | Firestore read: [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:91); in-memory post-save noop planning: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2399) |
| full saved-orders collection read for payment-agent recompute | `listSavedOrdersFromDb()` reused across repair, settlement apply, settlement reverse, and recompute | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:116), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:307), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:316), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:559), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:620) |

### Duplicate customer lookup

| Duplicate step | Current locations | Evidence |
|---|---|---|
| customer resolution before save and customer reload after save | `resolveCustomersForOrderLines()` before persistence, then `reloadCustomers()` after side effects | pre-save: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2275); post-save reload: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2530) |

### Duplicate payment-agent lookup

| Duplicate step | Current locations | Evidence |
|---|---|---|
| payment-agent split resolution before save and payment-agent reload after side effects | `resolvePaymentAgentSplitsForSave()` then `reloadPaymentAgents()` | pre-save: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2311); post-save reload: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2531) |
| payment-agent ledger read for model screens and again inside settlement recompute | UI model paths read ledger, settlement write paths read ledger again | UI source noted in Phase 1 and screen model docs; settlement reads: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:317), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:559) |

### Duplicate status calculation

| Duplicate step | Current locations | Evidence |
|---|---|---|
| status-to-eligibility interpretation | row editors coerce status from loading date; settlement eligibility reinterprets status categories later | row coercion: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1664), [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:132); eligibility: [services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:3) |
| payment status derivation | repeated `getOrderPaymentStatusFromDue()` calls in draft save, final save, and payment-event save | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2188), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2349), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1844) |

### Duplicate loading-date checks

| Duplicate step | Current locations | Evidence |
|---|---|---|
| loading-date-driven settlement coupling | row editors alter status based on loading date, then eligibility checks loading date again in save handlers and executor | row coercion: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1664), [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:132); eligibility use: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1702), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:450) |

## Main Graph Gaps

### Gap 1. Canonical owner exists, but the main Orders save path bypasses it

- `useOrders().upsertOrder()` goes through `service.upsertOrder()` and therefore through `saveOrderCanonical()` ([hooks/useOrders.ts](/X:/mahant-order-track/hooks/useOrders.ts:12), [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:29))
- but Orders page `onSave()` uses `upsertFirebaseOrder` from the hook result directly ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:826), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2379))

### Gap 2. Canonical noop planning exists twice

- one noop compare in `saveOrderCanonical()` utilities ([services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:103))
- another noop compare inside `ordersFirebaseService.upsertOrder()` ([services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:98))

### Gap 3. Settlement policy is still outside the canonical owner

- contracts say settlement should move behind canonical reconciliation after `saveOrderCanonical()` ([services/contracts.ts](/X:/mahant-order-track/services/contracts.ts:32))
- but actual branching still lives in page-level save handlers and lifecycle flows ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2461), [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:234), [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:545))

## Final Conclusion

`saveOrderCanonical()` is currently a real canonical wrapper, but not yet the real end-to-end execution owner for order save behavior.

Today:

- service writes do pass through it
- the main Orders screen full save mostly does not
- side-effect ownership remains fragmented
- validation, normalization, noop detection, and settlement eligibility are all duplicated across layers

That makes the highest-value simplification target:

- move the real Orders save graph under `saveOrderCanonical()` without changing business rules
- then collapse duplicated normalization, noop planning, and settlement gating into one canonical execution path
