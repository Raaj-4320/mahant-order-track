# Phase 9: Business Event Map

## Create Order
Draft state
↓
validate lines / order number / customer linkage / payment events
↓
resolve customers
↓
resolve payment agents into normalized payment events + splits
↓
write order
↓
update order-number series
↓
generate/update products from lines
↓
apply payment-agent settlement if eligible
↓
apply customer receivable ledger
↓
sync lifecycle dependency map + reference records
↓
reload dependent screens

## Edit Order
Load existing order
↓
edit draft / inline fields / lines / loading dates / payment events
↓
if finance fields unchanged preserve prior payment-agent snapshot state else rebuild it
↓
write order
↓
archive removed generated products
↓
rebuild product catalog rows for remaining lines
↓
apply or reverse settlement
↓
re-apply customer receivables
↓
refresh dependent screens

## Delete Order
Select order
↓
soft delete through lifecycle service in Firebase mode
↓
reverse payment-agent settlement
↓
reverse customer receivables
↓
mark dependent products/customers/payment agents/reference records deleted when no active orders still use them
↓
write recycle-bin snapshots
↓
mark order archived/deleted
↓
reload state

## Loading Date
Open loading-date modal
↓
edit per-line dates
↓
derive top-level loading date
↓
write order
↓
if settlement eligibility changes, re-apply/reverse payment-agent settlement
↓
refresh state

## Payment Agent Assignment
User edits payment breakdown rows in footer/editor
↓
persist only on order save or outside-edit save
↓
resolve event agent names/ids to master payment-agent records
↓
group by agent and compute split snapshot values
↓
write order with normalized paymentAgentSplits/paymentAgentPaymentEvents
↓
apply or reverse settlement
↓
refresh payment-agent summaries

## Payment Agent Payment
Open payment modal or ledger modal
↓
submit manual payment amount/date/method/note
↓
write ledger row
↓
update payment-agent aggregate cache fields
↓
refresh ledger and payment-agent summaries

## Settlement
Order is saved and eligible
↓
normalize payment-agent splits
↓
build desired settlement ledger rows from split snapshots
↓
compare with active settlement rows
↓
reverse stale rows and deactivate them
↓
write desired settlement rows
↓
recompute and persist payment-agent aggregate caches

## Ledger Replay
Read payment-agent or customer ledger
↓
sort active rows
↓
replay opening/payment/usage/pending/reversal/adjustment events in order
↓
compute running balances and transaction rows
↓
render modal/report table

## Dashboard Refresh
Read orders/customers/payment agents
↓
filter dashboard statuses
↓
group lines by effective loading date
↓
compute customer/payment-agent/order/amount summaries
↓
render summary and export rows

## Customer Balance Update
Save order or receive customer payment
↓
for orders: build per-line receivable entries including shipping allocation
↓
for payments: compute receivable reduced vs store credit created
↓
write ledger row
↓
update customer aggregate cache fields
↓
optional later reconciliation from ledger

## Inventory Update
Save order
↓
for each meaningful order line build generated product payload
↓
upsert generated product with sourceOrderIds/sourceLineIds and stock snapshot
↓
on removed lines archive generated products
↓
products page reads updated catalog
