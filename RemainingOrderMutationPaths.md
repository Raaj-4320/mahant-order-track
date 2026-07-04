# Remaining Order Mutation Paths

This document covers the remaining order mutation paths that are not yet routed through dedicated `saveOrderCanonical()` actions.

Scope:

- manual draft save
- outside-field save
- payment-event detail save

This report is based on repository code only.

## Summary

| Path | Current call path | Side effects today | Should become `saveOrderCanonical()` action? | Required verifier | Migration risk |
|---|---|---|---|---|---|
| Manual draft save | `onSave(status === "draft")` -> build draft payload -> `upsertFirebaseOrder()` or `upsertOrder()` | none beyond order persistence | yes | `verify:order-draft-save` | medium |
| Outside-field save | `saveOutsideField()` -> `persistOutsideEditedOrder()` -> `runOutsideEditBackgroundSync()` | series sync, payment-agent settlement apply/reverse, product sync, customer ledger, lifecycle sync, reloads | yes | `verify:order-outside-field-save` | high |
| Payment-event detail save | `saveOrderPaymentEventsFromDetails()` -> build next order -> `upsertFirebaseOrder()` or `upsertOrder()` -> apply/reverse settlement | payment-agent settlement apply/reverse only | yes | `verify:order-payment-event-detail-save` | medium-high |

## 1. Manual Draft Save

### Current call path

1. Orders modal full save entry starts in `onSave(status, forceDraft)`.
2. If `status === "draft"`, the draft branch runs validation and split resolution.
3. It builds `draftOrder`.
4. It persists directly with `upsertFirebaseOrder({ ...draftOrder, draftAutosavedAt })` in Firebase mode, or `upsertOrder(draftOrder)` in local mode.
5. It resets UI state and closes the modal.

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2118)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2160)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2195)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2227)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2241)

### DB fields changed

The draft payload explicitly sets or recalculates these order fields before persistence:

- `number`
- `orderNumber`
- derived series fields from `deriveOrderSeriesFields(...)`
- `status = "draft"`
- `paidAmount`
- `dueAmount`
- `paymentStatus`
- `paymentAgentSettlementSnapshot`
- payment-agent legacy fields carried through `draftOrderBase`
- `paymentAgentPaymentEvents`

The cleaned draft stage also normalizes:

- `wechatId`
- `shippingPrice`
- `lines`
- `paymentAgentPaymentEvents`
- `paymentByName`
- `paymentAgentName`
- `paymentAgentSnapshot`

Persistence layer behavior then stamps:

- `id`
- `number` / `orderNumber` mirror
- `createdAt`
- `updatedAt`
- `savedAt` only when `status === "saved"`; not newly set for draft orders

The Firebase draft branch additionally writes:

- `draftAutosavedAt`

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2146)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2187)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2195)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2229)
- [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86)

### Side effects triggered

- No order-series sync
- No product sync
- No payment-agent settlement apply/reverse
- No customer ledger sync
- No lifecycle sync
- No post-save reload bundle

The path only persists the order document and updates UI state.

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2227)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2241)

### Should it become `saveOrderCanonical()` action?

Yes. This should become a dedicated draft-oriented canonical action because it is an order write path with its own payload shaping rules and intentionally limited side effects.

Recommended future action name:

- `draftSave`

### Required verifier

Recommended verifier:

- `npm run verify:order-draft-save`

Verifier should prove:

- draft payload fields are identical before and after migration
- no settlement runs
- no customer ledger runs
- no product sync runs
- no lifecycle sync runs
- no order-series sync runs
- `draftAutosavedAt` behavior stays unchanged

### Migration risk

Medium.

Main risks:

- accidentally turning draft save into full-save side effects
- changing `draftAutosavedAt` behavior
- changing draft validation/force-draft flow
- changing payment-agent split snapshot shaping for draft orders

## 2. Outside-Field Save

### Current call path

1. `saveOutsideField(order, field, line?)` validates that the chosen field actually changed.
2. It clones the target order into `nextOrder`.
3. It mutates only the requested field area.
4. It sets `nextOrder.updatedAt`.
5. It persists through `persistOutsideEditedOrder(nextOrder)`.
6. In Firebase mode, it then launches `runOutsideEditBackgroundSync(previousOrder, savedOrder)` asynchronously.

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1924)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1943)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2087)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1901)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2103)

### DB fields changed

This path changes different fields depending on `field`.

#### `orderNumber`

- `number`
- `orderNumber`
- series-derived fields from `deriveOrderSeriesFields(nextNumber)`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1952)

#### `wechat`

- `wechatId`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1959)

#### `payment`

If cleared:

- `paymentAgentPaymentEvents = []`
- `paymentAgentSplits = [createEmptyPaymentAgentSplit()]`
- `paymentAgentId = ""`
- `paymentBy = ""`
- `paymentByName = ""`
- `paymentAgentName = ""`
- `paymentAgentSnapshot = undefined`
- `paymentAgentSettlementSnapshot = undefined`
- `updatedAt`

If set to an agent:

- `paymentAgentPaymentEvents`
- `paymentAgentSplits`
- `paymentAgentId`
- `paymentBy`
- `paymentByName`
- `paymentAgentName`
- `paymentAgentSnapshot`
- `paymentAgentSettlementSnapshot`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1961)

#### `shipping`

- `shippingPrice`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2044)

#### `customer`

On one target line:

- `lines[*].customerId`
- `lines[*].customerName`
- `lines[*].customerSnapshot`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2050)

#### `marka`

On one target line:

- `lines[*].marka`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2071)

#### `details`

