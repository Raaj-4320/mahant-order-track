# Loading Date / Ledger Coupling

Scope: code-only analysis of how `loadingDate` / `status` changes currently trigger payment-agent settlement or ledger mutation.

No behavior changes were made in this pass.

## Executive Summary

Current behavior is tightly coupled:

- On both the Orders page and Dashboard page, changing `loadingDate` automatically changes `status`.
- Eligibility for payment-agent settlement is defined directly from `loadingDate` + `status`.
- Row saves then immediately call `applyOrderSettlement()` or `reverseOrderSettlement()` based on that eligibility.
- Full order save does not compare "financial fields changed" vs "operational fields changed"; it still enters the payment-agent settlement path after save, and `applyOrderSettlement()` itself decides whether to reverse because the order is now ineligible.

Result:

- A loading-date-only save can create, deactivate, reverse, or recompute payment-agent ledger state today.

Primary code references:

- Eligibility rule: [services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:3)
- Orders row save coupling: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1664)
- Dashboard row save coupling: [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:132)
- Full order save background settlement path: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2399)
- Settlement mutation implementation: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449)

## Current Behavior

### Eligibility rule

`isOrderEligibleForCreditSettlement(order)` returns `true` only when:

- `loadingDate` exists
- `status` is one of `packed`, `received`, or `delayed`

It returns `false` when:

- `loadingDate` is missing
- `status` is `draft`, `saved`, `cancelled`, or `archived`

Reference:

- [services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:3)

### How loading date changes status before save

Both Orders and Dashboard row editors auto-coerce status from loading-date edits:

- selecting a loading date sets `status = "packed"`
- clearing a loading date sets `status = "saved"`
- selecting a non-`saved` status without a loading date is forced back to `saved`
- selecting `saved` while a loading date exists is forced to `packed`

References:

- Orders row editor: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1664)
- Dashboard row editor: [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:132)

This means a loading-date edit is already an eligibility edit before persistence.

## Save Path Trace

### 1. Orders row save

Ordered call chain:

1. User edits `LoadingDateControl` or `OrderStatusControl`
2. `setRowEdit()` rewrites `status` from `loadingDate` rules
3. `saveRowEdit(order)` persists `{ ...order, loadingDate, status, updatedAt }`
4. After write, if Firebase mode:
   - `isOrderEligibleForCreditSettlement(updated)` -> `applyOrderSettlement(updated)`
   - else -> `reverseOrderSettlement(updated)`
5. `usePaymentAgents()` reloads payment agents after either call

References:

- Loading date/status edit coercion: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1664)
- Row save write + settlement branch: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1691)
- Hook reload after settlement: [hooks/usePaymentAgents.ts](/X:/mahant-order-track/hooks/usePaymentAgents.ts:61)

Coupling outcome:

- A row save that changes only `loadingDate` can still trigger settlement apply/reverse because eligibility is recalculated immediately from the updated operational fields.

### 2. Dashboard row save

Ordered call chain:

1. User edits `LoadingDateControl` or `OrderStatusControl`
2. `setRowEdit()` rewrites `status` from `loadingDate` rules
3. `saveRowEdit(order)` persists `{ ...order, loadingDate, status, updatedAt }`
4. After write, if Firebase mode:
   - `isOrderEligibleForCreditSettlement(updated)` -> `applyOrderSettlement(updated)`
   - else -> `reverseOrderSettlement(updated)`

References:

- Loading date/status edit coercion: [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:132)
- Row save write + settlement branch: [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:162)

Coupling outcome:

- Dashboard operational edits have the same ledger side effects as Orders row edits.

### 3. Edit popup save

There are two relevant popup-like save paths in Orders:

#### 3a. Payment events details save

Ordered call chain:

1. `saveOrderPaymentEventsFromDetails(order, nextEvents)`
2. Rebuilds payment-agent events, splits, paid/due snapshot
3. Persists `nextOrder`
4. If Firebase mode:
   - if payment agent still linked -> `applyOrderSettlement(nextOrder)`
   - else -> `reverseOrderSettlement(nextOrder)`

References:

- Payment events modal save path: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1818)

Loading-date/status coupling:

- This path does not directly edit `loadingDate`.
- But it still feeds the saved order into settlement functions, which independently check eligibility using current `loadingDate` and `status`.

#### 3b. Full order edit popup save

Ordered call chain:

1. `onSave("saved")` builds `savedOrder`
2. Persists `savedOrder`
3. `getOrderSaveExecutionPlan(...)` only skips side effects on true business no-op
4. In background sync:
   - if `savedOrder.paymentAgentId || savedOrder.paymentBy` -> `applyOrderSettlement(savedOrder)`
   - else if previous edited order had payment agent -> `reverseOrderSettlement(editingOrder)`

