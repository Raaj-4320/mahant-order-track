# Settlement Ownership

Scope: code-only ownership analysis for payment-agent settlement.

No code changes, behavior changes, or fixes were made in this pass.

## Goal

Identify the single business event that should own payment-agent settlement, then classify every current trigger and every settlement-mutating function around that owner.

## Executive Conclusion

The current system does **not** have one settlement owner.

Settlement mutation is currently triggered from:

- Orders row save
- Dashboard row save
- Orders edit popup save
- payment-events save inside the order details modal
- order lifecycle delete / restore flows
- payment-agent repair / reconciliation jobs

From the code, the best canonical owner is:

- `saveOrderCanonical()` owning the business event:
  `Order payment-settlement eligibility changed or order payment-settlement payload changed`

Why this is the best owner:

- orders are the upstream business record carrying `loadingDate`, `status`, `paymentAgentId`, `paymentBy`, `paymentAgentSplits`, `paymentAgentPaymentEvents`, and `paymentAgentSettlementSnapshot` ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2103))
- settlement eligibility is defined from the order itself in `isOrderEligibleForCreditSettlement(order)` ([services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:3))
- service contracts already mark `applyOrderSettlement()` and `reverseOrderSettlement()` as deprecated in favor of canonical reconciliation after `saveOrderCanonical()` ([services/contracts.ts](/X:/mahant-order-track/services/contracts.ts:32))

So the future ownership model should be:

- User action is not the owner
- screen save handler is not the owner
- lifecycle restore/delete is not the owner
- repair job is not the owner
- settlement executor is not the owner
- `saveOrderCanonical()` is the owner

## Canonical Settlement Owner

### Business event

`Order settlement state changed`

Meaning:

- settlement-relevant order identity or financial inputs changed, or
- order changed from settlement-ineligible to settlement-eligible, or
- order changed from settlement-eligible to settlement-ineligible

### Canonical owner

- `saveOrderCanonical()` ([services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:116))

Note:

- It is **not** the real owner yet.
- Today it is only a thin wrapper / normalizer / no-op planner.

### Required inputs

The canonical owner will need:

- previous order
- next order
- settlement eligibility before and after
- payment-agent identity before and after
- payment-agent splits before and after
- payment-agent payment events before and after
- settlement snapshot before and after

Current source fields are all order-side:

- `loadingDate`, `status` ([services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:3))
- `paymentAgentId`, `paymentBy`, `paymentByName`, `paymentAgentName`, `paymentAgentSnapshot` ([services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:69))
- `paymentAgentSplits`, `paymentAgentPaymentEvents`, `paymentAgentSettlementSnapshot` ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1818), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2103))

### Required outputs

The canonical owner should output one explicit settlement decision:

- no settlement mutation
- apply / reconcile settlement
- reverse settlement

And one explicit execution payload:

- affected order id
- affected payment-agent ids
- target ledger entry ids or split-derived keys

### Allowed callers

Allowed future callers:

- order create save
- order edit save
- order payment-event save
- order delete / archive / restore flows, but only by delegating the settlement decision to the canonical owner

### Forbidden callers

Forbidden future callers:

- page-level row save handlers
- dashboard save handlers
- lifecycle service directly calling `applyOrderSettlement()` / `reverseOrderSettlement()`
- repair jobs used as routine settlement owners
- screens or hooks directly deciding `if eligible apply else reverse`

## Trigger Ownership Table

