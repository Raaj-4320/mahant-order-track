# Order Booking Interaction Fix Report

## Stable reference used

- Stable Order Booking row actions were verified from the provided older Order Booking code.
- Proven action controls: `View` with `Eye`, `Edit` with `SquarePen`, and `Delete` with `Trash2` in a final `Actions` column.
- Existing static prototype data remains the source for display. No backend, services, API, auth, persistence, validation, settlement, or database code was restored.

## Files changed

- `components/prototype/PrototypeOrdersPage.tsx`
- `new_data/order_booking_interaction_fix_report.md`

## Defects fixed

| Area | Fix |
| --- | --- |
| Missing table actions | Restored the stable `Actions` column with `View`, `Edit`, and `Delete` icon buttons. `Edit` opens the existing local composer. `View` and `Delete` remain non-persistent visual controls because the static prototype has no confirmed local detail/delete workflow. |
| Order picker series coverage | Replaced the capped picker list with a de-duplicated list of all static orders across all series. Picker rows now show order number, date, line count, total amount, and series/category. Series chips still filter the table surface only. |
| Header Payment By picker clipping | Moved the popover out of the horizontal chip scroller and anchored it as an absolute popover within the Payment By header area with a higher z-index. Opening it no longer shifts the modal layout or hides it under the line-item header. |
| Payment-agent breakdown event rows | Converted local payment-agent breakdown state from one amount per agent to one or more local event amount rows per agent. `+ Add` appends a row for the same agent, rows are numbered `#1`, `#2`, etc., each row is editable, and deleting a row removes only that payment event. The first row is retained. |
| Image upload boxes | `Pic + Dim` and `Product` now use the same upload box treatment: dashed border, `Upload` icon/text, hidden image-only file input, and local preview per line. No upload service or backend storage was added. |
| Prefixed zeroes | New editable numeric fields now initialize blank instead of `"0"` so typing `25` remains `25`. Users can clear fields, and explicit `0` remains valid. |

## Numerical input audit

| Section | Field name | Rendered once or repeated | Input type | Integer or decimal | Current default value | Corrected empty-state behavior | Local state property | Included in displayed total | Backend eventually required |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Product line | CTNS | Repeated per order line | text input | integer-like | blank for new lines | blank until user types; `0` allowed if typed | `composer.lines[].ctns` | Not recalculated in static prototype | Yes, for real persisted order math |
| Product line | PCS / CTN | Repeated per order line | text input | integer-like | blank for new lines | blank until user types; `0` allowed if typed | `composer.lines[].pcs_per_ctn` | Not recalculated in static prototype | Yes, for real persisted order math |
| Product line | Rate / PCS | Repeated per order line | text input | decimal | blank for new lines | blank until user types; decimals allowed | `composer.lines[].rate_per_pcs` | Not recalculated in static prototype | Yes, for real persisted order math |
| Payment Agent Breakdown | Payment event amount | Repeated per payment event row | text input | decimal | blank for new rows | blank until user types; decimals allowed | `composer.paymentBy[].events[]` | Not recalculated in static prototype | Yes, for real payment persistence |
| Footer | Shipping | Rendered once | text input | decimal | blank for new orders | blank until user types; decimals allowed | `composer.shipping` | Displayed in settlement summary using existing visual conversion | Yes, for real persisted order math |

Fixed numerical inputs always present in the initial Create Order modal: `Shipping` = 1.

Numerical inputs per order line: `CTNS`, `PCS / CTN`, `Rate / PCS` = 3 per line.

Numerical inputs per payment entry: `Payment event amount` = 1 per payment row.

Dynamic count formula:

`1 fixed shipping field + (3 product-line fields x line count) + (1 payment amount field x payment row count)`

Initial default modal count after clicking Add Order:

`1 + (3 x 1 line) + (1 x 1 payment row) = 5 editable numerical inputs`

## Interaction verification

| Interaction | Result |
| --- | --- |
| Action buttons appear | Implemented from stable reference. |
| Order dropdown includes every static series | Implemented with a unique full static order list. |
| Series chips filter the table only | Preserved. |
| Header Payment By picker visible and anchored | Implemented; moved outside the clipped overflow row. |
| Duplicate Payment By agent selection | Prevented locally by agent id. |
| Payment breakdown `+ Add` creates extra local rows | Implemented. |
| Payment breakdown row delete removes one event | Implemented, first row retained. |
| Image boxes open local image inputs | Implemented with hidden image inputs. |
| Image boxes preview selected images | Implemented with local object URLs. |
| Numeric fields avoid leading zeroes | Implemented for new editable numeric fields. |
| Escape closes topmost popover before modal | Preserved existing Escape ordering. |
| Outside click closes pickers | Preserved existing document mousedown behavior. |
| Backdrop closes modal | Preserved. |
| Modal content click does not close modal | Preserved via `stopPropagation()`. |
| Add New Line / Remove Line | Preserved. |

