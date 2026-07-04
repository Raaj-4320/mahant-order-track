# Execution Simplification Plan

Scope: simplification blueprint only.

No code movement, deletion, fixes, or behavior changes were made in this phase.

Input graph:

- [ExecutionGraph.md](/X:/mahant-order-track/ExecutionGraph.md)

## Goal

Reduce execution complexity around `saveOrderCanonical()` without changing:

- calculations
- business rules
- schema
- current user-visible behavior

## Current vs Future Shape

### Current

```mermaid
flowchart TD
  Save[Order save]
  Save --> ValidateA[validatePaymentAgentEventsForSave]
  Save --> NormalizeA[applyPaymentAgentEventsToOrder]
  Save --> NormalizeB[applyLegacyPaymentAgentFromSplits]
  Save --> NormalizeC[normalizeEditableOrderNumber]
  Save --> ResolveA[resolveCustomersForOrderLines]
  Save --> ResolveB[resolvePaymentAgentSplitsForSave]
  Save --> DeriveA[deriveOrderSeriesFields]
  Save --> DeriveB[getOrderPaymentStatusFromDue]
  Save --> Persist[upsertFirebaseOrder]
  Persist --> NoopA[getOrderSaveExecutionPlan]
  Persist --> NoopB[ordersFirebaseService.areBusinessValuesEqual]
  NoopA --> SettlementA[UI decides apply/reverse elsewhere]
  SettlementA --> SettlementB[applyOrderSettlement rechecks eligibility]
  SettlementB --> Recompute[listSavedOrdersFromDb + listPaymentAgentLedger + writeRecomputedAgentFinance]
```

### Future

```mermaid
flowchart TD
  Save[saveOrderCanonical]
  Save --> Validate[validate]
  Save --> Normalize[normalize]
  Save --> Resolve[resolve identities]
  Save --> Determine[determine side-effect plan]
  Determine --> Persist[persist order]
  Determine --> Settlement[execute settlement]
  Determine --> Customer[execute customer ledger]
  Determine --> Series[execute series]
  Determine --> Products[execute product sync]
  Determine --> Lifecycle[execute lifecycle sync]
  Determine --> Refresh[refresh readers]
```

## Simplification Table

| Duplicate step | Current | Future | Why |
|---|---|---|---|
| business-noop detection | `getOrderSaveExecutionPlan()` and `ordersFirebaseService.upsertOrder()` both compare business equality ([services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:108), [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:98)) | one canonical noop planner in `saveOrderCanonical()`, persistence layer keeps storage safety only | remove repeated decision logic |
| payment-agent ownership normalization | `normalizeOrderPaymentAgentOwnership()` plus page helpers `applyLegacyPaymentAgentFromSplits()` and `applyPaymentAgentEventsToOrder()` ([services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:69), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:461), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:481)) | one canonical order normalization stage | one place clears and backfills payment-agent identity |
| order-number normalization | `normalizeEditableOrderNumber()` in page save path and `ordersFirebaseService.upsertOrder()` fallback normalization ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:496), [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:93)) | one canonical order-number normalization stage before persistence | cut repeated number shaping |
| split/event validation | `validatePaymentAgentEventsForSave()` then `resolvePaymentAgentSplitsForSave()` in both draft and final branches ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2118), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2311)) | one canonical payment-agent validation/resolve stage | same business concept, fewer branches |
| settlement eligibility | checked in row saves, dashboard save, repair, and settlement executor ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1702), [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:174), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:328), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:450)) | one canonical settlement-state decision in `saveOrderCanonical()`; executor becomes passive | one owner of settlement policy |
| loading-date/status coupling | row editors coerce status, then save handlers and executor re-check eligibility ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1664), [services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:3)) | one canonical operational-state interpretation stage | fewer implicit transitions |
| ledger/order recompute reads | settlement apply/reverse and repair each read saved orders + ledger and recompute cache fields ([services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:307), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:316), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:559), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:620)) | one shared recompute/reload executor behind settlement writes | cut repeated reads and cache refresh logic |
| draft vs final save branch duplication | draft and final branches both resolve payment-agent splits and derive totals/status ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2154), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2308)) | one shared save-preparation pipeline with a status-mode flag | same prep, fewer branches |

## Merge Candidates

