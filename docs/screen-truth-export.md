# Screen Truth Export

This exporter captures the text that is actually rendered in the browser UI.

It is intended for testing and comparison work before or after data repair tasks.

## Purpose

The exporter reads the visible DOM for:

- `/payment-agents`
- payment-agent ledger/detail modals
- `/orders`

It does not call business helpers to recalculate totals.
It does not write to Firestore.
It does not change app behavior.

## Required Env

Set:

```env
SCREEN_TRUTH_APP_URL=http://127.0.0.1:3000
```

Optional:

```env
SCREEN_TRUTH_MANUAL_LOGIN=true
SCREEN_TRUTH_HEADLESS=false
```

`SCREEN_TRUTH_MANUAL_LOGIN=true` pauses after the app opens so you can finish login manually.

## Run

```bash
npm run export:screen-truth
```

## Output

The script writes a file in the repo root:

```text
screen-truth-snapshot-YYYY-MM-DDTHH-mm.json
```

Shape:

```json
{
  "generatedAt": "2026-07-02T11:32:00.000Z",
  "appUrl": "http://127.0.0.1:3000",
  "paymentAgents": [],
  "agentLedgers": [],
  "orders": [],
  "warnings": []
}
```

## Failure Artifacts

On failure, the exporter saves screenshots and error text to:

```text
artifacts/screen-truth-errors/
```

## Notes

- The exporter reads visible text from tables and grid rows.
- If a page needs manual login, enable the manual login pause.
- If Playwright browsers are not installed yet, install them before running the exporter.