References:

- Main save path start: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2103)
- Save-order execution gate: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2399)
- Background settlement branch: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2457)

Loading-date/status coupling:

- Full save does not branch on "loadingDate changed" explicitly.
- Instead it always enters payment-agent settlement when an agent is linked, and `applyOrderSettlement()` then decides whether to reverse because loading-date/status made the order ineligible.

### 4. saveOrderCanonical()

Current behavior:

- `saveOrderCanonical()` is a thin canonical wrapper today.
- It normalizes payment-agent ownership fields.
- It provides no-op detection for save-side-effect skipping.
- It does **not** currently own settlement gating or loading-date/ledger decoupling.

References:

- Wrapper + normalization: [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:69)
- No-op plan only: [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:108)

Coupling implication:

- The canonical owner for orders is not yet the place where loading-date settlement policy is enforced.
- The actual coupling still lives in page-level save handlers and in `applyOrderSettlement()`.

### 5. applyOrderSettlement()

Current behavior:

1. If order is not eligible for credit settlement:
   - immediately delegates to `reverseOrderSettlement(order)`
2. If no payment-agent splits exist:
   - also delegates to `reverseOrderSettlement(order)`
3. Otherwise it:
   - validates splits
   - builds desired settlement ledger entries
   - loads existing settlement entries by dependency ids / derived ids
   - deactivates and reverses mismatched active entries
   - writes new active settlement entries
   - updates payment-agent aggregate fields inside the transaction
   - recomputes payment-agent finance from saved orders + ledger after transaction

References:

- Eligibility short-circuit to reversal: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449)
- Existing-entry reversal/deactivation: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:526)
- New settlement writes: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:543)
- Post-transaction recompute: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:559)

Coupling implication:

- `applyOrderSettlement()` is not "apply only"; it is also a loading-date/status-sensitive reversal entry point.

### 6. reverseOrderSettlement()

Current behavior:

1. Collects existing settlement entry ids from dependency map / derived ids
2. Loads active settlement entries
3. For each active entry:
   - updates payment-agent aggregate fields with reverse delta
   - writes a reversal ledger row
   - marks existing settlement row inactive and reversed
4. Recomputes payment-agent finance from saved orders + ledger after transaction

References:

- Reverse flow start: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:562)
- Reversal row write + deactivation: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:601)
- Post-transaction recompute: [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:620)

Coupling implication:

- Any path that makes an order ineligible by clearing `loadingDate` or forcing `status = "saved"` can reverse ledger state.

## Coupling Matrix

| Path | Trigger field(s) | Settlement branch | Why loadingDate/status matters | Ledger mutation today |
|---|---|---|---|---|
| Orders row save | `loadingDate`, `status` | page-level `if eligible apply else reverse` | eligibility is recalculated from updated order | yes |
| Dashboard row save | `loadingDate`, `status` | page-level `if eligible apply else reverse` | eligibility is recalculated from updated order | yes |
| Payment events modal save | payment events/splits; current order also carries `loadingDate`/`status` | `if payment agent linked apply else reverse` | `applyOrderSettlement()` internally rechecks eligibility | yes |
| Full order edit/new save | all order fields, including `loadingDate`, `status` | background `apply` or `reverse` path | `applyOrderSettlement()` internally rechecks eligibility | yes |
| `saveOrderCanonical()` | none directly | none directly | currently does not own settlement gating | no direct mutation |
| `applyOrderSettlement()` | any order field passed in, but eligibility depends on `loadingDate`/`status` | self-reverses when ineligible | loading-date/status is part of function entry policy | yes |
| `reverseOrderSettlement()` | active settlement entry ids on order | always reverse | often reached because loading-date/status became ineligible | yes |

## Current Risk

### 1. Operational fields mutate financial ledger

Risk:

- `loadingDate` and `status` are operational lifecycle fields, but they currently decide whether payment-agent settlement rows stay active.

Evidence:

- Eligibility rule: [services/settlement/orderCreditEligibility.ts](/X:/mahant-order-track/services/settlement/orderCreditEligibility.ts:3)
- Row save branches: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1701), [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:173)

### 2. Date picker edits auto-change status

Risk:

- A user may believe they are "only setting loading date", but code also changes `status`, which changes settlement eligibility.

Evidence:

- Orders coercion: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1668)
- Dashboard coercion: [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:136)

### 3. apply path can reverse

Risk:

- Call sites named "apply settlement" are not safe to interpret as additive-only; they may reverse existing ledger rows when eligibility changed.

