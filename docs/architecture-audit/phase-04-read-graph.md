# Phase 4: Read Graph

## Dashboard
Dashboard page `app/dashboard/page.tsx`
↓
Hooks: `useOrders`, `useCustomers`, `usePaymentAgents`, `useDashboardVisibility`
↓
Services/helpers: `ordersService.getOrderById` (save-customer-rate refresh), `isDashboardOrder`, `getLineCustomerDisplay`, `getOrderPaymentAgentDisplay`, `lineTotalPcs`, `lineTotalRmb`, `formatAmount`, `formatDate`, `getCloudinaryOptimizedUrl`
↓
Collections: `orders`, `customers`, `paymentAgents`
↓
Calculations: loading-date grouping, customer/payment-agent de-duplication, CTNS totals, amount totals, PDF row construction, search token normalization
↓
UI: loading-date summary grid, expanded order table, export review modal, order detail modal

## Orders
Orders page `app/orders/page.tsx`
↓
Hooks: `useOrders`, `usePaymentAgents`, `useOrderNumberSeries`, `useDraftAutosave`, `useCustomers`, `useStore`
↓
Services/helpers: `getOrdersService`, `getPaymentAgentsService`, `customerLedgerService`, `orderLifecycleService`, `syncOrderLinesToProducts`, `resolveCustomersForOrderLines`, `resolvePaymentAgentEventsForSave`, `getOrderPaymentAgentSplits`, `calculatePaymentAgentLiveFinance`, `isOrderEligibleForCreditSettlement`, `orderNumberSeriesService`, `orderValidation`
↓
Collections: `orders`, `paymentAgents`, `paymentAgentLedger`, `customers`, `customerLedger`, `products`, `orderNumberSeries`, `referenceRecords`, `recycleBin`
↓
Calculations: line totals, due/paid totals, split normalization, legacy split fallback, live-finance preview, order-series parsing, customer normalization, loading-date derivation
↓
UI: history table, composer modal, loading-date modal, detail modal, inline edit popups, delete confirmation, payment breakdown footer

## Payment Agent
Payment agents page `app/payment-agents/page.tsx`
↓
Hooks: `usePaymentAgents`, `useCustomers`, `useOrders`, `useStore`
↓
Services/helpers: `buildPaymentAgentAccountingSummary`, `calculatePaymentAgentLiveFinance`, `orderLifecycleService`, `openStatementPdfPrint`, `getOrderPaymentAgentSplits`, `getOrderPaymentAgentLinkedAgentIds`, `getLineCustomerDisplay`
↓
Collections: `paymentAgents`, `paymentAgentLedger`, `orders`, `customers`, `recycleBin`
↓
Calculations: ledger replay, live-finance cache comparison, repair findings, CSV export rows, statement print rows
↓
UI: payment-agent KPI table, live-order audit table, ledger modal, standalone payment modal, repair modal, delete modal

## Customer
Customers page `app/customers/page.tsx`
↓
Hooks: `useCustomers`, `useOrders`, `usePaymentAgents`, `useStore`
↓
Services/helpers: `getOrderCustomerReceivableAmount`, `getOrderPaymentAgentDisplay`, `joinLineDetails`, `orderLifecycleService.safeDeleteCustomer`, `getCloudinaryOptimizedUrl`
↓
Collections: `customers`, `orders`, `paymentAgents`, `customerLedger`, `recycleBin`
↓
Calculations: customer ledger row derivation from order lines, total purchase aggregation, latest-line extraction, printable ledger HTML assembly
↓
UI: customer summary table, ledger modal, image lightbox, recycle-bin delete dialog

## Products
Products page `app/products/page.tsx`
↓
Hooks: `useProducts`, `usePaymentAgents`, `useSuppliers`, `useCustomers`, `useOrders`, `useStore`
↓
Services/helpers: `getProductStats`, `orderLifecycleService.safeDeleteProduct`, `uploadImageUnsigned`, `getOrderPaymentAgentDisplay`, `getLineCustomerDisplay`, `joinLineDetails`
↓
Collections: `products`, `orders`, `paymentAgents`, `customers`, `recycleBin`
↓
Calculations: product/order matching, total quantity/amount derivation, low-stock detection, catalog value calculation
↓
UI: product KPI cards, table, add/edit modal, image preview, delete confirmation

## Reports
No dedicated `app/reports/page.tsx` route was found in the repository. Report-generation logic is embedded inside: `app/dashboard/page.tsx` (loading-date PDF export), `app/customers/page.tsx` (customer ledger print/export), `app/payment-agents/page.tsx` + `services/statementPdf.ts` (payment-agent statement print/export).
