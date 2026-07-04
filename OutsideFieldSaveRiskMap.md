# Outside-Field Save Risk Map

This document maps the current outside-field save path without changing behavior.

Scope:

- `orderNumber`
- `wechat`
- `payment`
- `customer`
- `marka`
- `details`
- `totalCtns`
- `pcsPerCtn`
- `rate`
- `shipping`

This report is based on repository code only.

## Verification Status

Ran:

- `npm run check:type` ✅
- `npm run verify:screen-models` ✅

References:

- [package.json](/X:/mahant-order-track/package.json:10)

## Shared Outside-Field Save Flow

All outside edits currently start here:

1. `saveOutsideField(order, field, line?)`
2. validate that the chosen field actually changed
3. clone the order into `nextOrder`
4. mutate only the requested field block
5. set `nextOrder.updatedAt`
6. persist with `persistOutsideEditedOrder(nextOrder)`
7. in Firebase mode, asynchronously run `runOutsideEditBackgroundSync(previousOrder, savedOrder)`

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1934)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1911)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1737)

### Shared background side effects

In Firebase mode, outside-field save may trigger:

- order-series sync if order number changed
- payment-agent settlement apply if the saved order has `paymentAgentId` or `paymentBy`
- payment-agent settlement reverse if the saved order has no agent but the previous order did
- product sync if `nextOrder.status === "saved"`
- customer ledger apply
- lifecycle sync
- reload customers if customer linkage existed before or after
- reload payment agents if payment-agent linkage existed before or after
- reload order series if order number changed

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1745)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1752)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1764)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1778)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1791)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1801)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1816)

### Overlap reference points

Current canonical actions for comparison:

- `fullSave` can run series sync, product sync, payment-agent settlement, customer ledger, lifecycle sync
  - [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:451)
- `rowSave` persists plus payment-agent settlement apply/reverse only
  - [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:426)
- `paymentEventDetailSave` persists plus payment-agent settlement apply/reverse only
  - [services/orders/saveOrderCanonical.ts](/X:/mahant-order-track/services/orders/saveOrderCanonical.ts:402)

## Per-Field Risk Map

