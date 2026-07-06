const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = process.cwd();
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");

const saveOrderCanonicalSource = read("services/orders/saveOrderCanonical.ts");
const settlementExecutionSource = read("services/orders/orderSettlementExecution.ts");
const paymentAgentsServiceSource = read("services/firebase/paymentAgentsFirebaseService.ts");

assert(
  saveOrderCanonicalSource.includes("const hasOrderSettlementLink = (order: Order | null | undefined) => {"),
  "saveOrderCanonical should define a settlement-link helper that considers split-owned payment-agent state.",
);

assert(
  saveOrderCanonicalSource.includes("hasSavedPaymentAgentLink: hasOrderSettlementLink(savedOrder)")
    && saveOrderCanonicalSource.includes("hadPreviousPaymentAgentLink: hasOrderSettlementLink(validatedCurrentOrder)"),
  "Full-save side-effect planning should trigger settlement for split-owned payment-agent links, not only top-level ids.",
);

assert(
  saveOrderCanonicalSource.includes("&& (hasOrderSettlementLink(savedOrder) || hasOrderSettlementLink(validatedCurrentOrder));"),
  "Canonical settlement execution should run when split-owned payment-agent links change.",
);

assert(
  settlementExecutionSource.includes("getOrderPaymentAgentSplits(order).length > 0"),
  "executeOrderSettlementChange should treat valid payment-agent splits as a linked settlement owner.",
);

assert(
  !paymentAgentsServiceSource.includes("if (!isOrderEligibleForCreditSettlement(order)) {"),
  "applyOrderSettlement should not short-circuit split settlement writes using the operational credit-eligibility gate.",
);

assert(
  paymentAgentsServiceSource.includes("const rawSplits = getOrderPaymentAgentSplits(order);")
    && paymentAgentsServiceSource.includes("const preparedSplits = rawSplits.map((split) => {")
    && paymentAgentsServiceSource.includes("const desiredEntries = preparedSplits.map((split) => buildOrderSplitSettlementEntry(order, split));"),
  "applyOrderSettlement should process every valid payment-agent split into settlement ledger entries.",
);

assert(
  paymentAgentsServiceSource.includes("paymentAgentLedgerPath(BUSINESS_ID), nextEntry.id")
    && paymentAgentsServiceSource.includes("tx.set(settlementRef, paymentAgentLedgerEntryToFirestore({ ...nextEntry, createdAt: now, updatedAt: now }), { merge: true });"),
  "applyOrderSettlement should persist a settlement ledger row for each prepared split.",
);

assert(
  settlementExecutionSource.includes("paymentAgentSplits: nextSplits")
    && settlementExecutionSource.includes("settlementSnapshot: entry ? toSplitSettlementSnapshot(entry) : undefined"),
  "Canonical settlement snapshot persistence should write split settlement snapshots from persisted ledger entries.",
);

assert(
  saveOrderCanonicalSource.includes("paymentAgentSplits: stripSettlementVolatileFields(paymentAgentSplits.map((split) => ({")
    && saveOrderCanonicalSource.includes("paymentAgentPaymentEvents: stripSettlementVolatileFields(paymentAgentPaymentEvents),"),
  "shouldRunOrderSettlement must continue to compare split and payment-event ownership changes while ignoring snapshot volatility.",
);

console.log("Multi-agent split settlement verifier PASSED.");