| Current functions | Future shape | Safe because |
|---|---|---|
| `validatePaymentAgentEventsForSave()` + `resolvePaymentAgentSplitsForSave()` | `validateAndResolvePaymentAgents()` inside canonical save | both already operate as one pre-save pipeline |
| `applyPaymentAgentEventsToOrder()` + `applyLegacyPaymentAgentFromSplits()` + `normalizeOrderPaymentAgentOwnership()` | `normalizeOrderPaymentAgentState()` | all three normalize overlapping payment-agent truth on the order |
| `calculateOrderAgentPaidTotal()` + `calculateOrderRemainingPayable()` + `getOrderPaymentStatusFromDue()` | `deriveOrderPaymentSummary()` | all three derive one payment summary |
| `orderTotal()` + `orderLinesTotal()` repeated calls inside save | `deriveOrderTotals()` result object reused within save | avoids recomputing same totals several times |
| page-level settlement branches + `applyOrderSettlement()` eligibility gate | `determineSettlementState()` then passive executor call | keeps behavior while centralizing the policy |
| settlement recompute tail (`listSavedOrdersFromDb`, `listPaymentAgentLedger`, `writeRecomputedAgentFinance`) in multiple functions | shared recompute helper with one orchestration entry | duplicate read/write tail today |

## Inline Candidates

| Function | Why it can inline later | Reference |
|---|---|---|
| `isOrderLike()` | only used as an overload helper inside `saveOrderCanonical()` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:54) |
| `mergeOrder()` | only used once in local/mock branch | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:25) |
| `trimValue()` | only supports payment-agent ownership filtering in same file | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:30) |
| `hasPaymentAgentSplitIdentity()` | only used by `normalizeOrderPaymentAgentOwnership()` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:32) |
| `hasPaymentAgentEventIdentity()` | only used by `normalizeOrderPaymentAgentOwnership()` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:42) |

## Keep-As-Boundary Candidates

These should stay as boundaries even after simplification.

| Function | Keep boundary | Why |
|---|---|---|
| `ordersFirebaseService.upsertOrder()` | yes | raw persistence should remain separate from orchestration |
| `paymentAgentsService.applyOrderSettlement()` / `reverseOrderSettlement()` | yes | keep executor boundary while ownership moves upward |
| `customerLedgerService.applyOrderCustomerReceivables()` | yes | separate ledger owner |
| `orderLifecycleService.syncOrderLifecycleMetadata()` | yes | separate lifecycle owner |
| `syncOrderLinesToProducts()` | yes | separate product sync owner |
| `orderNumberSeriesService.syncOrderNumberSeriesFromOrder()` | yes | separate order-number-series owner |

## Safe Simplification Order

### Step 1. Make `saveOrderCanonical()` the real full-save entry

Current:

- service wrappers route through it
- main Orders page full save mostly bypasses it ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2379))

Future:

- main Orders save delegates orchestration into `saveOrderCanonical()`

### Step 2. Move save-preparation helpers behind one canonical pre-save stage

Current duplicated stages:

- validate payment-agent events
- normalize order number
- apply event-to-order projection
- apply split-to-legacy projection
- resolve customers
- resolve payment-agent splits
- derive totals and payment status

Future stage:

- `prepareOrderForSave()`

### Step 3. Centralize noop planning before persistence side effects

Current:

- one noop compare after full save in page code
- one noop compare inside Firestore upsert

Future:

- `saveOrderCanonical()` owns side-effect noop planning
- Firestore layer keeps only persistence safety

### Step 4. Centralize settlement decision

Current:

- page save handlers branch on eligibility
- settlement executor rechecks eligibility
- repairs also recalculate eligibility

Future:

- `determineSettlementState(previousOrder, nextOrder)`
- then executor functions only execute the chosen action

### Step 5. Deduplicate settlement recompute tails

Current:

- apply, reverse, repair, and recalculate all reread orders/ledger and rewrite cache fields

Future:

- one recompute tail executor

### Step 6. Consolidate refresh planning

Current:

- save path manually picks multiple reloads after side effects ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2525))

Future:

- one refresh plan emitted by canonical save

## Risks To Preserve During Simplification

These are behavior-sensitive and must not change during simplification:

- payment-agent settlement timing
- loading-date/status eligibility semantics
- customer auto-resolution behavior
- order-number/series behavior
- product sync side effects
- lifecycle sync side effects
- Firestore merge/noop semantics

References:

- loading-date coupling: [LoadingDateLedgerCoupling.md](/X:/mahant-order-track/LoadingDateLedgerCoupling.md)
- settlement ownership split: [SettlementOwnership.md](/X:/mahant-order-track/SettlementOwnership.md)
- write routing baseline: [WritePathCentralization.md](/X:/mahant-order-track/WritePathCentralization.md)

## Final Recommendation

The safest future shape is:

- one canonical order-save preparation stage
- one canonical noop/side-effect planner
- one canonical settlement-state decision
- executor boundaries preserved for persistence, settlement, customer ledger, lifecycle, products, and series

That reduces complexity without changing business rules, because it removes duplicated orchestration, not the domain logic itself.