On one target line:

- `lines[*].details`
- `lines[*].detail1`
- `lines[*].detail2 = ""`
- `lines[*].detail3 = ""`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2073)

#### `totalCtns`

On one target line:

- `lines[*].totalCtns`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2078)

#### `pcsPerCtn`

On one target line:

- `lines[*].pcsPerCtn`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2080)

#### `rate`

On one target line:

- `lines[*].rmbPerPcs`
- `updatedAt`

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2082)

Persistence layer may additionally stamp:

- `id`
- `number` / `orderNumber` mirror
- `createdAt`
- `updatedAt`
- `savedAt` if status is `"saved"`

Reference:

- [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86)

### Side effects triggered

In Firebase mode, `runOutsideEditBackgroundSync()` may trigger:

- order-series sync, only if order number changed
- payment-agent settlement apply if next order has `paymentAgentId` or `paymentBy`
- payment-agent settlement reverse if next order has no agent but previous order did
- product sync, only if `nextOrder.status === "saved"`
- customer ledger apply
- lifecycle sync
- customer reload if old or new order links a customer
- payment-agent reload if old or new order links a payment agent
- order-series reload if order number changed

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1737)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1752)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1764)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1778)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1791)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1801)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1816)

### Should it become `saveOrderCanonical()` action?

Yes. This is the highest-risk remaining path and should become its own canonical action because it already contains a custom persist stage plus a full side-effect bundle.

Recommended future action name:

- `outsideFieldSave`

### Required verifier

Recommended verifier:

- `npm run verify:order-outside-field-save`

Verifier should prove, per edited field:

- exact persisted order payload is unchanged
- order-number edit still triggers only order-series side effects plus existing shared side effects
- payment edit still preserves current settlement apply/reverse behavior
- customer edit still preserves customer creation and customer ledger behavior
- shipping/rate/qty/detail edits still preserve current product and lifecycle sync behavior
- async toast/refresh behavior is unchanged

### Migration risk

High.

Main risks:

- this path mixes many different field-specific mutations into one handler
- payment-field edits rebuild agent events, splits, and settlement snapshots inline
- side effects are intentionally asynchronous and warning-tolerant
- customer creation is embedded inside the mutation path
- loading-date behavior is not touched here, but settlement routing still depends on old/new payment-agent linkage

## 3. Payment-Event Detail Save

### Current call path

1. `saveOrderPaymentEventsFromDetails(order, nextEvents)` validates the event list.
2. It normalizes event timestamps and sources.
3. It applies events to the order with `applyPaymentAgentEventsToOrder(...)`.
4. It resolves payment-agent splits.
5. It rebuilds payment totals and settlement snapshot.
6. It persists directly with `upsertFirebaseOrder(nextOrder)` or `upsertOrder(nextOrder)`.
7. In Firebase mode it immediately calls `applyOrderSettlement(nextOrder)` or `reverseOrderSettlement(nextOrder)`.

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1833)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1840)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1846)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1852)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1879)

### DB fields changed

This path explicitly recalculates and writes:

- `paymentAgentPaymentEvents`
- payment-agent legacy identity fields through `resolvedOrderBase`
- `paidAmount`
- `dueAmount`
- `paymentStatus`
- `paymentAgentSettlementSnapshot`

Depending on split resolution, `resolvedOrderBase` may also update:

- `paymentAgentId`
- `paymentBy`
- `paymentByName`
- `paymentAgentName`
- `paymentAgentSnapshot`
- `paymentAgentSplits`

It also writes normalized payment-event timestamps:

- `paymentAgentPaymentEvents[*].createdAt`
- `paymentAgentPaymentEvents[*].updatedAt`

Persistence layer may additionally stamp:

- `id`
- `number` / `orderNumber` mirror
- `createdAt`
- `updatedAt`
- `savedAt` if status is `"saved"`

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1840)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1848)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1853)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1860)
- [services/firebase/ordersFirebaseService.ts](/X:/mahant-order-track/services/firebase/ordersFirebaseService.ts:86)

### Side effects triggered

In Firebase mode:

- persist order
- payment-agent settlement apply if `nextOrder.paymentAgentId` or `nextOrder.paymentBy` exists
- otherwise payment-agent settlement reverse

In local mode:

- persist order
- `recalculateFromOrders(...)`

This path does not run:

- order-series sync
- product sync
- customer ledger sync
- lifecycle sync

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1879)

### Should it become `saveOrderCanonical()` action?

Yes. It should become a dedicated canonical action because it is a specialized order mutation path with its own event normalization and settlement-specific recalculation rules.

Recommended future action name:

- `paymentEventDetailSave`

### Required verifier

Recommended verifier:

- `npm run verify:order-payment-event-detail-save`

Verifier should prove:

- event normalization output is identical
- split resolution output is identical
- `paidAmount`, `dueAmount`, `paymentStatus`, and `paymentAgentSettlementSnapshot` are identical
- Firebase path still performs persist plus apply/reverse settlement only
- no product, lifecycle, customer-ledger, or series side effects are added

### Migration risk

Medium-high.

Main risks:

- this path contains its own payment-event normalization and split rebuilding logic
- it directly couples detail edits to settlement apply/reverse
- it updates overlapping payment-agent identity, split, event, and settlement snapshot fields together

## Recommendation Order

Safest migration order for these remaining paths:

1. Manual draft save
2. Payment-event detail save
3. Outside-field save

Reason:

- manual draft save has the narrowest side-effect surface
- payment-event detail save has limited side effects but specialized calculations
- outside-field save has the broadest mutation matrix and largest background side-effect graph