| Trigger | Current Action | Owner? | Should Call Settlement? | Future |
|----------|---------------|--------|--------------------------|--------|
| `loadingDate` | Changes order eligibility because eligibility requires `loadingDate`; row editors also coerce `status` from `loadingDate` ([services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:3), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1664), [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:132)) | No | No direct call. It should only inform the canonical order-settlement decision. | Remain as input only |
| `status` | Changes order eligibility because only `packed`, `received`, `delayed` are eligible ([services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:3)) | No | No direct call. It should only inform the canonical order-settlement decision. | Remain as input only |
| Orders row save | Writes order, then directly runs `if eligible apply else reverse` ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1691)) | No | Not directly. It should call the canonical owner only. | Current direct branching should disappear |
| Dashboard row save | Writes order, then directly runs `if eligible apply else reverse` ([app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:162)) | No | Not directly. It should call the canonical owner only. | Current direct branching should disappear |
| Edit popup save | Full order save persists order, then background sync calls `applyOrderSettlement()` or `reverseOrderSettlement()` ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2457)) | No | Yes, but only through canonical order ownership. | Direct background branching should disappear |
| payment-events save | Rebuilds payment events/splits, persists order, then calls `applyOrderSettlement()` or `reverseOrderSettlement()` ([app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1818)) | No | Yes, because this changes settlement inputs, but only through the canonical owner. | Keep as caller of canonical owner |
| settlement repair | `repairPaymentAgentsFromSavedOrders()` scans saved orders, creates/updates settlement entries, canonical opening entries, and recomputes finance ([services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:311)) | No | Yes, but only as reconciliation / repair, not as routine owner. | Keep as exceptional repair side effect |
| payment-agent repair | Same function as above; current repair panel triggers reconciliation of ledger and cached payment-agent summaries from saved orders ([services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:47), [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:311)) | No | Yes, only as admin repair / reconciliation. | Keep as exceptional repair side effect |
| lifecycle sync | `syncOrderLifecycleMetadata()` itself does not mutate settlement; it updates lifecycle/reference metadata ([services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:98)) | No | No. Lifecycle sync should not own settlement. | Should never directly own settlement |
| lifecycle delete / restore | `softDeleteOrder()` directly calls `reverseOrderSettlement(order)` and `restoreOrder()` directly calls `applyOrderSettlement(restoredOrder)` ([services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:224), [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:545)) | No | Yes, but only through canonical order ownership. | Direct settlement calls should disappear later |
| `applyOrderSettlement()` | Mutates ledger and agent summary fields; also self-reverses when order is ineligible ([services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449)) | No | Yes, but only as executor after canonical decision. | Keep as lower-level executor |
| `reverseOrderSettlement()` | Reverses active settlement entries and recomputes agent finance ([services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:562)) | No | Yes, but only as executor after canonical decision. | Keep as lower-level executor |
| `saveOrderCanonical()` | Currently normalizes payloads and offers no-op planning, but contracts already point toward it as canonical owner ([services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:69), [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:108), [services/contracts.ts](/X:/mahant-order-track/services/contracts.ts:32)) | Yes, future | Yes | Must become the one owner |

## Settlement Ownership Diagram

```mermaid
flowchart TD
  UI[User Action]
  UI --> Event[Business Event: order settlement state changed]
  Event --> Owner[Settlement Owner: saveOrderCanonical]
  Owner --> Exec[Settlement Executor: applyOrderSettlement / reverseOrderSettlement]
  Exec --> Ledger[paymentAgentLedger + paymentAgents cache fields]
  Ledger --> Model[getPaymentAgentModel]
  Model --> Screen[Screen]
```

## Current Mutation-Capable Functions

These are the functions currently capable of mutating settlement directly or of causing settlement mutation through a direct branch.