Evidence:

- [services/firebase/paymentAgentsFirebaseService.ts](/X:/mahant-order-track/services/firebase/paymentAgentsFirebaseService.ts:449)

### 4. Same business rule duplicated across screens

Risk:

- Orders page and Dashboard page both contain their own loading-date/status -> settlement branching.
- That makes future decoupling higher-risk because behavior can drift.

Evidence:

- Orders row save branch: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1691)
- Dashboard row save branch: [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:162)

### 5. Canonical order owner does not own this policy yet

Risk:

- `saveOrderCanonical()` is supposed to become the single owner, but loading-date settlement behavior still lives outside it.

Evidence:

- [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:116)
- Deprecated settlement contract notes: [services/contracts.ts](/X:/mahant-order-track/services/contracts.ts:32)

## Desired Behavior

This section is a proposed target, not current behavior.

Desired behavior:

- `loadingDate` save should persist order operational state only.
- Payment-agent ledger mutation should occur only when canonical order financial-settlement ownership decides a settlement state transition is intended.
- `saveOrderCanonical()` should compare previous vs next order and classify changes:
  - financial settlement fields changed
  - payment-agent identity changed
  - payment-agent splits/events changed
  - operational-only fields changed (`loadingDate`, `status`)
- `applyOrderSettlement()` and `reverseOrderSettlement()` should stop being screen-triggered behavior switches and become lower-level mutation executors called only by canonical policy.

Desired decoupling outcome:

- `loadingDate` and status can still influence downstream order lifecycle views, but they should not directly mutate payment-agent ledger from page-level save handlers.

## Safe Verifier Needed

Before any migration, add a verifier that proves current behavior and protects the refactor.

Recommended verifier scenarios:

1. `loadingDate` added, no payment split/event change
   - current expected result: settlement apply or reconcile path runs
   - future desired result: no payment-agent ledger mutation

2. `loadingDate` cleared, no payment split/event change
   - current expected result: settlement reverse path runs
   - future desired result: no payment-agent ledger mutation

3. `status` changed between `saved` and `packed` with same payment-agent financial fields
   - current expected result: settlement apply/reverse runs
   - future desired result: no ledger mutation unless canonical owner explicitly classifies a settlement transition

4. Payment events changed while `loadingDate` unchanged
   - expected in both current and future behavior: payment-agent ledger mutation still occurs

5. Full order save where only `loadingDate` / `status` changed
   - current expected result: background settlement sync path runs
   - future desired result: side effects skip payment-agent ledger mutation

Verifier implementation target:

- A dedicated script similar to existing behavior verifiers that captures:
  - previous order snapshot
  - next order snapshot
  - computed eligibility before/after
  - which settlement function path would run
  - whether ledger writes would be attempted

## Migration Plan

No behavior change is included here. This is the safe migration sequence only.

### Step 1. Add read-only verifier

- Add a verifier that documents current loading-date/status -> settlement behavior.
- Freeze current behavior before refactoring.

### Step 2. Move branching ownership into `saveOrderCanonical()`

- Remove page-level settlement branching from:
  - Orders row save
  - Dashboard row save
  - full Orders popup save
- Replace with one canonical call that returns an execution plan.

### Step 3. Teach canonical save to classify operational-only changes

- Compare previous vs next order.
- Separate:
  - operational changes
  - payment-agent settlement changes
- Only settlement changes should call payment-agent mutation owners.

### Step 4. Convert `applyOrderSettlement()` / `reverseOrderSettlement()` into executor functions

- They should stop deciding policy from `loadingDate`/`status`.
- They should only execute a policy already decided by canonical save.

### Step 5. Keep reversible rollout

- Run old-vs-new verifier side by side.
- If operational-only edits still mutate ledger unexpectedly under new canonical plan, stop rollout.

## Final Conclusion

Today, loading-date and status changes are directly coupled to payment-agent ledger mutation.

The coupling happens because:

- UI row editors auto-translate loading-date changes into status changes
- eligibility is defined from `loadingDate + status`
- Orders and Dashboard save handlers immediately call `applyOrderSettlement()` or `reverseOrderSettlement()`
- `applyOrderSettlement()` itself also reverses when the order is ineligible

So the current system behavior is:

- Orders row save: `loadingDate/status` change can mutate payment-agent ledger
- Dashboard row save: `loadingDate/status` change can mutate payment-agent ledger
- Edit popup save: settlement path can still be affected by current `loadingDate/status`
- `saveOrderCanonical()`: not yet the owner of this policy
- `applyOrderSettlement()` / `reverseOrderSettlement()`: current mutation owners, but still loading-date/status-sensitive
