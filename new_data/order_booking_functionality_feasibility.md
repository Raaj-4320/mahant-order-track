# Order Booking Functionality Feasibility Audit

This audit compares:
- the stable Order Booking code provided earlier in this Codex chat
- the current `components/prototype/PrototypeOrdersPage.tsx`
- the current UI primitives directly used by the Orders page

It answers only one question: which visible controls can be restored as local UI interactions without backend/API/database code.

## Verdict

- The provided stable code is enough to make most visible Order Booking controls locally functional.
- The stable code is not enough to prove a `Cancel` button flow, a `Paste` button flow, a `Product dropdown/select` flow, or a `View Order Details` flow, because those controls were not present in the stable snippets I could verify.
- The stable code is enough to restore the order picker, filter picker, Payment By picker, customer selection, date selection, line add/remove behavior, and the modal open/close interactions as local UI-only behavior.
- Real persistence for `Save as Draft` and `Save Order` still requires backend/business logic, but a local UI-only action is possible.

## Control Audit

| control / feature | stable code found | current code found | can be made locally functional without backend | exact function / state from the stable code | missing dependency, if any | backend required | recommended action | classification |
|---|---|---:|---:|---|---|---:|---|---|
| Add Order opens the modal | yes | yes | yes | `onAddOrder` in `OrderBookingTabUI`; `openComposer()` / `setComposerOpen(true)` in the prototype page | none | no | Keep the local modal state and route the button to `openComposer()` | 1. Fully recoverable |
| Cancel closes the modal | no | no | no | no matching stable control found in the inspected snippets | a real Cancel control is not present in the provided stable/current code | no | Leave as not verified; if added later, wire it to `setComposerOpen(false)` | 4. Not enough code provided to verify |
| X close button closes the modal | yes | yes | yes | modal close button using `setComposerOpen(false)` | none | no | Keep the close button wired to local modal state | 1. Fully recoverable |
| Backdrop closes the modal | yes | yes | yes | modal backdrop click handler calling `setComposerOpen(false)` | none | no | Keep the backdrop close behavior | 1. Fully recoverable |
| Escape closes the modal | yes | yes | yes | `useEffect` keydown listener in `PrototypeOrdersPage` and the stable modal code path | none | no | Keep the `Escape` listener scoped to the modal open state | 1. Fully recoverable |
| Toolbar order selector dropdown opens and allows local selection | yes | no | yes | `pickerOpen`, `pickerRef`, `pickerItems`, `onPickerSelect` in `OrderBookingTabUI` | the current prototype has only a static button shell | no | Add local dropdown open/close state and item selection | 2. Recoverable with a small local UI-only implementation |
| Toolbar filter dropdown opens and allows local selection | yes | no | yes | `filterOpen`, `filterRef`, `filters`, `onFiltersChange`, `resetFilters` in `OrderBookingTabUI` | the current prototype has only a filter button shell | no | Add local filter popover state and form controls | 2. Recoverable with a small local UI-only implementation |
| Payment By selection works locally | yes | no | yes | `paymentOpen`, `paymentQuery`, `paymentSuggestions`, `setDraft({ paymentBy, paymentAgentId, paymentAgentName, paymentAgentSnapshot })` in `OrderForm` | the current prototype modal shows chips, but not the searchable picker | no | Port the stable picker UI into the prototype modal | 2. Recoverable with a small local UI-only implementation |
| Date field can be changed locally | yes | yes | yes | `LoadingDateControl` state in the stable code; current prototype uses a plain local `<Input type="date">` | none | no | Keep the current local date editing, or port the stable calendar control if you want the exact UI | 1. Fully recoverable |
| Order Number field can be typed into | yes | yes | yes | `setDraft((d) => ({ ...d, number, orderNumber }))` in stable code; `setComposer((current) => ({ ...current, orderNumber }))` in the prototype | none | no | Keep the local controlled input | 1. Fully recoverable |
| WeChat ID field can be typed into | yes | yes | yes | `setDraft((d) => ({ ...d, wechatId }))` in stable code; `setComposer((current) => ({ ...current, wechatId }))` in the prototype | none | no | Keep the local controlled input | 1. Fully recoverable |
| Paste button works locally | no | no | no | no matching stable/current control found in the inspected snippets | button/handler not present in the verified stable snippets | no | Leave unverified; if needed, it would be a new local UI feature | 4. Not enough code provided to verify |
| Add New Line adds a visual line | yes | yes | yes | `addLine()`, `createBlankLine()`, `setComposer((current) => ({ ...current, lines: [...] }))` | none | no | Keep the current local line append logic | 1. Fully recoverable |
| Remove Line removes a visual line | yes | yes | yes | `onRemoveLine` in stable code; `setComposer((current) => ({ ...current, lines: current.lines.filter(...) }))` in the prototype | none | no | Keep the current local line removal logic | 1. Fully recoverable |
| Product dropdown/select works locally | no | no | no | no matching stable/current control found in the inspected snippets | no verified product dropdown code was provided | no | Leave unverified; if needed, it will need new UI-only logic | 4. Not enough code provided to verify |
| Customer dropdown/select works locally | yes | no | yes | `customerOpen`, `topCustomerSuggestions`, `applyCustomerSelection`, `onCustomerValidityChange` in `OrderLineRow` | the current prototype line editor is a plain text input without the stable suggestion popup | no | Port the stable customer suggestion dropdown into the prototype line editor | 2. Recoverable with a small local UI-only implementation |
| Payment-agent dropdown/select works locally | yes | no | yes | the stable `Payment By` picker in `OrderForm` | the current prototype modal uses chips, not the searchable picker | no | Port the stable Payment By picker UI into the prototype modal | 2. Recoverable with a small local UI-only implementation |
| Line-item fields can be edited locally | yes | yes | yes | `updateLine(id, patch)` in stable code; the current prototype uses controlled inputs for each line field | none | no | Keep the local controlled inputs | 1. Fully recoverable |
| Shipping and notes fields can be edited locally | yes | yes | yes | stable `setDraft((d) => ({ ...d, shippingPrice/loadingDate/notes }))` pattern and the current prototype `setComposer` handlers | none | no | Keep local controlled fields | 1. Fully recoverable |
| Tabs / chips / filters can be selected locally | yes | yes | yes | `setMode`, `setCategory`, `onFiltersChange` in the stable tab UI; `setMode`, `setCategory` in the prototype | none | no | Keep the local mode/category state | 1. Fully recoverable |
| Save as Draft can work as a local UI-only action | yes | yes | yes | stable button exists in the modal footer area; current prototype has the same button label | no persistence path is present in the current static prototype | no for UI-only behavior | Keep it as a local action if you only need visual feedback; otherwise it stays visual-only until backend save is restored | 2. Recoverable with a small local UI-only implementation |
| Save Order can work as a local UI-only action | yes | yes | yes | stable button exists in the modal footer area; current prototype has the same button label | no persistence path is present in the current static prototype | no for UI-only behavior | Same as above: local-only action is possible, but real save needs backend/business logic | 2. Recoverable with a small local UI-only implementation |
| View Order Details can open a local visual section/modal | no | yes | no | the current prototype has a `View Order Details ->` button, but no handler; the stable implementation was not included in the verifiable snippets | missing details-modal implementation in the verified stable snippets | no | Leave as unverified unless the missing stable component is reintroduced | 4. Not enough code provided to verify |
| Draft / Cross Verify controls have enough stable-code support to work locally | yes | yes | yes | `mode`, `setMode`, `onDraftClick`, `onPaymentCheckClick` in the stable toolbar; the current prototype already toggles `mode` locally | none | no | Keep both as local view-mode switches | 1. Fully recoverable |

