# Behavior Cleanup Plan

This document is planning only. No behavior was changed while producing it.

Rules applied:

- no direct UI fixes
- no helper-only fixes
- every future fix must happen in a canonical owner or ScreenModel
- every future fix needs a verifier first
- one behavior issue per PR

## Verification Baseline

- `npm run check:type`: passed
- `npm run verify:screen-models`: passed
- `npm run verify:write-paths`: passed

Existing reports used:

- [Phase1_Final_Report.md](/X:/mahant-order-track/Phase1_Final_Report.md)
- [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md)
- [OwnershipConsolidation.md](/X:/mahant-order-track/OwnershipConsolidation.md)
- [WritePathCentralization.md](/X:/mahant-order-track/WritePathCentralization.md)

## Cleanup Table

| Issue | Owner | Current path | Desired path | Verifier needed | Risk |
|---|---|---|---|---|---|
| deleted payment agent returns | `getOrderModel()` read owner, with `Orders` as identity source owner | Order display still resolves payment-agent identity from overlapping order fields and snapshots: `paymentAgentId`, `paymentBy`, `paymentByName`, `paymentAgentName`, `paymentAgentSnapshot`, split/event snapshots in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2349), compatibility extraction in [services/settlement/paymentAgentSplits.ts](/X:/mahant-order-track/services/settlement/paymentAgentSplits.ts:80), read fallback in [services/models/orderModel.ts](/X:/mahant-order-track/services/models/orderModel.ts:120). Current live warning comes from parity verifier when linked agent is missing/inactive in [scripts/verify-screen-model-parity.cjs](/X:/mahant-order-track/scripts/verify-screen-model-parity.cjs:231). | `getOrderModel()` should treat `paymentAgentId` plus active agent lookup as current truth, and treat `paymentBy*`, `paymentAgentName`, `paymentAgentSnapshot`, event/split snapshots as historical compatibility only. Deleted/inactive agents must not reappear as current identity. | Add order-identity verifier: active agent, deleted agent, missing agent, stale snapshot cases. Assert `paymentAgentDisplay` current value comes only from canonical link when present, and historical snapshot is exposed separately if needed. Extend [scripts/verify-screen-model-parity.cjs](/X:/mahant-order-track/scripts/verify-screen-model-parity.cjs:231) or add a dedicated `verify:order-identity`. | high: touches order display truth across Orders, Dashboard, Customers, Products; easy to break backward compatibility for historical rows |
| loading date affects payment ledger | `saveOrderCanonical()` write owner for order-save orchestration, with `OrderLifecycle` owning status/loading-date meaning and `PaymentAgentLedger` owning ledger truth | Row/status/date saves directly call settlement apply/reverse based on `isOrderEligibleForCreditSettlement(updated)` after changing `loadingDate` in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1696), [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:167). Eligibility itself depends on `loadingDate` in [services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:7). `applyOrderSettlement()` and `reverseOrderSettlement()` mutate ledger rows in [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:562). | `saveOrderCanonical()` must become the only place that decides whether a loading-date-only change should propagate to settlement mutation. `loadingDate` should remain canonical on `orders`, but ledger mutation policy must be centralized behind canonical order-save logic instead of scattered row-save handlers. | Add settlement-coupling verifier: save same order with only `loadingDate` change, only `status` change, both, and neither. Record ledger entry ids/count/active flags before and after. This should live beside [scripts/verify-write-path-centralization.cjs](/X:/mahant-order-track/scripts/verify-write-path-centralization.cjs:1) as a behavior verifier, not a UI test. | very high: changing this incorrectly can create missing settlements, duplicate reversals, or orphaned payable balances |
| no-change save triggers side effects | `saveOrderCanonical()` write owner | `ordersFirebaseService.upsertOrder()` stamps fresh `updatedAt` before noop comparison in [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:90), so unchanged saves still look dirty; this was already documented in [docs/source-of-truth-render-write-trace-map.md](/X:/mahant-order-track/docs/source-of-truth-render-write-trace-map.md:356). Order UI save paths then run side effects after save in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2397), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2449). | `saveOrderCanonical()` must own true noop detection before persistence and before side-effect dispatch. Raw `ordersFirebaseService.upsertOrder()` should become a persistence primitive, not the place that defines whether a user-visible save changed anything. | Add noop-save verifier: given a saved order and identical payload, assert same persisted business payload, no lifecycle sync, no payment-agent settlement call, no customer-ledger call, no product sync call, and stable `updatedAt` policy decision. This should be a canonical-write behavior verifier. | high: if done wrong it can suppress legitimate writes or keep phantom side effects; also interacts with autosave/drafts |
| stale cache causes `29588/12963` drift | `PaymentAgentLedger` as financial truth owner, surfaced by `getPaymentAgentModel()` | Payment-agent screen still mixes cached agent fields from `getPaymentAgentDirectFinance()` with recomputed accounting summary. Cached values come from `paymentAgents.creditBalance/currentDuePayable/...` in [services/paymentAgentFinance.ts](/X:/mahant-order-track/services/paymentAgentFinance.ts:21), while recomputed values come from ledger/orders in [services/settlement/paymentAgentAccounting.ts](/X:/mahant-order-track/services/settlement/paymentAgentAccounting.ts:247). Current model still maps `paymentsMade` from `finance.totalAdvanced` in [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:92), while accounting audit already logs aggregate drift in [services/settlement/paymentAgentAccounting.ts](/X:/mahant-order-track/services/settlement/paymentAgentAccounting.ts:279). | `getPaymentAgentModel()` must be the single read combiner, and it must explicitly choose one truth for each displayed finance field. `PaymentAgentLedger` remains canonical truth; agent-doc finance fields become cache/debug only. Drift must surface as diagnostics, not as mixed rendering. | Add payment-agent finance parity verifier with seeded stale-cache scenarios: agent doc cache intentionally wrong, ledger/order truth right. Assert which fields come from canonical recompute, which remain debug/cache, and that cards/table/modal stay internally consistent. Extend [scripts/verify-screen-model-parity.cjs](/X:/mahant-order-track/scripts/verify-screen-model-parity.cjs:79) or add a `verify:payment-agent-finance`. | very high: fixes here can change visible balances across Payment Agents, Orders, Dashboard, and ledger modal |
| KPI/table inconsistency | owner is the module ScreenModel for the affected screen, starting with `getPaymentAgentModel()` and `getDashboardModel()` | Payment Agents page sorts and filters by model rows but has separate card aggregations and table rows in [app/payment-agents/page.tsx](/X:/mahant-order-track/app/payment-agents/page.tsx:97), [app/payment-agents/page.tsx](/X:/mahant-order-track/app/payment-agents/page.tsx:121). Existing audit already notes KPI/table scope mismatch history in [docs/runtime-flow-breaker-audit.md](/X:/mahant-order-track/docs/runtime-flow-breaker-audit.md:19). More broadly, KPI values and table values can diverge when one path consumes cached summary fields and the other consumes recomputed rows. | Each screen model must own both the KPI aggregate values and the row values from the same normalized input set. For Payment Agents specifically, `getPaymentAgentModel()` should expose both row metrics and aggregate-ready metrics from the same canonical finance basis. | Add screen-consistency verifier: for each screen, compute KPI aggregates from model rows and compare them to model-exposed KPI values under filters/search/status slices. Start with Payment Agents, then Dashboard. | medium-high: lower ledger risk than settlement changes, but easy to accidentally “fix” by changing UI math instead of model ownership |

