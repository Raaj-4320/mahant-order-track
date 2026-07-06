import type { Customer, Order, PaymentAgent, PaymentAgentLedgerEntry } from "@/lib/types";
import {
  buildPaymentAgentOrderRows,
  buildPaymentAgentPaymentEventRows,
  buildPaymentAgentPaymentRows,
  buildPaymentAgentTransactionRows,
  type PaymentAgentAccountingSummary,
} from "@/services/settlement/paymentAgentAccounting";
import { getPaymentAgentSettlementTruth } from "@/services/settlement/settlementTruth";
import { getLineCustomerDisplay } from "@/services/customers/customerResolution";
import { formatAmount } from "@/lib/data";

const clampPercent = (value: number) => Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

export type PaymentAgentStatementRow = {
  id: string;
  date: string;
  type: string;
  reference: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
};

export type PaymentAgentModel = {
  agent: PaymentAgent;
  summary: PaymentAgentAccountingSummary;
  totalOrders: number;
  totalAdvanced: number;
  totalUsed: number;
  duePending: number;
  creditLeft: number;
  paymentsMade: number;
  totalOrderAmount: number;
  paymentApplied: number;
  usagePercent: number;
  availablePercent: number;
  transactionRows: ReturnType<typeof buildPaymentAgentTransactionRows>;
  paymentRows: ReturnType<typeof buildPaymentAgentPaymentRows>;
  orderRows: ReturnType<typeof buildPaymentAgentOrderRows>;
  paymentEventRows: ReturnType<typeof buildPaymentAgentPaymentEventRows>;
  searchText: string;
  statementRows: PaymentAgentStatementRow[];
};

export const buildPaymentAgentStatementRows = (summary: PaymentAgentAccountingSummary): PaymentAgentStatementRow[] =>
  [...summary.matchedEntries]
    .sort((left, right) => (left.paymentDate || left.createdAt || "").localeCompare(right.paymentDate || right.createdAt || ""))
    .map((entry) => ({
      id: entry.id,
      date: entry.paymentDate || entry.createdAt || "",
      type: entry.type === "agent_payment" ? "Payment Made" : entry.type === "order_settlement_reversal" ? "Settlement Reversal" : "Order Settlement",
      reference: entry.sourceOrderNumber || entry.sourceOrderId || "—",
      description: entry.type === "agent_payment" ? `${entry.paymentMethod || "—"} · ${entry.note || "—"}` : entry.note || "—",
      debit: entry.type === "agent_payment" ? 0 : Number(entry.amount || 0),
      credit: entry.type === "agent_payment" ? Number(entry.amount || 0) : 0,
      balance: 0,
    }));

export function getPaymentAgentModel(
  agent: PaymentAgent,
  orders: Order[],
  entries: PaymentAgentLedgerEntry[],
  customers: Customer[] = [],
): PaymentAgentModel {
  const summary = getPaymentAgentSettlementTruth(agent, orders, entries, customers);
  const totalOrders = summary.totalOrders;
  const totalAdvanced = summary.totalAdvanced;
  const totalUsed = summary.totalUsed;
  const duePending = summary.duePending;
  const creditLeft = summary.creditLeft;
  const paymentsMade = summary.paymentsMade;
  const totalOrderAmount = summary.totalOrderAmount;
  const searchText = [
    agent.name,
    agent.wechatId || "",
    agent.phone || "",
    agent.country || "",
    agent.notes || "",
    formatAmount(totalAdvanced),
    formatAmount(totalUsed),
    formatAmount(duePending),
    formatAmount(creditLeft),
    formatAmount(paymentsMade),
    summary.matchedOrders.map((order) => order.number || order.orderNumber || "").join(" "),
    summary.matchedOrders.flatMap((order) => order.lines.map((line) => getLineCustomerDisplay(line, customers))).join(" "),
    summary.matchedEntries.map((entry) => entry.note || "").join(" "),
    summary.matchedEntries.map((entry) => entry.paymentMethod || "").join(" "),
  ]
    .join(" ")
    .toLowerCase();
  return {
    agent,
    summary,
    totalOrders,
    totalAdvanced,
    totalUsed,
    duePending,
    creditLeft,
    paymentsMade,
    totalOrderAmount,
    paymentApplied: summary.paymentApplied,
    usagePercent: totalAdvanced > 0 ? clampPercent((totalUsed / totalAdvanced) * 100) : 0,
    availablePercent: totalAdvanced > 0 ? clampPercent((creditLeft / totalAdvanced) * 100) : 0,
    transactionRows: buildPaymentAgentTransactionRows(summary),
    paymentRows: buildPaymentAgentPaymentRows(summary),
    orderRows: buildPaymentAgentOrderRows(summary),
    paymentEventRows: buildPaymentAgentPaymentEventRows(summary),
    searchText,
    statementRows: buildPaymentAgentStatementRows(summary),
  };
}

export function getPaymentAgentModels(
  agents: PaymentAgent[],
  orders: Order[],
  entries: PaymentAgentLedgerEntry[],
  customers: Customer[] = [],
): PaymentAgentModel[] {
  return agents.map((agent) => getPaymentAgentModel(agent, orders, entries, customers));
}

export function getPaymentAgentModelMap(
  agents: PaymentAgent[],
  orders: Order[],
  entries: PaymentAgentLedgerEntry[],
  customers: Customer[] = [],
): Record<string, PaymentAgentModel> {
  return Object.fromEntries(
    getPaymentAgentModels(agents, orders, entries, customers).map((model) => [model.agent.id, model]),
  );
}
