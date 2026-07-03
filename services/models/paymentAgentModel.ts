import type { Customer, Order, PaymentAgent, PaymentAgentLedgerEntry } from "@/lib/types";
import {
  buildPaymentAgentAccountingSummary,
  buildPaymentAgentOrderRows,
  buildPaymentAgentPaymentRows,
  buildPaymentAgentTransactionRows,
  type PaymentAgentAccountingSummary,
} from "@/services/settlement/paymentAgentAccounting";
import { getPaymentAgentDirectFinance } from "@/services/paymentAgentFinance";

const clampPercent = (value: number) => Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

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
};

export function getPaymentAgentModel(
  agent: PaymentAgent,
  orders: Order[],
  entries: PaymentAgentLedgerEntry[],
  customers: Customer[] = [],
): PaymentAgentModel {
  const summary = buildPaymentAgentAccountingSummary(agent, orders, entries, customers);
  const finance = getPaymentAgentDirectFinance(agent);
  return {
    agent,
    summary,
    totalOrders: finance.totalOrders,
    totalAdvanced: finance.totalAdvanced,
    totalUsed: finance.totalUsed,
    duePending: finance.duePending,
    creditLeft: finance.creditLeft,
    paymentsMade: finance.totalAdvanced,
    totalOrderAmount: Math.max(0, Number(agent.totalOrderAmount) || 0),
    paymentApplied: summary.paymentApplied,
    usagePercent: finance.totalAdvanced > 0 ? clampPercent((finance.totalUsed / finance.totalAdvanced) * 100) : 0,
    availablePercent: finance.totalAdvanced > 0 ? clampPercent((finance.creditLeft / finance.totalAdvanced) * 100) : 0,
    transactionRows: buildPaymentAgentTransactionRows(summary),
    paymentRows: buildPaymentAgentPaymentRows(summary),
    orderRows: buildPaymentAgentOrderRows(summary),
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
