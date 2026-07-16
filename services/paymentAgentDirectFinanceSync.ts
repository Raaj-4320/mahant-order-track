import type { Order, PaymentAgent, PaymentAgentLedgerEntry, PaymentAgentOrderSplit } from "@/lib/types";
import { getOrderPaymentAgentSplits, getPaymentAgentSplitAgentId } from "@/services/settlement/paymentAgentSplits";
import { orderTotal } from "@/lib/types";

const clamp = (value: number | undefined | null) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);
const normalizeText = (value?: string | null) => (value || "").trim().toLowerCase();

export type PaymentAgentDirectFinanceFields = {
  totalOrdersPaid: number;
  creditBalance: number;
  totalOrderAmount: number;
  totalPaidAmount: number;
  totalPayableAmount: number;
  currentDuePayable: number;
  totalUsedAmount: number;
  currentPayable: number;
};

export type PaymentAgentDirectOrderFact = {
  order: Order;
  split: PaymentAgentOrderSplit;
  orderPortionAmount: number;
  usedAmount: number;
  eventDate: string;
};

export type PaymentAgentLiveOrderRow = {
  id: string;
  order: Order;
  split: PaymentAgentOrderSplit;
  orderId: string;
  splitId: string;
  orderNumber: string;
  orderDate: string;
  assigned: number;
  creditUsed: number;
  remaining: number;
};

export type PaymentAgentLiveFinance = {
  openingBalance: number;
  manualPayments: number;
  advance: number;
  assigned: number;
  creditUsed: number;
  pending: number;
  available: number;
  ordersCount: number;
  orderRows: PaymentAgentLiveOrderRow[];
};

export const splitBelongsToAgent = (agent: PaymentAgent, split: PaymentAgentOrderSplit) => {
  const agentId = normalizeText(agent.id);
  const agentName = normalizeText(agent.name);
  const splitAgentId = normalizeText(getPaymentAgentSplitAgentId(split));
  const splitName = normalizeText(split.paymentAgentName || split.paymentAgentSnapshot?.name || split.paymentBy);
  return splitAgentId === agentId || (!splitAgentId && splitName === agentName);
};

export const splitOrderPortionAmount = (order: Order, split: PaymentAgentOrderSplit) => {
  const fromSnapshot = clamp(split.settlementSnapshot?.orderPortionTotal);
  if (fromSnapshot > 0) return fromSnapshot;
  const fromAssigned = clamp(split.assignedAmount);
  if (fromAssigned > 0) return fromAssigned;
  const fromPaidNow = clamp(split.paidNow);
  if (fromPaidNow > 0) return fromPaidNow;
  return getOrderPaymentAgentSplits(order).length === 1 ? clamp(order.grandTotal ?? order.subtotal ?? 0) : 0;
};

export const splitUsedAmount = (split: PaymentAgentOrderSplit) => {
  const fromCreditUsed = clamp(split.settlementSnapshot?.creditUsed);
  if (fromCreditUsed > 0) return fromCreditUsed;
  const paidNow = clamp(split.paidNow);
  if (paidNow > 0) return paidNow;
  return clamp(split.settlementSnapshot?.paidNow);
};

const isLivePaymentAgentOrder = (order: Order) => {
  const status = normalizeText(order.status);
  return status === "saved" || status === "";
};

const splitAssignedAmount = (order: Order, split: PaymentAgentOrderSplit) => {
  const assigned = clamp(split.assignedAmount);
  if (assigned > 0) return assigned;
  const orderPortionTotal = clamp(split.settlementSnapshot?.orderPortionTotal);
  if (orderPortionTotal > 0) return orderPortionTotal;
  return getOrderPaymentAgentSplits(order).length === 1 ? clamp(orderTotal(order)) : 0;
};

const splitRemainingAmount = (split: PaymentAgentOrderSplit, assigned: number, creditUsed: number) => {
  const snapshotRemaining = split.settlementSnapshot?.remainingPayable;
  if (snapshotRemaining !== undefined && snapshotRemaining !== null) {
    return clamp(snapshotRemaining);
  }
  const payableAfterCredit = split.settlementSnapshot?.payableAfterCredit;
  if (payableAfterCredit !== undefined && payableAfterCredit !== null) {
    return clamp(payableAfterCredit);
  }
  return Math.max(0, clamp(assigned) - clamp(creditUsed));
};

