import { orderLinesTotal, orderTotal, type Customer, type Order, type PaymentAgent, type PaymentAgentLedgerEntry } from "@/lib/types";
import { getOrderPaymentAgentDisplay } from "@/lib/orderDisplay";
import { getPaymentAgentModelMap, type PaymentAgentModel } from "@/services/models/paymentAgentModel";
import { getOrderPaymentAgentSplits, getPaymentAgentSplitAgentId } from "@/services/settlement/paymentAgentSplits";

const clampMoney = (value: number | undefined | null) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);
const normalizeValue = (value?: string | null) => (value || "").trim().toLowerCase();

export type OrderPaymentAgentSplitModel = {
  id: string;
  label: string;
  agentId: string;
  existingCredit: number;
  paidAmount: number;
  creditUsed: number;
  payable: number;
  creditLeft: number;
};

export type OrderModel = {
  order: Order;
  subtotal: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: Order["paymentStatus"];
  paymentAgentDisplay: ReturnType<typeof getOrderPaymentAgentDisplay>;
  paymentAgentModelsById: Record<string, PaymentAgentModel>;
  splitSummaries: OrderPaymentAgentSplitModel[];
  settlementSummary: {
    agentCredit: number;
    orderTotal: number;
    creditUsed: number;
    pendingDue: number;
    creditLeft: number;
  };
  primaryPaymentAgentId: string;
  primaryPaymentAgentName: string;
  primaryPaymentAgentCreditLeft: number;
};

type OrderModelInput = {
  paymentAgents: PaymentAgent[];
  orders: Order[];
  ledgerEntries: PaymentAgentLedgerEntry[];
  customers?: Customer[];
  paymentAgentModelsById?: Record<string, PaymentAgentModel>;
};

const resolveSplitAgentModel = (
  split: NonNullable<Order["paymentAgentSplits"]>[number],
  paymentAgents: PaymentAgent[],
  paymentAgentModelsById: Record<string, PaymentAgentModel>,
) => {
  const agentId = getPaymentAgentSplitAgentId(split);
  if (agentId && paymentAgentModelsById[agentId]) return paymentAgentModelsById[agentId];
  const splitName = normalizeValue(split.paymentAgentName || split.paymentAgentSnapshot?.name || split.paymentBy);
  if (!splitName) return null;
  const matchedAgent = paymentAgents.find((agent) => normalizeValue(agent.name) === splitName) ?? null;
  return matchedAgent ? paymentAgentModelsById[matchedAgent.id] ?? null : null;
};

export function getOrderModel(order: Order, input: OrderModelInput): OrderModel {
  const paymentAgentModelsById = input.paymentAgentModelsById ?? getPaymentAgentModelMap(
    input.paymentAgents,
    input.orders,
    input.ledgerEntries,
    input.customers ?? [],
  );

  const splits = getOrderPaymentAgentSplits(order);
  const splitSummaries = splits.map((split, index) => {
    const model = resolveSplitAgentModel(split, input.paymentAgents, paymentAgentModelsById);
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

  const paymentAgentDisplay = getOrderPaymentAgentDisplay(order, input.paymentAgents);
  const primarySplit = splitSummaries[0] ?? null;

  return {
    order,
    subtotal: orderLinesTotal(order),
    total: orderTotal(order),
    paidAmount: clampMoney(order.paidAmount),
    dueAmount: clampMoney(order.dueAmount),
    paymentStatus: order.paymentStatus,
    paymentAgentDisplay,
    paymentAgentModelsById,
    splitSummaries,
    settlementSummary,
    primaryPaymentAgentId: primarySplit?.agentId || "",
    primaryPaymentAgentName: primarySplit?.label || "",
    primaryPaymentAgentCreditLeft: primarySplit?.creditLeft ?? 0,
  };
}