| Function | File | Current settlement capability | Classification |
|----------|------|-------------------------------|----------------|
| `saveOrderCanonical()` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:116) | Does not mutate settlement today; future canonical ownership target | Owner |
| `paymentAgentsService.applyOrderSettlement()` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:84) | Wraps canonical payment-agent save wrapper and forwards to base service | Wrapper |
| `paymentAgentsService.reverseOrderSettlement()` | [services/paymentAgentsService.ts](/X:/mahant-order-track/services/paymentAgentsService.ts:92) | Wraps canonical payment-agent save wrapper and forwards to base service | Wrapper |
| `savePaymentAgentCanonical()` | [services/paymentAgents/savePaymentAgentCanonical.ts](/X:/mahant-order-track/services/paymentAgents/savePaymentAgentCanonical.ts:1) | Pass-through canonical wrapper for payment-agent writes | Adapter |
| `paymentAgentsFirebaseService.applyOrderSettlement()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449) | Writes/deactivates/reverses settlement rows; updates payment-agent summary fields; recomputes finance | Legacy |
| `paymentAgentsFirebaseService.reverseOrderSettlement()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:562) | Reverses active settlement rows; updates payment-agent summary fields; recomputes finance | Legacy |
| `paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:311) | Recreates/updates settlement entries from saved orders and recomputes finance | Legacy |
| `paymentAgentsFirebaseService.recalculatePaymentAgentsFromOrders()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:304) | Recomputes cached payment-agent finance fields from orders + ledger | Legacy |
| `writeRecomputedAgentFinance()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:83) | Mutates payment-agent cached finance fields after settlement changes | Legacy |
| `recordPaymentToAgent()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:215) | Mutates payment-agent ledger, but not order settlement rows | Legacy |
| `deletePaymentAgentLedgerEntry()` | [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:245) | Mutates payment-agent ledger, including payment history removal, but not order settlement rows | Legacy |
| `saveRowEdit()` on Orders page | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1691) | Directly decides `if eligible apply else reverse` after row save | Remove Later |
| `saveRowEdit()` on Dashboard page | [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:162) | Directly decides `if eligible apply else reverse` after row save | Remove Later |
| `saveOrderPaymentEventsFromDetails()` | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1818) | Directly decides settlement call after event/split save | Remove Later |
| `onSave()` Orders full save path | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2103) | Background side-effect branch directly calls apply/reverse | Remove Later |
| `runOutsideEditBackgroundSync()` | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1722) | Directly calls apply/reverse after outside edit persistence | Remove Later |
| `softDeleteOrder()` | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:224) | Directly calls `reverseOrderSettlement(order)` | Remove Later |
| `restoreOrder()` | [services/orderLifecycleService.ts](/X:/mahant-order-track/services/orderLifecycleService.ts:545) | Directly calls `applyOrderSettlement(restoredOrder)` | Remove Later |

## Ownership Interpretation

### Owner

- `saveOrderCanonical()` should own the business event and decide whether settlement should:
  - do nothing
  - apply / reconcile
  - reverse

### Wrapper

- payment-agent service wrappers should remain compatibility layers so existing callers keep their signatures while ownership moves upward.

### Adapter

- `savePaymentAgentCanonical()` is currently only an adapter. It does not decide policy.

### Legacy

- Firestore settlement mutators are still the active execution layer.
- They should remain the executor layer until canonical ownership is proven.

### Remove Later

- UI and lifecycle functions that branch directly into settlement should disappear as direct decision-makers once the canonical owner is installed.

## Required Future Boundaries

### Allowed callers of settlement executor

Only the canonical settlement owner should eventually call:

- `applyOrderSettlement()`
- `reverseOrderSettlement()`

### Forbidden callers of settlement executor

These should stop calling settlement directly:

- Orders page row-save handler
- Dashboard row-save handler
- Orders popup save handler
- payment-events details save handler
- lifecycle delete / restore handlers

### Repair exception

Repair / reconciliation functions are the one exception that should remain able to mutate settlement outside the normal order-save owner, because they exist to fix drift after the fact:

- `repairPaymentAgentsFromSavedOrders()`

But that role should stay explicitly limited to:

- repair
- reconciliation
- admin tooling

not routine business ownership.

## Final Recommendation

The single business event that should own payment-agent settlement is:

- `Order settlement state changed`

The single canonical owner that should decide that event is:

- `saveOrderCanonical()`

Everything else should fall into one of these roles:

- input only: `loadingDate`, `status`
- trigger only: row save, dashboard save, popup save
- side effect only: lifecycle delete / restore
- repair only: payment-agent repair / settlement reconciliation
- executor only: `applyOrderSettlement()`, `reverseOrderSettlement()`

That yields one clean future chain:

- user action
- order change
- `saveOrderCanonical()`
- explicit settlement decision
- settlement executor
- ledger
- payment-agent model
- screen