Note: Verification was performed by source inspection, TypeScript validation, production build, and `/orders` smoke test. No browser automation package is installed in this static prototype, so file-picker selection was verified by code path rather than a physical OS file dialog interaction.

## Validation

- `npm run check:type`: passed
- `npm run build`: passed
- `/orders` smoke test from built app: HTTP 200

## Backend restored

NO

## Follow-up Interaction Patch

### Additional defects fixed

| Area | Fix |
| --- | --- |
| Header Payment By popover distance | Re-anchored the Payment By picker directly under the header `+ Add` button by moving the popover into the button wrapper and removing the clipping horizontal scroller from that header row. |
| Payment breakdown delete icon compression | Increased the breakdown action column width and made the delete button a fixed `h-9 w-9 shrink-0` control with a normal `Trash2` icon size. |
| Clipboard-first image boxes | `Pic + Dim` and `Product` now use a two-step local interaction: first click activates the field for clipboard paste, second click opens the hidden local file picker. Clipboard image paste updates only the active line/image field. |
| Local image browse | Both image fields still accept local image files only and preview with object URLs. |
| Order-line movement | The left `GripVertical` handle is now draggable. Dragging over another line reorders the local line array and renumbers line rows, with transition/opacity/scale styling to make the movement visible. |

### Follow-up validation

- `npm run check:type`: passed
- `npm run build`: passed
- `/orders` smoke test from built app: HTTP 200
- Backend restored: NO

## Second Follow-up UI Patch

### Additional changes

| Area | Fix |
| --- | --- |
| Payment breakdown added fields | Additional payment amount fields now appear horizontally in the same payment-agent row instead of duplicating the agent as a new row. |
| Detail placeholders | Added placeholders for `Detail 1`, `Detail 2`, and `Detail 3`. |
| Header WeChat suggestions | Added a local WeChat ID suggestion dropdown derived from static order data. Selecting a suggestion updates the visible WeChat field only. |
| Payment By typography | Increased the header Payment By chip agent name and credit-left text weight/size. |
| Line-item header typography | Increased the line-item grid header font size and weight for better scanability. |
| Settlement/Footer consistency | Moved Shipping from the footer into Settlement Summary as an editable compact input. Footer now contains Notes and action buttons only. |
| Order number series UI | Added a local prototype order-number series picker based on static order data, remembers the last selected series in `localStorage`, and supports local-only create-series UI. No backend/service/order-number sync was restored. |

### Second follow-up validation

- `npm run check:type`: passed
- `npm run build`: passed
- `/orders` smoke test from built app: HTTP 200
- Backend restored: NO

## Third Follow-up UI Patch

### Additional changes

| Area | Fix |
| --- | --- |
| Payment field spacing | Tightened the Payment Agent Breakdown grid so the payment amount fields no longer reserve excessive horizontal whitespace. |
| Order series dropdown order | Moved `+ Create Series` to the first/default option in the order-number series dropdown. |
| Marka prefix prefill | Added local prefix detection from the order number. Blank Marka fields now prefill like `VD - ` for order numbers such as `VD-100`; existing typed Marka values are preserved. |

### Third follow-up validation

- `npm run check:type`: passed
- `npm run build`: passed
- `/orders` smoke test from built app: HTTP 200
- Backend restored: NO

## Fourth Follow-up UI Patch

### Additional changes

| Area | Fix |
| --- | --- |
| Default Payment By agent | Removed the automatic default payment agent from the Add Order composer. New orders now start with no Payment By selection; existing static order allocations still display when opening an existing order. |
| Payment breakdown field placement | Capped the agent column in the Payment Agent Breakdown grid so payment fields sit beside the payment-agent name instead of drifting into the middle of the card. |
| Empty breakdown state | Added a small local empty-state message when no payment agent is selected, keeping the breakdown section visually stable without loading any default agent data. |

### Fourth follow-up validation

- `npm run check:type`: passed
- `npm run build`: passed
- `/orders` smoke test from built app: HTTP 200
- Backend restored: NO