const buildAggregatedAgentOrderRow = (
  agent: PaymentAgent,
  order: Order,
): PaymentAgentLiveOrderRow | null => {
  const matchedSplits = getOrderPaymentAgentSplits(order).filter((split) => splitBelongsToAgent(agent, split));
  if (matchedSplits.length === 0) return null;
  const primarySplit = matchedSplits[0]!;
  const assigned = matchedSplits.reduce((sum, split) => sum + splitAssignedAmount(order, split), 0);
  const creditUsed = matchedSplits.reduce((sum, split) => sum + splitUsedAmount(split), 0);
  const remaining = Math.max(0, assigned - creditUsed);

  return {
    id: `${order.id}:${agent.id}`,
    order,
    split: primarySplit,
    orderId: order.id,
    splitId: primarySplit.id,
    orderNumber: order.number || order.orderNumber || "-",
    orderDate: order.date || order.updatedAt || order.createdAt || "",
    assigned,
    creditUsed,
    remaining,
  };
};

export function calculatePaymentAgentLiveFinance(
  agent: PaymentAgent,
  orders: Order[],
  ledger: PaymentAgentLedgerEntry[],
): PaymentAgentLiveFinance {
  const orderRows = orders
    .filter(isLivePaymentAgentOrder)
    .flatMap((order) => {
      const aggregated = buildAggregatedAgentOrderRow(agent, order);
      return aggregated ? [aggregated] : [];
    })
    .sort((left, right) =>
      right.orderDate.localeCompare(left.orderDate)
      || right.orderNumber.localeCompare(left.orderNumber, undefined, { numeric: true, sensitivity: "base" }),
    );

  const manualPayments = ledger
    .filter((entry) => entry.agentId === agent.id && entry.type === "agent_payment" && entry.active !== false && entry.isReversed !== true)
    .reduce((sum, entry) => sum + clamp(entry.amount), 0);
  const openingBalance = clamp(agent.openingCreditBalance);
  const advance = openingBalance + manualPayments;
  const assigned = orderRows.reduce((sum, row) => sum + clamp(row.assigned), 0);
  const creditUsed = orderRows.reduce((sum, row) => sum + clamp(row.creditUsed), 0);
  const pending = orderRows.reduce((sum, row) => sum + clamp(row.remaining), 0);
  const available = Math.max(0, advance - creditUsed);
  const ordersCount = new Set(orderRows.map((row) => row.orderId)).size;

  return {
    openingBalance,
    manualPayments,
    advance,
    assigned,
    creditUsed,
    pending,
    available,
    ordersCount,
    orderRows,
  };
}

export function getPaymentAgentDirectOrderFacts(
  agent: PaymentAgent,
  orders: Order[],
): PaymentAgentDirectOrderFact[] {
  const liveOrders = orders.filter(isLivePaymentAgentOrder);
  return liveOrders.flatMap((order) =>
    getOrderPaymentAgentSplits(order)
      .filter((split) => splitBelongsToAgent(agent, split))
      .map((split) => ({
        order,
        split,
        orderPortionAmount: splitOrderPortionAmount(order, split),
        usedAmount: splitUsedAmount(split),
        eventDate: order.date || order.updatedAt || order.createdAt || "",
      })),
  );
}

export function computePaymentAgentDirectFinance(
  agent: PaymentAgent,
  orders: Order[],
  ledger: PaymentAgentLedgerEntry[],
): PaymentAgentDirectFinanceFields {
  const liveFinance = calculatePaymentAgentLiveFinance(agent, orders, ledger);

  return {
    totalOrdersPaid: liveFinance.ordersCount,
    creditBalance: liveFinance.available,
    totalOrderAmount: liveFinance.assigned,
    totalPaidAmount: liveFinance.manualPayments,
    totalPayableAmount: liveFinance.pending,
    currentDuePayable: liveFinance.pending,
    totalUsedAmount: liveFinance.creditUsed,
    currentPayable: liveFinance.pending,
  };
}
