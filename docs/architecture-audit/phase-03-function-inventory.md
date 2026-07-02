# Phase 3: Function Inventory

| Function Name | File | Public / Private | Inputs | Outputs | Reads | Writes | Mutates | Pure calculation | Network call | Firestore call | UI only | Finance related | Settlement related |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `GET` | `app/api/app-update/route.ts` | Public | - | - | getCurrentAppUpdateManifest | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | sum, row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | sum, row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | pageRows, pageIndex | - | getCloudinaryOptimizedUrl | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | sum, row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | getCloudinaryOptimizedUrl | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | sum, row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | sum, row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | getOrderCustomerReceivableAmount, getOrderTimelineValue, getOrderPaymentAgentDisplay, getLineImage | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | getOrderCustomerReceivableAmount, getOrderTimelineValue, getOrderPaymentAgentDisplay, getLineImage | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/customers/page.tsx` | Private | customer | - | getOrderCustomerReceivableAmount, getOrderTimelineValue, getOrderPaymentAgentDisplay, getLineImage | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/customers/page.tsx` | Private | order | - | getOrderCustomerReceivableAmount, getOrderTimelineValue, getOrderPaymentAgentDisplay, getLineImage | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | line | - | getOrderCustomerReceivableAmount, getOrderTimelineValue, getOrderPaymentAgentDisplay, getLineImage | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | sum, row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | query.trim().toLowerCase, query.trim | normalizedQuery | normalizedQuery | Yes | No | Yes | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | - | normalizedQuery | normalizedQuery | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | setLedgerPage | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | setLedgerPage | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/customers/page.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | cell | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | cell | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | customer | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | pendingDeleteCustomer | pendingDeleteCustomer | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | getCloudinaryOptimizedUrl | setPreviewImage, setViewCustomerId, setPendingDeleteCustomer | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | setPendingDeleteCustomer | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | row | - | getCloudinaryOptimizedUrl | setPreviewImage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | setPendingDeleteCustomer, deleteBusy | deleteBusy | No | No | No | Yes | No | No |
| `<anonymous>` | `app/customers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `buildLedgerReportHtml` | `app/customers/page.tsx` | Private | summary | - | getCloudinaryOptimizedUrl | - | - | Yes | No | No | Yes | Yes | Yes |
| `chunkRows` | `app/customers/page.tsx` | Private | rows, size | - | - | index | index | Yes | No | No | Yes | No | No |
| `CustomersPage` | `app/customers/page.tsx` | Public | - | - | getOrderCustomerReceivableAmount, getOrderTimelineValue, getOrderPaymentAgentDisplay, getLineImage, query.trim().toLowerCase, query.trim, getCloudinaryOptimizedUrl | setCurrentPage, setLedgerPage, setDeleteBusy, setPendingDeleteCustomer, setQuery, setSortBy, setPreviewImage, setViewCustomerId, normalizedQuery, anchor.href, anchor.download, printWindow, reportWindow, reportWindow.onload, pendingDeleteCustomer, refreshedCustomers, isLoading, deleteBusy | normalizedQuery, anchor.href, anchor.download, printWindow, reportWindow, reportWindow.onload, pendingDeleteCustomer, refreshedCustomers, isLoading, deleteBusy | No | No | Yes | Yes | Yes | Yes |
| `escapeHtml` | `app/customers/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `exportLedger` | `app/customers/page.tsx` | Private | summary | - | - | anchor.href, anchor.download | anchor.href, anchor.download | No | No | Yes | Yes | Yes | Yes |
| `exportLedgerPdf` | `app/customers/page.tsx` | Private | summary | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `exportVisible` | `app/customers/page.tsx` | Private | - | - | - | anchor.href, anchor.download | anchor.href, anchor.download | No | No | Yes | Yes | No | No |
| `formatCompactNumber` | `app/customers/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `formatTotalAmount` | `app/customers/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `getLineImage` | `app/customers/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `getOrderTimelineValue` | `app/customers/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `isActiveCustomer` | `app/customers/page.tsx` | Private | customer | - | - | - | - | Yes | No | No | Yes | No | No |
| `logCustomerDeleteAudit` | `app/customers/page.tsx` | Private | payload | - | - | CUSTOMER_DELETE_AUDIT_ENABLED | CUSTOMER_DELETE_AUDIT_ENABLED | Yes | No | No | Yes | No | No |
| `openLedgerReportWindow` | `app/customers/page.tsx` | Private | summary, reason | - | - | reportWindow, reportWindow.onload | reportWindow, reportWindow.onload | No | No | Yes | Yes | Yes | Yes |
| `printLedger` | `app/customers/page.tsx` | Private | summary | - | - | printWindow | printWindow | No | No | Yes | Yes | Yes | Yes |
| `printLedgerPdf` | `app/customers/page.tsx` | Private | summary | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `removeCustomer` | `app/customers/page.tsx` | Private | - | - | - | setDeleteBusy, setPendingDeleteCustomer, pendingDeleteCustomer, refreshedCustomers | pendingDeleteCustomer, refreshedCustomers | No | No | No | Yes | No | No |
| `sameCustomer` | `app/customers/page.tsx` | Private | line, customer | - | - | - | - | Yes | No | No | Yes | No | No |
| `sortLedgerRowsNewestFirst` | `app/customers/page.tsx` | Private | rows | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | part | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | part | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | item | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | window.localStorage.getItem | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | window.localStorage.setItem | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | getOrderPaymentAgentDisplay, getDashboardLineLoadingDate, getLineCustomerDisplay | normalizedQuery | normalizedQuery | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | order | - | getOrderPaymentAgentDisplay, getDashboardLineLoadingDate, getLineCustomerDisplay | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | sum, line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | sum, line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | line | - | getDashboardLineLoadingDate, getLineCustomerDisplay | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | word | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | getDashboardLineLoadingDate, getOrderPaymentAgentDisplay, getLineCustomerDisplay | current.ordersCount, current.orderNumbers.includes(orderNumber), current.orderLinks.some((entry) => entry.orderId === order.id), current.paymentAgents.includes(paymentAgent), current.customerNames.includes(customerName), current.totalCtns, current.totalAmount, left.loadingDate, right.loadingDate, 1 | current.ordersCount, current.orderNumbers.includes(orderNumber), current.orderLinks.some((entry) => entry.orderId === order.id), current.paymentAgents.includes(paymentAgent), current.customerNames.includes(customerName), current.totalCtns, current.totalAmount, left.loadingDate, right.loadingDate, 1 | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | order | - | getDashboardLineLoadingDate, getOrderPaymentAgentDisplay, getLineCustomerDisplay | current.ordersCount, current.orderNumbers.includes(orderNumber), current.orderLinks.some((entry) => entry.orderId === order.id), current.paymentAgents.includes(paymentAgent), current.customerNames.includes(customerName), current.totalCtns, current.totalAmount | current.ordersCount, current.orderNumbers.includes(orderNumber), current.orderLinks.some((entry) => entry.orderId === order.id), current.paymentAgents.includes(paymentAgent), current.customerNames.includes(customerName), current.totalCtns, current.totalAmount | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | line | - | getDashboardLineLoadingDate | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | groupLines, key | - | getOrderPaymentAgentDisplay, getLineCustomerDisplay | current.ordersCount, current.orderNumbers.includes(orderNumber), current.orderLinks.some((entry) => entry.orderId === order.id), current.paymentAgents.includes(paymentAgent), current.customerNames.includes(customerName), current.totalCtns, current.totalAmount | current.ordersCount, current.orderNumbers.includes(orderNumber), current.orderLinks.some((entry) => entry.orderId === order.id), current.paymentAgents.includes(paymentAgent), current.customerNames.includes(customerName), current.totalCtns, current.totalAmount | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | line | - | getLineCustomerDisplay | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | sum, line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | sum, line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | customerName | - | - | current.customerNames.includes(customerName) | current.customerNames.includes(customerName) | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | line | - | getLineCustomerDisplay | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | group | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | left, right | - | - | left.loadingDate, right.loadingDate, 1 | left.loadingDate, right.loadingDate, 1 | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | group | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | row | - | getCloudinaryOptimizedUrl | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | row | - | - | original | original | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | maxWidth, group | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | maxWidth, group | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | maxWidth, group | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | sum, width | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | width | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | group | - | getCloudinaryOptimizedUrl | setExpandedGroups, setGroupNotes, setReviewGroupKey, prev[groupKey], 1 | prev[groupKey], 1 | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | setExpandedGroups, setGroupNotes, setReviewGroupKey, prev[groupKey], 1 | prev[groupKey], 1 | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | prev[groupKey] | prev[groupKey] | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | prev | - | - | prev[groupKey] | prev[groupKey] | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | event | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | item | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | event | - | - | setReviewGroupKey | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | orderRow | - | getCloudinaryOptimizedUrl | 1 | 1 | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | getCloudinaryOptimizedUrl | 1 | 1 | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | - | - | - | setReviewGroupKey, reviewBusy | reviewBusy | No | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | rows | - | - | reviewGroup | reviewGroup | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/dashboard/page.tsx` | Private | rows, includeCustomerRate | - | - | reviewGroup | reviewGroup | Yes | No | No | Yes | No | No |
| `buildDateSearchTokens` | `app/dashboard/page.tsx` | Private | dateValue | - | - | dateValue, year, month, day, 2 | dateValue, year, month, day, 2 | Yes | No | No | Yes | No | No |
| `buildGroupPdfHtml` | `app/dashboard/page.tsx` | Private | group, rows, includeCustomerRate | - | getCloudinaryOptimizedUrl | - | - | Yes | No | No | Yes | No | No |
| `clampNumber` | `app/dashboard/page.tsx` | Private | value, min, max | - | - | - | - | Yes | No | No | Yes | No | No |
| `cleanup` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `cycleIndex` | `app/dashboard/page.tsx` | Private | setter, key, total, delta | - | - | - | - | Yes | No | No | Yes | No | No |
| `DashboardPage` | `app/dashboard/page.tsx` | Public | - | - | getOrdersService, window.localStorage.getItem, getOrderPaymentAgentDisplay, getDashboardLineLoadingDate, getLineCustomerDisplay, getCloudinaryOptimizedUrl | window.localStorage.setItem, setReviewBusy, upsertRemoteOrder, upsertOrder, setQuery, setExpandedGroups, setGroupNotes, setReviewGroupKey, setViewOrderId, dashboardVisible, normalizedQuery, current.ordersCount, current.orderNumbers.includes(orderNumber), current.orderLinks.some((entry) => entry.orderId === order.id), current.paymentAgents.includes(paymentAgent), current.customerNames.includes(customerName), current.totalCtns, current.totalAmount, left.loadingDate, right.loadingDate | dashboardVisible, normalizedQuery, current.ordersCount, current.orderNumbers.includes(orderNumber), current.orderLinks.some((entry) => entry.orderId === order.id), current.paymentAgents.includes(paymentAgent), current.customerNames.includes(customerName), current.totalCtns, current.totalAmount, left.loadingDate, right.loadingDate, 1, original, sourceOrder, prev[groupKey], !viewOrder, viewOrder, reviewBusy, reviewGroup | No | No | No | Yes | Yes | No |
| `escapeHtml` | `app/dashboard/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `estimateCarouselWidth` | `app/dashboard/page.tsx` | Private | value, min, max | - | - | - | - | Yes | No | No | Yes | No | No |
| `exportGroup` | `app/dashboard/page.tsx` | Private | group, rows, includeCustomerRate | - | - | - | - | Yes | No | No | Yes | No | No |
| `getDashboardLineLoadingDate` | `app/dashboard/page.tsx` | Private | order, line | - | - | - | - | Yes | No | No | Yes | No | No |
| `handleClick` | `app/dashboard/page.tsx` | Private | event, action | - | - | - | - | Yes | No | No | Yes | No | No |
| `handleSaveCustomerRates` | `app/dashboard/page.tsx` | Private | group, rows | - | - | setReviewBusy, upsertRemoteOrder, upsertOrder, original, sourceOrder | original, sourceOrder | No | No | No | Yes | No | No |
| `normalizeSearchText` | `app/dashboard/page.tsx` | Private | parts | - | - | - | - | Yes | No | No | Yes | No | No |
| `onNext` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `onNext` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `onNext` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `onNext` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `onNext` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `onNext` | `app/dashboard/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `onPrevious` | `app/dashboard/page.tsx` | Private | - | - | - | 1 | 1 | Yes | No | No | Yes | No | No |
| `onPrevious` | `app/dashboard/page.tsx` | Private | - | - | - | 1 | 1 | Yes | No | No | Yes | No | No |
| `onPrevious` | `app/dashboard/page.tsx` | Private | - | - | - | 1 | 1 | Yes | No | No | Yes | No | No |
| `onPrevious` | `app/dashboard/page.tsx` | Private | - | - | - | 1 | 1 | Yes | No | No | Yes | No | No |
| `onPrevious` | `app/dashboard/page.tsx` | Private | - | - | - | 1 | 1 | Yes | No | No | Yes | No | No |
| `onPrevious` | `app/dashboard/page.tsx` | Private | - | - | - | 1 | 1 | Yes | No | No | Yes | No | No |
| `openDashboardPdfPreview` | `app/dashboard/page.tsx` | Private | title, fileName, html, includeCustomerRate | - | - | iframe.style.position, iframe.style.right, iframe.style.bottom, iframe.style.width, iframe.style.height, iframe.style.border, doc, iframe.contentWindow, printFrame.onafterprint | iframe.style.position, iframe.style.right, iframe.style.bottom, iframe.style.width, iframe.style.height, iframe.style.border, doc, iframe.contentWindow, printFrame.onafterprint | No | No | Yes | Yes | No | No |
| `renderItem` | `app/dashboard/page.tsx` | Private | item | - | - | - | - | No | No | No | Yes | No | No |
| `renderSwitcher` | `app/dashboard/page.tsx` | Private | {     items,     activeIndex,     onPrevious,     onNext,     className = "text-[14px] leading-tight text-fg-subtle",     stopPropagation = false,     renderItem,   } | - | - | - | - | No | No | No | Yes | No | No |
| `splitDisplayItems` | `app/dashboard/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `RootLayout` | `app/layout.tsx` | Public | { children } | - | getCurrentAppUpdateManifest | - | - | No | No | No | Yes | No | No |
| `Loading` | `app/loading.tsx` | Public | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line, index | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setLayout, open, rect | open, rect | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setOpen, isFullySettled | isFullySettled | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry, index | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | count, line | - | getEffectiveLineLoadingDate | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | part | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | part | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | word | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | current.amount | current.amount | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | current.amount | current.amount | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | sum, entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | sum, split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | sum, line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | getResolvedLineCustomerName, getLineCustomerDisplay | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | item | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setLayout, rect | rect | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | saving, suspendCancel | saving, suspendCancel | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | option | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setLayout, rect | rect | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | saving, suspendCancel | saving, suspendCancel | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | option | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getEditablePaymentAgentSplits(draft)           .map((split) => split.paymentAgentId \|\| split.paymentBy)           .filter, getEditablePaymentAgentSplits(draft)           .map, getEditablePaymentAgentSplits | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | value | value is string | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | agent?.id | agent?.id | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | agent?.id | agent?.id | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setLiveComposerPaymentAgentsById, isOrderModalOpen, cancelled, agent?.id, next[agent.id] | isOrderModalOpen, cancelled, agent?.id, next[agent.id] | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | cancelled | cancelled | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setLiveComposerPaymentAgentsById, agent?.id, next[agent.id] | agent?.id, next[agent.id] | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agentId | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | agent?.id, next[agent.id] | agent?.id, next[agent.id] | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | cancelled | cancelled | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setPaymentAgentLedgerEntries, isOrderModalOpen, cancelled | isOrderModalOpen, cancelled | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | cancelled | cancelled | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entries | - | - | setPaymentAgentLedgerEntries | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setPaymentAgentLedgerEntries | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | cancelled | cancelled | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | window.localStorage.setItem, copiedOrderPayload | copiedOrderPayload | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setOrderContextMenu, orderContextMenu | orderContextMenu | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | getDefaultMarkaFromOrderNumber | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | copiedLine, index | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | getEffectiveLineLoadingDate | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line, index | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | [agentId, finance] | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | getEditablePaymentAgentSplits | applyPaymentAgentDraftState, setDraft, current | current | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | categoriesWithOrders.has(label) | categoriesWithOrders.has(label) | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | categoriesWithOrders.has(label) | categoriesWithOrders.has(label) | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getOrderPaymentAgentDisplay, getResolvedLineCustomerName | hasLoadingDate, hasPaymentAgent, matchesSearchQuery(normalizeSearchText(order.number \|\| order.orderNumber \|\| ""), filters.orderNumber), matchesSearchQuery(normalizeSearchText(customerText), filters.customer), matchesSearchQuery(normalizeSearchText(markaText, detailText), filters.marka), q | hasLoadingDate, hasPaymentAgent, matchesSearchQuery(normalizeSearchText(order.number \|\| order.orderNumber \|\| ""), filters.orderNumber), matchesSearchQuery(normalizeSearchText(customerText), filters.customer), matchesSearchQuery(normalizeSearchText(markaText, detailText), filters.marka), q | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getOrderPaymentAgentDisplay, getResolvedLineCustomerName | hasLoadingDate, hasPaymentAgent, matchesSearchQuery(normalizeSearchText(order.number \|\| order.orderNumber \|\| ""), filters.orderNumber), matchesSearchQuery(normalizeSearchText(customerText), filters.customer), matchesSearchQuery(normalizeSearchText(markaText, detailText), filters.marka), q | hasLoadingDate, hasPaymentAgent, matchesSearchQuery(normalizeSearchText(order.number \|\| order.orderNumber \|\| ""), filters.orderNumber), matchesSearchQuery(normalizeSearchText(customerText), filters.customer), matchesSearchQuery(normalizeSearchText(markaText, detailText), filters.marka), q | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | order | - | getOrderPaymentAgentDisplay, getResolvedLineCustomerName | hasLoadingDate, hasPaymentAgent, matchesSearchQuery(normalizeSearchText(order.number \|\| order.orderNumber \|\| ""), filters.orderNumber), matchesSearchQuery(normalizeSearchText(customerText), filters.customer), matchesSearchQuery(normalizeSearchText(markaText, detailText), filters.marka), q | hasLoadingDate, hasPaymentAgent, matchesSearchQuery(normalizeSearchText(order.number \|\| order.orderNumber \|\| ""), filters.orderNumber), matchesSearchQuery(normalizeSearchText(customerText), filters.customer), matchesSearchQuery(normalizeSearchText(markaText, detailText), filters.marka), q | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getOrderPaymentAgentDisplay | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getOrderPaymentAgentDisplay | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | order | - | getOrderPaymentAgentDisplay | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | query.trim | ordersFlowLoggedRef.current | ordersFlowLoggedRef.current | Yes | No | Yes | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getResolvedLineCustomerName | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | customer | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | c | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | getResolvedLineCustomerName | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | normalizedLabel, Number.isInteger(startNumber) | normalizedLabel, Number.isInteger(startNumber) | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getSeriesSuggestion | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | getSeriesSuggestion | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getTopPrefixSuggestions | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getStoredSelectedSeriesId | setSelectedSeriesId | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | window.localStorage.setItem, selectedSeriesId | selectedSeriesId | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setSeriesCreateBusy, createSeriesInFlightRef.current | createSeriesInFlightRef.current | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getSeriesSuggestion | setDraft, selectedOrderSeries | selectedOrderSeries | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setDraft, previousDraftMarkaDefaultRef.current, currentMarka.trim(), shouldReplace, changed | previousDraftMarkaDefaultRef.current, currentMarka.trim(), shouldReplace, changed | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | currentMarka.trim(), shouldReplace, changed | currentMarka.trim(), shouldReplace, changed | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | currentMarka.trim(), shouldReplace, changed | currentMarka.trim(), shouldReplace, changed | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setSelectedOrderCategory, orderCategoryTabs.length, selectedOrderCategory, orderCategoryTabs.includes(selectedOrderCategory) | orderCategoryTabs.length, selectedOrderCategory, orderCategoryTabs.includes(selectedOrderCategory) | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | window.localStorage.setItem, selectedOrderCategory | selectedOrderCategory | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | p | - | - | 1 | 1 | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event, index | - | - | (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name) | (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name) | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | agent, current.totalCreditUsedNow | agent, current.totalCreditUsedNow | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | candidate | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | { agent, totalCreditUsedNow, events } | - | - | createPaymentAgentSplitId, hasSingleResolvedAgent | hasSingleResolvedAgent | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | sum, split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split, index | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | customer | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | customer | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | getEditablePaymentAgentSplits, getEditablePaymentAgentEvents, getSafeAutoAllocatedAmount | createEmptyPaymentAgentSplit, createEmptyPaymentAgentPaymentEvent, applyPaymentAgentDraftState, key, splitKey | key, splitKey | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | getSafeAutoAllocatedAmount | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | key | key | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | createEmptyPaymentAgentPaymentEvent, splitKey | splitKey | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | getEditablePaymentAgentEvents, getEditablePaymentAgentSplits | applyPaymentAgentDraftState, createEmptyPaymentAgentPaymentEvent | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getEditablePaymentAgentSplits, getEditablePaymentAgentEvents, getSafeAutoAllocatedAmount, getEditablePaymentAgentEvents(current).map | setDraft, applyPaymentAgentDraftState, createEmptyPaymentAgentPaymentEvent, targetSplit, targetEvent, shouldAutoManage | targetSplit, targetEvent, shouldAutoManage | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | getEditablePaymentAgentSplits, getEditablePaymentAgentEvents | createEmptyPaymentAgentPaymentEvent | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | getEditablePaymentAgentSplits, getEditablePaymentAgentEvents(current).map, getEditablePaymentAgentEvents | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setRowEdits, pending, next[order.id] | pending, next[order.id] | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | pending, next[order.id] | pending, next[order.id] | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | order | - | - | pending, next[order.id] | pending, next[order.id] | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | upsertFirebaseOrder, upsertOrder, wechatNormalizationStartedRef.current | wechatNormalizationStartedRef.current | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | upsertFirebaseOrder, upsertOrder, wechatNormalizationStartedRef.current | wechatNormalizationStartedRef.current | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | order | - | - | upsertOrder | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | getOutsideFieldValue | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | next.status, next.loadingDate, dirty, current.saving | next.status, next.loadingDate, dirty, current.saving | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | x | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getOrderPaymentAgentLinkedAgentIds | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | customer | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getOutsideEditValue | setOutsideEditConfirm, setOutsideEditValue, hasOutsideFieldChanged(order, field, rawValue, targetLine), trimmedValue, clearingCustomer, nextNumber, nextOrder.number, nextOrder.orderNumber, nextOrder.wechatId, nextOrder.shippingPrice, targetLine, nextLine, createdCustomer, nextLine.marka, nextLine.details, nextLine.detail1, nextLine.detail2, nextLine.detail3, nextOrder.updatedAt | hasOutsideFieldChanged(order, field, rawValue, targetLine), trimmedValue, clearingCustomer, nextNumber, nextOrder.number, nextOrder.orderNumber, nextOrder.wechatId, nextOrder.shippingPrice, targetLine, nextLine, createdCustomer, nextLine.marka, nextLine.details, nextLine.detail1, nextLine.detail2, nextLine.detail3, nextOrder.updatedAt | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | error | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getMeaningfulOrderLines(draft.lines).map, getMeaningfulOrderLines, getOrderPaymentStatusFromDue, getSeriesSuggestion, getOrderPaymentAgentLinkedAgentIds, getPaymentAgentsService, getOrderNumberSeriesService | createSaveTimingProfile, setOrderSaveState, saveAudit.flush, setShowDraftIncompleteConfirm, saveAudit.mark, applyPaymentAgentDraftState, upsertFirebaseOrder, upsertOrder, setEditingOrderId, setRemovedLineIds, setOriginalLineIds, setDraft, createEmptyDraft, setMode, setHasAttemptedFinalSave, setValidationWarning, setPopupCustomerIssues, archiveProductsForRemovedOrderLines, orderSaveInFlightRef.current, orderSaveGuardReleased | orderSaveInFlightRef.current, orderSaveGuardReleased, ensureFirebaseOrderWriteReady(), isPaymentAgentSplitEmpty(split), hasAnyDraftContent(cleanedDraft), forceDraft, validation.isValid, draftSplitResolution, resolvedLines, knownIds.has(id), finalOrderNumber, editingOrder, splitResolution, resolvedAgent, resolvedSplitsForSave, resolvedEventsForSave, resolvedDraftWithSplits, resolvedPaymentAgentId, isFirebaseOrdersMode, result.generatedProductsArchived | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | [, issue] | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | [lineId, issue] | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | item | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | issue | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | customer | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | c | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | id | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | id | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getPaymentAgentsService, getOrderNumberSeriesService, getOrderPaymentAgentLinkedAgentIds | saveAudit.mark, archiveProductsForRemovedOrderLines, setOrderSaveState, saveAudit.flush, result.generatedProductsArchived, result.productsSynced, result.productSyncFailures, result.paymentSettlementApplied, result.paymentSettlementReversed, result.customerReceivablesApplied, savedOrder | result.generatedProductsArchived, result.productsSynced, result.productSyncFailures, result.paymentSettlementApplied, result.paymentSettlementReversed, result.customerReceivablesApplied, savedOrder | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | saveAudit.mark | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | archiveProductsForRemovedOrderLines, result.generatedProductsArchived, result.productsSynced, result.productSyncFailures | result.generatedProductsArchived, result.productsSynced, result.productSyncFailures | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | f | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | saveAudit.mark, result.paymentSettlementApplied | result.paymentSettlementApplied | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getOrderPaymentAgentLinkedAgentIds | saveAudit.mark, result.paymentSettlementReversed | result.paymentSettlementReversed | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | saveAudit.mark, result.customerReceivablesApplied | result.customerReceivablesApplied | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | saveAudit.mark, savedOrder | savedOrder | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | warning | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | warning | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | warning | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | warning | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | error | - | - | setOrderSaveState, saveAudit.flush | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | getOrderPaymentAgentDisplay, getOrderPaymentAgentSplits, getOrderPrimaryPhoto, getPhotoFileName, getOrderTotalAmount | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | order | - | getOrderPaymentAgentDisplay, getOrderPaymentAgentSplits, getOrderPrimaryPhoto, getPhotoFileName, getOrderTotalAmount | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | current.totalPaid, current.orderCount | current.totalPaid, current.orderCount | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | row | - | - | current.totalPaid, current.orderCount | current.totalPaid, current.orderCount | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | { orderIds: _orderIds, ...summary } | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | sum, line | - | getLineCtns | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setDraftPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setDraftPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | part | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | option | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | nextValue | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | option | - | findCustomerByTypedName | setOutsideEditValue | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | nextValue | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | option | - | - | setOutsideEditValue | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | setOutsideEditValue | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | outsideEdit.saving | outsideEdit.saving | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | x | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setValidationWarning, validationWarning.visible | validationWarning.visible | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setPickerOpen, pickerRef.current.contains(e.target as Node) | pickerRef.current.contains(e.target as Node) | No | No | Yes | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | Yes | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setSeriesPickerOpen, seriesPickerRef.current.contains(e.target as Node) | seriesPickerRef.current.contains(e.target as Node) | No | No | Yes | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | Yes | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | isOrderModalOpen | isOrderModalOpen | No | No | Yes | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | Yes | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | v | v | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | v | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | - | setPickerOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setPickerOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setFilterOpen, prev | prev | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | tabLabel | - | - | setMode, setSelectedOrderCategory | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setMode, setSelectedOrderCategory | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | o | - | getFirstDraftPhoto, getPaymentAgentMeta, getDraftMarkaSummary, getOrderTotalCtns, getOrderTotalAmount | setPreviewImage | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | sum, line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | summary | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | { id, order, photoUrl, photoName, paymentAgentName, paidAmount, remainingPayable, isPaid, orderAmount } | - | - | setPreviewImage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | row | - | getOrderPaymentAgentSplits, getRowValue, getSelectedOrderLineIndex, getLineProductPhoto, getLineCtns, getLinePcsPerCtn, getLineTotalPcs, getLineRate, getOrderTotalAmount, getOrderShippingAmount, getOrderPaymentStatusBreakdown, getCardCustomerValue, getOrderLoadingDateCoverage, getDisplayWechatId, getCloudinaryOptimizedUrl | setOrderContextMenu, setPreviewImage, setRowEdit, saveRowEdit, setViewOrder, order.wechatId?.trim(), 1 | order.wechatId?.trim(), 1 | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | setOrderContextMenu | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | 1 | 1 | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | next | - | - | setRowEdit | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | saveRowEdit | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setOutsideEditConfirm | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setOutsideEditConfirm, saveOutsideField, pendingOutsideEditOrder, outsideEditConfirm | pendingOutsideEditOrder, outsideEditConfirm | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | createEmptyPaymentAgentSplit | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | createEmptyPaymentAgentSplit | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | splitId | - | - | createEmptyPaymentAgentSplit | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | createEmptyPaymentAgentSplit | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setSeriesPickerOpen, isOrderSeriesLoading, open | isOrderSeriesLoading, open | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | open | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | series | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setHeaderWechatOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | setHeaderWechatOpen, setDraft | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | w | - | - | setHeaderWechatOpen, setDraft | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | setHeaderWechatOpen, setDraft | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | item, idx | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | u | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | w | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | src | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | lineId, issue | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | value | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | value | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setShowExitConfirm | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setShowExitConfirm | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setShowCreateSeriesModal, seriesCreateBusy | seriesCreateBusy | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | setSeriesCreateError, setSeriesForm | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | e | - | - | setSeriesCreateError, setSeriesForm | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setPendingDeleteOrder, deleteBusy | deleteBusy | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setPendingDeleteSeriesCategory, deleteSeriesBusy | deleteSeriesBusy | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | setLineLoadingDateModal, lineLoadingDateModal.saving | lineLoadingDateModal.saving | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | line | - | getEffectiveLineLoadingDate, getLineProductPhoto, getCloudinaryOptimizedUrl | setLineLoadingDateModal | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | next | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | saveLineLoadingDateModal | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `applyLegacyPaymentAgentFromSplits` | `app/orders/page.tsx` | Private | order, rawSplits | Order | - | isPaymentAgentSplitEmpty(split) | isPaymentAgentSplitEmpty(split) | Yes | No | No | Yes | Yes | No |
| `applyPaymentAgentDraftState` | `app/orders/page.tsx` | Private | order, rawSplits, rawEvents | Order | - | applyLegacyPaymentAgentFromSplits, createEmptyPaymentAgentPaymentEvent | - | No | No | No | Yes | Yes | No |
| `applySeriesToDraft` | `app/orders/page.tsx` | Private | series, nextNumberOverride | - | - | setSelectedSeriesId, setDraft, series | series | No | No | No | Yes | No | No |
| `buildCopiedOrderPayload` | `app/orders/page.tsx` | Private | order | CopiedOrderPayload | getDefaultMarkaFromOrderNumber | - | - | Yes | No | No | Yes | No | No |
| `buildOrderLineSearchText` | `app/orders/page.tsx` | Private | line, order, customers | - | getResolvedLineCustomerName, getLineCustomerDisplay, getEffectiveLineLoadingDate | - | - | Yes | No | No | Yes | No | No |
| `buildOrderSearchText` | `app/orders/page.tsx` | Private | order, paymentLabel, customers | - | getResolvedLineCustomerName, getLineCustomerDisplay | - | - | Yes | No | No | Yes | No | No |
| `calculateOrderAgentPaidTotal` | `app/orders/page.tsx` | Private | splits | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `calculateOrderRemainingPayable` | `app/orders/page.tsx` | Private | orderAmount, splits | - | - | - | - | Yes | No | No | Yes | No | No |
| `cancelOutsideField` | `app/orders/page.tsx` | Private | orderId | - | - | setOutsideEditConfirm, setOutsideEdits | - | No | No | No | Yes | No | No |
| `changeOrderLineIndex` | `app/orders/page.tsx` | Private | orderId, lineCount, direction | - | - | setOrderLineIndexes | - | No | No | No | Yes | No | No |
| `closeMenu` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `confirmDeleteSeriesCategory` | `app/orders/page.tsx` | Private | - | - | - | setPendingDeleteSeriesCategory, setDeleteSeriesBusy, deleteOrderSeries, setSelectedOrderCategory, pendingDeleteSeriesCategory | pendingDeleteSeriesCategory | No | No | No | Yes | No | No |
| `confirmRemoveOrder` | `app/orders/page.tsx` | Private | - | - | - | createSaveTimingProfile, setDeleteBusy, deleteAudit.mark, deleteAudit.flush, setPendingDeleteOrder, deleteOrder, archiveProductsForOrder, pendingDeleteOrder | pendingDeleteOrder | No | No | No | Yes | Yes | No |
| `copyOrderForPaste` | `app/orders/page.tsx` | Private | order | - | - | setCopiedOrderPayload, setOrderContextMenu | - | No | No | No | Yes | No | No |
| `countOrderLinesWithLoadingDate` | `app/orders/page.tsx` | Private | order | - | getEffectiveLineLoadingDate | - | - | Yes | No | No | Yes | No | No |
| `createEmptyDraft` | `app/orders/page.tsx` | Private | _orders, reservedOrderNumber, defaultMarka | Order | - | createEmptyPaymentAgentPaymentEvent, createEmptyPaymentAgentSplit | - | No | No | No | Yes | Yes | No |
| `createEmptyPaymentAgentPaymentEvent` | `app/orders/page.tsx` | Private | seed | PaymentAgentPaymentEvent | - | createPaymentAgentPaymentEventId | - | No | No | No | Yes | Yes | No |
| `createEmptyPaymentAgentSplit` | `app/orders/page.tsx` | Private | - | PaymentAgentOrderSplit | - | createPaymentAgentSplitId | - | No | No | No | Yes | Yes | No |
| `createPaymentAgentPaymentEventId` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `createPaymentAgentSplitId` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `createSaveTimingProfile` | `app/orders/page.tsx` | Private | label, meta | - | - | flushed, SAVE_AUDIT_ENABLED | flushed, SAVE_AUDIT_ENABLED | Yes | No | No | Yes | No | No |
| `derivePersistedOrderLoadingDate` | `app/orders/page.tsx` | Private | lines, fallback | - | - | - | - | Yes | No | No | Yes | No | No |
| `ensureFirebaseOrderWriteReady` | `app/orders/page.tsx` | Private | - | - | - | isFirebaseOrdersMode, ordersSourceSelection.hasBusinessId | isFirebaseOrdersMode, ordersSourceSelection.hasBusinessId | Yes | No | No | Yes | No | No |
| `financeFieldsChanged` | `app/orders/page.tsx` | Private | beforeOrder, afterOrder | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `flush` | `app/orders/page.tsx` | Private | finalStep, nextMeta | - | - | flushed, SAVE_AUDIT_ENABLED | flushed, SAVE_AUDIT_ENABLED | Yes | No | No | Yes | No | No |
| `fmtOrderDate` | `app/orders/page.tsx` | Private | order | - | - | raw | raw | Yes | No | No | Yes | No | No |
| `formatFinalAmount` | `app/orders/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `formatPlainAmount` | `app/orders/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `formatPlainNumber` | `app/orders/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `formatRateAmount` | `app/orders/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `getCardCustomerValue` | `app/orders/page.tsx` | Private | line | - | getLineCustomerDisplay | - | - | Yes | No | No | Yes | No | No |
| `getDefaultMarkaFromOrderNumber` | `app/orders/page.tsx` | Private | orderNumber | - | - | - | - | Yes | No | No | Yes | No | No |
| `getDisplayWechatId` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `getDraftMarkaSummary` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `getDraftSplitAvailableCredit` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `getEditablePaymentAgentEvents` | `app/orders/page.tsx` | Private | order | PaymentAgentPaymentEvent[] | getOrderPaymentAgentSplits(order).map, getOrderPaymentAgentSplits | createEmptyPaymentAgentPaymentEvent | - | No | No | No | Yes | Yes | No |
| `getEditablePaymentAgentSplits` | `app/orders/page.tsx` | Private | order | PaymentAgentOrderSplit[] | getOrderPaymentAgentSplits(order).map, getOrderPaymentAgentSplits | createEmptyPaymentAgentSplit | - | No | No | No | Yes | Yes | No |
| `getEffectiveLineLoadingDate` | `app/orders/page.tsx` | Private | line, orderLoadingDate | - | - | - | - | Yes | No | No | Yes | No | No |
| `getFirstDraftPhoto` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `getLineAmount` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `getLineCtns` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `getLinePcsPerCtn` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `getLineProductPhoto` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `getLineRate` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `getLineTotalPcs` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `getOrderLoadingDateCoverage` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `getOrderPaymentStatusBreakdown` | `app/orders/page.tsx` | Private | order | - | getOrderPaymentAgentSplits(order).forEach, getOrderPaymentAgentSplits | isPaymentAgentPaymentEventEmpty(event), current.amount | isPaymentAgentPaymentEventEmpty(event), current.amount | Yes | No | No | Yes | Yes | No |
| `getOrderPaymentStatusFromDue` | `app/orders/page.tsx` | Private | totalAmount, dueAmount | - | - | - | - | Yes | No | No | Yes | No | No |
| `getOrderPrimaryPhoto` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `getOrderShippingAmount` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `getOrderTotalAmount` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `getOrderTotalCtns` | `app/orders/page.tsx` | Private | order | - | getLineCtns | - | - | Yes | No | No | Yes | No | No |
| `getOutsideEditTargetLine` | `app/orders/page.tsx` | Private | order | - | getOutsideEditValue | outsideEdit.lineId | outsideEdit.lineId | Yes | No | No | Yes | No | No |
| `getOutsideEditValue` | `app/orders/page.tsx` | Private | order | OutsideEditState | - | - | - | Yes | No | No | Yes | No | No |
| `getOutsideFieldValue` | `app/orders/page.tsx` | Private | order, field, line | - | - | line | line | Yes | No | No | Yes | No | No |
| `getPaymentAgentMeta` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `getPhotoFileName` | `app/orders/page.tsx` | Private | photoUrl | - | - | photoUrl | photoUrl | Yes | No | No | Yes | No | No |
| `getRowValue` | `app/orders/page.tsx` | Private | order | RowEditState | - | - | - | Yes | No | No | Yes | No | No |
| `getSafeAutoAllocatedAmount` | `app/orders/page.tsx` | Private | split, orderAmount | - | getDraftSplitAvailableCredit | - | - | Yes | No | No | Yes | No | No |
| `getSelectedOrderLineIndex` | `app/orders/page.tsx` | Private | orderId, lineCount | - | - | - | - | Yes | No | No | Yes | No | No |
| `getStoredCopiedOrderPayload` | `app/orders/page.tsx` | Private | - | CopiedOrderPayload \| null | window.localStorage.getItem | raw, parsed, Array.isArray(parsed.lines) | raw, parsed, Array.isArray(parsed.lines) | No | No | No | Yes | No | No |
| `getStoredSelectedCategory` | `app/orders/page.tsx` | Private | - | - | window.localStorage.getItem | - | - | No | No | No | Yes | No | No |
| `getStoredSelectedSeriesId` | `app/orders/page.tsx` | Private | - | - | window.localStorage.getItem | - | - | No | No | No | Yes | No | No |
| `getTopPrefixSuggestions` | `app/orders/page.tsx` | Private | items, query, limit | - | query.trim().toLowerCase, query.trim | normalizedQuery | normalizedQuery | Yes | No | Yes | Yes | No | No |
| `getVisibleLineDetails` | `app/orders/page.tsx` | Private | line | - | getLineDetailsParts | - | - | Yes | No | No | Yes | No | No |
| `handleCreateSeries` | `app/orders/page.tsx` | Private | - | - | - | setSeriesCreateError, setSeriesCreateBusy, createOrderSeries, setShowCreateSeriesModal, setSeriesForm, applySeriesToDraft, normalizedLabel, Number.isInteger(startNumber), createSeriesInFlightRef.current | normalizedLabel, Number.isInteger(startNumber), createSeriesInFlightRef.current | No | No | No | Yes | No | No |
| `handleEscape` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `handleOrderNumberInputChange` | `app/orders/page.tsx` | Private | rawValue | - | - | setSelectedSeriesId, setDraft, nextValue | nextValue | No | No | No | Yes | No | No |
| `handleRemoveLine` | `app/orders/page.tsx` | Private | lineId | - | - | setRemovedLineIds, setPopupCustomerIssues, setDraft | - | No | No | No | Yes | No | No |
| `handleSeriesChange` | `app/orders/page.tsx` | Private | seriesId | - | - | setSeriesPickerOpen, applySeriesToDraft, nextSeries | nextSeries | No | No | No | Yes | No | No |
| `handleViewOrderPaymentAgentEventsChange` | `app/orders/page.tsx` | Private | events | - | getEditablePaymentAgentSplits | setViewOrder, applyPaymentAgentDraftState, setDraft, current | current | No | No | No | Yes | Yes | No |
| `hasComposerChanges` | `app/orders/page.tsx` | Private | - | - | - | composerBaseline | composerBaseline | Yes | No | No | Yes | No | No |
| `hasLinkedCustomerInOrder` | `app/orders/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `hasLinkedPaymentAgent` | `app/orders/page.tsx` | Private | order | - | getOrderPaymentAgentLinkedAgentIds | - | - | Yes | No | No | Yes | Yes | No |
| `hasOutsideFieldChanged` | `app/orders/page.tsx` | Private | order, field, rawValue, line | - | - | applyTypedCustomerToLine, line, trimmedValue | line, trimmedValue | No | No | No | Yes | Yes | No |
| `isLineMatchedByQuery` | `app/orders/page.tsx` | Private | order, line | - | - | normalizedQuery | normalizedQuery | Yes | No | No | Yes | No | No |
| `isMissingCustomerDisplay` | `app/orders/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `isOrderExpanded` | `app/orders/page.tsx` | Private | row | - | query.trim | - | - | Yes | No | Yes | Yes | No | No |
| `isOutsideFieldEditing` | `app/orders/page.tsx` | Private | order, field, line | - | getOutsideEditValue | current.lineId | current.lineId | Yes | No | No | Yes | No | No |
| `isPaymentAgentPaymentEventEmpty` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `isPaymentAgentSplitEmpty` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `mark` | `app/orders/page.tsx` | Private | step, nextMeta | - | - | - | - | Yes | No | No | Yes | No | No |
| `markDraftPaymentEventAsManual` | `app/orders/page.tsx` | Private | eventId | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `matchesSearchQuery` | `app/orders/page.tsx` | Private | searchableText, rawQuery | - | - | normalizedQuery | normalizedQuery | Yes | No | No | Yes | No | No |
| `meaningfulLine` | `app/orders/page.tsx` | Private | l | - | - | (joinLineDetails(l) \|\| l.marka?.trim() \|\| l.productPhotoUrl \|\| l.photoUrl \|\| l.totalCtns \|\| l.pcsPerCtn \|\| l.rmbPerPcs \|\| l.customerRate?.trim()) | (joinLineDetails(l) \|\| l.marka?.trim() \|\| l.productPhotoUrl \|\| l.photoUrl \|\| l.totalCtns \|\| l.pcsPerCtn \|\| l.rmbPerPcs \|\| l.customerRate?.trim()) | Yes | No | No | Yes | No | No |
| `normalizeComposerLineForComparison` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `normalizeComposerOrderForComparison` | `app/orders/page.tsx` | Private | order | - | getEditablePaymentAgentSplits(order).map, getEditablePaymentAgentSplits, getEditablePaymentAgentEvents(order).map, getEditablePaymentAgentEvents | - | - | Yes | No | No | Yes | Yes | No |
| `normalizeComposerPaymentEventForComparison` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `normalizeComposerSplitForComparison` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `normalizeDraftPaymentEvent` | `app/orders/page.tsx` | Private | event | PaymentAgentPaymentEvent | - | createPaymentAgentPaymentEventId | - | No | No | No | Yes | Yes | No |
| `normalizeDraftPaymentSplit` | `app/orders/page.tsx` | Private | split | PaymentAgentOrderSplit | - | createPaymentAgentSplitId | - | No | No | No | Yes | Yes | No |
| `normalizeEditableOrderNumber` | `app/orders/page.tsx` | Private | value | - | - | trimmed, match | trimmed, match | Yes | No | No | Yes | No | No |
| `normalizeFinanceLineForComparison` | `app/orders/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `normalizeFinanceOrderForComparison` | `app/orders/page.tsx` | Private | order | - | getEditablePaymentAgentSplits(order)     .map(normalizeFinanceSplitForComparison)     .sort, getEditablePaymentAgentSplits(order)     .map, getEditablePaymentAgentSplits, getEditablePaymentAgentEvents(order)     .map(normalizeFinancePaymentEventForComparison)     .sort, getEditablePaymentAgentEvents(order)     .map, getEditablePaymentAgentEvents | - | - | Yes | No | No | Yes | Yes | No |
| `normalizeFinancePaymentEventForComparison` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `normalizeFinanceSplitForComparison` | `app/orders/page.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `normalizeOrderLineSortOrder` | `app/orders/page.tsx` | Private | lines | - | - | - | - | Yes | No | No | Yes | No | No |
| `normalizePaymentAgentValue` | `app/orders/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `normalizePaymentEventAmount` | `app/orders/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `normalizePaymentSplitAmount` | `app/orders/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `normalizeSearchText` | `app/orders/page.tsx` | Private | parts | - | - | - | - | Yes | No | No | Yes | No | No |
| `onClick` | `app/orders/page.tsx` | Private | e | - | - | setPickerOpen, pickerRef.current.contains(e.target as Node) | pickerRef.current.contains(e.target as Node) | No | No | No | Yes | No | No |
| `onClick` | `app/orders/page.tsx` | Private | e | - | - | setSeriesPickerOpen, seriesPickerRef.current.contains(e.target as Node) | seriesPickerRef.current.contains(e.target as Node) | No | No | No | Yes | No | No |
| `onKeyDown` | `app/orders/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `onSave` | `app/orders/page.tsx` | Private | status, forceDraft | - | getMeaningfulOrderLines(draft.lines).map, getMeaningfulOrderLines, getOrderPaymentStatusFromDue, getSeriesSuggestion, getOrderPaymentAgentLinkedAgentIds, getPaymentAgentsService, getOrderNumberSeriesService | createSaveTimingProfile, setOrderSaveState, saveAudit.flush, setShowDraftIncompleteConfirm, saveAudit.mark, applyPaymentAgentDraftState, upsertFirebaseOrder, upsertOrder, setEditingOrderId, setRemovedLineIds, setOriginalLineIds, setDraft, createEmptyDraft, setMode, setHasAttemptedFinalSave, setValidationWarning, setPopupCustomerIssues, archiveProductsForRemovedOrderLines, orderSaveInFlightRef.current, orderSaveGuardReleased | orderSaveInFlightRef.current, orderSaveGuardReleased, ensureFirebaseOrderWriteReady(), isPaymentAgentSplitEmpty(split), hasAnyDraftContent(cleanedDraft), forceDraft, validation.isValid, draftSplitResolution, resolvedLines, knownIds.has(id), finalOrderNumber, editingOrder, splitResolution, resolvedAgent, resolvedSplitsForSave, resolvedEventsForSave, resolvedDraftWithSplits, resolvedPaymentAgentId, isFirebaseOrdersMode, result.generatedProductsArchived | No | No | No | Yes | Yes | Yes |
| `onSaved` | `app/orders/page.tsx` | Private | saved | - | - | - | - | No | No | No | Yes | No | No |
| `onUploadingChange` | `app/orders/page.tsx` | Private | isUploading | - | - | 1 | 1 | No | No | No | Yes | No | No |
| `openCreateSeriesModal` | `app/orders/page.tsx` | Private | - | - | - | setSeriesPickerOpen, setSeriesCreateError, setSeriesCreateBusy, setSeriesForm, setShowCreateSeriesModal, createSeriesInFlightRef.current | createSeriesInFlightRef.current | No | No | No | Yes | No | No |
| `openLineLoadingDateModal` | `app/orders/page.tsx` | Private | order | - | getEffectiveLineLoadingDate | setOrderContextMenu, setLineLoadingDateModal | - | No | No | No | Yes | No | No |
| `openOutsideField` | `app/orders/page.tsx` | Private | order, field, line | - | getOutsideFieldValue | setOutsideEdits | - | No | No | No | Yes | No | No |
| `OrdersPage` | `app/orders/page.tsx` | Public | - | - | getOrdersService, getPaymentAgentsService, getStoredSelectedCategory, getStoredCopiedOrderPayload, getDefaultMarkaFromOrderNumber, getEditablePaymentAgentSplits(draft)           .map((split) => split.paymentAgentId \|\| split.paymentBy)           .filter, getEditablePaymentAgentSplits(draft)           .map, getEditablePaymentAgentSplits, getEffectiveLineLoadingDate, getDraftSplitAvailableCredit, getOrderPaymentAgentDisplay, getResolvedLineCustomerName, query.trim, getSeriesSuggestion, getTopPrefixSuggestions, getStoredSelectedSeriesId, findCustomerByTypedName, getEditablePaymentAgentEvents, getSafeAutoAllocatedAmount, getEditablePaymentAgentEvents(current).map | createEmptyDraft, setLiveComposerPaymentAgentsById, setPaymentAgentLedgerEntries, window.localStorage.setItem, setOrderContextMenu, setCopiedOrderPayload, setDraft, setLineLoadingDateModal, upsertFirebaseOrder, applyOrderSettlement, reverseOrderSettlement, upsertOrder, setViewOrder, applyPaymentAgentDraftState, setCurrentPage, setSelectedSeriesId, setSeriesCreateBusy, setSelectedOrderCategory, setActiveUploads, setSeriesPickerOpen | agent?.id, isOrderModalOpen, cancelled, next[agent.id], copiedOrderPayload, orderContextMenu, lineLoadingDateModal, current, categoriesWithOrders.has(label), hasLoadingDate, hasPaymentAgent, matchesSearchQuery(normalizeSearchText(order.number \|\| order.orderNumber \|\| ""), filters.orderNumber), matchesSearchQuery(normalizeSearchText(customerText), filters.customer), matchesSearchQuery(normalizeSearchText(markaText, detailText), filters.marka), q, ordersFlowLoggedRef.current, normalizedLabel, Number.isInteger(startNumber), selectedSeriesId, createSeriesInFlightRef.current | No | No | Yes | Yes | Yes | Yes |
| `OutsideCustomerEditor` | `app/orders/page.tsx` | Private | {   value,   inputClassName,   placeholder,   saving,   suspendCancel,   customerOptions,   onChange,   onEnter,   onEscape,   onCancel,   onSelect, } | - | - | setLayout, createPortal, rect, saving, suspendCancel | rect, saving, suspendCancel | No | No | No | Yes | No | No |
| `OutsideSuggestionEditor` | `app/orders/page.tsx` | Private | {   value,   inputClassName,   placeholder,   saving,   suspendCancel,   options,   emptyLabel,   onChange,   onEnter,   onEscape,   onCancel,   onSelect, } | - | - | setLayout, createPortal, rect, saving, suspendCancel | rect, saving, suspendCancel | No | No | No | Yes | No | No |
| `pasteCopiedOrderIntoDraft` | `app/orders/page.tsx` | Private | - | - | getDefaultMarkaFromOrderNumber | setDraft, copiedOrderPayload | copiedOrderPayload | No | No | No | Yes | No | No |
| `PaymentStatusAmount` | `app/orders/page.tsx` | Private | {   amount,   isFullySettled,   paidAmount,   remainingPayable,   paymentAgentSummary,   paymentBreakdown, } | - | - | setLayout, setOpen, createPortal, open, rect, isFullySettled | open, rect, isFullySettled | No | No | No | Yes | Yes | No |
| `persistOutsideEditedOrder` | `app/orders/page.tsx` | Private | previousOrder, nextOrder | - | - | upsertFirebaseOrder, upsertOrder | - | No | No | No | Yes | Yes | No |
| `preserveOrderPaymentAgentState` | `app/orders/page.tsx` | Private | sourceOrder, targetOrder | Order | - | - | - | Yes | No | No | Yes | No | No |
| `rebuildOrderPaymentAgentStateForSave` | `app/orders/page.tsx` | Private | order, resolvePaymentAgentEventsForSave | - | getEditablePaymentAgentEvents, getEditablePaymentAgentSplits, getOrderPaymentStatusFromDue | applyPaymentAgentDraftState | - | No | No | No | Yes | Yes | No |
| `releaseOrderSaveGuard` | `app/orders/page.tsx` | Private | - | - | - | orderSaveGuardReleased, orderSaveInFlightRef.current | orderSaveGuardReleased, orderSaveInFlightRef.current | Yes | No | No | Yes | No | No |
| `removeOrder` | `app/orders/page.tsx` | Private | o | - | - | setPendingDeleteOrder | - | No | No | No | Yes | No | No |
| `renderDraftMissing` | `app/orders/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `renderOutsideEditableField` | `app/orders/page.tsx` | Private | {     order,     field,     line,     displayValue,     placeholder,     title,     buttonClassName,     inputClassName,     type = "text",     inputMode,     numeric = false,     listOptions = [],   } | - | getOutsideEditValue, listOptions.filter((option) => option && option.toLowerCase().includes(normalizedValue)).slice, listOptions.filter, getTopPrefixSuggestions, findCustomerByTypedName | setOutsideEditValue, outsideEdit.saving | outsideEdit.saving | No | No | No | Yes | No | No |
| `requestDeleteSeriesCategory` | `app/orders/page.tsx` | Private | category | - | - | setPendingDeleteSeriesCategory, emptySeriesCategories.has(category) | emptySeriesCategories.has(category) | No | No | No | Yes | No | No |
| `requestExitComposer` | `app/orders/page.tsx` | Private | - | - | - | setShowExitConfirm, isOrderModalOpen, editingOrderId, hasAnyDraftContent(draft), hasComposerChanges() | isOrderModalOpen, editingOrderId, hasAnyDraftContent(draft), hasComposerChanges() | No | No | No | Yes | No | No |
| `requestOutsideFieldSave` | `app/orders/page.tsx` | Private | order, field, line | - | getOutsideEditValue | setOutsideEditConfirm, hasOutsideFieldChanged(order, field, current.value, targetLine) | hasOutsideFieldChanged(order, field, current.value, targetLine) | No | No | No | Yes | No | No |
| `resetOrderComposer` | `app/orders/page.tsx` | Private | notify | - | getSeriesSuggestion | setEditingOrderId, setComposerBaseline, setRemovedLineIds, setOriginalLineIds, setExpandedOrderIds, createEmptyDraft, setDraft, setMode, setHasAttemptedFinalSave, setShowDraftIncompleteConfirm, setShowExitConfirm, setValidationWarning, setPopupCustomerIssues, previousDraftMarkaDefaultRef.current | previousDraftMarkaDefaultRef.current | No | No | No | Yes | Yes | No |
| `resolveExistingPaymentAgentByName` | `app/orders/page.tsx` | Private | rawName | - | - | cleanName | cleanName | Yes | No | No | Yes | Yes | No |
| `resolveOrCreateCustomerByName` | `app/orders/page.tsx` | Private | rawName | Promise<Customer \| null> | findCustomerByTypedName | createCustomerIdFromName, upsertCustomer, cleanName, upsertCustomer | cleanName, upsertCustomer | No | No | No | Yes | No | No |
| `resolvePaymentAgentEventsForSave` | `app/orders/page.tsx` | Private | rawEvents, expectedTotal, rawSplits | Promise<{ events: PaymentAgentPaymentEvent[]; splits: PaymentAgentOrderSplit[]; primaryAgent: PaymentAgent \| null }> | - | createPaymentAgentSplitId, isPaymentAgentPaymentEventEmpty(event), (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name), resolvedAgent, agent, current.totalCreditUsedNow, isPaymentAgentSplitEmpty(split), hasSingleResolvedAgent | isPaymentAgentPaymentEventEmpty(event), (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name), resolvedAgent, agent, current.totalCreditUsedNow, isPaymentAgentSplitEmpty(split), hasSingleResolvedAgent | No | No | No | Yes | Yes | No |
| `resolveStatusOptions` | `app/orders/page.tsx` | Private | order, rowValue | - | - | - | - | Yes | No | No | Yes | No | No |
| `runOutsideEditBackgroundSync` | `app/orders/page.tsx` | Private | previousOrder, nextOrder | - | getPaymentAgentsService, getOrderNumberSeriesService, getOrderPaymentAgentLinkedAgentIds | isFirebaseOrdersMode | isFirebaseOrdersMode | Yes | No | No | Yes | Yes | Yes |
| `saveLineLoadingDateModal` | `app/orders/page.tsx` | Private | - | - | - | setLineLoadingDateModal, upsertFirebaseOrder, applyOrderSettlement, reverseOrderSettlement, upsertOrder, lineLoadingDateModal | lineLoadingDateModal | No | No | No | Yes | Yes | Yes |
| `saveOutsideField` | `app/orders/page.tsx` | Private | order, field, line | - | getOutsideEditValue | setOutsideEditConfirm, setOutsideEditValue, hasOutsideFieldChanged(order, field, rawValue, targetLine), trimmedValue, clearingCustomer, nextNumber, nextOrder.number, nextOrder.orderNumber, nextOrder.wechatId, nextOrder.shippingPrice, targetLine, nextLine, createdCustomer, nextLine.marka, nextLine.details, nextLine.detail1, nextLine.detail2, nextLine.detail3, nextOrder.updatedAt | hasOutsideFieldChanged(order, field, rawValue, targetLine), trimmedValue, clearingCustomer, nextNumber, nextOrder.number, nextOrder.orderNumber, nextOrder.wechatId, nextOrder.shippingPrice, targetLine, nextLine, createdCustomer, nextLine.marka, nextLine.details, nextLine.detail1, nextLine.detail2, nextLine.detail3, nextOrder.updatedAt | No | No | No | Yes | No | No |
| `saveRowEdit` | `app/orders/page.tsx` | Private | order | - | - | setRowEdits, upsertFirebaseOrder, applyOrderSettlement, reverseOrderSettlement, upsertOrder, pending, dirty, ensureFirebaseOrderWriteReady() | pending, dirty, ensureFirebaseOrderWriteReady() | No | No | No | Yes | Yes | Yes |
| `setDraftPaymentAgentEvents` | `app/orders/page.tsx` | Private | updater | - | getEditablePaymentAgentEvents, getEditablePaymentAgentSplits | setDraft, applyPaymentAgentDraftState, createEmptyPaymentAgentPaymentEvent | - | No | No | No | Yes | Yes | No |
| `setDraftPaymentAgentSplits` | `app/orders/page.tsx` | Private | updater | - | getEditablePaymentAgentSplits, getEditablePaymentAgentEvents, getSafeAutoAllocatedAmount | setDraft, createEmptyPaymentAgentSplit, createEmptyPaymentAgentPaymentEvent, applyPaymentAgentDraftState, key, splitKey | key, splitKey | No | No | No | Yes | Yes | No |
| `setOutsideEditValue` | `app/orders/page.tsx` | Private | orderId, patch | - | - | setOutsideEdits | - | No | No | No | Yes | No | No |
| `setRowEdit` | `app/orders/page.tsx` | Private | order, patch, trace | - | - | setRowEdits, next.status, next.loadingDate, dirty, current.saving | next.status, next.loadingDate, dirty, current.saving | No | No | No | Yes | No | No |
| `sortSuggestionsAlphabetically` | `app/orders/page.tsx` | Private | items | - | - | - | - | Yes | No | No | Yes | No | No |
| `startAdd` | `app/orders/page.tsx` | Private | - | - | getSeriesSuggestion, getDefaultMarkaFromOrderNumber | setEditingOrderId, setRemovedLineIds, setOriginalLineIds, setExpandedOrderIds, setSelectedSeriesId, createEmptyDraft, setDraft, setComposerBaseline, setHasAttemptedFinalSave, setShowDraftIncompleteConfirm, setShowExitConfirm, setValidationWarning, setPopupCustomerIssues, setMode, ensureFirebaseOrderWriteReady(), previousDraftMarkaDefaultRef.current | ensureFirebaseOrderWriteReady(), previousDraftMarkaDefaultRef.current | No | No | No | Yes | Yes | No |
| `startEdit` | `app/orders/page.tsx` | Private | o | - | getEditablePaymentAgentSplits, getEditablePaymentAgentEvents | setEditingOrderId, setRemovedLineIds, setOriginalLineIds, setExpandedOrderIds, setSelectedSeriesId, applyPaymentAgentDraftState, setDraft, setComposerBaseline, setHasAttemptedFinalSave, setShowDraftIncompleteConfirm, setShowExitConfirm, setValidationWarning, setPopupCustomerIssues, setMode, ensureFirebaseOrderWriteReady(), previousDraftMarkaDefaultRef.current | ensureFirebaseOrderWriteReady(), previousDraftMarkaDefaultRef.current | No | No | No | Yes | Yes | No |
| `summarizeOrderForLog` | `app/orders/page.tsx` | Private | o | - | getResolvedLineCustomerName | - | - | Yes | No | No | Yes | No | No |
| `today` | `app/orders/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `updateLayout` | `app/orders/page.tsx` | Private | - | - | - | setLayout, rect | rect | No | No | No | Yes | No | No |
| `updateLayout` | `app/orders/page.tsx` | Private | - | - | - | setLayout, rect | rect | No | No | No | Yes | No | No |
| `updateLayout` | `app/orders/page.tsx` | Private | - | - | - | setLayout, rect | rect | No | No | No | Yes | No | No |
| `updateOutsideDecimalValue` | `app/orders/page.tsx` | Private | orderId, nextValue | - | - | setOutsideEditValue | - | No | No | No | Yes | No | No |
| `Home` | `app/page.tsx` | Public | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `PaymentAgentsV2Page` | `app/payment-agents-v2/page.tsx` | Public | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | setAgentSaveBusy, agentModalSaveInFlightRef.current, agentModalCreateIdRef.current | agentModalSaveInFlightRef.current, agentModalCreateIdRef.current | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | listPaymentAgentLedger()       .then((loaded) => setLedgerRows((prev) => ({ ...prev, [ALL_LEDGER_ROWS_KEY]: loaded })))       .catch, listPaymentAgentLedger()       .then, listPaymentAgentLedger | setLedgerRows | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | loaded | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | getLineCustomerDisplay | paymentAgentComparisonLoggedRef.current.has(agent.id) | paymentAgentComparisonLoggedRef.current.has(agent.id) | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | getLineCustomerDisplay | paymentAgentComparisonLoggedRef.current.has(agent.id) | paymentAgentComparisonLoggedRef.current.has(agent.id) | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | agent | - | getLineCustomerDisplay | paymentAgentComparisonLoggedRef.current.has(agent.id) | paymentAgentComparisonLoggedRef.current.has(agent.id) | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | getLineCustomerDisplay | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | getLineCustomerDisplay | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | query | query | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | [...sourceOrders]       .map((order) => {         const linkedAgentIds = getOrderPaymentAgentLinkedAgentIds(order);         const splits = getOrderPaymentAgentSplits(order);         return {           order,           linkedAgentIds,           splits,           customer: order.lines.map((line) => getLineCustomerDisplay(line, customers)).filter(Boolean).join(", ") \|\| "-",           totalAmount: orderTotal(order),           searchText: [             order.number \|\| order.orderNumber \|\| "",             order.status \|\| "",             order.wechatId \|\| "",             linkedAgentIds.join(" "),             order.lines.map((line) => line.marka \|\| "").join(" "),             order.lines.map((line) => getLineCustomerDisplay(line, customers)).join(" "),             JSON.stringify(splits),           ].join(" ").toLowerCase(),         };       })       .filter((row) => !query \|\| row.searchText.includes(query))       .sort, getOrderPaymentAgentLinkedAgentIds, getOrderPaymentAgentSplits, getLineCustomerDisplay | query | query | Yes | No | Yes | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | order | - | getOrderPaymentAgentLinkedAgentIds, getOrderPaymentAgentSplits, getLineCustomerDisplay | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | query | query | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | cell | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | paymentAgentsFlowLoggedRef.current | paymentAgentsFlowLoggedRef.current | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | order | - | getOrderPaymentAgentSplits, getOrderPaymentAgentSplitSettlementEntryId | agentKey, activeSettlementEntryIds.has(expectedLedgerId) | agentKey, activeSettlementEntryIds.has(expectedLedgerId) | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | event | - | - | agentKey | agentKey | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | split | - | - | agentKey | agentKey | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | eventsTotal, agentKey | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | split | - | getOrderPaymentAgentSplitSettlementEntryId | activeSettlementEntryIds.has(expectedLedgerId) | activeSettlementEntryIds.has(expectedLedgerId) | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | setPendingRepairRescan, pendingRepairRescan | pendingRepairRescan | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | x | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | o | - | getOrderPaymentAgentLinkedAgentIds | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | row | - | - | setPayAgentId | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | { order, customer, totalAmount, linkedAgentIds, splits } | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | split | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | payBusy | payBusy | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | input | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | applyRepairReport | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | log, index | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | finding | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | setDeleteModalOpen, setDeleteCtx, setDeleteTyped | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `applyRepairReport` | `app/payment-agents/page.tsx` | Private | - | - | listPaymentAgentLedger | setRepairApplyBusy, setRepairReportError, applyTestingPaymentAgentRepair, setRepairApplyResult, setLedgerRows, setPendingRepairRescan, testingRepairApplyEnabled, applyTestingPaymentAgentRepair, window.confirm("Apply testing Payment Agent repair now? This will update saved orders, payment-agent ledger rows, and cache fields in the current testing Firebase business."), repairApplyInFlightRef.current | testingRepairApplyEnabled, applyTestingPaymentAgentRepair, window.confirm("Apply testing Payment Agent repair now? This will update saved orders, payment-agent ledger rows, and cache fields in the current testing Firebase business."), repairApplyInFlightRef.current | No | No | No | Yes | Yes | Yes |
| `buildEmptyPaymentAgentForm` | `app/payment-agents/page.tsx` | Private | - | PaymentAgentForm | - | - | - | Yes | No | No | Yes | Yes | No |
| `buildLedgerTable` | `app/payment-agents/page.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `buildPaymentAgentId` | `app/payment-agents/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `buildRepairReport` | `app/payment-agents/page.tsx` | Private | allLedger | PaymentAgentRepairReport | getOrderPaymentAgentSplits, getOrderPaymentAgentSplitSettlementEntryId | agentKey, activeSettlementEntryIds.has(expectedLedgerId) | agentKey, activeSettlementEntryIds.has(expectedLedgerId) | Yes | No | No | Yes | Yes | Yes |
| `clampCount` | `app/payment-agents/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `clampMoney` | `app/payment-agents/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `clampPercent` | `app/payment-agents/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `confirmDeletePaymentAgent` | `app/payment-agents/page.tsx` | Private | - | - | - | deletePaymentAgent, setDeleteModalOpen, setDeleteCtx, setDeleteTyped, deleteCtx | deleteCtx | No | No | No | Yes | Yes | No |
| `exportLedgerStatement` | `app/payment-agents/page.tsx` | Private | - | - | - | active | active | Yes | Yes | No | Yes | Yes | Yes |
| `exportVisible` | `app/payment-agents/page.tsx` | Private | - | - | - | anchor.href, anchor.download | anchor.href, anchor.download | No | No | Yes | Yes | Yes | No |
| `formatPercent` | `app/payment-agents/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `handleLedgerPayment` | `app/payment-agents/page.tsx` | Private | agentId, input | - | - | recordPaymentToAgent | - | No | No | No | Yes | Yes | No |
| `handleLedgerPaymentDelete` | `app/payment-agents/page.tsx` | Private | entryId | - | - | deletePaymentAgentLedgerEntry | - | No | No | No | Yes | Yes | Yes |
| `loadAllLedgerRows` | `app/payment-agents/page.tsx` | Private | - | - | listPaymentAgentLedger | setLedgerRows | - | No | No | No | Yes | Yes | Yes |
| `openCreatePaymentAgentModal` | `app/payment-agents/page.tsx` | Private | - | - | - | setAgentSaveBusy, setForm, setOpen, agentModalSaveInFlightRef.current, agentModalCreateIdRef.current | agentModalSaveInFlightRef.current, agentModalCreateIdRef.current | No | No | No | Yes | Yes | No |
| `openRepairReport` | `app/payment-agents/page.tsx` | Private | - | - | - | setRepairReportOpen | - | No | No | No | Yes | Yes | No |
| `PaymentAgentsPage` | `app/payment-agents/page.tsx` | Public | - | - | listPaymentAgentLedger()       .then((loaded) => setLedgerRows((prev) => ({ ...prev, [ALL_LEDGER_ROWS_KEY]: loaded })))       .catch, listPaymentAgentLedger()       .then, listPaymentAgentLedger, getLineCustomerDisplay, [...sourceOrders]       .map((order) => {         const linkedAgentIds = getOrderPaymentAgentLinkedAgentIds(order);         const splits = getOrderPaymentAgentSplits(order);         return {           order,           linkedAgentIds,           splits,           customer: order.lines.map((line) => getLineCustomerDisplay(line, customers)).filter(Boolean).join(", ") \|\| "-",           totalAmount: orderTotal(order),           searchText: [             order.number \|\| order.orderNumber \|\| "",             order.status \|\| "",             order.wechatId \|\| "",             linkedAgentIds.join(" "),             order.lines.map((line) => line.marka \|\| "").join(" "),             order.lines.map((line) => getLineCustomerDisplay(line, customers)).join(" "),             JSON.stringify(splits),           ].join(" ").toLowerCase(),         };       })       .filter((row) => !query \|\| row.searchText.includes(query))       .sort, getOrderPaymentAgentLinkedAgentIds, getOrderPaymentAgentSplits, getOrderPaymentAgentSplitSettlementEntryId, loadAllLedgerRows, getOrderPaymentAgentLinkedAgentIds(o).includes | setAgentSaveBusy, setOpen, setForm, setPayBusy, setPayAgentId, setPayAmount, setPayDate, setPayMethod, setPayNote, setLedgerRows, setCurrentPage, recordPaymentToAgent, setLedgerAgent, setLedgerErrors, setRepairReportBusy, setRepairReportError, setRepairReport, setRepairReportOpen, setRepairApplyBusy, applyTestingPaymentAgentRepair | agentModalSaveInFlightRef.current, agentModalCreateIdRef.current, paySubmitInFlightRef.current, paySubmitKeyRef.current, paymentAgentComparisonLoggedRef.current.has(agent.id), query, anchor.href, anchor.download, paymentAgentsFlowLoggedRef.current, active, payAgentId, (amount > 0), ledgerRows[ALL_LEDGER_ROWS_KEY], agentKey, activeSettlementEntryIds.has(expectedLedgerId), testingRepairApplyEnabled, applyTestingPaymentAgentRepair, window.confirm("Apply testing Payment Agent repair now? This will update saved orders, payment-agent ledger rows, and cache fields in the current testing Firebase business."), repairApplyInFlightRef.current, pendingRepairRescan | No | Yes | Yes | Yes | Yes | Yes |
| `refreshPaymentAgentFinanceView` | `app/payment-agents/page.tsx` | Private | - | - | listPaymentAgentLedger | setLedgerRows | - | No | No | No | Yes | Yes | Yes |
| `removePaymentAgent` | `app/payment-agents/page.tsx` | Private | agent, currentDue, currentCredit, totalOrders | - | getOrderPaymentAgentLinkedAgentIds(o).includes, getOrderPaymentAgentLinkedAgentIds, listPaymentAgentLedger | setDeleteTyped, setDeleteCtx, setDeleteModalOpen, ledgerHistoryCount | ledgerHistoryCount | No | No | No | Yes | Yes | Yes |
| `resetPaymentAgentModal` | `app/payment-agents/page.tsx` | Private | - | - | - | setAgentSaveBusy, setOpen, setForm, agentModalSaveInFlightRef.current, agentModalCreateIdRef.current | agentModalSaveInFlightRef.current, agentModalCreateIdRef.current | No | No | No | Yes | Yes | No |
| `resetStandalonePaymentModal` | `app/payment-agents/page.tsx` | Private | - | - | - | setPayBusy, setPayAgentId, setPayAmount, setPayDate, setPayMethod, setPayNote, paySubmitInFlightRef.current, paySubmitKeyRef.current | paySubmitInFlightRef.current, paySubmitKeyRef.current | No | No | No | Yes | Yes | No |
| `runRepairReportScan` | `app/payment-agents/page.tsx` | Private | - | - | loadAllLedgerRows | setRepairReportBusy, setRepairReportError, setRepairReport | - | No | No | No | Yes | Yes | Yes |
| `save` | `app/payment-agents/page.tsx` | Private | - | - | - | setAgentSaveBusy, upsertPaymentAgent, form.name.trim(), agentModalSaveInFlightRef.current, form.id, agentModalCreateIdRef.current | form.name.trim(), agentModalSaveInFlightRef.current, form.id, agentModalCreateIdRef.current | No | No | No | Yes | Yes | No |
| `startEdit` | `app/payment-agents/page.tsx` | Private | agent | - | - | setAgentSaveBusy, setForm, setOpen, agentModalSaveInFlightRef.current, agentModalCreateIdRef.current | agentModalSaveInFlightRef.current, agentModalCreateIdRef.current | No | No | No | Yes | Yes | No |
| `submitPayment` | `app/payment-agents/page.tsx` | Private | - | - | listPaymentAgentLedger | setPayBusy, recordPaymentToAgent, setLedgerRows, payAgentId, (amount > 0), paySubmitInFlightRef.current, paySubmitKeyRef.current | payAgentId, (amount > 0), paySubmitInFlightRef.current, paySubmitKeyRef.current | No | No | No | Yes | Yes | Yes |
| `toggleLedger` | `app/payment-agents/page.tsx` | Private | agentId | - | listPaymentAgentLedger | setLedgerAgent, setLedgerRows, setLedgerErrors, ledgerRows[ALL_LEDGER_ROWS_KEY] | ledgerRows[ALL_LEDGER_ROWS_KEY] | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | product | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | value, currentIndex | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | _, currentIndex | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | image, index | - | - | setImageAt, setPreviewImage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | nextUrl | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | src | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | saveDiscovery | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | product | - | - | setPreviewImage, setPendingDelete | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | src, index | - | - | setPreviewImage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | setPendingDelete, deleteBusy | deleteBusy | No | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/product-discovery/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `addImageSlot` | `app/product-discovery/page.tsx` | Private | - | - | - | setForm | - | No | No | No | Yes | No | No |
| `confirmDelete` | `app/product-discovery/page.tsx` | Private | - | - | - | setDeleteBusy, archiveProduct, setPendingDelete, pendingDelete | pendingDelete | No | No | No | Yes | No | No |
| `emptyForm` | `app/product-discovery/page.tsx` | Private | - | DiscoveryForm | - | - | - | Yes | No | No | Yes | No | No |
| `formFromProduct` | `app/product-discovery/page.tsx` | Private | product | DiscoveryForm | - | - | - | Yes | No | No | Yes | No | No |
| `makeDiscoveryCode` | `app/product-discovery/page.tsx` | Private | name, existingCode | - | - | 6 | 6 | Yes | No | No | Yes | No | No |
| `ProductDiscoveryPage` | `app/product-discovery/page.tsx` | Public | - | - | - | setCurrentPage, setForm, setSaving, upsertProduct, setDeleteBusy, archiveProduct, setPendingDelete, setImageAt, setPreviewImage, saveDiscovery, trimmedName, pendingDelete, isLoading, deleteBusy | trimmedName, pendingDelete, isLoading, deleteBusy | No | No | No | Yes | No | No |
| `removeImageSlot` | `app/product-discovery/page.tsx` | Private | index | - | - | setForm | - | No | No | No | Yes | No | No |
| `resetForm` | `app/product-discovery/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `saveDiscovery` | `app/product-discovery/page.tsx` | Private | - | - | - | setSaving, upsertProduct, setCurrentPage, trimmedName | trimmedName | No | No | No | Yes | No | No |
| `setImageAt` | `app/product-discovery/page.tsx` | Private | index, nextValue | - | - | setForm | - | No | No | No | Yes | No | No |
| `startEdit` | `app/product-discovery/page.tsx` | Private | product | - | - | setForm | - | No | No | No | Yes | No | No |
| `toNumber` | `app/product-discovery/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | x | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | r | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | p | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | r | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | r | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s, r | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | r | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | r | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s, r | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | getOrderPaymentAgentDisplay, getLineCustomerDisplay | (status === "all" \|\| row.product.status === status), (category === "all" \|\| row.product.category === category), qValue | (status === "all" \|\| row.product.status === status), (category === "all" \|\| row.product.category === category), qValue | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | getOrderPaymentAgentDisplay, getLineCustomerDisplay | (status === "all" \|\| row.product.status === status), (category === "all" \|\| row.product.category === category), qValue | (status === "all" \|\| row.product.status === status), (category === "all" \|\| row.product.category === category), qValue | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/products/page.tsx` | Private | p | - | getOrderPaymentAgentDisplay, getLineCustomerDisplay | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/products/page.tsx` | Private | value | value is string | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | value | value is string | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | value | value is string | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | row | - | - | (status === "all" \|\| row.product.status === status), (category === "all" \|\| row.product.category === category), qValue | (status === "all" \|\| row.product.status === status), (category === "all" \|\| row.product.category === category), qValue | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | productsFlowLoggedRef.current | productsFlowLoggedRef.current | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | p | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | setSaving, productSaveInFlightRef.current | productSaveInFlightRef.current | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | c | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | row | - | - | setPreviewImage, setPendingDeleteProduct | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | setPendingDeleteProduct, deleteBusy | deleteBusy | No | No | No | Yes | No | No |
| `<anonymous>` | `app/products/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `matchesLine` | `app/products/page.tsx` | Private | orderId, line | - | - | - | - | Yes | No | No | Yes | No | No |
| `openAdd` | `app/products/page.tsx` | Private | - | - | - | setForm, setFile, setSaving, setOpen, productSaveInFlightRef.current | productSaveInFlightRef.current | No | No | No | Yes | No | No |
| `ProductsPage` | `app/products/page.tsx` | Public | - | - | getProductStats(products, orders).map, getProductStats, getOrderPaymentAgentDisplay, getLineCustomerDisplay | setCurrentPage, setForm, setFile, setSaving, setOpen, upsertProduct, setDeleteBusy, setPendingDeleteProduct, setQ, setCategory, setStatus, setPreviewImage, (status === "all" \|\| row.product.status === status), (category === "all" \|\| row.product.category === category), qValue, productsFlowLoggedRef.current, productSaveInFlightRef.current, form.name.trim(), (form.productCode \|\| form.sku).trim(), form.status | (status === "all" \|\| row.product.status === status), (category === "all" \|\| row.product.category === category), qValue, productsFlowLoggedRef.current, productSaveInFlightRef.current, form.name.trim(), (form.productCode \|\| form.sku).trim(), form.status, photo, pendingDeleteProduct, deleteBusy | No | Yes | No | Yes | Yes | No |
| `removeProduct` | `app/products/page.tsx` | Private | - | - | - | setDeleteBusy, setPendingDeleteProduct, pendingDeleteProduct | pendingDeleteProduct | No | No | No | Yes | No | No |
| `save` | `app/products/page.tsx` | Private | - | - | - | setSaving, upsertProduct, setOpen, form.name.trim(), (form.productCode \|\| form.sku).trim(), form.status, productSaveInFlightRef.current, photo | form.name.trim(), (form.productCode \|\| form.sku).trim(), form.status, productSaveInFlightRef.current, photo | No | Yes | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | - | - | query.trim().toLowerCase, query.trim | normalized | normalized | Yes | No | Yes | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | entry | - | - | normalized | normalized | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | entry | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/recycle-bin/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `load` | `app/recycle-bin/page.tsx` | Private | - | - | - | setLoading, setEntries | - | No | No | No | Yes | No | No |
| `RecycleBinPage` | `app/recycle-bin/page.tsx` | Public | - | - | query.trim().toLowerCase, query.trim | setLoading, setEntries, setCurrentPage, setQuery, normalized | normalized | No | No | Yes | Yes | No | No |
| `restore` | `app/recycle-bin/page.tsx` | Private | entry | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/settings/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/settings/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/settings/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/settings/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/settings/page.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/settings/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `SettingsPage` | `app/settings/page.tsx` | Public | - | - | getAppAccessSessionKey | setBusy, setError, setSuccess, createAppAccessSalt, saveAppAccessPassword, window.sessionStorage.setItem, setForm, user | user | No | No | No | Yes | No | No |
| `submit` | `app/settings/page.tsx` | Private | - | - | getAppAccessSessionKey | setBusy, setError, setSuccess, createAppAccessSalt, saveAppAccessPassword, window.sessionStorage.setItem, setForm | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | query.toLowerCase().trim, query.toLowerCase | - | - | Yes | No | Yes | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | g | - | query.toLowerCase().trim, query.toLowerCase | - | - | Yes | No | Yes | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | query.toLowerCase().trim, query.toLowerCase | - | - | Yes | No | Yes | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | g | - | query.toLowerCase().trim, query.toLowerCase | - | - | Yes | No | Yes | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | setCurrentPage, setExpanded | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | setCurrentPage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | suppliersFlowLoggedRef.current | suppliersFlowLoggedRef.current | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | g | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | g | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | s, g | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | s, g | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | s, g | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | g | - | - | setExpanded | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | o | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | l | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | s, g | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | s, g | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | s, g | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | g | - | - | setExpanded | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `app/suppliers/page.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `explainDerivedDelete` | `app/suppliers/page.tsx` | Private | relatedCount, sampleOrderNumbers | - | - | - | - | Yes | No | No | Yes | No | No |
| `SuppliersPage` | `app/suppliers/page.tsx` | Public | - | - | getWechatSupplierGroups, getUniqueSupplierGroups, query.toLowerCase().trim, query.toLowerCase | setCurrentPage, setExpanded, setTab, setQuery, suppliersFlowLoggedRef.current | suppliersFlowLoggedRef.current | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | - | - | window.localStorage.getItem | dismissedVersionRef.current | dismissedVersionRef.current | No | No | No | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | - | - | - | setChecking, setPendingUpdate, response.ok, nextManifest?.version | response.ok, nextManifest?.version | No | Yes | No | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | - | - | - | - | - | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | - | - | - | - | - | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | section | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | item | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | - | - | - | window.localStorage.setItem, setPendingUpdate, dismissedVersionRef.current | dismissedVersionRef.current | No | No | No | Yes | No | No |
| `<anonymous>` | `components/app/AppUpdateNotifier.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `AppUpdateNotifier` | `components/app/AppUpdateNotifier.tsx` | Public | { initialManifest } | - | window.localStorage.getItem | setChecking, setPendingUpdate, window.localStorage.setItem, dismissedVersionRef.current, response.ok, nextManifest?.version, pendingUpdate | dismissedVersionRef.current, response.ok, nextManifest?.version, pendingUpdate | No | Yes | Yes | Yes | No | No |
| `onVisibilityChange` | `components/app/AppUpdateNotifier.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/auth/AppAuthShell.tsx` | Private | - | - | window.localStorage.getItem | setSidebarCollapsed | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/auth/AppAuthShell.tsx` | Private | - | - | - | window.localStorage.setItem | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/auth/AppAuthShell.tsx` | Private | - | - | - | setPendingDashboardHide, setDashboardVisible, event.ctrlKey, event.altKey, current | event.ctrlKey, event.altKey, current | No | No | No | Yes | No | No |
| `<anonymous>` | `components/auth/AppAuthShell.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/auth/AppAuthShell.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/auth/AppAuthShell.tsx` | Private | - | - | - | setDashboardVisible, setPendingDashboardHide, pendingDashboardHide | pendingDashboardHide | No | No | No | Yes | No | No |
| `<anonymous>` | `components/auth/AppAuthShell.tsx` | Private | - | - | - | current | current | No | No | No | Yes | No | No |
| `<anonymous>` | `components/auth/AppAuthShell.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/auth/AppAuthShell.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `AppAuthShell` | `components/auth/AppAuthShell.tsx` | Public | { children } | - | window.localStorage.getItem | setSidebarCollapsed, window.localStorage.setItem, setPendingDashboardHide, setDashboardVisible, event.ctrlKey, event.altKey, current, pendingDashboardHide | event.ctrlKey, event.altKey, current, pendingDashboardHide | No | No | No | Yes | No | No |
| `handleDashboardShortcut` | `components/auth/AppAuthShell.tsx` | Private | event | - | - | setPendingDashboardHide, setDashboardVisible, event.ctrlKey, event.altKey, current | event.ctrlKey, event.altKey, current | No | No | No | Yes | No | No |
| `onToggleSidebar` | `components/auth/AppAuthShell.tsx` | Private | - | - | - | current | current | No | No | No | Yes | No | No |
| `DashboardVisibilityProvider` | `components/auth/DashboardVisibilityContext.tsx` | Public | {   value,   children, } | - | - | - | - | No | No | No | Yes | No | No |
| `useDashboardVisibility` | `components/auth/DashboardVisibilityContext.tsx` | Public | - | - | - | context | context | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | - | - | - | setIncludeCustomerRate, setDraftRows, open | open | No | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | row, index | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | event | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | row, index | - | getCloudinaryOptimizedUrl | setDraftRows | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | event | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | entry, entryIndex | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `LoadingDatePdfReviewModal` | `components/dashboard/LoadingDatePdfReviewModal.tsx` | Public | {   open,   loadingDateLabel,   orderNumbers,   rows,   busy = false,   onClose,   onSaveChanges,   onGenerate, } | - | getCloudinaryOptimizedUrl | setIncludeCustomerRate, setDraftRows, open, hasChanges | open, hasChanges | No | No | No | Yes | No | No |
| `<anonymous>` | `components/DebugAppLoaded.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `DebugAppLoaded` | `components/DebugAppLoaded.tsx` | Public | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | - | - | - | setViewMonth, open | open | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | - | - | - | index, day | index, day | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | - | - | - | setOpen, rootRef.current?.contains(e.target as Node) | rootRef.current?.contains(e.target as Node) | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | - | - | - | - | - | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | - | - | - | setOpen, v | v | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | v | - | - | v | v | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | event | - | - | setViewMonth | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | event | - | - | setViewMonth | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | day | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | day, index | - | - | day, isSelected | day, isSelected | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | event | - | - | setOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/LoadingDateControl.tsx` | Private | event | - | - | setViewMonth | - | No | No | No | Yes | No | No |
| `close` | `components/orders/LoadingDateControl.tsx` | Private | e | - | - | setOpen, rootRef.current?.contains(e.target as Node) | rootRef.current?.contains(e.target as Node) | No | No | No | Yes | No | No |
| `handleSelectDate` | `components/orders/LoadingDateControl.tsx` | Private | day | - | - | setOpen | - | No | No | No | Yes | No | No |
| `LoadingDateControl` | `components/orders/LoadingDateControl.tsx` | Public | { value, onChange, disabled = false, debugOrderId, compact = false, buttonClassName, portalWidth = 260 } | - | - | setViewMonth, setOpen, open, index, day, rootRef.current?.contains(e.target as Node), v, disabled, isSelected | open, index, day, rootRef.current?.contains(e.target as Node), v, disabled, isSelected | No | No | Yes | Yes | No | No |
| `onEsc` | `components/orders/LoadingDateControl.tsx` | Private | e | - | - | setOpen | - | No | No | No | Yes | No | No |
| `parseIsoDate` | `components/orders/LoadingDateControl.tsx` | Private | iso | - | - | iso | iso | Yes | No | No | Yes | No | No |
| `sameDay` | `components/orders/LoadingDateControl.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `toIsoDate` | `components/orders/LoadingDateControl.tsx` | Private | date | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderFooter.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrderFooter.tsx` | Private | sum, event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderFooter.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderFooter.tsx` | Private | - | - | - | setShippingInput | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderFooter.tsx` | Private | event | - | - | setShippingInput | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderFooter.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderFooter.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderFooter.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `fmtFinal` | `components/orders/OrderFooter.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `Metric` | `components/orders/OrderFooter.tsx` | Private | {   label,   value,   tone = "default",   zeroDanger = false, } | - | - | - | - | No | No | No | Yes | No | No |
| `OrderFooter` | `components/orders/OrderFooter.tsx` | Public | {   lineTotal,   shippingPrice,   total,   notes = "",   onCancel,   showCancel = true,   onSaveDraft,   onSaveOrder,   saveOrderLabel = "Save Order",   saveDraftLabel = "Save as Draft",   disableSaveOrder = false,   disableSaveDraft = false,   paymentAgents,   availableCreditByAgentId,   paymentAgentSplits,   paymentAgentEvents,   onPaymentAgentEventsChange,   onPaymentAgentEventManualAmountEdit,   onViewDetails,   onShippingPriceChange,   onNotesChange, } | - | - | setShippingInput | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | line, index | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | q | q | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | p | - | - | q | q | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | q | q | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | entry | - | - | q | q | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | l | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | setPaymentQuery | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | setPaymentOpen | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | e | - | - | setPaymentQuery, setPaymentOpen, setDraft | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | e | - | - | setPaymentQuery, setPaymentOpen, setDraft | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | p | - | - | setPaymentQuery, setPaymentOpen, setDraft | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | e | - | - | setPaymentQuery, setPaymentOpen, setDraft | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | setWechatOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | e | - | - | setWechatOpen, setDraft | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | w | - | - | setWechatOpen, setDraft | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | e | - | - | setWechatOpen, setDraft | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | d | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | l | - | - | setDraggingLineId | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | patch | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `addLine` | `components/orders/OrderForm.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `moveLine` | `components/orders/OrderForm.tsx` | Private | fromId, toId | - | - | setDraft, fromId, toId | fromId, toId | No | No | No | Yes | No | No |
| `newLine` | `components/orders/OrderForm.tsx` | Public | defaultMarka | OrderLine | - | - | - | Yes | No | No | Yes | No | No |
| `normalizeLineOrder` | `components/orders/OrderForm.tsx` | Private | lines | - | - | - | - | Yes | No | No | Yes | No | No |
| `OrderForm` | `components/orders/OrderForm.tsx` | Public | { draft, setDraft, onUploadingChange, onRemoveLine, wechatSuggestions = [], customerSuggestions = [], customers = [], paymentAgents = [], showOrderInfo = true, onPreviewImage, onCustomerValidityChange, defaultMarka = "" } | - | - | setDraft, setPaymentQuery, setPaymentOpen, setWechatOpen, setDraggingLineId, q, fromId, toId | q, fromId, toId | No | No | No | Yes | Yes | No |
| `paymentLabel` | `components/orders/OrderForm.tsx` | Private | p | - | - | - | - | Yes | No | No | Yes | No | No |
| `updateLine` | `components/orders/OrderForm.tsx` | Private | id, patch | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | normalizedCustomerInput | normalizedCustomerInput | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | name | - | - | normalizedCustomerInput | normalizedCustomerInput | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | setTotalCtnsInput | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | setPcsPerCtnInput | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | setRateInput | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | setCustomerInput, customerOpen | customerOpen | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | onCustomerValidityChange, trimmed | onCustomerValidityChange, trimmed | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | event | - | - | event.dataTransfer.effectAllowed | event.dataTransfer.effectAllowed | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | url | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | url | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | setCustomerOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | - | - | - | setCustomerOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | setCustomerInput, setCustomerOpen, applyTypedCustomerToLine, nextValue.trim() | nextValue.trim() | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | name | - | - | applyCustomerSelection | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLineRow.tsx` | Private | e | - | - | applyCustomerSelection | - | No | No | No | Yes | No | No |
| `applyCustomerSelection` | `components/orders/OrderLineRow.tsx` | Private | name | - | - | applyTypedCustomerToLine, setCustomerInput, setCustomerOpen | - | No | No | No | Yes | No | No |
| `handleDecimalInput` | `components/orders/OrderLineRow.tsx` | Private | nextValue, commit, setValue | - | - | setValue | - | No | No | No | Yes | No | No |
| `normalizeDecimalInput` | `components/orders/OrderLineRow.tsx` | Private | value, setValue | - | - | setValue | - | No | No | No | Yes | No | No |
| `OrderLineRow` | `components/orders/OrderLineRow.tsx` | Public | { line, onChange, onRemove, onUploadingChange, customerSuggestions = [], customers = [], onPreviewImage, onCustomerValidityChange, isDragging = false, onDragStart, onDragEnd, onDragEnter } | - | getLineDetailsParts, findCustomerByTypedName | setTotalCtnsInput, setPcsPerCtnInput, setRateInput, setCustomerInput, setValue, applyTypedCustomerToLine, setCustomerOpen, applyCustomerSelection, normalizedCustomerInput, customerOpen, onCustomerValidityChange, trimmed, event.dataTransfer.effectAllowed, nextValue.trim() | normalizedCustomerInput, customerOpen, onCustomerValidityChange, trimmed, event.dataTransfer.effectAllowed, nextValue.trim() | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | line | - | getLineDimensionPhoto | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | part | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | setJpgState | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | resolve | - | - | reader.onloadend, reader.onerror | reader.onloadend, reader.onerror | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | property | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | cloneImage, index | - | - | rawSrc | rawSrc | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | sourceElement, index | - | - | cloneElement | cloneElement | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | node | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | resolve, reject | - | - | image.onload, image.onerror, image.src | image.onload, image.onerror, image.src | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | resolve | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | line | - | getLineProductPhoto, getLineDimensionPhoto, getVisibleDetails, getCloudinaryOptimizedUrl | setPreviewImage | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | detail, index | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `buildLineCopyText` | `components/orders/OrderLinesDetailModal.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `copyComputedStyles` | `components/orders/OrderLinesDetailModal.tsx` | Private | source, target | - | - | - | - | No | No | No | Yes | No | No |
| `copyText` | `components/orders/OrderLinesDetailModal.tsx` | Private | text, key | - | - | setCopiedKey | - | No | No | No | Yes | No | No |
| `copyViewAsJpg` | `components/orders/OrderLinesDetailModal.tsx` | Private | - | - | - | setJpgState, source, blob, canWriteClipboardImage | source, blob, canWriteClipboardImage | No | No | No | Yes | No | No |
| `formatFinalAmount` | `components/orders/OrderLinesDetailModal.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `formatRateAmount` | `components/orders/OrderLinesDetailModal.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `getLineDimensionPhoto` | `components/orders/OrderLinesDetailModal.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `getLineProductPhoto` | `components/orders/OrderLinesDetailModal.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `getVisibleDetails` | `components/orders/OrderLinesDetailModal.tsx` | Private | line | - | getLineDetailsParts | - | - | Yes | No | No | Yes | No | No |
| `imageUrlToDataUrl` | `components/orders/OrderLinesDetailModal.tsx` | Private | url | Promise<string \| null> | - | url, response.ok, reader.onloadend, reader.onerror | url, response.ok, reader.onloadend, reader.onerror | No | Yes | No | Yes | No | No |
| `OrderLinesDetailModal` | `components/orders/OrderLinesDetailModal.tsx` | Public | {   order,   isOpen,   onClose,   paymentAgents = [],   paymentAgentSplits = [],   paymentAgentEvents = [],   onPaymentAgentEventsChange,   onPaymentAgentEventManualAmountEdit, } | - | getLineDimensionPhoto, getLineDetailsParts, source.querySelectorAll, clone.querySelectorAll, clone.querySelectorAll(`[${EXPORT_HIDDEN_ATTR}="true"]`).forEach, getLineProductPhoto, getVisibleDetails, getCloudinaryOptimizedUrl | setCopiedKey, setJpgState, setPreviewImage, isOpen, order, url, response.ok, reader.onloadend, reader.onerror, rawSrc, cloneElement, clone.style.margin, clone.style.width, clone.style.maxWidth, clone.style.background, clone.style.boxSizing, image.onload, image.onerror, image.src, canvas.width | isOpen, order, url, response.ok, reader.onloadend, reader.onerror, rawSrc, cloneElement, clone.style.margin, clone.style.width, clone.style.maxWidth, clone.style.background, clone.style.boxSizing, image.onload, image.onerror, image.src, canvas.width, canvas.height, canvas.style.width, canvas.style.height | No | Yes | Yes | Yes | No | No |
| `prepareCloneImages` | `components/orders/OrderLinesDetailModal.tsx` | Private | source, clone | - | source.querySelectorAll, clone.querySelectorAll | rawSrc | rawSrc | Yes | No | Yes | Yes | No | No |
| `prepareExportClone` | `components/orders/OrderLinesDetailModal.tsx` | Private | source | - | source.querySelectorAll, clone.querySelectorAll, clone.querySelectorAll(`[${EXPORT_HIDDEN_ATTR}="true"]`).forEach | cloneElement, clone.style.margin, clone.style.width, clone.style.maxWidth, clone.style.background, clone.style.boxSizing | cloneElement, clone.style.margin, clone.style.width, clone.style.maxWidth, clone.style.background, clone.style.boxSizing | Yes | No | Yes | Yes | No | No |
| `renderExportNodeToCanvas` | `components/orders/OrderLinesDetailModal.tsx` | Private | source | - | - | image.onload, image.onerror, image.src, canvas.width, canvas.height, canvas.style.width, canvas.style.height, ctx, ctx.imageSmoothingEnabled, ctx.imageSmoothingQuality, ctx.fillStyle | image.onload, image.onerror, image.src, canvas.width, canvas.height, canvas.style.width, canvas.style.height, ctx, ctx.imageSmoothingEnabled, ctx.imageSmoothingQuality, ctx.fillStyle | No | No | Yes | Yes | No | No |
| `scheduleJpgStateReset` | `components/orders/OrderLinesDetailModal.tsx` | Private | delayMs | - | - | setJpgState | - | No | No | No | Yes | No | No |
| `TwoLineHeader` | `components/orders/OrderLinesDetailModal.tsx` | Private | { zh, en } | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrdersSidebar.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrdersSidebar.tsx` | Private | order | - | getOrderSupplierNames, getOrderCustomerNames, getOrderPaymentAgentName | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/OrdersSidebar.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `getOrderCustomerNames` | `components/orders/OrdersSidebar.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `getOrderPaymentAgentName` | `components/orders/OrdersSidebar.tsx` | Private | order | - | getOrderPaymentAgentDisplay | - | - | Yes | No | No | Yes | Yes | No |
| `getOrderSupplierNames` | `components/orders/OrdersSidebar.tsx` | Private | order | - | - | - | - | Yes | No | No | Yes | No | No |
| `OrdersSidebar` | `components/orders/OrdersSidebar.tsx` | Public | - | - | getLineCustomerDisplay, getOrderPaymentAgentDisplay, getOrderSupplierNames, getOrderCustomerNames, getOrderPaymentAgentName | - | - | No | No | No | Yes | Yes | No |
| `resolveCustomerName` | `components/orders/OrdersSidebar.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `resolveSupplierName` | `components/orders/OrdersSidebar.tsx` | Private | line | - | - | - | - | Yes | No | No | Yes | No | No |
| `summarize` | `components/orders/OrdersSidebar.tsx` | Private | namesInput | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderStatusControl.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderStatusControl.tsx` | Private | s | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderStatusControl.tsx` | Private | - | - | - | setOpen, rootRef.current?.contains(event.target as Node) | rootRef.current?.contains(event.target as Node) | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/orders/OrderStatusControl.tsx` | Private | - | - | - | - | - | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/orders/OrderStatusControl.tsx` | Private | - | - | - | v | v | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderStatusControl.tsx` | Private | v | - | - | v | v | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderStatusControl.tsx` | Private | option | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderStatusControl.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `handleSelectStatus` | `components/orders/OrderStatusControl.tsx` | Private | status | - | - | setOpen | - | No | No | No | Yes | No | No |
| `onDocClick` | `components/orders/OrderStatusControl.tsx` | Private | event | - | - | setOpen, rootRef.current?.contains(event.target as Node) | rootRef.current?.contains(event.target as Node) | No | No | No | Yes | No | No |
| `onEsc` | `components/orders/OrderStatusControl.tsx` | Private | event | - | - | setOpen | - | No | No | No | Yes | No | No |
| `OrderStatusControl` | `components/orders/OrderStatusControl.tsx` | Public | { value, onChange, disabled = false, debugOrderId, options, compact = false, neutral = false, buttonClassName, portalWidth = 176, showDot = false } | - | - | setOpen, rootRef.current?.contains(event.target as Node), v, disabled | rootRef.current?.contains(event.target as Node), v, disabled | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | setPickerOpen, pickerRef.current.contains(e.target as Node) | pickerRef.current.contains(e.target as Node) | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | - | - | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | o | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | e | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | v | v | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | v | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | o | - | - | setPickerOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | setPickerOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | v | v | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | v | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | f | - | - | setFilterOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | v | v | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | v | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | f | - | - | setSortOpen | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | { v, I } | - | - | setView | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `handleAddOrder` | `components/orders/OrderToolbar.tsx` | Private | - | - | - | upsertOrder | - | No | No | No | Yes | No | No |
| `onClick` | `components/orders/OrderToolbar.tsx` | Private | e | - | - | setPickerOpen, pickerRef.current.contains(e.target as Node) | pickerRef.current.contains(e.target as Node) | No | No | No | Yes | No | No |
| `OrderToolbar` | `components/orders/OrderToolbar.tsx` | Public | {   query,   setQuery,   view,   setView, } | - | - | setPickerOpen, upsertOrder, setQuery, setFilterOpen, setSortOpen, setView, pickerRef.current.contains(e.target as Node), v | pickerRef.current.contains(e.target as Node), v | No | No | Yes | Yes | No | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | agent | - | - | normalizedQuery | normalizedQuery | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | left, right | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | agent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | agent | - | getSplitLabel | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | setLayout, open, rect | open, rect | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | agent | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | event | - | - | setShowAllAgents | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | agent | - | - | setShowAllAgents | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | event | - | - | setShowAllAgents | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | getSplitLabel | setQueries, next[split.id], changed, splits.some((split) => split.id === id) | next[split.id], changed, splits.some((split) => split.id === id) | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | current | - | getSplitLabel | next[split.id], changed, splits.some((split) => split.id === id) | next[split.id], changed, splits.some((split) => split.id === id) | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | id | - | - | splits.some((split) => split.id === id), changed | splits.some((split) => split.id === id), changed | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | getSplitLabel | next[split.id] | next[split.id] | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | split, index | - | getSplitLabel | setOpenRowId, setQueries | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | getSplitLabel | setOpenRowId, setQueries | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | current | - | getSplitLabel | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | value | - | - | setQueries | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | agent | - | - | setOpenRowId, setQueries | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | setQueries, setOpenRowId | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | setOpenRowId | - | No | No | No | Yes | Yes | No |
| `getSplitLabel` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `normalizeValue` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `PaymentAgentHeaderPicker` | `components/orders/PaymentAgentHeaderPicker.tsx` | Public | {   splits,   events: _events,   paymentAgents,   availableCreditByAgentId,   onChange,   onAdd,   onRemove, } | - | getSplitLabel | setQueries, setOpenRowId, next[split.id], changed, splits.some((split) => split.id === id) | next[split.id], changed, splits.some((split) => split.id === id) | No | No | No | Yes | Yes | No |
| `PaymentAgentPickerRow` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | {   split,   index,   totalSplits,   paymentAgents,   availableCreditByAgentId,   query,   duplicateKeys,   onQueryChange,   onSelect,   onClear,   onRemove,   onOpen,   onClose,   open, } | - | getSplitLabel | setLayout, createPortal, setShowAllAgents, normalizedQuery, open, rect | normalizedQuery, open, rect | No | No | No | Yes | Yes | No |
| `updateLayout` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | - | - | - | setLayout, rect | rect | No | No | No | Yes | Yes | No |
| `updateSplit` | `components/orders/PaymentAgentHeaderPicker.tsx` | Private | splitId, updater | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSettlementSummary.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/orders/PaymentAgentSettlementSummary.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `fmt` | `components/orders/PaymentAgentSettlementSummary.tsx` | Private | v | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `PaymentAgentSettlementSummary` | `components/orders/PaymentAgentSettlementSummary.tsx` | Public | { paymentAgent, settlement, paidNow, onPaidNowChange } | - | - | paymentAgent | paymentAgent | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | - | - | getSplitLabel | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | split | - | getSplitLabel | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | - | - | - | (!(event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim())), (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim()) | (!(event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim())), (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim()) | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | event | - | - | (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim()) | (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim()) | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | - | - | getSplitLabel, getEventLabel | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | split, index | - | getSplitLabel, getEventLabel | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | candidate | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | candidate | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | candidate | - | getSplitLabel | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | event | - | getEventLabel | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | sum, event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | { split, agent, label, index, agentEvents } | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | sum, event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | event, eventIndex | - | - | - | - | No | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | changeEvent | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `addEventForSplit` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `buildEventFromSplit` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | split | PaymentAgentPaymentEvent | - | - | - | Yes | No | No | Yes | Yes | No |
| `fmt` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `getEventLabel` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `getSplitLabel` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | split | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `normalizeValue` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | value | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `PaymentAgentSplitsEditor` | `components/orders/PaymentAgentSplitsEditor.tsx` | Public | {   splits,   events,   paymentAgents,   availableCreditByAgentId,   totalAmount,   onChange,   onManualAmountEdit,   expanded = false,   onToggleExpand, } | - | getSplitLabel, getEventLabel | (!(event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim())), (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim()) | (!(event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim())), (event.paymentAgentId \|\| event.paymentBy \|\| event.paymentAgentName \|\| event.paymentAgentSnapshot?.name \|\| Number(event.amount) \|\| (event.note \|\| "").trim()) | No | No | No | Yes | Yes | No |
| `removeEvent` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | eventId | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `updateEvent` | `components/orders/PaymentAgentSplitsEditor.tsx` | Private | eventId, updater | - | - | - | - | Yes | No | No | Yes | Yes | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | resolve | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | isUploading | isUploading | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | e | - | - | isUploading | isUploading | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | e | - | - | setDragOver, isUploading | isUploading | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | e | - | - | setDragOver, isUploading | isUploading | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | e | - | - | isUploading | isUploading | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | setLastFile, setError | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/orders/PhotoUpload.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `clearLocalPreview` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | setLocalPreviewUrl | - | No | No | No | Yes | No | No |
| `compressImageForUpload` | `components/orders/PhotoUpload.tsx` | Private | file | Promise<File> | - | createImageBitmap, canvas.width, canvas.height, ctx, blob | canvas.width, canvas.height, ctx, blob | No | No | Yes | Yes | No | No |
| `ingest` | `components/orders/PhotoUpload.tsx` | Private | file | - | - | setError, setLocalPreviewUrl, setLastFile, setIsUploading, file, file.type.startsWith("image/"), isCloudinaryConfigured(), uploaded.secureUrl | file, file.type.startsWith("image/"), isCloudinaryConfigured(), uploaded.secureUrl | No | Yes | No | Yes | No | No |
| `onDrop` | `components/orders/PhotoUpload.tsx` | Private | e | - | - | setDragOver | - | No | No | No | Yes | No | No |
| `onPaste` | `components/orders/PhotoUpload.tsx` | Private | e | - | - | items, i | items, i | Yes | No | No | Yes | No | No |
| `onPick` | `components/orders/PhotoUpload.tsx` | Private | e | - | - | e.target.value | e.target.value | Yes | No | No | Yes | No | No |
| `onRetry` | `components/orders/PhotoUpload.tsx` | Private | - | - | - | lastFile | lastFile | Yes | No | No | Yes | No | No |
| `PhotoUpload` | `components/orders/PhotoUpload.tsx` | Public | {   value,   onChange,   dimLabel,   onDimChange,   compact,   ariaLabel = "Upload photo - click, drag, or paste",   onUploadingChange,   onPreview, } | - | getCloudinaryOptimizedUrl | setLocalPreviewUrl, setError, setLastFile, setIsUploading, setDragOver, setFocused, file, file.type.startsWith("image/"), isCloudinaryConfigured(), uploaded.secureUrl, lastFile, e.target.value, items, i, isUploading | file, file.type.startsWith("image/"), isCloudinaryConfigured(), uploaded.secureUrl, lastFile, e.target.value, items, i, isUploading | No | Yes | No | Yes | No | No |
| `PageShell` | `components/PageShell.tsx` | Public | {   title,   children,   sidebarCollapsed,   onToggleSidebar, } | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | setTransactionsPage, setPaymentsPage, setOrdersPage, open, paymentSubmitInFlightRef.current, paymentSubmitKeyRef.current | open, paymentSubmitInFlightRef.current, paymentSubmitKeyRef.current | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | setTransactionsPage | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | setPaymentsPage | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | setOrdersPage | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | page | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | open, document.body.style.overflow, document.body.style.overscrollBehavior | open, document.body.style.overflow, document.body.style.overscrollBehavior | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | document.body.style.overflow, document.body.style.overscrollBehavior | document.body.style.overflow, document.body.style.overscrollBehavior | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | current | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | kpi | - | - | - | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | row | - | - | - | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | row | - | - | deletePayment, window.confirm("Delete this payment transaction and reverse its effect?") | window.confirm("Delete this payment transaction and reverse its effect?") | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | deletePayment, window.confirm("Delete this payment transaction and reverse its effect?") | window.confirm("Delete this payment transaction and reverse its effect?") | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | row | - | - | - | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | e | - | - | - | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | prev | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | - | - | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | Yes | Yes |
| `deletePayment` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | entryId | - | - | setDeletingPaymentId, setActionError | - | No | No | No | Yes | Yes | Yes |
| `formatDateLabel` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | value | - | - | value | value | Yes | No | No | Yes | Yes | Yes |
| `PaymentAgentLedgerModal` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Public | { open, summary, error, onClose, onExport, onAddPayment, onDeletePayment } | - | - | setTransactionsPage, setPaymentsPage, setOrdersPage, setDeletingPaymentId, setActionError, setPaymentBusy, setAddPaymentOpen, setPaymentForm, deletePayment, open, paymentSubmitInFlightRef.current, paymentSubmitKeyRef.current, document.body.style.overflow, document.body.style.overscrollBehavior, summary, (amount > 0), window.confirm("Delete this payment transaction and reverse its effect?"), (Number(paymentForm.amount) > 0) | open, paymentSubmitInFlightRef.current, paymentSubmitKeyRef.current, document.body.style.overflow, document.body.style.overscrollBehavior, summary, (amount > 0), window.confirm("Delete this payment transaction and reverse its effect?"), (Number(paymentForm.amount) > 0) | No | No | No | Yes | Yes | Yes |
| `submitPayment` | `components/payment-agents/PaymentAgentLedgerModal.tsx` | Private | - | - | - | setPaymentBusy, setActionError, setAddPaymentOpen, setPaymentForm, (amount > 0), paymentSubmitInFlightRef.current, paymentSubmitKeyRef.current | (amount > 0), paymentSubmitInFlightRef.current, paymentSubmitKeyRef.current | No | No | No | Yes | Yes | Yes |
| `<anonymous>` | `components/Sidebar.tsx` | Private | it | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/Sidebar.tsx` | Private | it | - | - | collapsed | collapsed | No | No | No | Yes | No | No |
| `Sidebar` | `components/Sidebar.tsx` | Public | { collapsed = false, onToggle, showDashboard = true } | - | getFirebaseConfigStatus | collapsed | collapsed | No | No | No | Yes | No | No |
| `StatCard` | `components/StatCard.tsx` | Public | {   label,   value,   hint,   icon, } | - | - | - | - | No | No | No | Yes | No | No |
| `ActionIcons` | `components/table/ActionIcons.tsx` | Public | {   onPlaceholder, } | - | - | - | - | No | No | No | Yes | No | No |
| `StatusBadge` | `components/table/StatusBadge.tsx` | Public | { status } | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/table/TablePagination.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `<anonymous>` | `components/table/TablePagination.tsx` | Private | - | - | - | - | - | Yes | No | No | Yes | No | No |
| `TablePagination` | `components/table/TablePagination.tsx` | Public | { total, currentPage, pageSize, onPageChange, label = "rows" } | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ThemeProvider.tsx` | Private | - | - | localStorage.getItem | setTheme | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ThemeProvider.tsx` | Private | - | - | - | localStorage.setItem | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ThemeProvider.tsx` | Private | t | - | - | - | - | Yes | No | No | Yes | No | No |
| `ThemeProvider` | `components/ThemeProvider.tsx` | Public | { children } | - | localStorage.getItem | setTheme, localStorage.setItem | - | No | No | No | Yes | No | No |
| `toggle` | `components/ThemeProvider.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `useTheme` | `components/ThemeProvider.tsx` | Public | - | - | - | v | v | Yes | No | No | Yes | No | No |
| `TopBar` | `components/TopBar.tsx` | Public | {   title,   sidebarCollapsed = false,   onToggleSidebar, } | - | - | - | - | No | No | No | Yes | No | No |
| `Button` | `components/ui/Button.tsx` | Private | { variant = "secondary", size = "md", className, children, ...rest }, ref | - | - | - | - | No | No | No | Yes | No | No |
| `ConfirmDialog` | `components/ui/ConfirmDialog.tsx` | Public | {   open,   title,   description,   confirmLabel = "Confirm",   cancelLabel = "Cancel",   danger = false,   busy = false,   onConfirm,   onCancel, } | - | - | open | open | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ui/FloatingPortal.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ui/FloatingPortal.tsx` | Private | - | - | - | setStyle, open, anchorRef.current | open, anchorRef.current | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ui/FloatingPortal.tsx` | Private | - | - | - | - | - | No | No | No | Yes | No | No |
| `FloatingPortal` | `components/ui/FloatingPortal.tsx` | Public | { anchorRef, open, width, placement = "auto", align = "start", className = "", children } | - | - | setMounted, setStyle, createPortal, open, anchorRef.current, mounted | open, anchorRef.current, mounted | No | No | No | Yes | No | No |
| `updatePosition` | `components/ui/FloatingPortal.tsx` | Private | - | - | - | setStyle, anchorRef.current | anchorRef.current | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ui/ImageLightbox.tsx` | Private | - | - | - | open, document.body.style.overflow | open, document.body.style.overflow | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ui/ImageLightbox.tsx` | Private | - | - | - | document.body.style.overflow | document.body.style.overflow | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ui/ImageLightbox.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `ImageLightbox` | `components/ui/ImageLightbox.tsx` | Public | { src, alt = "Preview image", caption, open, onClose } | - | getCloudinaryOptimizedUrl | createPortal, open, document.body.style.overflow, src | open, document.body.style.overflow, src | No | No | No | Yes | No | No |
| `onKey` | `components/ui/ImageLightbox.tsx` | Private | e | - | - | - | - | Yes | No | No | Yes | No | No |
| `Field` | `components/ui/Input.tsx` | Public | {   label,   children, } | - | - | - | - | No | No | No | Yes | No | No |
| `handleWheel` | `components/ui/Input.tsx` | Private | event | - | - | - | - | Yes | No | No | Yes | No | No |
| `Input` | `components/ui/Input.tsx` | Private | { leadingIcon, trailingIcon, className, containerClassName, compact, ...rest }, ref | - | - | leadingIcon, trailingIcon | leadingIcon, trailingIcon | No | No | No | Yes | No | No |
| `LoadingOverlay` | `components/ui/LoadingOverlay.tsx` | Public | { open, title = "Loading", message = "Please wait..." } | - | - | open | open | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ui/Select.tsx` | Private | o | - | - | - | - | No | No | No | Yes | No | No |
| `Select` | `components/ui/Select.tsx` | Private | { options, placeholder, className, compact, ...rest }, ref | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `components/ui/Toasts.tsx` | Private | t | - | - | - | - | No | No | No | Yes | No | No |
| `Toasts` | `components/ui/Toasts.tsx` | Public | - | - | - | - | - | No | No | No | Yes | No | No |
| `<anonymous>` | `hooks/useAuthUser.ts` | Private | - | - | getFirebaseAuth | setLoading, setUser, auth, attemptedAnonymous | auth, attemptedAnonymous | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useAuthUser.ts` | Private | u | - | - | setUser, setLoading, attemptedAnonymous | attemptedAnonymous | No | No | No | No | No | No |
| `changePasswordWithReauth` | `hooks/useAuthUser.ts` | Private | currentPassword, newPassword | - | getFirebaseAuth | setError, auth?.currentUser, auth.currentUser.email | auth?.currentUser, auth.currentUser.email | No | No | No | No | No | No |
| `deleteCurrentUser` | `hooks/useAuthUser.ts` | Private | - | - | getFirebaseAuth | deleteUser, auth?.currentUser | auth?.currentUser | No | No | No | No | No | No |
| `logout` | `hooks/useAuthUser.ts` | Private | - | - | getFirebaseAuth | auth | auth | Yes | No | No | No | No | No |
| `signIn` | `hooks/useAuthUser.ts` | Private | email, password | Promise<UserCredential> | getFirebaseAuth | setError, auth | auth | No | No | No | No | No | No |
| `signUp` | `hooks/useAuthUser.ts` | Private | email, password | Promise<UserCredential> | getFirebaseAuth | setError, createUserWithEmailAndPassword, auth | auth | No | No | No | No | No | No |
| `useAuthUser` | `hooks/useAuthUser.ts` | Public | - | - | getFirebaseAuth | setLoading, setUser, setError, createUserWithEmailAndPassword, deleteUser, auth, attemptedAnonymous, auth?.currentUser, auth.currentUser.email, !user, user | auth, attemptedAnonymous, auth?.currentUser, auth.currentUser.email, !user, user | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | - | - | getAdminRegistrationState()       .then((state) => {         if (!cancelled) setRegistrationState(state);       })       .finally, getAdminRegistrationState()       .then, getAdminRegistrationState | setRegistrationLoading, setRegistrationState, authRequired, cancelled | authRequired, cancelled | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | state | - | - | setRegistrationState, cancelled | cancelled | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | - | - | - | setRegistrationLoading, cancelled | cancelled | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | - | - | - | cancelled | cancelled | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | - | - | getBusinessMember(auth.user.uid)       .then(async (record) => {         const resolvedRecord =           record ??           (await ensureBusinessMemberProfile({             uid: auth.user!.uid,             email: auth.user!.email,             name: auth.user!.displayName,           }));          try {           await touchBusinessMemberLastLogin(auth.user!.uid);         } catch {           // Non-blocking metadata update.         }          if (!cancelled) setMember(resolvedRecord);       })       .catch(() => {         if (!cancelled) setMember(null);       })       .finally, getBusinessMember(auth.user.uid)       .then(async (record) => {         const resolvedRecord =           record ??           (await ensureBusinessMemberProfile({             uid: auth.user!.uid,             email: auth.user!.email,             name: auth.user!.displayName,           }));          try {           await touchBusinessMemberLastLogin(auth.user!.uid);         } catch {           // Non-blocking metadata update.         }          if (!cancelled) setMember(resolvedRecord);       })       .catch, getBusinessMember(auth.user.uid)       .then, getBusinessMember | setMember, setMemberLoading, authRequired, auth.user?.uid, cancelled | authRequired, auth.user?.uid, cancelled | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | record | - | - | setMember, cancelled | cancelled | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | - | - | - | setMember, cancelled | cancelled | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | - | - | - | setMemberLoading, cancelled | cancelled | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | - | - | - | cancelled | cancelled | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useBusinessAccess.ts` | Private | - | - | getAdminRegistrationState | setRegistrationState, authRequired | authRequired | No | No | No | No | No | No |
| `refreshRegistrationState` | `hooks/useBusinessAccess.ts` | Private | - | - | getAdminRegistrationState | setRegistrationState, authRequired | authRequired | No | No | No | No | No | No |
| `useBusinessAccess` | `hooks/useBusinessAccess.ts` | Public | - | - | getAdminRegistrationState()       .then((state) => {         if (!cancelled) setRegistrationState(state);       })       .finally, getAdminRegistrationState()       .then, getAdminRegistrationState, getBusinessMember(auth.user.uid)       .then(async (record) => {         const resolvedRecord =           record ??           (await ensureBusinessMemberProfile({             uid: auth.user!.uid,             email: auth.user!.email,             name: auth.user!.displayName,           }));          try {           await touchBusinessMemberLastLogin(auth.user!.uid);         } catch {           // Non-blocking metadata update.         }          if (!cancelled) setMember(resolvedRecord);       })       .catch(() => {         if (!cancelled) setMember(null);       })       .finally, getBusinessMember(auth.user.uid)       .then(async (record) => {         const resolvedRecord =           record ??           (await ensureBusinessMemberProfile({             uid: auth.user!.uid,             email: auth.user!.email,             name: auth.user!.displayName,           }));          try {           await touchBusinessMemberLastLogin(auth.user!.uid);         } catch {           // Non-blocking metadata update.         }          if (!cancelled) setMember(resolvedRecord);       })       .catch, getBusinessMember(auth.user.uid)       .then, getBusinessMember | setRegistrationLoading, setRegistrationState, setMember, setMemberLoading, authRequired, cancelled, auth.user?.uid | authRequired, cancelled, auth.user?.uid | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | - | - | - | setIsLoading, setError, setData | - | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | - | - | reload | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | customer | - | - | setData, service.upsertCustomer | service.upsertCustomer | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | prev | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | entry | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | entry | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | customerId, input | - | - | setData, service.recordPaymentToCustomer | service.recordPaymentToCustomer | No | No | No | No | Yes | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | prev | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useCustomers.ts` | Private | customerId | - | reload | service.deleteCustomer | service.deleteCustomer | Yes | No | No | No | No | No |
| `useCustomers` | `hooks/useCustomers.ts` | Public | - | - | getCustomersService, reload | setIsLoading, setError, setData, service.upsertCustomer, service.recordPaymentToCustomer, service.deleteCustomer, isLoading | service.upsertCustomer, service.recordPaymentToCustomer, service.deleteCustomer, isLoading | No | No | No | No | Yes | No |
| `<anonymous>` | `hooks/useDraftAutosave.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useDraftAutosave.ts` | Private | - | - | - | setStatus, enabled, isContent(draft), timer.current, lastPayloadRef.current | enabled, isContent(draft), timer.current, lastPayloadRef.current | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useDraftAutosave.ts` | Private | - | - | - | setStatus, lastPayloadRef.current | lastPayloadRef.current | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useDraftAutosave.ts` | Private | - | - | - | - | - | No | No | No | No | No | No |
| `isContent` | `hooks/useDraftAutosave.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `useDraftAutosave` | `hooks/useDraftAutosave.ts` | Public | params | - | - | setStatus, enabled, isContent(draft), timer.current, lastPayloadRef.current | enabled, isContent(draft), timer.current, lastPayloadRef.current | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrderNumberSeries.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrderNumberSeries.ts` | Private | - | - | - | setIsLoading, setError, setData | - | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrderNumberSeries.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrderNumberSeries.ts` | Private | - | - | reload | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrderNumberSeries.ts` | Private | input | - | reload | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrderNumberSeries.ts` | Private | id | - | reload | service.deleteOrderNumberSeries | service.deleteOrderNumberSeries | Yes | No | No | No | No | No |
| `useOrderNumberSeries` | `hooks/useOrderNumberSeries.ts` | Public | orders | - | getOrderNumberSeriesService, reload | setIsLoading, setError, setData, service.deleteOrderNumberSeries | service.deleteOrderNumberSeries | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | - | - | - | setIsLoading, setError, setData | - | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | - | - | reload | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | order | - | - | setData | - | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | prev | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | entry | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | entry | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | order | - | - | setData | - | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | p | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | id | - | reload | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | - | - | - | service.peekNextOrderNumber | service.peekNextOrderNumber | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | - | - | - | service.allocateNextOrderNumber | service.allocateNextOrderNumber | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useOrders.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `useOrders` | `hooks/useOrders.ts` | Public | - | - | getOrdersService, reload | setIsLoading, setError, setData, service.peekNextOrderNumber, service.allocateNextOrderNumber, isLoading | service.peekNextOrderNumber, service.allocateNextOrderNumber, isLoading | No | No | No | No | No | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | - | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | - | - | - | setIsLoading, setError, setData | - | No | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | - | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | - | - | reload | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | agent | - | - | setData | - | No | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | prev | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | agentId | - | - | setData, service.deletePaymentAgent | service.deletePaymentAgent | No | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | prev | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | orders | - | - | setData | - | No | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | o | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | - | - | reload | service.repairPaymentAgentsFromSavedOrders | service.repairPaymentAgentsFromSavedOrders | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | - | - | reload | service.applyTestingPaymentAgentRepair | service.applyTestingPaymentAgentRepair | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | agentId, payment | - | - | setData | - | No | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | prev | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | entryId | - | - | setData, service.deletePaymentAgentLedgerEntry | service.deletePaymentAgentLedgerEntry | No | No | No | No | Yes | Yes |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | prev | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | agentId | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | order | - | reload | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `hooks/usePaymentAgents.ts` | Private | order | - | reload | - | - | Yes | No | No | No | Yes | Yes |
| `usePaymentAgents` | `hooks/usePaymentAgents.ts` | Public | - | - | getPaymentAgentsService, reload | setIsLoading, setError, setData, service.deletePaymentAgent, service.repairPaymentAgentsFromSavedOrders, service.applyTestingPaymentAgentRepair, service.deletePaymentAgentLedgerEntry, isLoading | service.deletePaymentAgent, service.repairPaymentAgentsFromSavedOrders, service.applyTestingPaymentAgentRepair, service.deletePaymentAgentLedgerEntry, isLoading | No | No | No | No | Yes | Yes |
| `<anonymous>` | `hooks/useProducts.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useProducts.ts` | Private | - | - | - | setIsLoading, setError, setData | - | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useProducts.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useProducts.ts` | Private | product | - | - | setData, 1, next[idx] | 1, next[idx] | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useProducts.ts` | Private | prev | - | - | 1, next[idx] | 1, next[idx] | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useProducts.ts` | Private | p | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useProducts.ts` | Private | productId | - | reload | service.archiveProduct | service.archiveProduct | Yes | No | No | No | No | No |
| `<anonymous>` | `hooks/useProducts.ts` | Private | - | - | reload | - | - | Yes | No | No | No | No | No |
| `useProducts` | `hooks/useProducts.ts` | Public | - | - | getProductsService, reload | setIsLoading, setError, setData, 1, next[idx], service.archiveProduct, isLoading | 1, next[idx], service.archiveProduct, isLoading | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useSuppliers.ts` | Private | - | - | - | setIsLoading, setError, setData | - | No | No | No | No | No | No |
| `<anonymous>` | `hooks/useSuppliers.ts` | Private | - | - | reload | - | - | Yes | No | No | No | No | No |
| `useSuppliers` | `hooks/useSuppliers.ts` | Public | - | - | reload | setIsLoading, setError, setData, isLoading | isLoading | No | No | No | No | No | No |
| `<anonymous>` | `lib/appAccess.ts` | Private | value | - | - | - | - | Yes | No | No | No | No | No |
| `bytesToHex` | `lib/appAccess.ts` | Private | bytes | - | - | - | - | Yes | No | No | No | No | No |
| `createAppAccessSalt` | `lib/appAccess.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `getAppAccessSessionKey` | `lib/appAccess.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `hashAppAccessPassword` | `lib/appAccess.ts` | Public | password, salt | Promise<string> | - | - | - | Yes | No | No | No | No | No |
| `getCurrentAppUpdateManifest` | `lib/appUpdateManifest.ts` | Public | - | AppUpdateManifest | getDeploymentVersion | - | - | Yes | No | No | No | No | No |
| `getDeploymentVersion` | `lib/appUpdateManifest.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `toVersionLabel` | `lib/appUpdateManifest.ts` | Private | version | - | - | version | version | Yes | No | No | No | No | No |
| `getCloudinaryClientConfig` | `lib/cloudinary/client.ts` | Public | - | CloudinaryClientConfig \| null | - | cloudName, uploadPreset | cloudName, uploadPreset | Yes | No | No | No | No | No |
| `getCloudinaryUploadUrl` | `lib/cloudinary/client.ts` | Public | - | - | getCloudinaryClientConfig | config | config | Yes | No | No | No | No | No |
| `isCloudinaryConfigured` | `lib/cloudinary/client.ts` | Public | - | - | getCloudinaryClientConfig | - | - | Yes | No | No | No | No | No |
| `uploadImageUnsigned` | `lib/cloudinary/client.ts` | Public | file, folder | Promise<CloudinaryUploadResult> | getCloudinaryClientConfig, getCloudinaryUploadUrl | config, response.ok | config, response.ok | No | Yes | No | No | No | No |
| `getCloudinaryOptimizedUrl` | `lib/cloudinary/image.ts` | Public | url, opts | string | - | url, url.includes(CLOUDINARY_UPLOAD_HOST), url.includes('/upload/'), 1 | url, url.includes(CLOUDINARY_UPLOAD_HOST), url.includes('/upload/'), 1 | Yes | No | No | No | No | No |
| `cn` | `lib/cn.ts` | Public | inputs | - | - | - | - | Yes | No | No | No | No | No |
| `formatAmount` | `lib/data.ts` | Public | value | string | - | - | - | Yes | No | No | No | No | No |
| `formatDate` | `lib/data.ts` | Public | iso | - | - | - | - | Yes | No | No | No | No | No |
| `formatIndianDate` | `lib/dateFormat.ts` | Public | dateInput | string | - | dateInput | dateInput | Yes | No | No | No | No | No |
| `formatIndianDateTime` | `lib/dateFormat.ts` | Public | dateInput | string | - | dateInput | dateInput | Yes | No | No | No | No | No |
| `mapFirebaseAuthError` | `lib/firebase/authErrors.ts` | Public | error | string | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/client.ts` | Private | key | - | - | - | - | Yes | No | No | No | No | No |
| `getFirebaseApp` | `lib/firebase/client.ts` | Public | - | FirebaseApp \| null | getFirebaseClientConfig, getApps, getApp | config | config | Yes | No | No | No | No | No |
| `getFirebaseAuth` | `lib/firebase/client.ts` | Public | - | Auth \| null | getFirebaseApp, getAuth | app | app | Yes | No | No | No | No | No |
| `getFirebaseBusinessId` | `lib/firebase/client.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `getFirebaseClientConfig` | `lib/firebase/client.ts` | Public | - | FirebaseClientConfig \| null | - | apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId | apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId | Yes | No | No | No | No | No |
| `getFirebaseConfigStatus` | `lib/firebase/client.ts` | Public | - | - | - | env[key] | env[key] | Yes | No | No | No | No | No |
| `getFirebaseStorage` | `lib/firebase/client.ts` | Public | - | FirebaseStorage \| null | getFirebaseApp, getStorage | app | app | Yes | No | No | No | No | No |
| `getFirestoreDb` | `lib/firebase/client.ts` | Public | - | Firestore \| null | getFirebaseApp, getFirestore | app | app | Yes | No | No | No | No | No |
| `isFirebaseConfigured` | `lib/firebase/client.ts` | Public | - | - | getFirebaseClientConfig | - | - | Yes | No | No | No | No | No |
| `requireFirebaseBusinessId` | `lib/firebase/client.ts` | Public | - | - | getFirebaseBusinessId | businessId | businessId | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | x | x is string | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | acc, item | - | - | raw, id | raw, id | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | acc, item | - | - | raw, id | raw, id | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | x | x is string | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | x | x is string | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | x | x is string | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | x | x is string | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | split | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | event | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/mappers.ts` | Private | line, index | - | - | - | - | Yes | No | No | No | No | No |
| `asLifecycleStatus` | `lib/firebase/mappers.ts` | Private | v | "active" \| "deleted" | - | - | - | Yes | No | No | No | No | No |
| `asNum` | `lib/firebase/mappers.ts` | Private | v | number \| undefined | - | - | - | Yes | No | No | No | No | No |
| `asRecord` | `lib/firebase/mappers.ts` | Private | v | Record<string, unknown> \| undefined | - | Array.isArray(v) | Array.isArray(v) | Yes | No | No | No | No | No |
| `asRecycleItemType` | `lib/firebase/mappers.ts` | Private | v | "order" \| "product" \| "customer" \| "paymentAgent" \| "reference" | - | - | - | Yes | No | No | No | No | No |
| `asReferenceRecordType` | `lib/firebase/mappers.ts` | Private | v | "wechatId" \| "marka" \| "detail" \| "orderNumber" | - | - | - | Yes | No | No | No | No | No |
| `asSourceType` | `lib/firebase/mappers.ts` | Private | v | "order" \| "manual" \| "import" \| "system" | - | - | - | Yes | No | No | No | No | No |
| `asStatus` | `lib/firebase/mappers.ts` | Private | v | "active" \| "inactive" | - | - | - | Yes | No | No | No | No | No |
| `asStr` | `lib/firebase/mappers.ts` | Private | v, fallback | string | - | - | - | Yes | No | No | No | No | No |
| `asStringArray` | `lib/firebase/mappers.ts` | Private | v | string[] \| undefined | - | - | - | Yes | No | No | No | No | No |
| `customerFromFirestore` | `lib/firebase/mappers.ts` | Public | doc | Customer | - | - | - | Yes | No | No | No | No | No |
| `customerLedgerEntryFromFirestore` | `lib/firebase/mappers.ts` | Public | doc | CustomerLedgerEntry | - | - | - | Yes | No | No | No | No | No |
| `customerLedgerEntryToFirestore` | `lib/firebase/mappers.ts` | Public | entity | Record<string, unknown> | - | - | - | Yes | No | No | No | No | No |
| `customerToFirestore` | `lib/firebase/mappers.ts` | Public | entity | Record<string, unknown> | - | - | - | Yes | No | No | No | No | No |
| `lifecycleFromUnknown` | `lib/firebase/mappers.ts` | Private | value, defaults | LifecycleMetadata \| undefined | - | raw, defaults | raw, defaults | Yes | No | No | No | No | No |
| `orderDependencyMapFromUnknown` | `lib/firebase/mappers.ts` | Private | value | OrderDependencyMap \| undefined | - | raw | raw | Yes | No | No | No | No | No |
| `orderFromFirestore` | `lib/firebase/mappers.ts` | Public | doc | Order | - | - | - | Yes | No | No | No | Yes | No |
| `orderToFirestore` | `lib/firebase/mappers.ts` | Public | entity | Record<string, unknown> | - | - | - | Yes | No | No | No | Yes | No |
| `paymentAgentFromFirestore` | `lib/firebase/mappers.ts` | Public | doc | PaymentAgent | - | - | - | Yes | No | No | No | No | No |
| `paymentAgentLedgerEntryFromFirestore` | `lib/firebase/mappers.ts` | Public | doc | PaymentAgentLedgerEntry | - | - | - | Yes | No | No | No | No | No |
| `paymentAgentLedgerEntryToFirestore` | `lib/firebase/mappers.ts` | Public | entity | Record<string, unknown> | - | - | - | Yes | No | No | No | No | No |
| `paymentAgentPaymentEventsFromUnknown` | `lib/firebase/mappers.ts` | Private | value | Order["paymentAgentPaymentEvents"] | - | Array.isArray(value), raw, id | Array.isArray(value), raw, id | Yes | No | No | No | No | No |
| `paymentAgentSplitSettlementSnapshotFromUnknown` | `lib/firebase/mappers.ts` | Private | value | PaymentAgentOrderSplit["settlementSnapshot"] | - | raw | raw | Yes | No | No | No | No | No |
| `paymentAgentSplitsFromUnknown` | `lib/firebase/mappers.ts` | Private | value | PaymentAgentOrderSplit[] \| undefined | - | Array.isArray(value), raw, id | Array.isArray(value), raw, id | Yes | No | No | No | Yes | Yes |
| `paymentAgentToFirestore` | `lib/firebase/mappers.ts` | Public | entity | Record<string, unknown> | - | - | - | Yes | No | No | No | No | No |
| `productFromFirestore` | `lib/firebase/mappers.ts` | Public | doc | Product | - | - | - | Yes | No | No | No | No | No |
| `productToFirestore` | `lib/firebase/mappers.ts` | Public | entity | Record<string, unknown> | - | - | - | Yes | No | No | No | No | No |
| `recycleBinEntryFromFirestore` | `lib/firebase/mappers.ts` | Public | doc | RecycleBinEntry | - | - | - | Yes | No | No | No | No | No |
| `recycleBinEntryToFirestore` | `lib/firebase/mappers.ts` | Public | entity | Record<string, unknown> | - | - | - | Yes | No | No | No | No | No |
| `referenceRecordFromFirestore` | `lib/firebase/mappers.ts` | Public | doc | ReferenceRecord | - | - | - | Yes | No | No | No | No | No |
| `referenceRecordToFirestore` | `lib/firebase/mappers.ts` | Public | entity | Record<string, unknown> | - | - | - | Yes | No | No | No | No | No |
| `sanitizeFirestorePayload` | `lib/firebase/mappers.ts` | Public | input, options | { value: T; removedUndefinedPaths: string[] } | - | i, out[k], shouldKeepNullAtPath(path, options) | i, out[k], shouldKeepNullAtPath(path, options) | Yes | No | No | No | No | No |
| `shouldKeepNullAtPath` | `lib/firebase/mappers.ts` | Private | path, options | boolean | - | options?.keepNullPaths?.length | options?.keepNullPaths?.length | Yes | No | No | No | No | No |
| `supplierFromFirestore` | `lib/firebase/mappers.ts` | Public | doc | Supplier | - | - | - | Yes | No | No | No | No | No |
| `supplierToFirestore` | `lib/firebase/mappers.ts` | Public | entity | Record<string, unknown> | - | - | - | Yes | No | No | No | No | No |
| `walk` | `lib/firebase/mappers.ts` | Private | value, path | unknown | - | i, out[k], shouldKeepNullAtPath(path, options) | i, out[k], shouldKeepNullAtPath(path, options) | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/noopWrite.ts` | Private | entry | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/noopWrite.ts` | Private | [key, entryValue] | - | - | volatileFields.has(key) | volatileFields.has(key) | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/noopWrite.ts` | Private | [left], [right] | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/firebase/noopWrite.ts` | Private | [key, entryValue] | - | - | - | - | Yes | No | No | No | No | No |
| `areBusinessValuesEqual` | `lib/firebase/noopWrite.ts` | Public | left, right, volatileFields | boolean | - | - | - | Yes | No | No | No | No | No |
| `normalizeValue` | `lib/firebase/noopWrite.ts` | Private | value, volatileFields | unknown | - | volatileFields.has(key) | volatileFields.has(key) | Yes | No | No | No | No | No |
| `businessPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `customerLedgerEntryPath` | `lib/firebase/paths.ts` | Public | businessId, entryId | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `customerLedgerPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `customerPath` | `lib/firebase/paths.ts` | Public | businessId, customerId | - | - | - | - | Yes | No | No | No | No | No |
| `customersPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `memberPath` | `lib/firebase/paths.ts` | Public | businessId, uid | - | - | - | - | Yes | No | No | No | No | No |
| `membersPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `orderNumberCounterPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `orderNumberSeriesDocPath` | `lib/firebase/paths.ts` | Public | businessId, seriesId | - | - | - | - | Yes | No | No | No | No | No |
| `orderNumberSeriesPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `orderPath` | `lib/firebase/paths.ts` | Public | businessId, orderId | - | - | - | - | Yes | No | No | No | No | No |
| `ordersPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `paymentAgentLedgerEntryPath` | `lib/firebase/paths.ts` | Public | businessId, entryId | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `paymentAgentLedgerPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `paymentAgentPath` | `lib/firebase/paths.ts` | Public | businessId, agentId | - | - | - | - | Yes | No | No | No | Yes | No |
| `paymentAgentsPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `productPath` | `lib/firebase/paths.ts` | Public | businessId, productId | - | - | - | - | Yes | No | No | No | No | No |
| `productsPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `recycleBinEntryPath` | `lib/firebase/paths.ts` | Public | businessId, entryId | - | - | - | - | Yes | No | No | No | No | No |
| `recycleBinPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `referenceRecordPath` | `lib/firebase/paths.ts` | Public | businessId, recordId | - | - | - | - | Yes | No | No | No | No | No |
| `referenceRecordsPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `settingsDocPath` | `lib/firebase/paths.ts` | Public | businessId, docId | - | - | - | - | Yes | No | No | No | No | No |
| `settingsPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `supplierPath` | `lib/firebase/paths.ts` | Public | businessId, supplierId | - | - | - | - | Yes | No | No | No | No | No |
| `suppliersPath` | `lib/firebase/paths.ts` | Public | businessId | - | - | - | - | Yes | No | No | No | No | No |
| `noop` | `lib/logger.ts` | Private | _args | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/numbers.ts` | Private | sum, value | - | - | - | - | Yes | No | No | No | No | No |
| `addNumbers` | `lib/numbers.ts` | Public | values, precision | - | - | - | - | Yes | No | No | No | No | No |
| `floorMoney` | `lib/numbers.ts` | Public | value, precision | - | - | - | - | Yes | No | No | No | No | No |
| `formatDisplayNumber` | `lib/numbers.ts` | Public | value, options | - | - | - | - | Yes | No | No | No | No | No |
| `formatMoney` | `lib/numbers.ts` | Public | value | - | - | - | - | Yes | No | No | No | No | No |
| `formatRate` | `lib/numbers.ts` | Public | value | - | - | - | - | Yes | No | No | No | No | No |
| `formatTotalAmount` | `lib/numbers.ts` | Public | value | - | - | - | - | Yes | No | No | No | No | No |
| `multiplyNumbers` | `lib/numbers.ts` | Public | left, right, precision | - | - | - | - | Yes | No | No | No | No | No |
| `roundNumber` | `lib/numbers.ts` | Public | value, precision | - | - | - | - | Yes | No | No | No | No | No |
| `roundTotalAmount` | `lib/numbers.ts` | Public | value | - | - | - | - | Yes | No | No | No | No | No |
| `toNumber` | `lib/numbers.ts` | Public | value, fallback | - | - | - | - | Yes | No | No | No | No | No |
| `toSafeNumber` | `lib/numbers.ts` | Public | value | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderDisplay.ts` | Private | value | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderDisplay.ts` | Private | agent | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `lib/orderDisplay.ts` | Private | agent | - | - | isPaymentAgentActive(agent) | isPaymentAgentActive(agent) | Yes | No | No | No | Yes | No |
| `<anonymous>` | `lib/orderDisplay.ts` | Private | agent | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderDisplay.ts` | Private | agent | - | getOrderPaymentAgentFallbackNames(order).map(normalizeValue).includes, getOrderPaymentAgentFallbackNames(order).map, getOrderPaymentAgentFallbackNames | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `lib/orderDisplay.ts` | Private | agent | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderDisplay.ts` | Private | agent | - | getOrderPaymentAgentFallbackNames(order).map(normalizeValue).includes, getOrderPaymentAgentFallbackNames(order).map, getOrderPaymentAgentFallbackNames | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `lib/orderDisplay.ts` | Private | agent | - | - | - | - | Yes | No | No | No | No | No |
| `getOrderPaymentAgentDisplay` | `lib/orderDisplay.ts` | Public | order, paymentAgents | - | getOrderPrimaryPaymentAgentSplit | hasAnyReference | hasAnyReference | Yes | No | No | No | Yes | No |
| `getOrderPaymentAgentFallbackNames` | `lib/orderDisplay.ts` | Private | order | - | getOrderPrimaryPaymentAgentSplit | - | - | Yes | No | No | No | Yes | No |
| `getOrderPaymentAgentSplitDisplay` | `lib/orderDisplay.ts` | Public | order | - | - | - | - | Yes | No | No | No | Yes | No |
| `getOrderResolverDebugId` | `lib/orderDisplay.ts` | Private | order | - | - | - | - | Yes | No | No | No | No | No |
| `isPaymentAgentActive` | `lib/orderDisplay.ts` | Public | agent | - | - | - | - | Yes | No | No | No | No | No |
| `normalizeValue` | `lib/orderDisplay.ts` | Private | value | - | - | - | - | Yes | No | No | No | No | No |
| `resolveNameFallback` | `lib/orderDisplay.ts` | Private | order, paymentAgents, debugOrderId | PaymentAgentResolution | getOrderPaymentAgentFallbackNames | isPaymentAgentActive(agent) | isPaymentAgentActive(agent) | Yes | No | No | No | Yes | No |
| `resolveOrderPaymentAgent` | `lib/orderDisplay.ts` | Public | order, paymentAgents | - | - | - | - | Yes | No | No | No | Yes | No |
| `resolveOrderPaymentAgentMatch` | `lib/orderDisplay.ts` | Public | order, paymentAgents | PaymentAgentResolution | getOrderPrimaryPaymentAgentSplit, getOrderResolverDebugId, getOrderPaymentAgentFallbackNames(order).map(normalizeValue).includes, getOrderPaymentAgentFallbackNames(order).map, getOrderPaymentAgentFallbackNames | - | - | Yes | No | No | No | Yes | No |
| `warnPaymentAgentResolution` | `lib/orderDisplay.ts` | Private | key, message, meta | - | - | PAYMENT_AGENT_RESOLUTION_AUDIT_ENABLED | PAYMENT_AGENT_RESOLUTION_AUDIT_ENABLED | Yes | No | No | No | Yes | No |
| `clean` | `lib/orderLineDetails.ts` | Private | value | - | - | - | - | Yes | No | No | No | No | No |
| `getLineDetailsParts` | `lib/orderLineDetails.ts` | Public | line | - | - | - | - | Yes | No | No | No | No | No |
| `joinLineDetails` | `lib/orderLineDetails.ts` | Public | line | - | getLineDetailsParts | - | - | Yes | No | No | No | No | No |
| `raw` | `lib/orderLineDetails.ts` | Private | value | - | - | - | - | Yes | No | No | No | No | No |
| `seedDetailBoxesFromLegacy` | `lib/orderLineDetails.ts` | Public | line | T & Pick<OrderLine, "detail1" \| "detail2" \| "detail3"> | - | - | - | Yes | No | No | No | No | No |
| `withDerivedLegacyDetails` | `lib/orderLineDetails.ts` | Public | line | T & Pick<OrderLine, "details"> | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderNumberSeries.ts` | Private | order | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderNumberSeries.ts` | Private | order | - | - | parsed, existing, existing.startNumber, existing.lastUsedNumber, existing.nextNumber, existing.updatedAt | parsed, existing, existing.startNumber, existing.lastUsedNumber, existing.nextNumber, existing.updatedAt | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderNumberSeries.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderNumberSeries.ts` | Private | series | - | - | existing | existing | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderNumberSeries.ts` | Private | series | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/orderNumberSeries.ts` | Private | left, right | - | - | right.isDefault, 1, left.isDefault | right.isDefault, 1, left.isDefault | Yes | No | No | No | No | No |
| `backfillSeriesFromOrders` | `lib/orderNumberSeries.ts` | Public | orders | OrderNumberSeries[] | - | parsed, existing, existing.startNumber, existing.lastUsedNumber, existing.nextNumber, existing.updatedAt | parsed, existing, existing.startNumber, existing.lastUsedNumber, existing.nextNumber, existing.updatedAt | Yes | No | No | No | No | No |
| `buildSeriesPrefix` | `lib/orderNumberSeries.ts` | Public | label | string | - | - | - | Yes | No | No | No | No | No |
| `createSeriesRecord` | `lib/orderNumberSeries.ts` | Public | input, options | OrderNumberSeries | - | - | - | Yes | No | No | No | No | No |
| `deriveOrderSeriesFields` | `lib/orderNumberSeries.ts` | Public | orderNumber | Pick<Order, "orderPrefix" \| "orderSequenceNumber"> | - | parsed | parsed | Yes | No | No | No | No | No |
| `formatSeriesOrderNumber` | `lib/orderNumberSeries.ts` | Public | prefix, sequenceNumber | string | - | - | - | Yes | No | No | No | No | No |
| `getSeriesSuggestion` | `lib/orderNumberSeries.ts` | Public | series | string | - | series | series | Yes | No | No | No | No | No |
| `makeOrderNumberSeriesId` | `lib/orderNumberSeries.ts` | Public | prefix | string | - | - | - | Yes | No | No | No | No | No |
| `mergeOrderSeries` | `lib/orderNumberSeries.ts` | Public | stored, derived | OrderNumberSeries[] | - | existing, right.isDefault, 1, left.isDefault | existing, right.isDefault, 1, left.isDefault | Yes | No | No | No | No | No |
| `normalizeSeriesLabel` | `lib/orderNumberSeries.ts` | Public | value | string | - | - | - | Yes | No | No | No | No | No |
| `orderNumberExists` | `lib/orderNumberSeries.ts` | Public | orders, orderNumber, excludeOrderId | boolean | - | normalized | normalized | Yes | No | No | No | No | No |
| `parseOrderNumber` | `lib/orderNumberSeries.ts` | Public | value | ParsedOrderNumber \| null | - | trimmed, match, fullPrefix, Number.isInteger(numericNumber) | trimmed, match, fullPrefix, Number.isInteger(numericNumber) | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/perfDebug.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | No | No |
| `currentAction` | `lib/perfDebug.ts` | Private | - | - | getState | - | - | Yes | No | No | No | No | No |
| `getState` | `lib/perfDebug.ts` | Private | - | PerfState | - | globalThis.__TRADEFLOW_PERF_DEBUG__ | globalThis.__TRADEFLOW_PERF_DEBUG__ | Yes | No | No | No | No | No |
| `isPerfDebugEnabled` | `lib/perfDebug.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `measurePerfAsync` | `lib/perfDebug.ts` | Public | category, label, meta, fn | Promise<T> | - | recordEntry, perfEnabled | perfEnabled | No | No | No | No | No | No |
| `measurePerfSync` | `lib/perfDebug.ts` | Public | category, label, meta, fn | T | - | recordEntry, perfEnabled | perfEnabled | No | No | No | No | No | No |
| `nowMs` | `lib/perfDebug.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `recordEntry` | `lib/perfDebug.ts` | Private | category, label, durationMs, meta | - | - | perfEnabled, action.duplicateCounts[duplicateKey] | perfEnabled, action.duplicateCounts[duplicateKey] | Yes | No | No | No | No | No |
| `recordPerfEvent` | `lib/perfDebug.ts` | Public | category, label, meta | - | - | recordEntry, perfEnabled | perfEnabled | No | No | No | No | No | No |
| `recordPerfNoopWrite` | `lib/perfDebug.ts` | Public | label, meta | - | - | recordEntry, perfEnabled | perfEnabled | No | No | No | No | No | No |
| `runPerfAction` | `lib/perfDebug.ts` | Public | name, meta, fn | Promise<T> | getState | perfEnabled, state.nextActionId | perfEnabled, state.nextActionId | Yes | No | No | No | No | No |
| `summarizeEntries` | `lib/perfDebug.ts` | Private | entries | - | - | summary.reads, summary.writes, summary.skippedNoOpWrites, summary.reloads, summary.syncFunctions, summary.calculations, summary.resolutions | summary.reads, summary.writes, summary.skippedNoOpWrites, summary.reloads, summary.syncFunctions, summary.calculations, summary.resolutions | Yes | No | No | No | No | No |
| `customersDataSourceSelection` | `lib/runtimeConfig.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `devSeedEnabled` | `lib/runtimeConfig.ts` | Public | - | boolean | - | - | - | Yes | No | No | No | No | No |
| `isAnyFirebaseModeEnabled` | `lib/runtimeConfig.ts` | Public | - | boolean | - | - | - | Yes | No | No | No | Yes | No |
| `isAuthRequiredModeEnabled` | `lib/runtimeConfig.ts` | Public | - | boolean | - | - | - | Yes | No | No | No | No | No |
| `isDemoDataEnabled` | `lib/runtimeConfig.ts` | Public | - | boolean | - | - | - | Yes | No | No | No | No | No |
| `isDevResetEnabled` | `lib/runtimeConfig.ts` | Public | - | boolean | - | - | - | Yes | No | No | No | No | No |
| `isMaintenanceToolsEnabled` | `lib/runtimeConfig.ts` | Public | - | boolean | - | - | - | Yes | No | No | No | No | No |
| `normalizeSource` | `lib/runtimeConfig.ts` | Private | value | "mock" \| "firebase" \| undefined | - | - | - | Yes | No | No | No | No | No |
| `ordersDataSource` | `lib/runtimeConfig.ts` | Public | - | "mock" \| "firebase" | - | - | - | Yes | No | No | No | No | No |
| `ordersDataSourceSelection` | `lib/runtimeConfig.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `paymentAgentsDataSource` | `lib/runtimeConfig.ts` | Public | - | "mock" \| "firebase" | - | - | - | Yes | No | No | No | Yes | No |
| `paymentAgentsDataSourceSelection` | `lib/runtimeConfig.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `productsDataSource` | `lib/runtimeConfig.ts` | Public | - | "mock" \| "firebase" | - | - | - | Yes | No | No | No | No | No |
| `selectDataSource` | `lib/runtimeConfig.ts` | Public | explicitSource | DataSourceSelection | getFirebaseConfigStatus | firebase.hasFirebaseConfig | firebase.hasFirebaseConfig | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | t | - | - | setToasts, setTimeout | - | No | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | prev | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | - | - | - | - | - | No | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | prev | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | o | - | - | setOrders, setSelectedOrderId | - | No | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | prev | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | p | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | p | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | id | - | - | - | - | No | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | prev | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | orderId, lineId | - | - | setOrders | - | No | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | prev | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/store.tsx` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `StoreProvider` | `lib/store.tsx` | Public | { children } | - | - | setToasts, setTimeout, setOrders, setSelectedOrderId | - | No | No | No | No | No | No |
| `useStore` | `lib/store.tsx` | Public | - | - | - | v | v | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/types.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `lineTotalPcs` | `lib/types.ts` | Public | l | - | - | - | - | Yes | No | No | No | No | No |
| `lineTotalRmb` | `lib/types.ts` | Public | l | - | - | - | - | Yes | No | No | No | No | No |
| `orderLinesTotal` | `lib/types.ts` | Public | o | - | - | - | - | Yes | No | No | No | No | No |
| `orderShippingPrice` | `lib/types.ts` | Public | o | - | - | - | - | Yes | No | No | No | No | No |
| `orderTotal` | `lib/types.ts` | Public | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `lib/userFacingText.ts` | Private | pattern | - | - | - | - | Yes | No | No | No | No | No |
| `sanitizeUserFacingText` | `lib/userFacingText.ts` | Public | value, fallback | - | - | trimmed | trimmed | Yes | No | No | No | No | No |
| `applyOrderCustomerReceivables` | `services/customerLedgerService.ts` | Public | order | Promise<void> | - | isFirebaseConfigured() | isFirebaseConfigured() | Yes | No | No | No | Yes | Yes |
| `listCustomerLedgerEntries` | `services/customerLedgerService.ts` | Public | customerId | Promise<CustomerLedgerEntry[]> | - | isFirebaseConfigured() | isFirebaseConfigured() | Yes | No | No | No | Yes | Yes |
| `recalculateAllCustomersFromLedger` | `services/customerLedgerService.ts` | Public | - | - | - | isFirebaseConfigured() | isFirebaseConfigured() | Yes | No | No | No | Yes | Yes |
| `recalculateCustomerFromLedger` | `services/customerLedgerService.ts` | Public | customerId | - | - | isFirebaseConfigured() | isFirebaseConfigured() | Yes | No | No | No | Yes | Yes |
| `repairCustomerLedgerFromSavedOrders` | `services/customerLedgerService.ts` | Public | - | - | - | isFirebaseConfigured() | isFirebaseConfigured() | Yes | No | No | No | Yes | Yes |
| `reverseOrderCustomerReceivables` | `services/customerLedgerService.ts` | Public | order | Promise<void> | - | isFirebaseConfigured() | isFirebaseConfigured() | Yes | No | No | No | Yes | Yes |
| `asFinite` | `services/customers/customerFinance.ts` | Private | v | number \| undefined | - | - | - | Yes | No | No | No | Yes | No |
| `getCustomerCurrentReceivable` | `services/customers/customerFinance.ts` | Public | customer | number | - | - | - | Yes | No | No | No | Yes | No |
| `getCustomerStoreCredit` | `services/customers/customerFinance.ts` | Public | customer | number | - | - | - | Yes | No | No | No | Yes | No |
| `getCustomerTotalOrders` | `services/customers/customerFinance.ts` | Public | customer | number | - | - | - | Yes | No | No | No | Yes | No |
| `getCustomerTotalReceivable` | `services/customers/customerFinance.ts` | Public | customer | number | - | - | - | Yes | No | No | No | Yes | No |
| `getCustomerTotalReceived` | `services/customers/customerFinance.ts` | Public | customer | number | - | - | - | Yes | No | No | No | Yes | No |
| `createCustomerIdFromName` | `services/customers/customerIdentity.ts` | Public | name | string | - | - | - | Yes | No | No | No | No | No |
| `normalizeCustomerName` | `services/customers/customerIdentity.ts` | Public | name | string | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/customers/customerLedgerSummary.ts` | Private | e | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/customers/customerLedgerSummary.ts` | Private | a, b | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `buildCustomerSummaryFromLedger` | `services/customers/customerLedgerSummary.ts` | Public | customer, ledgerEntries | - | - | totalReceivableGenerated, totalReceived | totalReceivableGenerated, totalReceived | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/customers/customerResolution.ts` | Private | customer | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/customers/customerResolution.ts` | Private | - | - | - | normalized | normalized | Yes | No | No | No | No | No |
| `<anonymous>` | `services/customers/customerResolution.ts` | Private | customer | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/customers/customerResolution.ts` | Private | a, b | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/customers/customerResolution.ts` | Private | c | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/customers/customerResolution.ts` | Private | - | - | - | createCustomerIdFromName, existing.has(key), typed | existing.has(key), typed | No | No | No | No | No | No |
| `<anonymous>` | `services/customers/customerResolution.ts` | Private | a, b | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/customers/customerResolution.ts` | Private | c | - | - | existing.has(key) | existing.has(key) | Yes | No | No | No | No | No |
| `applyTypedCustomerToLine` | `services/customers/customerResolution.ts` | Public | line, typedName, customers | Partial<OrderLine> | findCustomerByTypedName | matched | matched | Yes | No | No | No | No | No |
| `customerIdentityPatch` | `services/customers/customerResolution.ts` | Private | customer | Pick<OrderLine, "customerId" \| "customerName" \| "customerSnapshot"> | - | - | - | Yes | No | No | No | No | No |
| `findCustomerByTypedName` | `services/customers/customerResolution.ts` | Public | customers, typedName | Customer \| null | - | normalized | normalized | Yes | No | No | No | No | No |
| `getLineCustomerDisplay` | `services/customers/customerResolution.ts` | Public | line, customers | string | getResolvedLineCustomerName | customerId | customerId | Yes | No | No | No | No | No |
| `getResolvedLineCustomerName` | `services/customers/customerResolution.ts` | Public | line | string | - | line.customerId?.trim() | line.customerId?.trim() | Yes | No | No | No | No | No |
| `resolveCustomersForOrderLines` | `services/customers/customerResolution.ts` | Public | lines, customers, nowIso, ensureCustomer | Promise<OrderLine[]> | - | createCustomerIdFromName, existing.has(key), typed | existing.has(key), typed | No | No | No | No | No | No |
| `deleteCustomer` | `services/customersService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `getCustomerById` | `services/customersService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `getCustomersService` | `services/customersService.ts` | Public | - | CustomersService | - | selection.hasFirebaseConfig, cachedCustomersService, cachedCustomersSource, isFirebaseConfigured() | selection.hasFirebaseConfig, cachedCustomersService, cachedCustomersSource, isFirebaseConfigured() | Yes | No | No | No | Yes | No |
| `listCustomers` | `services/customersService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `recordPaymentToCustomer` | `services/customersService.ts` | Public | customerId, input | - | - | - | - | Yes | No | No | No | Yes | No |
| `upsertCustomer` | `services/customersService.ts` | Public | customer | - | - | - | - | Yes | No | No | No | No | No |
| `runDevReset` | `services/devResetService.ts` | Public | options | - | - | deleteEverythingForBusiness, isDevResetEnabled(), isFirebaseConfigured() | isDevResetEnabled(), isFirebaseConfigured() | No | No | No | No | No | No |
| `ensureBusinessMemberProfile` | `services/firebase/adminAuthFirebaseService.ts` | Public | input | Promise<BusinessMemberRecord> | getBusinessMember, getDoc | setDoc, businessSnap.exists() | businessSnap.exists() | No | No | Yes | No | No | No |
| `getAdminRegistrationState` | `services/firebase/adminAuthFirebaseService.ts` | Public | - | Promise<AdminRegistrationState> | getDoc | authSnap.exists() | authSnap.exists() | No | No | Yes | No | No | No |
| `getBusinessMember` | `services/firebase/adminAuthFirebaseService.ts` | Public | uid | Promise<BusinessMemberRecord \| null> | getDoc | uid, snap.exists() | uid, snap.exists() | No | No | Yes | No | No | No |
| `registerFirstAdmin` | `services/firebase/adminAuthFirebaseService.ts` | Public | input | Promise<BusinessMemberRecord> | getAdminRegistrationState | setDoc | - | No | No | Yes | No | No | No |
| `requireDb` | `services/firebase/adminAuthFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `touchBusinessMemberLastLogin` | `services/firebase/adminAuthFirebaseService.ts` | Public | uid | - | - | updateDoc, uid | uid | No | No | Yes | No | No | No |
| `getAppAccessSettings` | `services/firebase/appAccessFirebaseService.ts` | Public | - | Promise<AppAccessSettingsRecord \| null> | getDoc | snap.exists(), hasV2Password | snap.exists(), hasV2Password | No | No | Yes | No | No | No |
| `requireDb` | `services/firebase/appAccessFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `saveAppAccessPassword` | `services/firebase/appAccessFirebaseService.ts` | Public | input | Promise<void> | - | setDoc | - | No | No | Yes | No | No | No |
| `bootstrapBusinessForUser` | `services/firebase/businessBootstrapFirebaseService.ts` | Public | uid, email | - | getDoc | setDoc, uid, bizSnap.exists() | uid, bizSnap.exists() | No | No | Yes | No | No | No |
| `getBusinessMember` | `services/firebase/businessBootstrapFirebaseService.ts` | Public | uid | - | getDoc | uid, snap.exists() | uid, snap.exists() | No | No | Yes | No | No | No |
| `requireDb` | `services/firebase/businessBootstrapFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | - | - | query, where | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | a, b | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | - | - | query, collection, where | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | tx | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | o | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | tx | - | getOrderCustomerReceivableAmount | recordPerfEvent, line.id, line.customerId, created | line.id, line.customerId, created | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | - | - | query, collection, where | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | tx | - | getCustomerTotalReceivable, getCustomerCurrentReceivable, getCustomerTotalOrders, getCustomerTotalReceived, getCustomerStoreCredit | recordPerfEvent | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | id | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | l | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customerLedgerFirebaseService.ts` | Private | tx | - | getCustomerTotalReceivable, getCustomerCurrentReceivable, getCustomerTotalOrders, getCustomerTotalReceived, getCustomerStoreCredit | recordPerfEvent | - | No | No | Yes | No | Yes | Yes |
| `applyOrderCustomerReceivables` | `services/firebase/customerLedgerFirebaseService.ts` | Public | order | Promise<void> | getCustomerTotalReceivable, getCustomerCurrentReceivable, getCustomerTotalOrders, getCustomerTotalReceived, getCustomerStoreCredit | runTransaction, recordPerfEvent, lines.length | lines.length | No | No | Yes | No | Yes | Yes |
| `businessId` | `services/firebase/customerLedgerFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `listCustomerLedgerEntries` | `services/firebase/customerLedgerFirebaseService.ts` | Public | customerId | Promise<CustomerLedgerEntry[]> | collection, getDocs, query, where | - | - | No | No | Yes | No | Yes | Yes |
| `recalculateAllCustomersFromLedger` | `services/firebase/customerLedgerFirebaseService.ts` | Public | - | Promise<Customer[]> | getDocs, collection | - | - | No | No | Yes | No | Yes | Yes |
| `recalculateCustomerFromLedger` | `services/firebase/customerLedgerFirebaseService.ts` | Public | customerId | Promise<Customer> | getDocs, query, collection, where, getCustomerTotalReceivable, getCustomerTotalReceived, getCustomerCurrentReceivable, getCustomerStoreCredit, getCustomerTotalOrders | runTransaction | - | No | No | Yes | No | Yes | Yes |
| `repairCustomerLedgerFromSavedOrders` | `services/firebase/customerLedgerFirebaseService.ts` | Public | - | Promise<{ savedOrdersScanned: number; missingLedgerEntriesCreated: number; customersRecalculated: number }> | getDocs, collection, getOrderCustomerReceivableAmount | runTransaction, recordPerfEvent, line.id, line.customerId, created | line.id, line.customerId, created | No | No | Yes | No | Yes | Yes |
| `requireDb` | `services/firebase/customerLedgerFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | Yes | Yes |
| `reverseOrderCustomerReceivables` | `services/firebase/customerLedgerFirebaseService.ts` | Public | order | Promise<void> | getDocs, query, collection, where, getCustomerTotalReceivable, getCustomerCurrentReceivable, getCustomerTotalOrders, getCustomerTotalReceived, getCustomerStoreCredit | runTransaction, recordPerfEvent | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customersFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/customersFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/customersFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/customersFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/customersFirebaseService.ts` | Private | tx | - | getCustomerCurrentReceivable, getCustomerStoreCredit, getCustomerTotalReceived, getCustomerTotalReceivable | recordPerfEvent, snap.exists() | snap.exists() | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/customersFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `businessId` | `services/firebase/customersFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `deleteCustomer` | `services/firebase/customersFirebaseService.ts` | Public | id | - | - | deleteDoc, existing | existing | No | No | Yes | No | No | No |
| `getCustomerById` | `services/firebase/customersFirebaseService.ts` | Public | id | - | getDoc | snap.exists() | snap.exists() | No | No | Yes | No | No | No |
| `listCustomers` | `services/firebase/customersFirebaseService.ts` | Public | - | - | getDocs, collection | - | - | No | No | Yes | No | No | No |
| `makeId` | `services/firebase/customersFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `recordPaymentToCustomer` | `services/firebase/customersFirebaseService.ts` | Public | customerId, input | - | getCustomerCurrentReceivable, getCustomerStoreCredit, getCustomerTotalReceived, getCustomerTotalReceivable | runTransaction, recordPerfEvent, (amount > 0), snap.exists() | (amount > 0), snap.exists() | No | No | Yes | No | Yes | Yes |
| `requireDb` | `services/firebase/customersFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `upsertCustomer` | `services/firebase/customersFirebaseService.ts` | Public | customer | - | - | recordPerfNoopWrite, setDoc | - | No | No | Yes | No | No | No |
| `collectionPath` | `services/firebase/devResetFirebaseService.ts` | Private | collectionName | - | - | - | - | Yes | No | No | No | No | No |
| `deleteBusinessCollection` | `services/firebase/devResetFirebaseService.ts` | Public | collectionName | Promise<number> | getDocs, query, collection, collectionPath | deleted | deleted | No | No | Yes | No | No | No |
| `deleteEverythingForBusiness` | `services/firebase/devResetFirebaseService.ts` | Public | options | Promise<{ orders: number; products: number; paymentAgents: number; paymentAgentLedger: number; customerLedger: number; customers: number; settings?: number; }> | - | deleteBusinessCollection, results.settings | results.settings | No | No | No | No | No | No |
| `requireDb` | `services/firebase/devResetFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | docSnap | - | - | - | - | Yes | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | series | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | series | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | transaction | - | - | recordPerfNoopWrite, recordPerfEvent | - | No | No | No | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | series | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | order | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `createOrderNumberSeries` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Public | input, orders | - | - | createSeriesRecord, setDoc | - | No | No | Yes | No | No | No |
| `deleteOrderNumberSeries` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Public | id, orders | - | - | deleteDoc, target | target | No | No | Yes | No | No | No |
| `listOrderNumberSeries` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Public | orders | - | getDocs, collection | - | - | No | No | Yes | No | No | No |
| `normalizeSeriesDoc` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | raw | OrderNumberSeries | - | - | - | Yes | No | No | No | No | No |
| `requireDb` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `syncOrderNumberSeriesFromOrder` | `services/firebase/orderNumberSeriesFirebaseService.ts` | Public | order, orders | - | - | runTransaction, recordPerfNoopWrite, recordPerfEvent, parsed, existing | parsed, existing | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | a, b | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | tx | - | getDocs, collection | next, maxExisting | next, maxExisting | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/ordersFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | No | No |
| `allocateNextOrderNumber` | `services/firebase/ordersFirebaseService.ts` | Public | - | - | getDocs, collection | runTransaction, next, maxExisting | next, maxExisting | No | No | Yes | No | No | No |
| `archiveOrder` | `services/firebase/ordersFirebaseService.ts` | Public | id | - | - | existing | existing | Yes | No | No | No | No | No |
| `autosaveDraft` | `services/firebase/ordersFirebaseService.ts` | Public | order | - | - | - | - | Yes | No | No | No | No | No |
| `businessId` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `getOrderById` | `services/firebase/ordersFirebaseService.ts` | Public | id | - | getDoc | snap.exists() | snap.exists() | No | No | Yes | No | No | No |
| `listDraftOrders` | `services/firebase/ordersFirebaseService.ts` | Public | - | - | query, collection, where, getDocs | - | - | No | No | Yes | No | No | No |
| `listOrders` | `services/firebase/ordersFirebaseService.ts` | Public | - | - | getDocs, collection | - | - | No | No | Yes | No | No | No |
| `makeId` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `parseOrderNo` | `services/firebase/ordersFirebaseService.ts` | Private | value | number \| null | - | value, m | value, m | Yes | No | No | No | No | No |
| `peekNextOrderNumber` | `services/firebase/ordersFirebaseService.ts` | Public | - | - | getDoc, getDocs, collection | maxExisting | maxExisting | No | No | Yes | No | No | No |
| `requireDb` | `services/firebase/ordersFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `upsertOrder` | `services/firebase/ordersFirebaseService.ts` | Public | order | - | - | recordPerfNoopWrite, setDoc | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/paymentAgentLedgerFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentLedgerFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentLedgerFirebaseService.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentLedgerFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | Yes | Yes |
| `createPaymentAgentLedgerEntry` | `services/firebase/paymentAgentLedgerFirebaseService.ts` | Public | entry | Promise<PaymentAgentLedgerEntry> | collection | addDoc | - | No | No | Yes | No | Yes | Yes |
| `listPaymentAgentLedgerEntries` | `services/firebase/paymentAgentLedgerFirebaseService.ts` | Public | agentId | Promise<PaymentAgentLedgerEntry[]> | collection, query, where, getDocs | - | - | No | No | Yes | No | Yes | Yes |
| `requireDb` | `services/firebase/paymentAgentLedgerFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | getSettlementRepairKey | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | getSettlementRepairKey | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | getSettlementRepairKey | isEquivalentActiveSettlementEntry(existing, entry) | isEquivalentActiveSettlementEntry(existing, entry) | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | getSettlementRepairKey | desired, isEquivalentActiveSettlementEntry(entry, desired) | desired, isEquivalentActiveSettlementEntry(entry, desired) | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | getSettlementRepairKey | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | event | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | event | - | - | agentId | agentId | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | order | - | getOrderPaymentAgentSplits(order).flatMap, getOrderPaymentAgentSplits, getOrderPaymentAgentSplitSettlementEntryId | isLiveRepairOrder(order), split.settlementSnapshot, (assignedAmount > 0), hasRealPaymentAgentSplits(order) | isLiveRepairOrder(order), split.settlementSnapshot, (assignedAmount > 0), hasRealPaymentAgentSplits(order) | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | getOrderPaymentAgentSplitSettlementEntryId | split.settlementSnapshot, (assignedAmount > 0), hasRealPaymentAgentSplits(order) | split.settlementSnapshot, (assignedAmount > 0), hasRealPaymentAgentSplits(order) | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agent | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | getPaymentAgentSplitAgentId | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | sum, split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | sum, split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | sum, event | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | sum, split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | event | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | getPaymentAgentSplitAgentId | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | getPaymentAgentSplitAgentId | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | a, b | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | tx | - | - | recordPerfEvent, snap.exists() | snap.exists() | No | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | tx | - | collection | entrySnap.exists(), agentSnap.exists() | entrySnap.exists(), agentSnap.exists() | Yes | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agent | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | a, b | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agent | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | log | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | log | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | getPaymentAgentSplitAgentId | agentId | agentId | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry, index | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | tx | - | - | applySettlementDelta, applyAgentUpdate, recordPerfEvent, agentSnap.exists(), 1, current, isActiveSettlementEntry(existing) | agentSnap.exists(), 1, current, isActiveSettlementEntry(existing) | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agentId | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | tx | - | getOrderPaymentAgentLedgerEntryIds | applySettlementDelta, recordPerfEvent, snap.exists(), isActiveSettlementEntry(existing), agentSnap.exists(), agentId, current, 1 | snap.exists(), isActiveSettlementEntry(existing), agentSnap.exists(), agentId, current, 1 | No | No | Yes | No | Yes | Yes |
| `<anonymous>` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agentId | - | - | - | - | Yes | No | No | No | Yes | No |
| `applyAgentUpdate` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agentId, direction, entry | - | - | applySettlementDelta, current | current | No | No | No | No | Yes | Yes |
| `applyOrderSettlement` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | order | - | getOrderPaymentAgentSplits, getPaymentAgentSplitAgentId, getOrderPaymentAgentLedgerEntryIds, listLivePaymentAgentOrdersFromDb | reverseSettlement, runTransaction, applySettlementDelta, applyAgentUpdate, recordPerfEvent, isOrderEligibleForCreditSettlement(order), splitValidation.isValid, agentId, agentSnap.exists(), 1, current, isActiveSettlementEntry(existing) | isOrderEligibleForCreditSettlement(order), splitValidation.isValid, agentId, agentSnap.exists(), 1, current, isActiveSettlementEntry(existing) | No | No | Yes | No | Yes | Yes |
| `applySettlementDelta` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agent, entry, direction, now | PaymentAgent | - | clamp(entry.creditUsed ?? 0) | clamp(entry.creditUsed ?? 0) | Yes | No | No | No | Yes | No |
| `applyTestingPaymentAgentRepair` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | - | - | listLivePaymentAgentOrdersFromDb, getMissingSettlementLedgerRepairs, getCacheMismatchAgents | setDoc, splitRepair.changed, repairedOrders, repairedSplits, repairedLedgerRows, recomputedAgents | splitRepair.changed, repairedOrders, repairedSplits, repairedLedgerRows, recomputedAgents | No | No | Yes | No | Yes | Yes |
| `buildOpeningCreditEntry` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agent, amount, now | PaymentAgentLedgerEntry | - | - | - | Yes | No | No | No | Yes | No |
| `clamp` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | n | - | - | - | - | Yes | No | No | No | Yes | No |
| `computeAgentFinanceFromRawFacts` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agent, orders, ledger | AgentFinanceComputation | - | - | - | Yes | No | No | No | Yes | No |
| `deletePaymentAgent` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | id | - | - | deleteDoc, existing | existing | No | No | Yes | No | Yes | No |
| `deletePaymentAgentLedgerEntry` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | entryId | - | collection, getDoc | runTransaction, entrySnap.exists(), agentSnap.exists(), targetAgentId | entrySnap.exists(), agentSnap.exists(), targetAgentId | No | No | Yes | No | Yes | Yes |
| `getCacheMismatchAgents` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agents, orders, ledger | - | - | - | - | Yes | No | No | No | Yes | No |
| `getMissingSettlementLedgerRepairs` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | orders, ledger | MissingSettlementLedgerRepair[] | getOrderPaymentAgentSplits(order).flatMap, getOrderPaymentAgentSplits, getOrderPaymentAgentSplitSettlementEntryId | isLiveRepairOrder(order), split.settlementSnapshot, (assignedAmount > 0), hasRealPaymentAgentSplits(order) | isLiveRepairOrder(order), split.settlementSnapshot, (assignedAmount > 0), hasRealPaymentAgentSplits(order) | Yes | No | No | No | Yes | Yes |
| `getPaymentAgentById` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | id | - | getDoc | snap.exists() | snap.exists() | No | No | Yes | No | Yes | No |
| `getSettlementRepairKey` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `groupPaymentAgentEventsByAgent` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | order | - | - | agentId | agentId | Yes | No | No | No | Yes | No |
| `isActiveSettlementEntry` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `isEquivalentActiveSettlementEntry` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | existing, desired | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `isLiveRepairOrder` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | No |
| `listLivePaymentAgentOrdersFromDb` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | Promise<Order[]> | getDocs, collection | - | - | No | No | Yes | No | Yes | No |
| `listPaymentAgentLedger` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | agentId | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `listPaymentAgents` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | - | - | getDocs, collection | - | - | No | No | Yes | No | Yes | No |
| `listSavedOrdersFromDb` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | Promise<Order[]> | getDocs, collection | - | - | No | No | Yes | No | Yes | No |
| `makeId` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | Yes | No |
| `rebuildOrderSplitsFromEvents` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | order | - | getOrderPaymentAgentSplits, getPaymentAgentSplitAgentId | repairedSplitCount, eventGroups.has(getPaymentAgentSplitAgentId(split)) | repairedSplitCount, eventGroups.has(getPaymentAgentSplitAgentId(split)) | Yes | No | No | No | Yes | No |
| `recalculatePaymentAgentsFromOrders` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | orders | - | listSavedOrdersFromDb | - | - | Yes | No | No | No | Yes | Yes |
| `recordPaymentToAgent` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | agentId, payment | - | collection | runTransaction, recordPerfEvent, (Number(payment.amount) > 0), snap.exists() | (Number(payment.amount) > 0), snap.exists() | No | No | Yes | No | Yes | Yes |
| `repairOrderSettlementEntriesFromSplits` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | order, allLedger | Promise<PaymentAgentRepairLog[]> | getOrderPaymentAgentSplits, getSettlementRepairKey | setDoc, validation.isValid, isEquivalentActiveSettlementEntry(existing, entry), desired, isEquivalentActiveSettlementEntry(entry, desired) | validation.isValid, isEquivalentActiveSettlementEntry(existing, entry), desired, isEquivalentActiveSettlementEntry(entry, desired) | No | No | Yes | No | Yes | Yes |
| `repairPaymentAgentsFromSavedOrders` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | - | - | listSavedOrdersFromDb, getOrderPaymentAgentSplits | setDoc, isOrderEligibleForCreditSettlement(order), validation.isValid, split.settlementSnapshot, existing, settlementEntriesCreatedOrUpdated, desiredOpeningBalance, openingBalancesBackfilled, duplicateOpeningEntriesDeactivated, canonicalOpeningEntry, openingEntriesCreatedOrUpdated | isOrderEligibleForCreditSettlement(order), validation.isValid, split.settlementSnapshot, existing, settlementEntriesCreatedOrUpdated, desiredOpeningBalance, openingBalancesBackfilled, duplicateOpeningEntriesDeactivated, canonicalOpeningEntry, openingEntriesCreatedOrUpdated | No | No | Yes | No | Yes | Yes |
| `requireDb` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | Yes | No |
| `reverseOrderSettlement` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | order | - | getOrderPaymentAgentLedgerEntryIds, listLivePaymentAgentOrdersFromDb | runTransaction, applySettlementDelta, recordPerfEvent, order.id, snap.exists(), isActiveSettlementEntry(existing), agentSnap.exists(), agentId, current, 1 | order.id, snap.exists(), isActiveSettlementEntry(existing), agentSnap.exists(), agentId, current, 1 | No | No | Yes | No | Yes | Yes |
| `splitCreditUsedAmount` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `splitRemainingPayableAmount` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `syncPaymentAgentFinanceFromDb` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agentId | Promise<PaymentAgent> | listLivePaymentAgentOrdersFromDb | - | - | Yes | No | No | No | Yes | Yes |
| `toSplitSettlementSnapshot` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | split | PaymentAgentSplitSettlementSnapshot | - | - | - | Yes | No | No | No | Yes | No |
| `upsertPaymentAgent` | `services/firebase/paymentAgentsFirebaseService.ts` | Public | agent | - | - | recordPerfNoopWrite, setDoc | - | No | No | Yes | No | Yes | No |
| `writeRecomputedAgentFinance` | `services/firebase/paymentAgentsFirebaseService.ts` | Private | agentId, orders, ledger | Promise<PaymentAgent> | - | recordPerfNoopWrite, setDoc, current | current | No | No | Yes | No | Yes | No |
| `<anonymous>` | `services/firebase/productsFirebaseService.ts` | Private | - | - | collection | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/productsFirebaseService.ts` | Private | d | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/productsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/productsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `archiveProduct` | `services/firebase/productsFirebaseService.ts` | Public | id | - | - | existing | existing | Yes | No | No | No | No | No |
| `getProductById` | `services/firebase/productsFirebaseService.ts` | Public | id | - | getDoc | snapshot.exists() | snapshot.exists() | No | No | Yes | No | No | No |
| `listProducts` | `services/firebase/productsFirebaseService.ts` | Public | - | - | getDocs, collection | - | - | No | No | Yes | No | No | No |
| `makeId` | `services/firebase/productsFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `normalizeProduct` | `services/firebase/productsFirebaseService.ts` | Private | product, existing | Product | - | - | - | Yes | No | No | No | No | No |
| `requireDb` | `services/firebase/productsFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `upsertProduct` | `services/firebase/productsFirebaseService.ts` | Public | product | - | - | recordPerfNoopWrite, setDoc | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/recycleBinFirebaseService.ts` | Private | row | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/recycleBinFirebaseService.ts` | Private | a, b | - | - | - | - | Yes | No | No | No | No | No |
| `businessId` | `services/firebase/recycleBinFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `getRecycleBinEntryById` | `services/firebase/recycleBinFirebaseService.ts` | Public | id | - | getDoc | snap.exists() | snap.exists() | No | No | Yes | No | No | No |
| `listRecycleBinEntries` | `services/firebase/recycleBinFirebaseService.ts` | Public | - | - | getDocs, collection | - | - | No | No | Yes | No | No | No |
| `makeId` | `services/firebase/recycleBinFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `requireDb` | `services/firebase/recycleBinFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `upsertRecycleBinEntry` | `services/firebase/recycleBinFirebaseService.ts` | Public | entry | - | - | setDoc | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | - | - | query, where | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | row | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | - | - | - | - | - | No | No | Yes | No | No | No |
| `businessId` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `ensureReferenceRecord` | `services/firebase/referenceRecordsFirebaseService.ts` | Public | input | Promise<{ record: ReferenceRecord; created: boolean }> | - | recordPerfNoopWrite, setDoc, cleanValue, existing | cleanValue, existing | No | No | Yes | No | No | No |
| `getReferenceRecordById` | `services/firebase/referenceRecordsFirebaseService.ts` | Public | id | - | getDoc | snap.exists() | snap.exists() | No | No | Yes | No | No | No |
| `listReferenceRecords` | `services/firebase/referenceRecordsFirebaseService.ts` | Public | type | - | collection, getDocs, query, where | - | - | No | No | Yes | No | No | No |
| `makeReferenceId` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | type, value | - | - | - | - | Yes | No | No | No | No | No |
| `normalizeReferenceValue` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | value | - | - | - | - | Yes | No | No | No | No | No |
| `requireDb` | `services/firebase/referenceRecordsFirebaseService.ts` | Private | - | - | getFirestoreDb | db | db | Yes | No | No | No | No | No |
| `upsertReferenceRecord` | `services/firebase/referenceRecordsFirebaseService.ts` | Public | record | - | - | recordPerfNoopWrite, setDoc | - | No | No | Yes | No | No | No |
| `<anonymous>` | `services/mock/customersMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/customersMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/customersMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `deleteCustomer` | `services/mock/customersMockService.ts` | Public | id | - | getRows | - | - | Yes | No | No | No | No | No |
| `getCustomerById` | `services/mock/customersMockService.ts` | Public | id | - | getRows().find, getRows | - | - | Yes | No | No | No | No | No |
| `getRows` | `services/mock/customersMockService.ts` | Private | - | - | - | inMemoryCustomers | inMemoryCustomers | Yes | No | No | No | No | No |
| `listCustomers` | `services/mock/customersMockService.ts` | Public | - | - | getRows | - | - | Yes | No | No | No | No | No |
| `recordPaymentToCustomer` | `services/mock/customersMockService.ts` | Public | customerId, input | - | getRows, getCustomerCurrentReceivable, getCustomerTotalReceivable, getCustomerStoreCredit, getCustomerTotalReceived | (amount > 0), rows[idx] | (amount > 0), rows[idx] | Yes | No | No | No | Yes | No |
| `seedRows` | `services/mock/customersMockService.ts` | Private | - | Customer[] | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/orderNumberSeriesMockService.ts` | Private | series | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/orderNumberSeriesMockService.ts` | Private | series | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/orderNumberSeriesMockService.ts` | Private | series | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/orderNumberSeriesMockService.ts` | Private | series | - | - | - | - | Yes | No | No | No | No | No |
| `createOrderNumberSeries` | `services/mock/orderNumberSeriesMockService.ts` | Public | input, orders | - | getMergedSeries | createSeriesRecord, mockSeries | mockSeries | No | No | No | No | No | No |
| `deleteOrderNumberSeries` | `services/mock/orderNumberSeriesMockService.ts` | Public | id | - | - | mockSeries | mockSeries | Yes | No | No | No | No | No |
| `getMergedSeries` | `services/mock/orderNumberSeriesMockService.ts` | Private | orders | OrderNumberSeries[] | - | - | - | Yes | No | No | No | No | No |
| `listOrderNumberSeries` | `services/mock/orderNumberSeriesMockService.ts` | Public | orders | - | getMergedSeries | - | - | Yes | No | No | No | No | No |
| `syncOrderNumberSeriesFromOrder` | `services/mock/orderNumberSeriesMockService.ts` | Public | order, orders | - | getMergedSeries | parsed, existing, mockSeries | parsed, existing, mockSeries | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/ordersMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/ordersMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/ordersMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/ordersMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/ordersMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `allocateNextOrderNumber` | `services/mock/ordersMockService.ts` | Public | - | - | - | maxExisting | maxExisting | Yes | No | No | No | No | No |
| `archiveOrder` | `services/mock/ordersMockService.ts` | Public | id | - | - | mockOrders | mockOrders | Yes | No | No | No | No | No |
| `autosaveDraft` | `services/mock/ordersMockService.ts` | Public | order | - | - | - | - | Yes | No | No | No | No | No |
| `deleteOrder` | `services/mock/ordersMockService.ts` | Public | id | - | - | mockOrders | mockOrders | Yes | No | No | No | No | No |
| `getOrderById` | `services/mock/ordersMockService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `listDraftOrders` | `services/mock/ordersMockService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `listOrders` | `services/mock/ordersMockService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `parseOrderNo` | `services/mock/ordersMockService.ts` | Private | value | number \| null | - | value, m | value, m | Yes | No | No | No | No | No |
| `peekNextOrderNumber` | `services/mock/ordersMockService.ts` | Public | - | - | - | maxExisting | maxExisting | Yes | No | No | No | No | No |
| `upsertOrder` | `services/mock/ordersMockService.ts` | Public | order | - | - | mockOrders[idx] | mockOrders[idx] | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | agent | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | agent | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | agent | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | a | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | agent | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/paymentAgentsMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | Yes | No |
| `applyTestingPaymentAgentRepair` | `services/mock/paymentAgentsMockService.ts` | Public | - | - | - | - | - | Yes | No | No | No | Yes | No |
| `clamp` | `services/mock/paymentAgentsMockService.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | No |
| `deletePaymentAgent` | `services/mock/paymentAgentsMockService.ts` | Public | id | - | - | - | - | Yes | No | No | No | Yes | No |
| `deletePaymentAgentLedgerEntry` | `services/mock/paymentAgentsMockService.ts` | Public | entryId | - | - | entry, paymentAgentsState[agentIndex], paymentAgentLedgerState[entryIndex], paymentAgentLedgerState | entry, paymentAgentsState[agentIndex], paymentAgentLedgerState[entryIndex], paymentAgentLedgerState | Yes | No | No | No | Yes | Yes |
| `getPaymentAgentById` | `services/mock/paymentAgentsMockService.ts` | Public | id | - | - | - | - | Yes | No | No | No | Yes | No |
| `listPaymentAgentLedger` | `services/mock/paymentAgentsMockService.ts` | Public | agentId | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `listPaymentAgents` | `services/mock/paymentAgentsMockService.ts` | Public | - | - | - | - | - | Yes | No | No | No | Yes | No |
| `recalculatePaymentAgentsFromOrders` | `services/mock/paymentAgentsMockService.ts` | Public | orders | - | - | paymentAgentsState | paymentAgentsState | Yes | No | No | No | Yes | No |
| `recordPaymentToAgent` | `services/mock/paymentAgentsMockService.ts` | Public | agentId, payment | - | - | paymentAgentsState[idx], paymentAgentLedgerState | paymentAgentsState[idx], paymentAgentLedgerState | Yes | No | No | No | Yes | Yes |
| `repairPaymentAgentsFromSavedOrders` | `services/mock/paymentAgentsMockService.ts` | Public | - | - | - | paymentAgentsState | paymentAgentsState | Yes | No | No | No | Yes | No |
| `syncMockPaymentAgentFinance` | `services/mock/paymentAgentsMockService.ts` | Private | agentId | - | - | paymentAgentsState[agentIndex] | paymentAgentsState[agentIndex] | Yes | No | No | No | Yes | No |
| `upsertPaymentAgent` | `services/mock/paymentAgentsMockService.ts` | Public | agent | - | - | paymentAgentsState[idx], paymentAgentsState | paymentAgentsState[idx], paymentAgentsState | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/mock/productsMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/productsMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/productsMockService.ts` | Private | p | - | - | - | - | Yes | No | No | No | No | No |
| `archiveProduct` | `services/mock/productsMockService.ts` | Public | id | - | - | productsState | productsState | Yes | No | No | No | No | No |
| `getProductById` | `services/mock/productsMockService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `listProducts` | `services/mock/productsMockService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `upsertProduct` | `services/mock/productsMockService.ts` | Public | product | - | - | productsState[idx], productsState | productsState[idx], productsState | Yes | No | No | No | No | No |
| `<anonymous>` | `services/mock/suppliersMockService.ts` | Private | x | - | - | - | - | Yes | No | No | No | No | No |
| `getSupplierById` | `services/mock/suppliersMockService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `listSuppliers` | `services/mock/suppliersMockService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `mockSuppliers` | `services/mock/suppliersMockService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `deepClone` | `services/mock/utils.ts` | Public | value | T | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | id | - | - | context.knownCustomerIds.has(id) | context.knownCustomerIds.has(id) | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | item | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | item | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | item | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | item | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | item | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | item | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | item | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | activeOrder | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | activeOrder | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | activeOrder | - | getOrderPaymentAgentLinkedAgentIds | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | activeOrder | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | order | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | order | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | order | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | order | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | order | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderLifecycleService.ts` | Private | order | - | getOrderPaymentAgentLinkedAgentIds | - | - | Yes | No | No | No | Yes | No |
| `createRecycleEntry` | `services/orderLifecycleService.ts` | Private | input | - | getRecycleBinFirebaseService | - | - | Yes | No | No | No | No | No |
| `createReferenceSnapshotLabel` | `services/orderLifecycleService.ts` | Private | record | - | - | - | - | Yes | No | No | No | No | No |
| `deterministicRecycleBinId` | `services/orderLifecycleService.ts` | Private | itemType, itemId | - | - | - | - | Yes | No | No | No | No | No |
| `ensureLifecycle` | `services/orderLifecycleService.ts` | Private | current, patch | LifecycleMetadata | - | - | - | Yes | No | No | No | No | No |
| `getRecycleBinFirebaseService` | `services/orderLifecycleService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `getReferenceRecordsFirebaseService` | `services/orderLifecycleService.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `isActiveOrder` | `services/orderLifecycleService.ts` | Private | order | - | - | - | - | Yes | No | No | No | No | No |
| `isFirebaseLifecycleEnabled` | `services/orderLifecycleService.ts` | Private | - | - | - | isFirebaseConfigured() | isFirebaseConfigured() | Yes | No | No | No | No | No |
| `listRecycleBin` | `services/orderLifecycleService.ts` | Public | - | - | getRecycleBinFirebaseService | isFirebaseLifecycleEnabled() | isFirebaseLifecycleEnabled() | Yes | No | No | No | No | No |
| `logCustomerDeleteAudit` | `services/orderLifecycleService.ts` | Private | payload | - | - | CUSTOMER_DELETE_AUDIT_ENABLED | CUSTOMER_DELETE_AUDIT_ENABLED | Yes | No | No | No | No | No |
| `markRecycleEntryRestored` | `services/orderLifecycleService.ts` | Private | entryId, existing, restoredBy | - | - | createRecycleEntry, entryId | entryId | No | No | No | No | No | No |
| `orderUsesReference` | `services/orderLifecycleService.ts` | Private | order, type, value | - | - | normalized | normalized | Yes | No | No | No | No | No |
| `restoreOrder` | `services/orderLifecycleService.ts` | Public | orderId, restoredBy | - | getOrdersService, getProductsService, getCustomersService, getPaymentAgentsService, getReferenceRecordsFirebaseService, getRecycleBinFirebaseService | isFirebaseLifecycleEnabled(), order, product, customer, customersService.upsertCustomer, agent, record | isFirebaseLifecycleEnabled(), order, product, customer, customersService.upsertCustomer, agent, record | Yes | No | No | No | Yes | Yes |
| `restoreRecycleBinItem` | `services/orderLifecycleService.ts` | Public | entryId, restoredBy | - | getRecycleBinFirebaseService, getReferenceRecordsFirebaseService, getProductsService, getCustomersService, getPaymentAgentsService | isFirebaseLifecycleEnabled(), entry, product, customer, customersService.upsertCustomer, agent, record | isFirebaseLifecycleEnabled(), entry, product, customer, customersService.upsertCustomer, agent, record | Yes | No | No | No | Yes | No |
| `safeDeleteCustomer` | `services/orderLifecycleService.ts` | Public | customerId, deletedBy | - | getCustomersService, getOrdersService | createRecycleEntry, isFirebaseLifecycleEnabled(), customer, customersService.upsertCustomer | isFirebaseLifecycleEnabled(), customer, customersService.upsertCustomer | No | No | No | No | No | No |
| `safeDeletePaymentAgent` | `services/orderLifecycleService.ts` | Public | agentId, deletedBy | - | getPaymentAgentsService, getOrdersService, getOrderPaymentAgentLinkedAgentIds(order).includes, getOrderPaymentAgentLinkedAgentIds | createRecycleEntry, isFirebaseLifecycleEnabled(), agent, agent.lifecycle?.createdByOrder | isFirebaseLifecycleEnabled(), agent, agent.lifecycle?.createdByOrder | No | No | No | No | Yes | No |
| `safeDeleteProduct` | `services/orderLifecycleService.ts` | Public | productId, deletedBy | - | getProductsService, getOrdersService | createRecycleEntry, isFirebaseLifecycleEnabled(), product | isFirebaseLifecycleEnabled(), product | No | No | No | No | No | No |
| `softDeleteOrder` | `services/orderLifecycleService.ts` | Public | order, deletedBy | - | getOrdersService, getProductsService, getCustomersService, getPaymentAgentsService, getReferenceRecordsFirebaseService, getOrderPaymentAgentLinkedAgentIds(activeOrder).includes, getOrderPaymentAgentLinkedAgentIds | createRecycleEntry, createReferenceSnapshotLabel, isFirebaseLifecycleEnabled(), product, customer, customersService.upsertCustomer, agent, record | isFirebaseLifecycleEnabled(), product, customer, customersService.upsertCustomer, agent, record | No | No | No | No | Yes | Yes |
| `syncOrderLifecycleMetadata` | `services/orderLifecycleService.ts` | Public | order, context | - | getReferenceRecordsFirebaseService, getProductsService, getCustomersService, getOrdersService, getOrderPaymentAgentLinkedAgentIds, getOrderPaymentAgentLedgerEntryIds | isFirebaseLifecycleEnabled(), context.knownCustomerIds.has(id), product, customer, customersService.upsertCustomer | isFirebaseLifecycleEnabled(), context.knownCustomerIds.has(id), product, customer, customersService.upsertCustomer | Yes | No | No | No | Yes | Yes |
| `unique` | `services/orderLifecycleService.ts` | Private | values | - | - | - | - | Yes | No | No | No | No | No |
| `createOrderNumberSeries` | `services/orderNumberSeriesService.ts` | Public | input, orders | - | - | - | - | Yes | No | No | No | No | No |
| `deleteOrderNumberSeries` | `services/orderNumberSeriesService.ts` | Public | id, orders | - | - | - | - | Yes | No | No | No | No | No |
| `getOrderNumberSeriesService` | `services/orderNumberSeriesService.ts` | Public | - | OrderNumberSeriesService | - | isFirebaseConfigured() | isFirebaseConfigured() | Yes | No | No | No | No | No |
| `listOrderNumberSeries` | `services/orderNumberSeriesService.ts` | Public | orders | - | - | - | - | Yes | No | No | No | No | No |
| `syncOrderNumberSeriesFromOrder` | `services/orderNumberSeriesService.ts` | Public | order, orders | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderNumberService.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `ensureFinalOrderNumber` | `services/orderNumberService.ts` | Public | order | Promise<string> | getOrdersService | duplicate, service.allocateNextOrderNumber | duplicate, service.allocateNextOrderNumber | Yes | No | No | No | No | No |
| `isValidFinalOrderNumber` | `services/orderNumberService.ts` | Public | value | boolean | - | value | value | Yes | No | No | No | No | No |
| `normalizeOrderNumberError` | `services/orderNumberService.ts` | Private | error, action | Error | - | - | - | Yes | No | No | No | No | No |
| `peekNextOrderNumber` | `services/orderNumberService.ts` | Public | - | Promise<string> | getOrdersService | service.peekNextOrderNumber | service.peekNextOrderNumber | Yes | No | No | No | No | No |
| `allocateNextOrderNumber` | `services/ordersService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `archiveOrder` | `services/ordersService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `autosaveDraft` | `services/ordersService.ts` | Public | order | - | - | - | - | Yes | No | No | No | No | No |
| `deleteOrder` | `services/ordersService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `getOrderById` | `services/ordersService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `getOrdersService` | `services/ordersService.ts` | Public | - | OrdersService | - | selection.hasFirebaseConfig, isFirebaseConfigured() | selection.hasFirebaseConfig, isFirebaseConfigured() | Yes | No | No | No | No | No |
| `listDraftOrders` | `services/ordersService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `listOrders` | `services/ordersService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `peekNextOrderNumber` | `services/ordersService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `upsertOrder` | `services/ordersService.ts` | Public | order | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/orderValidation.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/orderValidation.ts` | Private | event | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/orderValidation.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `getMeaningfulOrderLines` | `services/orderValidation.ts` | Public | lines | - | - | - | - | Yes | No | No | No | No | No |
| `hasAnyDraftContent` | `services/orderValidation.ts` | Public | order | - | getOrderPaymentAgentSplits(order).some, getOrderPaymentAgentSplits | - | - | Yes | No | No | No | Yes | No |
| `isMeaningfulLine` | `services/orderValidation.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `validateOrderForSave` | `services/orderValidation.ts` | Public | order | OrderValidationResult | getMeaningfulOrderLines | order.date?.trim() | order.date?.trim() | Yes | No | No | No | No | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | order | - | getOrderPaymentAgentSplits(order)         .filter, getOrderPaymentAgentSplits | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | sum, row | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | sum, row | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | row | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | order | - | getOrderPaymentAgentSplits(order)       .filter, getOrderPaymentAgentSplits | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentDirectFinanceSync.ts` | Private | event | - | - | runningCredit, runningDue | runningCredit, runningDue | Yes | No | No | No | Yes | No |
| `calculatePaymentAgentLiveFinance` | `services/paymentAgentDirectFinanceSync.ts` | Public | agent, orders, ledger | PaymentAgentLiveFinance | getOrderPaymentAgentSplits(order)         .filter((split) => splitBelongsToAgent(agent, split))         .map, getOrderPaymentAgentSplits(order)         .filter, getOrderPaymentAgentSplits | - | - | Yes | No | No | No | Yes | Yes |
| `clamp` | `services/paymentAgentDirectFinanceSync.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | No |
| `computePaymentAgentDirectFinance` | `services/paymentAgentDirectFinanceSync.ts` | Public | agent, orders, ledger | PaymentAgentDirectFinanceFields | getPaymentAgentDirectOrderFacts(agent, orders).map, getPaymentAgentDirectOrderFacts | runningCredit, runningDue | runningCredit, runningDue | Yes | No | No | No | Yes | Yes |
| `getPaymentAgentDirectOrderFacts` | `services/paymentAgentDirectFinanceSync.ts` | Public | agent, orders | PaymentAgentDirectOrderFact[] | getOrderPaymentAgentSplits(order)       .filter((split) => splitBelongsToAgent(agent, split))       .map, getOrderPaymentAgentSplits(order)       .filter, getOrderPaymentAgentSplits | - | - | Yes | No | No | No | Yes | No |
| `isLivePaymentAgentOrder` | `services/paymentAgentDirectFinanceSync.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | No |
| `normalizeText` | `services/paymentAgentDirectFinanceSync.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | No |
| `splitAssignedAmount` | `services/paymentAgentDirectFinanceSync.ts` | Private | order, split | - | getOrderPaymentAgentSplits | - | - | Yes | No | No | No | Yes | No |
| `splitBelongsToAgent` | `services/paymentAgentDirectFinanceSync.ts` | Public | agent, split | - | getPaymentAgentSplitAgentId | splitAgentId | splitAgentId | Yes | No | No | No | Yes | No |
| `splitOrderPortionAmount` | `services/paymentAgentDirectFinanceSync.ts` | Public | order, split | - | getOrderPaymentAgentSplits | - | - | Yes | No | No | No | Yes | No |
| `splitRemainingAmount` | `services/paymentAgentDirectFinanceSync.ts` | Private | split, assigned, creditUsed | - | - | - | - | Yes | No | No | No | Yes | No |
| `splitUsedAmount` | `services/paymentAgentDirectFinanceSync.ts` | Public | split | - | - | - | - | Yes | No | No | No | Yes | No |
| `clampCount` | `services/paymentAgentFinance.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | No |
| `clampMoney` | `services/paymentAgentFinance.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | No |
| `getPaymentAgentDirectFinance` | `services/paymentAgentFinance.ts` | Public | agent | PaymentAgentDirectFinanceSnapshot | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentSelectors.ts` | Private | agent | - | getPaymentAgentDirectFinance | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/paymentAgentSelectors.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | No |
| `getPaymentAgentFinanceSummary` | `services/paymentAgentSelectors.ts` | Public | agents, orders, entries, customers | - | getPaymentAgentDirectFinance | - | - | Yes | No | No | No | Yes | No |
| `applyOrderSettlement` | `services/paymentAgentsService.ts` | Public | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `applyTestingPaymentAgentRepair` | `services/paymentAgentsService.ts` | Public | - | - | - | paymentAgentsFirebaseService.applyTestingPaymentAgentRepair | paymentAgentsFirebaseService.applyTestingPaymentAgentRepair | Yes | No | No | No | Yes | No |
| `deletePaymentAgent` | `services/paymentAgentsService.ts` | Public | id | - | - | - | - | Yes | No | No | No | Yes | No |
| `deletePaymentAgentLedgerEntry` | `services/paymentAgentsService.ts` | Public | entryId | - | - | paymentAgentsFirebaseService.deletePaymentAgentLedgerEntry | paymentAgentsFirebaseService.deletePaymentAgentLedgerEntry | Yes | No | No | No | Yes | Yes |
| `getPaymentAgentById` | `services/paymentAgentsService.ts` | Public | id | - | - | - | - | Yes | No | No | No | Yes | No |
| `getPaymentAgentsService` | `services/paymentAgentsService.ts` | Public | - | PaymentAgentsService | - | isFirebaseConfigured(), paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders, paymentAgentsFirebaseService.applyTestingPaymentAgentRepair, paymentAgentsFirebaseService.deletePaymentAgentLedgerEntry | isFirebaseConfigured(), paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders, paymentAgentsFirebaseService.applyTestingPaymentAgentRepair, paymentAgentsFirebaseService.deletePaymentAgentLedgerEntry | Yes | No | No | No | Yes | Yes |
| `listPaymentAgentLedger` | `services/paymentAgentsService.ts` | Public | agentId | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `listPaymentAgents` | `services/paymentAgentsService.ts` | Public | - | - | - | - | - | Yes | No | No | No | Yes | No |
| `recalculatePaymentAgentsFromOrders` | `services/paymentAgentsService.ts` | Public | orders | - | - | - | - | Yes | No | No | No | Yes | No |
| `recordPaymentToAgent` | `services/paymentAgentsService.ts` | Public | agentId, payment | - | - | - | - | Yes | No | No | No | Yes | No |
| `repairPaymentAgentsFromSavedOrders` | `services/paymentAgentsService.ts` | Public | - | - | - | paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders | paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders | Yes | No | No | No | Yes | No |
| `reverseOrderSettlement` | `services/paymentAgentsService.ts` | Public | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `upsertPaymentAgent` | `services/paymentAgentsService.ts` | Public | agent | - | - | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/productCatalogSync.ts` | Private | s | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/productCatalogSync.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/productCatalogSync.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `archiveProductsForOrder` | `services/productCatalogSync.ts` | Public | order | - | - | archiveProductsForRemovedOrderLines | - | No | No | No | No | No | No |
| `archiveProductsForRemovedOrderLines` | `services/productCatalogSync.ts` | Public | orderId, removedLineIds | - | getProductsService | - | - | Yes | No | No | No | No | No |
| `createFallbackProductIdFromOrderLine` | `services/productCatalogSync.ts` | Public | order, line | - | - | - | - | Yes | No | No | No | No | No |
| `isDataUrl` | `services/productCatalogSync.ts` | Private | v | - | - | !v, v | !v, v | Yes | No | No | No | No | No |
| `isHttpUrl` | `services/productCatalogSync.ts` | Private | v | - | - | !v, v | !v, v | Yes | No | No | No | No | No |
| `meaningfulLine` | `services/productCatalogSync.ts` | Private | l | - | - | (joinLineDetails(l) \|\| l.marka?.trim() \|\| l.productPhotoUrl \|\| l.photoUrl \|\| Number(l.totalCtns) > 0 \|\| Number(l.pcsPerCtn) > 0 \|\| Number(l.rmbPerPcs) > 0) | (joinLineDetails(l) \|\| l.marka?.trim() \|\| l.productPhotoUrl \|\| l.photoUrl \|\| Number(l.totalCtns) > 0 \|\| Number(l.pcsPerCtn) > 0 \|\| Number(l.rmbPerPcs) > 0) | Yes | No | No | No | No | No |
| `productFromOrderLine` | `services/productCatalogSync.ts` | Public | order, line, index | Promise<Product> | getProductsService | createFallbackProductIdFromOrderLine | - | No | No | No | No | No | No |
| `syncOrderLinesToProducts` | `services/productCatalogSync.ts` | Public | order | Promise<{ synced: number; failed: number; failures: ProductSyncFailure[] }> | getProductsService | createFallbackProductIdFromOrderLine, i, order.id, failed, line.id, meaningfulLine(line), synced | i, order.id, failed, line.id, meaningfulLine(line), synced | No | No | No | No | No | No |
| `uniqueAppend` | `services/productCatalogSync.ts` | Private | arr, value | string[] | - | - | - | Yes | No | No | No | No | No |
| `archiveProduct` | `services/productsService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `getProductById` | `services/productsService.ts` | Public | id | - | - | - | - | Yes | No | No | No | No | No |
| `getProductsService` | `services/productsService.ts` | Public | - | ProductsService | - | FIREBASE_PRODUCTS_FLAG, isFirebaseConfigured() | FIREBASE_PRODUCTS_FLAG, isFirebaseConfigured() | Yes | No | No | No | No | No |
| `listProducts` | `services/productsService.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `upsertProduct` | `services/productsService.ts` | Public | product | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | - | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | s, o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | - | - | getLineCustomerDisplay, getOrderPaymentAgentDisplay | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/selectors.ts` | Private | o | - | getLineCustomerDisplay, getOrderPaymentAgentDisplay | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/selectors.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | sum, l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | s | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | sum, l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | a | - | getOrderPaymentAgentLinkedAgentIds(o).includes, getOrderPaymentAgentLinkedAgentIds | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/selectors.ts` | Private | o | - | getOrderPaymentAgentLinkedAgentIds | - | - | Yes | No | No | No | Yes | No |
| `<anonymous>` | `services/selectors.ts` | Private | s, o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | c | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | s, o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | x, l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | p | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | s, l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/selectors.ts` | Private | s, l | - | - | - | - | Yes | No | No | No | No | No |
| `getCustomerStats` | `services/selectors.ts` | Public | customers, orders | - | - | - | - | Yes | No | No | No | No | No |
| `getDashboardIncludedStatuses` | `services/selectors.ts` | Public | - | - | - | - | - | Yes | No | No | No | No | No |
| `getDashboardRows` | `services/selectors.ts` | Public | orders, _suppliers, customers, paymentAgents | DashboardOrderRow[] | getLineCustomerDisplay, getOrderPaymentAgentDisplay | - | - | Yes | No | No | No | Yes | No |
| `getDashboardStats` | `services/selectors.ts` | Public | orders | DashboardStats | - | - | - | Yes | No | No | No | No | No |
| `getPaymentAgentStats` | `services/selectors.ts` | Public | paymentAgents, orders | - | getOrderPaymentAgentLinkedAgentIds(o).includes, getOrderPaymentAgentLinkedAgentIds | - | - | Yes | No | No | No | Yes | No |
| `getProductStats` | `services/selectors.ts` | Public | products, orders | - | - | - | - | Yes | No | No | No | No | No |
| `getSupplierStats` | `services/selectors.ts` | Public | suppliers, orders | - | - | - | - | Yes | No | No | No | No | No |
| `isDashboardOrder` | `services/selectors.ts` | Public | order | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/settlement/customerReceivableLedger.ts` | Private | item | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/customerReceivableLedger.ts` | Private | sum, item | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/customerReceivableLedger.ts` | Private | item | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/customerReceivableLedger.ts` | Private | sum, item | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `buildCustomerPaymentEntry` | `services/settlement/customerReceivableLedger.ts` | Public | customer, input, computed | CustomerLedgerEntry | - | - | - | Yes | No | No | No | Yes | Yes |
| `buildOrderReceivableEntry` | `services/settlement/customerReceivableLedger.ts` | Public | order, line, customerId | CustomerLedgerEntry | getOrderCustomerReceivableAmount | createCustomerReceivableHash | - | No | No | No | No | Yes | Yes |
| `buildOrderReceivableReversalEntry` | `services/settlement/customerReceivableLedger.ts` | Public | order, previous | CustomerLedgerEntry | - | - | - | Yes | No | No | No | Yes | Yes |
| `createCustomerReceivableHash` | `services/settlement/customerReceivableLedger.ts` | Public | order, line, customerId | - | getOrderCustomerReceivableAmount(order, line).toFixed, getOrderCustomerReceivableAmount | createHash("sha256").update(raw).digest("hex").slice, createHash("sha256").update(raw).digest, createHash("sha256").update, createHash | - | No | No | No | No | Yes | Yes |
| `getOrderCustomerReceivableAmount` | `services/settlement/customerReceivableLedger.ts` | Public | order, line | - | - | 1, allocatedShipping | 1, allocatedShipping | Yes | No | No | No | Yes | Yes |
| `lineAmount` | `services/settlement/customerReceivableLedger.ts` | Public | line | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `getOrderCreditExclusionReason` | `services/settlement/orderCreditEligibility.ts` | Public | order | string \| null | - | order, order.loadingDate, CREDIT_ACTIVE_STATUSES.includes(order.status as Order["status"]) | order, order.loadingDate, CREDIT_ACTIVE_STATUSES.includes(order.status as Order["status"]) | Yes | No | No | No | Yes | Yes |
| `isOrderEligibleForCreditSettlement` | `services/settlement/orderCreditEligibility.ts` | Public | order | boolean | getOrderCreditExclusionReason | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | byKey.has(key) | byKey.has(key) | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | line | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | split | - | getPaymentAgentSplitAgentId | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | getOrderCustomerSummary | usedAmount, pendingAmount, adjustmentAmount | usedAmount, pendingAmount, adjustmentAmount | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | getOrderCustomerSummary | restoredAmount | restoredAmount | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | event | - | - | runningDue, runningCredit, uncoveredAmount, runningUsed | runningDue, runningCredit, uncoveredAmount, runningUsed | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | event | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | event | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | orderId | orderId | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | getOrderPaymentAgentSplits(order).filter, getOrderPaymentAgentSplits, getOrderCustomerSummary | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | - | - | - | normalizedAgentId, settlementKeys.has(         entry.settlementEntryKey         \|\| (entry.sourceOrderId && entry.sourcePaymentAgentSplitId ? `${entry.sourceOrderId}:${entry.sourcePaymentAgentSplitId}` : "")         \|\| entry.sourceOrderId         \|\| entry.sourceOrderNumber         \|\| entry.id,       ), settlement, activeSettlement | normalizedAgentId, settlementKeys.has(         entry.settlementEntryKey         \|\| (entry.sourceOrderId && entry.sourcePaymentAgentSplitId ? `${entry.sourceOrderId}:${entry.sourcePaymentAgentSplitId}` : "")         \|\| entry.sourceOrderId         \|\| entry.sourceOrderNumber         \|\| entry.id,       ), settlement, activeSettlement | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | normalizedAgentId | normalizedAgentId | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | group, key | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | sum, entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | - | settlement, activeSettlement | settlement, activeSettlement | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | getOrderCustomerSummary | clamp(entry.creditUsed ?? 0) | clamp(entry.creditUsed ?? 0) | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | getOrderCustomerSummary | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | row | - | - | runningCredit, row.runningCreditLeft | runningCredit, row.runningCreditLeft | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | { creditDelta: _creditDelta, ...row } | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | getLineCustomerDisplay | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | line, index | - | getLineCustomerDisplay | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | creditUsed | creditUsed | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | event | - | - | runningCredit, openingRunningCredit | runningCredit, openingRunningCredit | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentAccounting.ts` | Private | left, right | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `buildCanonicalRows` | `services/settlement/paymentAgentAccounting.ts` | Private | summaryBase | - | getOrderPaymentAgentSplits(order).filter, getOrderPaymentAgentSplits, getOrderCustomerSummary | runningDue, runningCredit, uncoveredAmount, runningUsed, orderId | runningDue, runningCredit, uncoveredAmount, runningUsed, orderId | Yes | No | No | No | Yes | Yes |
| `buildFallbackSettlementEntries` | `services/settlement/paymentAgentAccounting.ts` | Private | order, agent | PaymentAgentLedgerEntry[] | getOrderPaymentAgentSplits(order).filter, getOrderPaymentAgentSplits, getPaymentAgentSplitAgentId | - | - | Yes | No | No | No | Yes | Yes |
| `buildPaymentAgentAccountingSummary` | `services/settlement/paymentAgentAccounting.ts` | Public | agent, orders, entries, customers | PaymentAgentAccountingSummary | - | normalizedAgentId, settlementKeys.has(         entry.settlementEntryKey         \|\| (entry.sourceOrderId && entry.sourcePaymentAgentSplitId ? `${entry.sourceOrderId}:${entry.sourcePaymentAgentSplitId}` : "")         \|\| entry.sourceOrderId         \|\| entry.sourceOrderNumber         \|\| entry.id,       ), settlement, activeSettlement | normalizedAgentId, settlementKeys.has(         entry.settlementEntryKey         \|\| (entry.sourceOrderId && entry.sourcePaymentAgentSplitId ? `${entry.sourceOrderId}:${entry.sourcePaymentAgentSplitId}` : "")         \|\| entry.sourceOrderId         \|\| entry.sourceOrderNumber         \|\| entry.id,       ), settlement, activeSettlement | Yes | No | No | No | Yes | Yes |
| `buildPaymentAgentOrderRows` | `services/settlement/paymentAgentAccounting.ts` | Public | summary | PaymentAgentOrderRow[] | getLineCustomerDisplay | - | - | Yes | No | No | No | Yes | Yes |
| `buildPaymentAgentPaymentRows` | `services/settlement/paymentAgentAccounting.ts` | Public | summary | PaymentAgentAccountingPaymentRow[] | - | creditUsed, runningCredit, openingRunningCredit | creditUsed, runningCredit, openingRunningCredit | Yes | No | No | No | Yes | Yes |
| `buildPaymentAgentTransactionRows` | `services/settlement/paymentAgentAccounting.ts` | Public | summary | PaymentAgentAccountingTransactionRow[] | getOrderCustomerSummary | clamp(entry.creditUsed ?? 0), runningCredit, row.runningCreditLeft | clamp(entry.creditUsed ?? 0), runningCredit, row.runningCreditLeft | Yes | No | No | No | Yes | Yes |
| `buildReplayEvents` | `services/settlement/paymentAgentAccounting.ts` | Private | summaryBase | ReplayEvent[] | getOrderCustomerSummary | usedAmount, pendingAmount, adjustmentAmount, restoredAmount | usedAmount, pendingAmount, adjustmentAmount, restoredAmount | Yes | No | No | No | Yes | Yes |
| `clamp` | `services/settlement/paymentAgentAccounting.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `createdSortTime` | `services/settlement/paymentAgentAccounting.ts` | Private | value | - | - | value | value | Yes | No | No | No | Yes | Yes |
| `entryTime` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `getOrderCustomerSummary` | `services/settlement/paymentAgentAccounting.ts` | Private | order, customers | - | getLineCustomerDisplay | order | order | Yes | No | No | No | Yes | Yes |
| `isEntryActive` | `services/settlement/paymentAgentAccounting.ts` | Private | entry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `isLiveAccountingOrder` | `services/settlement/paymentAgentAccounting.ts` | Private | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `isOrderMatchedToPaymentAgent` | `services/settlement/paymentAgentAccounting.ts` | Public | order, agent | - | getOrderPaymentAgentSplits(order).filter, getOrderPaymentAgentSplits | isPaymentAgentActive(agent) | isPaymentAgentActive(agent) | Yes | No | No | No | Yes | Yes |
| `normalizeOrderStatus` | `services/settlement/paymentAgentAccounting.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `normalizeText` | `services/settlement/paymentAgentAccounting.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `pickLatestByKey` | `services/settlement/paymentAgentAccounting.ts` | Private | entries, keyBuilder | - | - | byKey.has(key) | byKey.has(key) | Yes | No | No | No | Yes | Yes |
| `sortableTime` | `services/settlement/paymentAgentAccounting.ts` | Private | value | - | - | value | value | Yes | No | No | No | Yes | Yes |
| `splitBelongsToAgent` | `services/settlement/paymentAgentAccounting.ts` | Private | agent, split | - | getPaymentAgentSplitAgentId | splitAgentId | splitAgentId | Yes | No | No | No | Yes | Yes |
| `warnAccounting` | `services/settlement/paymentAgentAccounting.ts` | Private | key, message, meta | - | - | PAYMENT_AGENT_ACCOUNTING_AUDIT_ENABLED | PAYMENT_AGENT_ACCOUNTING_AUDIT_ENABLED | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentLedger.ts` | Private | order | - | getOrderPaymentAgentSplits(order).some, getOrderPaymentAgentSplits, getPaymentAgentSplitAgentId | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentLedger.ts` | Private | split | - | getPaymentAgentSplitAgentId | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentLedger.ts` | Private | split | - | getPaymentAgentSplitAgentId | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentLedger.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentLedger.ts` | Private | s | - | - | totalOrderAmount, totalPaidAmount, currentDuePayable, totalUsedAmount, creditBalance | totalOrderAmount, totalPaidAmount, currentDuePayable, totalUsedAmount, creditBalance | Yes | No | No | No | Yes | Yes |
| `applyOrderSettlementToAgent` | `services/settlement/paymentAgentLedger.ts` | Public | agent, order, settlement | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `buildOrderSettlementEntry` | `services/settlement/paymentAgentLedger.ts` | Public | order | PaymentAgentLedgerEntry | getOrderPaymentAgentSplits | split | split | Yes | No | No | No | Yes | Yes |
| `buildOrderSettlementReversalEntry` | `services/settlement/paymentAgentLedger.ts` | Public | order, previous | PaymentAgentLedgerEntry | - | - | - | Yes | No | No | No | Yes | Yes |
| `buildOrderSplitSettlementEntry` | `services/settlement/paymentAgentLedger.ts` | Public | order, split | PaymentAgentLedgerEntry | getSplitSettlement, getOrderPaymentAgentSplitSettlementEntryId, getPaymentAgentSplitAgentId, getSplitSettlementHash | settlement | settlement | Yes | No | No | No | Yes | Yes |
| `buildOrderSplitSettlementReversalEntry` | `services/settlement/paymentAgentLedger.ts` | Public | order, previous | PaymentAgentLedgerEntry | - | - | - | Yes | No | No | No | Yes | Yes |
| `clamp` | `services/settlement/paymentAgentLedger.ts` | Private | n | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `createSettlementHash` | `services/settlement/paymentAgentLedger.ts` | Public | order | - | getOrderPrimaryPaymentAgentSplit, getSplitSettlementHash | - | - | Yes | No | No | No | Yes | Yes |
| `getSplitSettlement` | `services/settlement/paymentAgentLedger.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `getSplitSettlementHash` | `services/settlement/paymentAgentLedger.ts` | Private | order, split | - | getSplitSettlement, getPaymentAgentSplitAgentId | settlement | settlement | Yes | No | No | No | Yes | Yes |
| `orderSettlementExclusionReason` | `services/settlement/paymentAgentLedger.ts` | Public | order | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `recalculateAgentFromOpeningAndOrders` | `services/settlement/paymentAgentLedger.ts` | Public | agent, orders | PaymentAgent | getOrderPaymentAgentSplits(order).some, getOrderPaymentAgentSplits, getPaymentAgentSplitAgentId, getOrderPaymentAgentSplits(o)       .filter((split) => getPaymentAgentSplitAgentId(split) === agent.id && split.settlementSnapshot)       .map, getOrderPaymentAgentSplits(o)       .filter | totalOrderAmount, totalPaidAmount, currentDuePayable, totalUsedAmount, creditBalance | totalOrderAmount, totalPaidAmount, currentDuePayable, totalUsedAmount, creditBalance | Yes | No | No | No | Yes | Yes |
| `calculatePaymentAgentSettlement` | `services/settlement/paymentAgentSettlement.ts` | Public | input | PaymentAgentSettlementResult | - | status | status | Yes | No | No | No | Yes | Yes |
| `safe` | `services/settlement/paymentAgentSettlement.ts` | Private | n | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentSplits.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentSplits.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentSplits.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentSplits.ts` | Private | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentSplits.ts` | Private | sum, split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentSplits.ts` | Private | split, index | - | - | agentKey | agentKey | Yes | No | No | No | Yes | Yes |
| `<anonymous>` | `services/settlement/paymentAgentSplits.ts` | Private | split | - | - | hasRealPaymentAgentSplits(order) | hasRealPaymentAgentSplits(order) | Yes | No | No | No | Yes | Yes |
| `createVirtualLegacySplit` | `services/settlement/paymentAgentSplits.ts` | Private | order | PaymentAgentOrderSplit \| null | - | paymentAgentId, paymentBy, paymentAgentName | paymentAgentId, paymentBy, paymentAgentName | Yes | No | No | No | Yes | Yes |
| `formatPaymentAgentSplitsDisplay` | `services/settlement/paymentAgentSplits.ts` | Public | order | string | getOrderPaymentAgentSplits | hasRealPaymentAgentSplits(order) | hasRealPaymentAgentSplits(order) | Yes | No | No | No | Yes | Yes |
| `getOrderPaymentAgentLedgerEntryIds` | `services/settlement/paymentAgentSplits.ts` | Public | order | - | getOrderPaymentAgentSplits, getOrderPaymentAgentSplitSettlementEntryId | - | - | Yes | No | No | No | Yes | Yes |
| `getOrderPaymentAgentLinkedAgentIds` | `services/settlement/paymentAgentSplits.ts` | Public | order | - | getOrderPaymentAgentSplits(order).map((split) => getPaymentAgentSplitAgentId(split)).filter, getOrderPaymentAgentSplits(order).map, getOrderPaymentAgentSplits, getPaymentAgentSplitAgentId | - | - | Yes | No | No | No | Yes | Yes |
| `getOrderPaymentAgentSplits` | `services/settlement/paymentAgentSplits.ts` | Public | order | PaymentAgentOrderSplit[] | - | createVirtualLegacySplit | - | No | No | No | No | Yes | Yes |
| `getOrderPaymentAgentSplitSettlementEntryId` | `services/settlement/paymentAgentSplits.ts` | Public | orderId, splitId, useLegacySingleEntry | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `getOrderPrimaryPaymentAgentSplit` | `services/settlement/paymentAgentSplits.ts` | Public | order | PaymentAgentOrderSplit \| null | getOrderPaymentAgentSplits | - | - | Yes | No | No | No | Yes | Yes |
| `getPaymentAgentSplitAgentId` | `services/settlement/paymentAgentSplits.ts` | Public | split | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `getPaymentAgentSplitTotal` | `services/settlement/paymentAgentSplits.ts` | Public | order | number | getOrderPaymentAgentSplits(order).reduce, getOrderPaymentAgentSplits | - | - | Yes | No | No | No | Yes | Yes |
| `hasRealPaymentAgentSplits` | `services/settlement/paymentAgentSplits.ts` | Public | order | boolean | - | - | - | Yes | No | No | No | Yes | Yes |
| `isVirtualLegacyPaymentAgentSplit` | `services/settlement/paymentAgentSplits.ts` | Public | order, split | - | - | hasRealPaymentAgentSplits(order) | hasRealPaymentAgentSplits(order) | Yes | No | No | No | Yes | Yes |
| `normalizeAmount` | `services/settlement/paymentAgentSplits.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `trimValue` | `services/settlement/paymentAgentSplits.ts` | Private | value | - | - | - | - | Yes | No | No | No | Yes | Yes |
| `validatePaymentAgentSplits` | `services/settlement/paymentAgentSplits.ts` | Public | order | PaymentAgentSplitValidationResult | getOrderPaymentAgentSplits, getPaymentAgentSplitTotal | agentKey | agentKey | Yes | No | No | No | Yes | Yes |
| `openStatementPdfPrint` | `services/statementPdf.ts` | Public | title, fileName, html | - | - | win | win | No | No | Yes | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | l | - | getResolvedLineCustomerName | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | s, l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | g | - | - | 1 | 1 | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | s, o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | s, o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | s, o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | x, l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | s, o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | x, l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | s, o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | l | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | o | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | g | - | - | 1 | 1 | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | e | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | e | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | e | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | e | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | s, e | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | s, e | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | s, e | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | e | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | e | - | - | - | - | Yes | No | No | No | No | No |
| `<anonymous>` | `services/supplierSelectors.ts` | Private | e | - | - | - | - | Yes | No | No | No | No | No |
| `getUniqueSupplierGroups` | `services/supplierSelectors.ts` | Public | orders | - | getResolvedLineCustomerName | name, 1 | name, 1 | Yes | No | No | No | No | No |
| `getWechatSupplierGroups` | `services/supplierSelectors.ts` | Public | orders | - | getResolvedLineCustomerName | w, lines.length, 1 | w, lines.length, 1 | Yes | No | No | No | No | No |
| `isSupplierSourceOrder` | `services/supplierSelectors.ts` | Public | order | - | - | - | - | Yes | No | No | No | No | No |
| `key` | `services/supplierSelectors.ts` | Private | v | - | - | - | - | Yes | No | No | No | No | No |
| `lineSupplier` | `services/supplierSelectors.ts` | Private | line | - | - | - | - | Yes | No | No | No | No | No |
| `norm` | `services/supplierSelectors.ts` | Private | v | - | - | - | - | Yes | No | No | No | No | No |