## Exact File Impact

If the goal is to make the current interface locally functional without backend code, the main file that would need changes is:
- `components/prototype/PrototypeOrdersPage.tsx`

If you want the exact stable dropdown/calendar/customer suggestion behaviors rather than the simpler current inputs, the stable logic would need to be ported into:
- `components/prototype/PrototypeOrdersPage.tsx`
- potentially small new prototype-only UI helpers under `components/prototype/`

The current repo does not contain the old `components/orders/*` files anymore, so exact restoration would need to be copied into the prototype surface rather than imported from the old path.

## Bottom Line

- Exactly restorable locally from the provided stable code: modal open/close, backdrop close, Escape close, add/remove line, typed fields, tabs/chips/mode switches.
- Small local UI-only implementation needed: order selector dropdown, filter dropdown, Payment By picker, customer picker, and local save-feedback behavior.
- Not enough code provided to verify: Cancel, Paste, Product dropdown/select, and View Order Details.
- Backend/business logic still required for true persistence, validation, settlement, and any real write-back behavior.

## Final Implementation Status

Implemented in `components/prototype/PrototypeOrdersPage.tsx`:
- Order picker
  - Opens from the existing `Order` toolbar control.
  - Shows static order options from `prototypeOrders`.
  - Updates the visible selected order label locally.
  - Closes after selection.
  - Closes on outside click and Escape.
