import type { PaymentAgentLedgerEntry } from "@/lib/types";
import type { PaymentAgentIdentity, PaymentAgentLedgerFact } from "./paymentAgentsLedgerData";
import type { PaymentAgentsLedgerParityReport } from "./paymentAgentsLedgerReconciliation";

type LedgerType = PaymentAgentLedgerEntry["type"];

export type LedgerFieldAudit = {
  rawFacts: string[];
  derivedSnapshots: string[];
  metadata: string[];
  reversalFields: string[];
};

export type PaymentAgentLedgerKpis = {
  totalOrders: number;
  openingAdvanceCredit: number;
  manualPayments: number;
  creditCreated: number;
  creditUsed: number;
  availableCredit: number;
  totalAssigned: number;
  paid: number;
  duePending: number;
  netBalance: number;
};

export type PaymentAgentLedgerRow = PaymentAgentLedgerFact & {
  paidAppliedToOrder: number;
};

export type PaymentAgentLedgerAgentModel = {
  agent: PaymentAgentIdentity;
  kpis: PaymentAgentLedgerKpis;
  contributingRows: PaymentAgentLedgerRow[];
};

export type PaymentAgentsLedgerComputed = {
  agents: PaymentAgentLedgerAgentModel[];
  includedLedgerCount: number;
  excludedLedgerCount: number;
  excludedBreakdown: Record<string, number>;
  fieldAudit: LedgerFieldAudit;
  transactionTypesHandled: LedgerType[];
  reversalRules: string[];
  formulas: Record<string, string>;
  uniqueOrderCountingLogic: string;
  complexity: string;
  ambiguousFields: string[];
};

type AgentAccumulator = {
  agent: PaymentAgentIdentity;
  contributingRows: PaymentAgentLedgerRow[];
  uniqueOrderIds: Set<string>;
  openingAdvanceCredit: number;
  manualPayments: number;
  creditCreated: number;
  creditUsed: number;
  totalAssigned: number;
  paid: number;
  remainingPayable: number;
  dueReduced: number;
};

const REVERSAL_TYPES = new Set<LedgerType>(["order_settlement_reversal", "agent_payment_reversal"]);

const roundMoney = (value: number) => Math.round(value * 100) / 100;

const sortRows = (rows: PaymentAgentLedgerRow[]) =>
  rows.sort((left, right) => {
    const leftDate = left.paymentDate || left.createdAt || "";
    const rightDate = right.paymentDate || right.createdAt || "";
    return rightDate.localeCompare(leftDate);
  });

const createAccumulator = (agent: PaymentAgentIdentity): AgentAccumulator => ({
  agent,
  contributingRows: [],
  uniqueOrderIds: new Set<string>(),
  openingAdvanceCredit: 0,
  manualPayments: 0,
  creditCreated: 0,
  creditUsed: 0,
  totalAssigned: 0,
  paid: 0,
  remainingPayable: 0,
  dueReduced: 0,
});

const getOrCreateAccumulator = (
  map: Map<string, AgentAccumulator>,
  knownAgents: Map<string, PaymentAgentIdentity>,
  agentId: string,
) => {
  const key = agentId || "unknown-agent";
  const existing = map.get(key);
  if (existing) return existing;
  const known = knownAgents.get(key);
  if (!known) {
    throw new Error(`Unknown payment agent ${key} reached current ledger calculation.`);
  }
  const created = createAccumulator(known);
  map.set(key, created);
  return created;
};

const getPaidAppliedToOrder = (row: PaymentAgentLedgerFact) => {
  if (row.type !== "order_settlement") return 0;
  const payableAfterCredit = row.payableAfterCredit ?? 0;
  const remainingPayable = row.remainingPayable ?? 0;
  if (payableAfterCredit || remainingPayable) {
    return roundMoney(payableAfterCredit - remainingPayable);
  }
  return roundMoney((row.paidNow ?? 0) - (row.newCreditCreated ?? 0));
};

