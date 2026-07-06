import { orderTotal, type Customer, type Order, type PaymentAgent, type PaymentAgentLedgerEntry, type PaymentAgentPaymentEvent } from "@/lib/types";
import { buildPaymentAgentAccountingSummary, type PaymentAgentAccountingSummary } from "@/services/settlement/paymentAgentAccounting";
import {
  getOrderPaymentAgentPaymentEvents,
  getOrderPaymentAgentSplits,
  getPaymentAgentSplitAgentId,
} from "@/services/settlement/paymentAgentSplits";

const clampMoney = (value: number | undefined | null) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);
const normalizeValue = (value?: string | null) => (value || "").trim().toLowerCase();

type PaymentAgentCreditModelLike = {
  agent: Pick<PaymentAgent, "id" | "name">;
  creditLeft: number;
};

export type OrderSettlementSplitTruth = {
  id: string;
  label: string;
  agentId: string;
  existingCredit: number;
  paidAmount: number;
  creditUsed: number;
  payable: number;
  creditLeft: number;
};

export type OrderSettlementTruth = {
  splitSummaries: OrderSettlementSplitTruth[];
  settlementSummary: {
    agentCredit: number;
    orderTotal: number;
    creditUsed: number;
    pendingDue: number;
    creditLeft: number;
  };
  paidAmount: number;
  remainingPayable: number;
  paymentEvents: PaymentAgentPaymentEvent[];
  paymentBreakdown: Array<{ agentName: string; amount: number }>;
};

const resolveSplitAgentModel = (
  split: NonNullable<Order["paymentAgentSplits"]>[number],
  paymentAgents: PaymentAgent[],
  paymentAgentModelsById: Record<string, PaymentAgentCreditModelLike>,
) => {
  const agentId = getPaymentAgentSplitAgentId(split);
  if (agentId && paymentAgentModelsById[agentId]) return paymentAgentModelsById[agentId];
  const splitName = normalizeValue(split.paymentAgentName || split.paymentAgentSnapshot?.name || split.paymentBy);
  if (!splitName) return null;
  const matchedAgent = paymentAgents.find((agent) => normalizeValue(agent.name) === splitName) ?? null;
  return matchedAgent ? paymentAgentModelsById[matchedAgent.id] ?? null : null;
};

export function getPaymentAgentSettlementTruth(
  agent: PaymentAgent,
  orders: Order[],
  entries: PaymentAgentLedgerEntry[],
  customers: Customer[] = [],
): PaymentAgentAccountingSummary {
  return buildPaymentAgentAccountingSummary(agent, orders, entries, customers);
}

export function getOrderSettlementTruth(
  order: Order,
  paymentAgents: PaymentAgent[],
  paymentAgentModelsById: Record<string, PaymentAgentCreditModelLike>,
): OrderSettlementTruth {
  const splits = getOrderPaymentAgentSplits(order);
  const paymentEvents = getOrderPaymentAgentPaymentEvents(order);

  const splitSummaries = splits.map((split, index) => {
    const model = resolveSplitAgentModel(split, paymentAgents, paymentAgentModelsById);
    const existingCredit = clampMoney(model?.creditLeft ?? 0);
    const paidAmount = clampMoney(split.paidNow);
    const creditUsed = Math.min(existingCredit, paidAmount);
    const payable = Math.max(0, paidAmount - creditUsed);
    return {
      id: split.id,
      label:
        split.paymentAgentSnapshot?.name?.trim()
        || split.paymentAgentName?.trim()
        || split.paymentBy?.trim()
        || (index === 0 ? "Primary payment agent" : `Payment agent ${index + 1}`),
      agentId: model?.agent.id || getPaymentAgentSplitAgentId(split) || "",
      existingCredit,
      paidAmount,
      creditUsed,
      payable,
      creditLeft: Math.max(0, existingCredit - creditUsed),
    };
  });

  const settlementSummary = splitSummaries.reduce(
    (acc, split) => ({
      agentCredit: acc.agentCredit + split.existingCredit,
      orderTotal: acc.orderTotal,
      creditUsed: acc.creditUsed + split.creditUsed,
      pendingDue: acc.pendingDue + split.payable,
      creditLeft: acc.creditLeft + split.creditLeft,
    }),
    { agentCredit: 0, orderTotal: orderTotal(order), creditUsed: 0, pendingDue: 0, creditLeft: 0 },
  );

  const splitPaidAmount = splits.reduce((sum, split) => {
    const creditUsed = Number(split.settlementSnapshot?.creditUsed);
    if (Number.isFinite(creditUsed)) return sum + Math.max(0, creditUsed);
    const paidNow = Number(split.paidNow);
    return sum + (Number.isFinite(paidNow) ? Math.max(0, paidNow) : 0);
  }, 0);
  const hasSplitSettlementInfo = splits.some((split) =>
    Number.isFinite(Number(split.settlementSnapshot?.creditUsed)) || Number.isFinite(Number(split.paidNow)),
  );
  const paidAmount = Math.max(0, hasSplitSettlementInfo ? splitPaidAmount : clampMoney(order.paidAmount));
  const remainingPayable = Math.max(
    0,
    hasSplitSettlementInfo
      ? Math.max(0, settlementSummary.orderTotal - paidAmount)
      : clampMoney(order.dueAmount || Math.max(0, settlementSummary.orderTotal - paidAmount)),
  );
  const paymentBreakdown = splits
    .map((split) => {
      const creditUsed = Number(split.settlementSnapshot?.creditUsed);
      const paidNow = Number(split.paidNow);
      const amount = Number.isFinite(creditUsed) ? Math.max(0, creditUsed) : (Number.isFinite(paidNow) ? Math.max(0, paidNow) : 0);
      const agentName =
        split.paymentAgentSnapshot?.name?.trim()
        || split.paymentAgentName?.trim()
        || split.paymentBy?.trim()
        || split.paymentAgentId?.trim()
        || "Payment Agent";
      return amount > 0 ? { agentName, amount } : null;
    })
    .filter((entry): entry is { agentName: string; amount: number } => Boolean(entry));

  return {
    splitSummaries,
    settlementSummary,
    paidAmount,
    remainingPayable,
    paymentEvents,
    paymentBreakdown,
  };
}
