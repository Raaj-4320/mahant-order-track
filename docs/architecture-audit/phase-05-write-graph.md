# Phase 5: Write Graph

## Create Order
Create Order action in `app/orders/page.tsx:onSave('saved')`
↓
Normalize draft, lines, paymentAgentPaymentEvents, paymentAgentSplits
↓
`resolveCustomersForOrderLines`
↓
`resolvePaymentAgentEventsForSave`
↓
`upsertFirebaseOrder` / `upsertOrder`
↓
`orderNumberSeriesService.syncOrderNumberSeriesFromOrder`
↓
`syncOrderLinesToProducts`
↓
`paymentAgentsService.applyOrderSettlement` when Firebase + eligible + linked agents
↓
`customerLedgerService.applyOrderCustomerReceivables`
↓
`orderLifecycleService.syncOrderLifecycleMetadata`
↓
reload orders / payment agents / customers / order series
↓
Dashboard reads new order grouping on next render
↓
Ledger collections now include customer receivable and payment-agent settlement rows

## Edit Order
Edit Order action in `app/orders/page.tsx:onSave('saved')` with `editingOrderId` set
↓
Same normalization and resolution path as create
↓
If finance fields changed: rebuild split/event state; else preserve prior split/snapshot state
↓
order write
↓
archive removed generated products by removed line ids
↓
re-sync generated products for retained lines
↓
apply settlement or reverse prior settlement depending on eligibility and linked agents
↓
re-apply customer receivables
↓
lifecycle metadata sync
↓
reload dependent state

## Delete Order
Delete Order action in `app/orders/page.tsx:confirmRemoveOrder`
↓
Firebase mode: `orderLifecycleService.softDeleteOrder`
↓
inside lifecycle service: `reverseOrderSettlement`, `reverseOrderCustomerReceivables`, dependent product/customer/paymentAgent/reference recycle writes, order recycle write
↓
reload orders/customers/payment agents

Local mode
↓
`deleteOrder` from store
↓
`recalculateFromOrders`
↓
`archiveProductsForOrder`

## Set Loading Date
User action in loading-date modal -> `saveLineLoadingDateModal`
↓
rewrite embedded order lines with per-line `loadingDate`
↓
derive top-level order `loadingDate` via `derivePersistedOrderLoadingDate`
↓
if finance fields changed: `rebuildOrderPaymentAgentStateForSave`
↓
order write
↓
if settlement eligibility changed or rebuilt: `applyOrderSettlement` or `reverseOrderSettlement`
↓
reload/recalculate state

## Edit Loading Date
Same execution path as Set Loading Date; clear button feeds blank strings into the same `saveLineLoadingDateModal` path.

## Change Payment Agent
Composer/header change updates draft event/split state in memory
↓
persist occurs only on `onSave`, outside-edit save, or loading-date/order save paths
↓
`resolvePaymentAgentEventsForSave` selects/validates agents and builds resolved splits
↓
order write
↓
`applyOrderSettlement` or `reverseOrderSettlement`
↓
reload payment agents and ledger-derived views

## Edit Payment Split
No direct split editor persists split rows independently. UI edits happen through payment events in `PaymentAgentSplitsEditor`
↓
`onPaymentAgentEventsChange` updates draft `paymentAgentPaymentEvents`
↓
persist on `onSave` / outside-edit save
↓
`resolvePaymentAgentEventsForSave` rebuilds normalized splits
↓
order write
↓
settlement + ledger + customer/product/lifecycle side effects as in Edit Order

## Delete Payment Split
Delete button in `PaymentAgentSplitsEditor` removes an event row from draft state
↓
persist on save
↓
resolved split groups shrink or disappear
↓
order write
↓
settlement application/reversal updates payment-agent ledger and caches

## Receive Payment
Payment Agents screen -> `submitPayment` or ledger modal `handleLedgerPayment`
↓
`recordPaymentToAgent`
↓
payment-agent ledger write + payment-agent aggregate/cache update in Firebase service
↓
refresh ledger rows and payment-agent summaries
↓
payment-agent accounting summary and live-finance views read updated ledger

## Opening Credit
Payment Agent create/edit path stores `openingCreditBalance` on agent create
↓
repair/reconciliation flows in `paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders` may backfill canonical `opening_credit` ledger rows
↓
accounting summary replays opening balance as the first credit event

## Repair
Payment Agents screen -> `applyRepairReport`
↓
`applyTestingPaymentAgentRepair`
↓
rebuild order splits from payment events where stale
↓
create missing settlement ledger rows
↓
repair active settlement entries from split snapshots
↓
rewrite payment-agent aggregate cache fields
↓
reload orders/payment agents/ledger
↓
rescan repair report