| Field edited | Current call path | DB fields changed | Side effects triggered | Overlap with current canonical actions | Safest canonical action design | Verifier needed |
|---|---|---|---|---|---|---|
| `orderNumber` | `saveOutsideField` -> mutate number/orderNumber/series fields -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | `number`, `orderNumber`, series-derived fields, `updatedAt`, plus persistence-layer timestamp mirroring | series sync, payment-agent settlement apply/reverse based on payment-agent link, product sync if saved, customer ledger, lifecycle sync, reload customers/payment agents/order series | overlaps `fullSave` most strongly; no direct overlap with `rowSave`; no direct overlap with `paymentEventDetailSave` | dedicated `outsideFieldSave` action with `field: "orderNumber"` and explicit side-effect plan flags | `verify:order-outside-field-save-order-number` |
| `wechat` | `saveOutsideField` -> mutate `wechatId` -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | `wechatId`, `updatedAt`, plus persistence-layer timestamp mirroring | payment-agent settlement apply/reverse based on payment-agent link, product sync if saved, customer ledger, lifecycle sync, reload customers/payment agents when linked | overlaps `fullSave`; no direct overlap with `rowSave`; no direct overlap with `paymentEventDetailSave` | dedicated `outsideFieldSave` action with `field: "wechat"` and explicit no-series mutation | `verify:order-outside-field-save-wechat` |
| `payment` | `saveOutsideField` -> rebuild payment agent fields/events/splits/snapshot or clear them -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | on clear: `paymentAgentPaymentEvents`, `paymentAgentSplits`, `paymentAgentId`, `paymentBy`, `paymentByName`, `paymentAgentName`, `paymentAgentSnapshot`, `paymentAgentSettlementSnapshot`, `updatedAt`; on set: same fields rebuilt from selected agent and credit snapshot | payment-agent settlement apply/reverse, product sync if saved, customer ledger, lifecycle sync, reload payment agents/customers when linked | strongest overlap with `paymentEventDetailSave` on payment-agent identity/event/split/snapshot fields, but wider because it also triggers product/customer/lifecycle side effects like `fullSave`; partial overlap with `rowSave` only on settlement outcome | dedicated `outsideFieldSave` action with a payment-specific sub-mode; safest as its own specialized branch inside `outsideFieldSave`, not merged into `paymentEventDetailSave` | `verify:order-outside-field-save-payment` |
| `customer` | `saveOutsideField` -> mutate target line customer fields or create customer -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | target line `customerId`, `customerName`, `customerSnapshot`, `updatedAt`, possibly newly created customer document via `resolveOrCreateCustomerByName` | payment-agent settlement apply/reverse based on order linkage, product sync if saved, customer ledger, lifecycle sync, reload customers/payment agents when linked | overlaps `fullSave` customer resolution and customer-ledger/lifecycle side effects; no meaningful overlap with `rowSave` or `paymentEventDetailSave` | dedicated `outsideFieldSave` action with `field: "customer"` and explicit customer-create handling kept inside the action | `verify:order-outside-field-save-customer` |
| `marka` | `saveOutsideField` -> mutate target line `marka` -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | target line `marka`, `updatedAt` | payment-agent settlement apply/reverse based on order linkage, product sync if saved, customer ledger, lifecycle sync, reload customers/payment agents when linked | overlaps `fullSave` because product/customer/lifecycle side effects still run; no direct overlap with `rowSave` or `paymentEventDetailSave` calculations | dedicated `outsideFieldSave` action with line-field mode; likely shareable with other simple line-field mutations | `verify:order-outside-field-save-marka` |
| `details` | `saveOutsideField` -> mutate target line `details`, `detail1`, clear `detail2/detail3` -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | target line `details`, `detail1`, `detail2`, `detail3`, `updatedAt` | payment-agent settlement apply/reverse based on order linkage, product sync if saved, customer ledger, lifecycle sync, reload customers/payment agents when linked | overlaps `fullSave` side effects; no direct overlap with `rowSave` or `paymentEventDetailSave` | dedicated `outsideFieldSave` action with line-field mode; same simple-mutation family as `marka` | `verify:order-outside-field-save-details` |
| `totalCtns` | `saveOutsideField` -> mutate target line quantity -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | target line `totalCtns`, `updatedAt` | payment-agent settlement apply/reverse based on order linkage, product sync if saved, customer ledger, lifecycle sync, reload customers/payment agents when linked | overlaps `fullSave` side effects; no direct overlap with `rowSave`; indirect financial overlap because line totals affect downstream derived values | dedicated `outsideFieldSave` action with quantity/rate mode; keep no hidden recalculation changes | `verify:order-outside-field-save-total-ctns` |
| `pcsPerCtn` | `saveOutsideField` -> mutate target line quantity -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | target line `pcsPerCtn`, `updatedAt` | payment-agent settlement apply/reverse based on order linkage, product sync if saved, customer ledger, lifecycle sync, reload customers/payment agents when linked | overlaps `fullSave` side effects; no direct overlap with `rowSave`; indirect financial overlap because line totals affect downstream derived values | dedicated `outsideFieldSave` action with quantity/rate mode; keep no hidden recalculation changes | `verify:order-outside-field-save-pcs-per-ctn` |
| `rate` | `saveOutsideField` -> mutate target line rate -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | target line `rmbPerPcs`, `updatedAt` | payment-agent settlement apply/reverse based on order linkage, product sync if saved, customer ledger, lifecycle sync, reload customers/payment agents when linked | overlaps `fullSave` side effects; no direct overlap with `rowSave`; indirect financial overlap because line totals affect downstream derived values | dedicated `outsideFieldSave` action with quantity/rate mode; keep no hidden recalculation changes | `verify:order-outside-field-save-rate` |
| `shipping` | `saveOutsideField` -> mutate `shippingPrice` -> `persistOutsideEditedOrder` -> `runOutsideEditBackgroundSync` | `shippingPrice`, `updatedAt` | payment-agent settlement apply/reverse based on order linkage, product sync if saved, customer ledger, lifecycle sync, reload customers/payment agents when linked | overlaps `fullSave` side effects; no direct overlap with `rowSave`; indirect financial overlap because totals change | dedicated `outsideFieldSave` action with order-finance-field mode | `verify:order-outside-field-save-shipping` |

