# Order Save Centralization Final Report

This report reflects the current branch state after Step 6. It is based on code and verifier output only.

## Verification Status

All requested checks passed on July 4, 2026:

- `npm run check:type` passed.
- `npm run verify:screen-models` passed.
- `npm run verify:write-paths` passed.
- `npm run verify:order-noop-save` passed.
- `npm run verify:order-row-save` passed.
- `npm run verify:order-payment-agent-clear` passed.
- `npm run verify:payment-agent-model-consistency` passed.

References:

- [package.json](/X:/mahant-order-track/package.json:10)
- [scripts/verify-write-path-centralization.cjs](/X:/mahant-order-track/scripts/verify-write-path-centralization.cjs:137)
- [scripts/verify-order-noop-save.cjs](/X:/mahant-order-track/scripts/verify-order-noop-save.cjs:96)
- [scripts/verify-order-row-save.cjs](/X:/mahant-order-track/scripts/verify-order-row-save.cjs:78)
- [scripts/verify-order-payment-agent-clear.cjs](/X:/mahant-order-track/scripts/verify-order-payment-agent-clear.cjs:115)
- [scripts/verify-payment-agent-model-consistency.cjs](/X:/mahant-order-track/scripts/verify-payment-agent-model-consistency.cjs:41)

## 1. Order Save Entrypoints

| Entrypoint | Location | Current canonical action used | Notes |
|---|---|---|---|
| Full create/edit save from Orders modal `onSave(status !== "draft")` | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2118), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2394) | `fullSave` | Canonical full-save path |
| Orders table row save `saveRowEdit(order)` | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1679) | `rowSave` | Canonical row-save path |
| Dashboard row save `saveRowEdit(order)` | [app/dashboard/page.tsx](/X:/mahant-order-track/app/dashboard/page.tsx:163) | `dashboardRowSave` | Canonical dashboard row-save path |
| Service-layer `upsertOrder(order)` | [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:29) | `upsertOrder` | Wrapper canonical owner for generic service writes |
| Service-layer `autosaveDraft(order)` | [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:45) | `autosaveDraft` | Wrapper canonical owner for hook/service draft autosave |
| Service-layer `archiveOrder(id)` | [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:34) | `archiveOrder` | Wrapper canonical owner |
| Service-layer `deleteOrder(id)` | [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:39) | `deleteOrder` | Wrapper canonical owner |
| Hook autosave path `useDraftAutosave -> useOrders.autosaveDraft` | [hooks/useDraftAutosave.ts](/X:/mahant-order-track/hooks/useDraftAutosave.ts:17), [hooks/useOrders.ts](/X:/mahant-order-track/hooks/useOrders.ts:19) | `autosaveDraft` | Canonical via service wrapper |
| Orders modal manual draft save `onSave(status === "draft")` | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2160), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2227) | None yet | Direct persist path; not routed through `fullSave` |
| Orders outside-field save `saveOutsideField()` | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1924), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2088) | None yet | Direct persist plus background sync path |
| Orders payment-events detail save `saveOrderPaymentEventsFromDetails()` | [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1833), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1879) | None yet | Direct persist plus direct settlement path |

## 2. Current Canonical Actions

Canonical actions currently implemented in [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:312):

| Action | Payload path | Current owner behavior |
|---|---|---|
| `fullSave` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:354) | Persist order, compute execution plan, compute side-effect plan, run allowed side effects, return side-effect result |
| `rowSave` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:329) | Persist order, then apply or reverse payment-agent settlement only |
| `dashboardRowSave` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:329) | Same row-save behavior as `rowSave` |
| `upsertOrder` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:437) | Wrapper that normalizes order payload, then forwards to underlying writer |
| `autosaveDraft` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:437) | Wrapper that normalizes order payload, then forwards to underlying writer |
| `archiveOrder` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:437) | Wrapper passthrough |
| `deleteOrder` | [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:437) | Wrapper passthrough |

## 3. Side Effects Allowed Per Action

### Canonical `fullSave`

The side-effect plan is decided by [getOrderSaveSideEffectPlan()](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:224), and execution is ordered by [runOrderSaveSideEffects()](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:239).

| Action | Persist order | Series sync | Product sync | Payment-agent settlement | Customer ledger | Lifecycle sync |
|---|---|---|---|---|---|---|
| `fullSave` | yes | yes when `shouldRunSideEffects` | yes when `shouldRunSideEffects` | yes when `shouldRunSideEffects`, Firebase mode, and current or previous payment-agent link exists | yes when `shouldRunSideEffects` | yes when `shouldRunSideEffects` and Firebase mode |

References:

- [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:224)
- [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:257)

### Canonical `rowSave` and `dashboardRowSave`

| Action | Persist order | Series sync | Product sync | Payment-agent settlement | Customer ledger | Lifecycle sync |
|---|---|---|---|---|---|---|
| `rowSave` | yes | no | no | yes, apply or reverse only | no | no |
| `dashboardRowSave` | yes | no | no | yes, apply or reverse only | no | no |

References:

- [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:329)
- [scripts/verify-order-row-save.cjs](/X:/mahant-order-track/scripts/verify-order-row-save.cjs:78)

### Wrapper actions

