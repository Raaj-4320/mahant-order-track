# Order Booking Restore Report

## Stable Reference Used
- Older stable Order Booking snippets provided in this Codex chat:
  - `OrderForm` stable layout for the composer body, line-grid header, and Add New Line control.
  - `OrderLineRow` stable grid sizing: `28px 82px 72px 180px 112px 112px 112px 68px 84px 84px 92px 124px 160px 32px`.
  - Older Orders page modal structure for the wide desktop composer, backdrop, rounded shell, and top Payment By / Date / Order Number / WeChat layout.
- Current static prototype data remains the source:
  - `new_data/orders.json`
  - `new_data/payment_agents.json`

## Gap List Before Editing
- Missing JSX:
  - Modal line grid was missing the stable Action column.
  - Stable visual upload/product cells were not represented in the same order as the old line row.
- Missing classes:
  - Table and modal rows had looser spacing and oversized rounding compared with the dense stable Order Booking style.
  - Header/table grid used fixed Tailwind grid classes that made later alignment harder to keep consistent.
- Missing UI state:
  - Escape key close behavior was missing for the Create Order modal.
- Missing UI handlers:
  - Backdrop close existed.
  - Close button existed.
  - Add New Line existed.
  - Escape close was restored.
- Layout regressions:
  - Main order rows had corrupted glyphs and inconsistent child-row indentation.
  - Modal row image/upload cells were visually reversed.
  - Payment breakdown delete action rendered corrupted text instead of a clear icon.
- Modal regressions:
  - The stable action column and compact line rhythm were missing.
  - The modal shell was close, but not aligned to the stable `92vh` wide composer behavior.

## Files Changed
- `components/prototype/PrototypeOrdersPage.tsx`
- `new_data/order_booking_restore_report.md`

## UI Functions Restored
- `createBlankLine()`
  - Kept as the local UI-only line factory for Add New Line.
- `getFirstLine()`
  - Kept as the local UI-only display helper for the compact order row.
- Escape close handler
  - Added local `useEffect` listener only while the modal is open.

## UI Functions Intentionally Not Restored
- Backend save handlers
- Firebase/order services
- Validation helpers
- Settlement and payment calculations
- Autosave/background sync
- Customer/product/payment-agent lookup hooks
- Drag persistence logic

These were intentionally not restored because the current app is a static UI prototype and the request was visual restoration only.

## Bugs Fixed
- Replaced corrupted glyphs in the Orders table and modal with readable ASCII text or Lucide icons.
- Restored compact horizontal desktop order rows.
- Restored stable modal line-grid structure with Action column.
- Restored stable `Pic + Dim` then `Product` visual order in the modal.
- Added Escape key modal close.
- Kept backdrop close and close button behavior.
- Kept Add New Line behavior local and static.
- Improved product image sizing and row density without adding backend logic.
- Preserved chip selection, draft/payment-check mode switching, search, and local modal typing.

## Remaining Differences
- Photo upload boxes are visual-only. They do not upload files because backend/storage code remains intentionally absent.
- Save buttons remain visual-only. They do not write data because CRUD/backend code remains intentionally absent.
- Drag handles are visual-only. They do not reorder lines because the old drag persistence logic was business/UI-coupled and not required for this static restoration.
- No pixel screenshot comparison tool was run; validation was source inspection plus build/typecheck and route smoke checks.

## Validation
- `npm run check:type`: Passed.
- `npm run build`: Passed.
- `/orders` route smoke test:
  - `http://127.0.0.1:3000/orders`: HTTP 200.
  - `http://127.0.0.1:3005/orders`: HTTP 200.

## Interaction Checks
- Add Order open:
  - Source path verified through `onClick={() => openComposer()}`.
- Close button:
  - Source path verified through `onClick={() => setComposerOpen(false)}`.
- Backdrop close:
  - Source path verified through modal backdrop `onClick={() => setComposerOpen(false)}` with inner `stopPropagation()`.
- Escape close:
  - Source path verified through modal-only `keydown` listener.
- Add New Line:
  - Source path verified through appending `createBlankLine()`.
- Chip selection:
  - Source path verified through category chip `onClick={() => setCategory(item)}`.
- Scrolling and horizontal overflow:
  - Orders table and composer line grid keep stable desktop min widths inside `overflow-x-auto` containers.

## Backend Logic Restored
- Firebase restored: NO
- Services restored: NO
- API calls restored: NO
- Auth restored: NO
- CRUD/write behavior restored: NO