const finalizeAgentKpis = (entry: AgentAccumulator): PaymentAgentLedgerKpis => {
  const rawCreditPosition =
    entry.openingAdvanceCredit
    + entry.creditCreated
    - entry.creditUsed;
  const rawDuePosition =
    entry.remainingPayable
    - entry.dueReduced;
  const netBalance = rawCreditPosition - rawDuePosition;

  return {
    totalOrders: entry.uniqueOrderIds.size,
    openingAdvanceCredit: roundMoney(entry.openingAdvanceCredit),
    manualPayments: roundMoney(entry.manualPayments),
    creditCreated: roundMoney(entry.creditCreated),
    creditUsed: roundMoney(entry.creditUsed),
    availableCredit: roundMoney(Math.max(0, netBalance)),
    totalAssigned: roundMoney(entry.totalAssigned),
    paid: roundMoney(entry.paid),
    duePending: roundMoney(Math.max(0, -netBalance)),
    netBalance: roundMoney(netBalance),
  };
};

export function computePaymentAgentsLedger(snapshot: {
  agents: PaymentAgentIdentity[];
  ledger: PaymentAgentLedgerFact[];
}, parityReport: PaymentAgentsLedgerParityReport): PaymentAgentsLedgerComputed {
  const agentDirectory = new Map(snapshot.agents.map((agent) => [agent.id, agent] as const));
  const knownAgentIds = new Set(snapshot.agents.map((agent) => agent.id));
  const liveOrderIds = new Set(parityReport.liveOrderIds);
  const validSettlementEntryIds = new Set(parityReport.validSettlementEntryIds);
  const agentMap = new Map<string, AgentAccumulator>();
  snapshot.agents.forEach((agent) => {
    agentMap.set(agent.id, createAccumulator(agent));
  });

  const excludedBreakdown: Record<string, number> = {};
  const activeReversalOfIds = new Set<string>();
  const preliminarilyActiveRows: PaymentAgentLedgerFact[] = [];

  for (const row of snapshot.ledger) {
    if (row.active === false) {
      excludedBreakdown.inactive = (excludedBreakdown.inactive ?? 0) + 1;
      continue;
    }
    if (row.isReversed === true) {
      excludedBreakdown.flaggedReversed = (excludedBreakdown.flaggedReversed ?? 0) + 1;
      continue;
    }
    preliminarilyActiveRows.push(row);
    if (REVERSAL_TYPES.has(row.type) && row.reversalOfId) {
      activeReversalOfIds.add(row.reversalOfId);
    }
  }

  let includedLedgerCount = 0;

  for (const row of preliminarilyActiveRows) {
    if (REVERSAL_TYPES.has(row.type)) {
      excludedBreakdown.reversalRows = (excludedBreakdown.reversalRows ?? 0) + 1;
      continue;
    }
    if (activeReversalOfIds.has(row.id)) {
      excludedBreakdown.reversedByActiveReversal = (excludedBreakdown.reversedByActiveReversal ?? 0) + 1;
      continue;
    }
    if (!knownAgentIds.has(row.agentId)) {
      excludedBreakdown.orphanAgent = (excludedBreakdown.orphanAgent ?? 0) + 1;
      continue;
    }
    if (row.type === "order_settlement") {
      if (!row.sourceOrderId || !liveOrderIds.has(row.sourceOrderId)) {
        excludedBreakdown.nonLiveSettlement = (excludedBreakdown.nonLiveSettlement ?? 0) + 1;
        continue;
      }
      if (!validSettlementEntryIds.has(row.id)) {
        excludedBreakdown.nonCanonicalLiveSettlement = (excludedBreakdown.nonCanonicalLiveSettlement ?? 0) + 1;
        continue;
      }
    }

    const accumulator = getOrCreateAccumulator(agentMap, agentDirectory, row.agentId);
    const normalizedRow: PaymentAgentLedgerRow = {
      ...row,
      paidAppliedToOrder: getPaidAppliedToOrder(row),
    };

    accumulator.contributingRows.push(normalizedRow);
    includedLedgerCount += 1;

    switch (row.type) {
      case "opening_credit": {
        const openingCredit = row.creditCreated || row.amount || 0;
        accumulator.openingAdvanceCredit += openingCredit;
        break;
      }
      case "agent_payment": {
        const amount = row.amount || 0;
        const dueReduced = row.dueReduced || 0;
        const creditCreated = row.creditCreated || 0;
        accumulator.manualPayments += amount;
        accumulator.creditCreated += creditCreated;
        accumulator.paid += dueReduced;
        accumulator.dueReduced += dueReduced;
        break;
      }
      case "order_settlement": {
        const amount = row.amount || 0;
        const creditUsed = row.creditUsed || 0;
        const newCreditCreated = row.newCreditCreated || 0;
        const remainingPayable = row.remainingPayable || 0;
        accumulator.totalAssigned += amount;
        accumulator.creditUsed += creditUsed;
        accumulator.creditCreated += newCreditCreated;
        accumulator.paid += normalizedRow.paidAppliedToOrder;
        accumulator.remainingPayable += remainingPayable;
        if (row.sourceOrderId) {
          accumulator.uniqueOrderIds.add(row.sourceOrderId);
        }
        break;
      }
      default: {
        excludedBreakdown.unhandledType = (excludedBreakdown.unhandledType ?? 0) + 1;
      }
    }
  }

  const agents = Array.from(agentMap.values())
    .map((entry) => ({
      agent: entry.agent,
      kpis: finalizeAgentKpis(entry),
      contributingRows: sortRows(entry.contributingRows),
    }))
    .sort((left, right) => left.agent.name.localeCompare(right.agent.name));

  const excludedLedgerCount = snapshot.ledger.length - includedLedgerCount;

  return {
    agents,
    includedLedgerCount,
    excludedLedgerCount,
    excludedBreakdown,
    fieldAudit: {
      rawFacts: [
        "amount",
        "creditCreated",
        "creditUsed",
        "dueReduced",
        "paidNow",
        "remainingPayable",
        "agentId",
        "type",
        "sourceOrderId",
      ],
      derivedSnapshots: [
        "payableAfterCredit",
        "newCreditCreated",
        "resultingCreditBalance",
        "settlementHash",
      ],
      metadata: [
        "id",
        "sourceOrderNumber",
        "sourcePaymentAgentSplitId",
        "settlementEntryKey",
        "paymentMethod",
        "paymentDate",
        "createdAt",
        "updatedAt",
        "note",
      ],
      reversalFields: ["active", "isReversed", "reversalOfId"],
    },
    transactionTypesHandled: [
      "opening_credit",
      "order_settlement",
      "order_settlement_reversal",
      "agent_payment",
      "agent_payment_reversal",
    ],
    reversalRules: [
      "Rows with active === false are excluded.",
      "Rows with isReversed === true are excluded.",
      "Active reversal rows are treated as cancellation metadata, not positive financial activity.",
      "If an active reversal row references reversalOfId, the referenced original row is excluded even if its flags were not updated.",
      "Settlement rows for non-live orders are excluded from current KPIs.",
      "Only canonical active settlement rows for live orders contribute to current order KPIs.",
      "Ledger rows for agent ids missing from paymentAgents are excluded from the main table.",
      "Only non-reversal rows that survive those checks contribute to both KPI totals and the View Ledger table.",
    ],
    formulas: {
      totalOrders: "Unique count of sourceOrderId across included order_settlement rows.",
      openingAdvanceCredit: "Sum(opening_credit.creditCreated || opening_credit.amount).",
      manualPayments: "Sum(agent_payment.amount).",
      creditCreated: "Sum(agent_payment.creditCreated) + Sum(order_settlement.newCreditCreated).",
      creditUsed: "Sum(order_settlement.creditUsed).",
      availableCredit: "max(0, (openingAdvanceCredit + creditCreated - creditUsed) - (remainingPayable - dueReduced)).",
      totalAssigned: "Sum(order_settlement.amount).",
      paid: "Sum(order_settlement paid applied to order) + Sum(agent_payment.dueReduced).",
      duePending: "max(0, -((openingAdvanceCredit + creditCreated - creditUsed) - (remainingPayable - dueReduced))).",
    },
    uniqueOrderCountingLogic:
      "Only included order_settlement rows contribute orders, and each agent uses a Set keyed by sourceOrderId so multiple rows or splits for one order count once.",
    complexity:
      "O(P + L): one pass seeds the agent map from paymentAgents, one pass classifies ledger rows, and one pass finalizes the output models.",
    ambiguousFields: [
      "paidNow can include cash applied to the current order plus overpayment that becomes newCreditCreated, so the page uses payableAfterCredit - remainingPayable when available.",
      "resultingCreditBalance appears to be a running snapshot, so it is not summed into KPIs.",
      "settlementHash looks like idempotency/version metadata rather than a financial fact.",
    ],
  };
}