## Issue Notes

### 1. Deleted payment agent returns

- Current evidence:
  - parity verifier logs missing/inactive linked-agent fallback warnings in [scripts/verify-screen-model-parity.cjs](/X:/mahant-order-track/scripts/verify-screen-model-parity.cjs:231)
  - order storage still duplicates agent identity fields in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2349)
  - ownership docs already classify these as overlapping truths in [TruthOwnership.md](/X:/mahant-order-track/TruthOwnership.md)
- Cleanup principle:
  - fix through `getOrderModel()`, not UI labels or page conditionals

### 2. Loading date affects payment ledger

- Current evidence:
  - row saves mutate `loadingDate` then immediately call settlement apply/reverse in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1696)
  - settlement eligibility depends on loading date in [services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:7)
- Cleanup principle:
  - fix through `saveOrderCanonical()`, not `LoadingDateControl` or row editors

### 3. No-change save triggers side effects

- Current evidence:
  - `updatedAt` is set before noop comparison in [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:90)
  - side effects fan out after save in [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2397)
- Cleanup principle:
  - fix through canonical order-write ownership, not by patching individual side-effect callers

### 4. Stale cache causes `29588/12963` drift

- Current evidence:
  - direct cache reader in [services/paymentAgentFinance.ts](/X:/mahant-order-track/services/paymentAgentFinance.ts:21)
  - recompute path in [services/settlement/paymentAgentAccounting.ts](/X:/mahant-order-track/services/settlement/paymentAgentAccounting.ts:247)
  - mixed model mapping in [services/models/paymentAgentModel.ts](/X:/mahant-order-track/services/models/paymentAgentModel.ts:92)