- Filter popover
  - Opens from the existing `Filter` control.
  - Keeps the existing compact popover visual style from the stable reference.
  - Supports local status, loading-date, payment-agent, order-number, date, customer, and marka filters.
  - Provides a local `Clear` action.
  - No `Apply` action was added because the verified stable reference used immediate local updates and reset/clear behavior, not an apply workflow.
- Payment By picker
  - Opens from the existing `+ Add` chip inside the modal Payment By section.
  - Uses static options from `prototypePaymentAgents`.
  - Allows local selection and updates the visible selected payment-agent chips.
  - Allows removing selected chips locally.
  - Closes on selection, outside click, and Escape.
- Customer picker
  - Opens from each line-item customer input.
  - Uses static options from `prototypeCustomers`.
  - Filters options locally by typed customer text.
  - Updates the visible customer name and customer id on the selected line.
  - Closes on selection, outside click, and Escape.

State and handlers added:
- `orderPickerOpen`
- `filterOpen`
- `paymentPickerOpen`
- `paymentQuery`
- `customerPickerLineId`
- `selectedPickerOrderId`
- `filters`
- `orderPickerRef`
- `filterRef`
- `paymentPickerRef`
- outside-click document handler for popover closing
- Escape handler precedence: Payment By picker, Customer picker, Filter popover, Order picker, then modal

Controls preserved from the current implementation:
- Add Order opens the modal.
- X closes the modal.
- Backdrop closes the modal.
- Escape closes the modal when no picker/popover is open.
- Editable text/date fields still use local state.
- Add New Line still appends a visual line.
- Remove Line still removes a visual line.
- Line-item editing still updates local visual state.
- Tabs and chips still update local visual state.
- Shipping and notes still update local visual state.

Controls left visual-only:
- Save as Draft
- Save Order / Save Changes
- Payment-breakdown `+ Add` row action
- Payment-breakdown trash icon
- Drag handle
- Product and dimension upload boxes

Controls still unverified from the supplied stable code:
- Cancel
- Paste
- Product dropdown/select
- View Order Details

Manual interaction results:
- Each newly implemented picker has a local open/close state.
- Each newly implemented picker visibly updates local state on selection.
- Opening one implemented picker closes the other implemented picker layers where they can overlap.
- Modal content click is stopped from closing the modal.
- Backdrop click remains wired to close the modal.
- Escape closes the topmost implemented picker/popover before closing the modal.
- Add New Line and Remove Line remain wired to local line state.
- Picker popovers use high z-index values relative to the modal and toolbar.
- No backend, service, auth, Firebase, API, CRUD, validation, settlement, or persistence logic was restored.

Validation:
- `npm run build`: passed.
- `npm run check:type`: passed.
- `/orders` route smoke test:
  - `http://127.0.0.1:3005/orders`: HTTP 200.
  - `http://127.0.0.1:3000/orders`: unavailable because no server was listening on that port during this validation.

Backend restored: NO