| Action | Persist order | Extra side effects inside canonical owner |
|---|---|---|
| `upsertOrder` | yes | no; wrapper normalization only |
| `autosaveDraft` | yes | no; wrapper normalization only |
| `archiveOrder` | yes | no; passthrough |
| `deleteOrder` | yes | no; passthrough |

Reference:

- [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:437)

## 4. Verifiers Covering Each Action

| Action / path | Verifier coverage | What it proves |
|---|---|---|
| `fullSave` | [scripts/verify-order-noop-save.cjs](/X:/mahant-order-track/scripts/verify-order-noop-save.cjs:96) | No-op execution gating is canonical and skips side effects when only `updatedAt`, `savedAt`, `lastEditedAt` differ |
| `rowSave` | [scripts/verify-order-row-save.cjs](/X:/mahant-order-track/scripts/verify-order-row-save.cjs:79) | Firebase row save performs `persist -> apply` for eligible orders; local row save performs `persistLocal -> recalculate` |
| `dashboardRowSave` | [scripts/verify-order-row-save.cjs](/X:/mahant-order-track/scripts/verify-order-row-save.cjs:82) | Firebase dashboard row save performs `persist -> reverse` for ineligible orders |
| `upsertOrder` | [scripts/verify-write-path-centralization.cjs](/X:/mahant-order-track/scripts/verify-write-path-centralization.cjs:139) | Generic service write now routes through `saveOrderCanonical()` and allows only documented normalization fields |
| `autosaveDraft` | Indirect source coverage via [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:45) and [hooks/useDraftAutosave.ts](/X:/mahant-order-track/hooks/useDraftAutosave.ts:17) | Routed through canonical wrapper, but no dedicated behavior verifier yet |
| `archiveOrder` | Source coverage via [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:34) and [scripts/verify-write-path-centralization.cjs](/X:/mahant-order-track/scripts/verify-write-path-centralization.cjs:114) | Routed through canonical wrapper |
| `deleteOrder` | Source coverage via [services/ordersService.ts](/X:/mahant-order-track/services/ordersService.ts:39) and [scripts/verify-write-path-centralization.cjs](/X:/mahant-order-track/scripts/verify-write-path-centralization.cjs:114) | Routed through canonical wrapper |
| Payment-agent clearing during normalized order save | [scripts/verify-order-payment-agent-clear.cjs](/X:/mahant-order-track/scripts/verify-order-payment-agent-clear.cjs:115) | Canonical normalization clears all linked payment-agent fields and `getOrderModel()` stays cleared after reload |

## 5. Remaining Risks

### Non-canonical order mutation paths still exist

- Manual draft save in Orders page still writes directly instead of going through `fullSave` or another dedicated canonical action.
  - References: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2160), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2227)
- Outside-field save still persists directly and then runs its own background sync stack for settlement, product sync, customer ledger, and lifecycle metadata.
  - References: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1901), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1764), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1791), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1801)
- Payment-events detail save still persists directly and then calls settlement directly.
  - References: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1833), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1879)

### Loading-date and settlement coupling is intentionally unchanged

- `rowSave` and `dashboardRowSave` still decide apply/reverse settlement from current order eligibility after the row status/loading-date write.
  - Reference: [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:342)
- This preserves current behavior, but it means loading-date-driven settlement mutation remains active in row saves for now.

### Persist-layer timestamp behavior remains unchanged

- Firestore order writes still stamp `updatedAt` before persistence and still rely on `ordersFirebaseService.upsertOrder()` behavior.
  - Reference: [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86)
- The no-op protection for full saves lives above that writer, in canonical execution planning, not inside Firestore persistence.
  - Reference: [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:216)

### Existing data drift warnings still exist

- `verify:screen-models` passes but reports missing/inactive linked payment agents and one settlement snapshot drift warning in live data.
- `verify:payment-agent-model-consistency` passes but intentionally reports stored payment-agent aggregate cache drift versus ledger-derived model truth.
  - Reference: verifier console output from this run

## 6. What NOT To Touch Next

Until the next explicit phase, do not change these areas:

1. Do not change settlement eligibility rules.
   - Keep current row-save apply/reverse behavior intact.
   - Reference: [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:342)

2. Do not change loading-date behavior.
   - Row saves currently preserve the existing status/loading-date coupling from the UI state logic.
   - Reference: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1652)

3. Do not move outside-field save into canonical save yet.
   - It is still a separate behavior bundle with its own background sync path.
   - References: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1924), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2104)

4. Do not move payment-events detail save into canonical save yet.
   - It still has unique validation and settlement behavior that has not been execution-graph-collapsed.
   - References: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1833), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1881)

5. Do not change manual draft save behavior yet.
   - Manual draft save is still direct-write and should be migrated only as a separate, verified step.
   - References: [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2160), [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2229)

6. Do not change Firestore write payload shape or timestamp stamping in the persistence layer.
   - Reference: [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:93)

## Summary

Order save centralization is partially complete and verified:

- `fullSave` owns the main modal create/edit save path.
- `rowSave` owns Orders row saves.
- `dashboardRowSave` owns Dashboard row saves.
- Service-layer generic writes are routed through canonical wrappers.

Order mutation is not fully centralized yet because draft save, outside-field save, and payment-event detail save still bypass the canonical action graph. Those paths should be treated as the next explicit migration targets, not opportunistic cleanup.