- Cleanup principle:
  - fix through payment-agent model and ledger truth ownership only

### 5. KPI/table inconsistency

- Current evidence:
  - current Payment Agents page sorts/aggregates model rows in multiple local places in [app/payment-agents/page.tsx](/X:/mahant-order-track/app/payment-agents/page.tsx:97)
  - prior runtime audit flagged KPI/table scope mismatch in [docs/runtime-flow-breaker-audit.md](/X:/mahant-order-track/docs/runtime-flow-breaker-audit.md:19)
- Cleanup principle:
  - fix through ScreenModel aggregate ownership, not card or table component patches

## Recommended PR Order

One issue per PR, in this order:

1. no-change save triggers side effects
2. deleted payment agent returns
3. KPI/table inconsistency
4. stale cache causes `29588/12963` drift
5. loading date affects payment ledger

Reason:

- `no-change save` gives the safest canonical-write guardrail first.
- `deleted payment agent returns` is isolated to read ownership.
- `KPI/table inconsistency` is read-only and should be fixed before finance drift so aggregate scope is stable.
- `stale cache drift` depends on settled read ownership choices.
- `loading date affects ledger` is the riskiest because it changes settlement mutation policy and should come last.

## Required Verifier Additions

| Verifier | Purpose | Owner |
|---|---|---|
| `verify:order-noop-save` | prove unchanged save does not persist side effects | `saveOrderCanonical()` |
| `verify:order-identity` | prove deleted/missing agents do not return as current payment-agent identity | `getOrderModel()` |
| `verify:screen-consistency` | prove KPI aggregates and table rows are sourced from the same model truth | screen model owner for each module |
| `verify:payment-agent-finance` | prove stale agent cache cannot override ledger truth in rendered finance values | `getPaymentAgentModel()` |
| `verify:settlement-coupling` | prove loading-date-only changes do or do not mutate ledger according to one canonical policy | `saveOrderCanonical()` / `OrderLifecycle` |

## Conclusion

Each reported issue already maps cleanly to a canonical owner:

- deleted payment agent returns → `getOrderModel()`
- loading date affects payment ledger → `saveOrderCanonical()` plus `OrderLifecycle`
- no-change save triggers side effects → `saveOrderCanonical()`
- stale cache causes `29588/12963` drift → `getPaymentAgentModel()` with `PaymentAgentLedger` truth
- KPI/table inconsistency → the owning ScreenModel for that screen

No fixes were made in this step. This file is the issue-to-owner blueprint for behavior cleanup PRs.
