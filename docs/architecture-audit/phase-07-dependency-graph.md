# Phase 7: Dependency Graph

## Orders Page
Orders Page
↓
`onSave`
↓
`ordersFirebaseService.upsertOrder`
↓
`paymentAgentsFirebaseService.applyOrderSettlement` or `reverseOrderSettlement`
↓
`customerLedgerFirebaseService.applyOrderCustomerReceivables`
↓
`orderLifecycleService.syncOrderLifecycleMetadata`
↓
`productsFirebaseService.upsertProduct` through `syncOrderLinesToProducts`
↓
reload orders / customers / payment agents / order series
↓
Dashboard / Products / Customers / Payment Agent summaries re-read updated state

## Dashboard Page
Dashboard Page
↓
`useOrders` / `useCustomers` / `usePaymentAgents`
↓
`ordersService.listOrders`, `customersService.listCustomers`, `paymentAgentsService.listPaymentAgents`
↓
Dashboard grouping + totals
↓
Loading-date export review
↓
`handleSaveCustomerRates`
↓
`ordersService.getOrderById` + `upsertOrder`
↓
Orders collection refresh

## Payment Agents Page
Payment Agents Page
↓
`usePaymentAgents.reload` + `listPaymentAgentLedger` + `useOrders.reload`
↓
`buildPaymentAgentAccountingSummary` + `calculatePaymentAgentLiveFinance`
↓
agent table / ledger modal / live-order audit table
↓
manual payment -> `recordPaymentToAgent`
↓
`paymentAgentLedger` + `paymentAgents`
↓
finance refresh

## Customer Page
Customer Page
↓
`useCustomers` + `useOrders` + `usePaymentAgents`
↓
customer summary rows derived from orders
↓
ledger report HTML generation
↓
customer delete -> `orderLifecycleService.safeDeleteCustomer`
↓
`customers` + `recycleBin`

## Product Page
Products Page
↓
`useProducts` + `useOrders` + supporting hooks
↓
`getProductStats` + order/product matching
↓
product save -> `uploadImageUnsigned` (optional) -> `upsertProduct`
↓
product delete -> `safeDeleteProduct`
↓
`products` + optional `recycleBin`

## Recycle Bin Flow
Recycle Bin Page
↓
`orderLifecycleService.listRecycleBin`
↓
restore action -> `restoreRecycleBinItem`
↓
entity-specific restore + recycle-bin status update
↓
for orders: settlement + customer receivable re-application

## Payment Agent Repair Flow
Payment Agents Page
↓
`buildRepairReport`
↓
`applyTestingPaymentAgentRepair`
↓
orders.split rebuild
↓
settlement-ledger rebuild
↓
agent cache rewrite
↓
reload + rescan