## Field-by-Field Notes

### `orderNumber`

Current mutation block:

- validates non-empty normalized number
- enforces uniqueness against other orders
- writes `number`, `orderNumber`
- writes series-derived fields

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1962)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1968)

Main risk:

- this is the only outside-edit field that explicitly changes the order-series key and therefore conditionally triggers series sync plus series reload.

### `payment`

Current mutation block has two distinct behaviors:

- clear payment-agent linkage entirely
- resolve an agent and rebuild payment-agent event, split, and settlement snapshot state

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1971)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:1986)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2020)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2032)

Main risk:

- this path mixes identity clearing/assignment, synthetic event creation, split reconstruction, settlement snapshot shaping, and later settlement mutation.
- it overlaps business territory already covered by `paymentEventDetailSave`, but its side-effect surface is much broader.

### `customer`

Current mutation block can:

- clear customer linkage on one line
- reuse selected customer from UI state
- create a new customer by name before saving the order

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2060)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2072)

Main risk:

- this path is not only an order mutation; it can also create a customer record before the order persist.

### `marka`, `details`, `totalCtns`, `pcsPerCtn`, `rate`

These are the simplest direct line-field mutations, but they still inherit the full outside-edit background sync graph after persistence.

References:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2081)
- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2083)

Main risk:

- although the field mutation itself is simple, the post-save side effects are not simple.

### `shipping`

Current mutation block only changes `shippingPrice`, but downstream totals and settlement eligibility consumers still see the updated order after persistence.

Reference:

- [app/orders/page.tsx](/X:/mahant-order-track/app/orders/page.tsx:2054)

Main risk:

- a narrow field mutation still inherits the full broad background side-effect bundle.

## Safest Canonical Design

The safest design is not to split this immediately into many unrelated canonical actions. The least risky path is:

1. create one dedicated action:
   - `saveOrderCanonical({ action: "outsideFieldSave" })`
2. keep the current field-specific mutation logic inside that action unchanged at first
3. represent the edited field explicitly in the payload:
   - `field`
   - `lineId` when applicable
   - `previousOrder`
   - `nextOrder`
4. preserve the current two-stage behavior:
   - persist
   - conditional async background sync
5. only after parity is proven, consider sub-grouping fields into:
   - order identity fields
   - payment-agent fields
   - customer fields
   - simple line fields
   - finance fields

Reason:

- this path is risky because the mutation blocks are small, but the side effects are shared and broad.
- moving one field at a time without preserving the shared background behavior would be more dangerous than first capturing the current shape in one canonical action.

## Verifier Plan

Minimum safe verifier set:

- `verify:order-outside-field-save-order-number`
- `verify:order-outside-field-save-wechat`
- `verify:order-outside-field-save-payment`
- `verify:order-outside-field-save-customer`
- `verify:order-outside-field-save-line-fields`
  - should cover `marka`, `details`, `totalCtns`, `pcsPerCtn`, `rate`
- `verify:order-outside-field-save-shipping`

Each verifier should assert:

1. persisted payload fields are identical
2. unchanged fields remain unchanged
3. background side-effect call set is identical
4. background side-effect order is identical
5. reload behavior is identical
6. warning-tolerant async behavior remains identical

## Recommendation

Do not canonicalize outside-field save until the verifier suite exists.

This is the broadest remaining order mutation path because:

- it can mutate order identity, payment-agent state, customer linkage, and line finance inputs
- it can create customers
- it can trigger the widest mixed side-effect bundle outside full save
- it only partially overlaps the newer canonical actions, so naive merging would be unsafe
