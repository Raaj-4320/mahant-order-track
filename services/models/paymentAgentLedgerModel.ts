import type { Customer, Order, PaymentAgentLedgerEntry } from "@/lib/types";
import { getPaymentAgentDirectOrderFacts } from "@/services/paymentAgentDirectFinanceSync";
import { getOrderPaymentAgentPaymentEvents } from "@/services/settlement/paymentAgentSplits";
import { getLineCustomerDisplay } from "@/services/customers/customerResolution";
import type { PaymentAgentModel } from "@/services/models/paymentAgentModel";

const clampMoney = (value: number | undefined | null) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);
const sortableTime = (value?: string) => {
  if (!value) return 0;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
};
const getOrderCustomerSummary = (order: Order, customers: Customer[]) =>
  Array.from(new Set((order.lines || []).map((line) => getLineCustomerDisplay(line, customers)).filter(Boolean))).join(", ") || "-";

export type PaymentAgentLedgerCreditUsageRow = {
  id: string;
  date: string;
  orderNumber: string;
  customer: string;
  amount: number;
  runningCreditLeft: number;
};

export type PaymentAgentLedgerPaymentRow = {
  id: string;
  date: string;
  amount: number;
  method: string;
  notes: string;
  canDelete: boolean;
  createdSortAt?: string;
};

export type PaymentAgentLedgerOrderRow = {
  id: string;
  date: string;
  orderNumber: string;
  customer: string;
  productImage: string;
  lineLabel: string;
  amount: number;
  showOrderNumber: boolean;
};

export type PaymentAgentLedgerPaymentEventRow = {
  id: string;
  date: string;
  orderNumber: string;
  customer: string;
  amount: number;
  note: string;
};

export type PaymentAgentLedgerModel = {
  paymentAgent: PaymentAgentModel;
  kpis: {
    advancePayments: number;
    netCreditUsed: number;
    availableCredit: number;
    duePending: number;
    totalOrders: number;
  };
  transactionRows: PaymentAgentLedgerCreditUsageRow[];
  paymentRows: PaymentAgentLedgerPaymentRow[];
  orderRows: PaymentAgentLedgerOrderRow[];
  paymentEventRows: PaymentAgentLedgerPaymentEventRow[];
};

export function getPaymentAgentLedgerModel(
  paymentAgent: PaymentAgentModel,
  _entries: PaymentAgentLedgerEntry[],
  orders: Order[],
  customers: Customer[],
): PaymentAgentLedgerModel {
  const transactionRows = paymentAgent.transactionRows
    .filter((row) => row.type === "Credit Used For Order" || row.type === "Credit Returned")
    .map((row) => ({
      id: row.id,
      date: row.date,
      orderNumber: row.orderNumber,
      customer: row.customer,
      amount: row.type === "Credit Returned" ? -clampMoney(row.amount) : clampMoney(row.amount),
      runningCreditLeft: clampMoney(row.runningCreditLeft),
    }))
    .sort((left, right) => sortableTime(right.date) - sortableTime(left.date) || right.id.localeCompare(left.id));

  const paymentRows = paymentAgent.paymentRows
    .map((row) => ({
      id: row.id,
      date: row.date,
      amount: clampMoney(row.amount),
      method: row.method,
      notes: row.notes,
      canDelete: row.canDelete,
      createdSortAt: row.createdSortAt,
    }))
    .sort((left, right) => sortableTime(right.createdSortAt) - sortableTime(left.createdSortAt) || sortableTime(right.date) - sortableTime(left.date) || right.id.localeCompare(left.id));

  const directOrderFacts = getPaymentAgentDirectOrderFacts(paymentAgent.agent, orders);
  const orderRows = directOrderFacts
    .flatMap((fact) => {
      const orderNumber = fact.order.number || fact.order.orderNumber || "-";
      const orderDate = fact.order.date || fact.order.createdAt || fact.order.updatedAt || "";
      const customer = getOrderCustomerSummary(fact.order, customers);
      const lineCount = Math.max(1, fact.order.lines?.length || 0);
      const perLineAmount = lineCount > 0 ? clampMoney(fact.orderPortionAmount) / lineCount : clampMoney(fact.orderPortionAmount);

      return (fact.order.lines?.length ? fact.order.lines : [null]).map((line, index) => ({
        id: `${fact.order.id}-${line?.id || index}`,
        date: orderDate,
        orderNumber,
        customer,
        productImage: line?.productPhotoUrl || line?.photoUrl || "",
        lineLabel:
          line
            ? [line.marka, line.detail1 || line.details, line.detail2, line.detail3].filter(Boolean).join(" · ") || `Line ${index + 1}`
            : `Line ${index + 1}`,
        amount: perLineAmount,
        showOrderNumber: index === 0,
      }));
    })
    .sort((left, right) => {
      const dateDiff = sortableTime(right.date) - sortableTime(left.date);
      if (dateDiff !== 0) return dateDiff;
      const orderDiff = right.orderNumber.localeCompare(left.orderNumber, undefined, { numeric: true, sensitivity: "base" });
      if (orderDiff !== 0) return orderDiff;
      return left.id.localeCompare(right.id);
    });

  const paymentEventRows = orders
    .filter((order) => order.status === "saved")
    .flatMap((order) =>
      getOrderPaymentAgentPaymentEvents(order)
        .filter((event) => {
          const eventAgentId = event.paymentAgentId?.trim() || event.paymentBy?.trim() || event.paymentAgentSnapshot?.id?.trim() || "";
          return eventAgentId === paymentAgent.agent.id;
        })
        .map((event) => ({
          id: `${order.id}-${event.id}`,
          date: event.updatedAt || event.createdAt || order.updatedAt || order.createdAt || order.date || "",
          orderNumber: order.number || order.orderNumber || "-",
          customer: getOrderCustomerSummary(order, customers),
          amount: clampMoney(event.amount),
          note: event.note?.trim() || "-",
        })),
    )
    .sort((left, right) => sortableTime(right.date) - sortableTime(left.date) || right.id.localeCompare(left.id));

  return {
    paymentAgent,
    kpis: {
      advancePayments: paymentAgent.totalAdvanced,
      netCreditUsed: paymentAgent.totalUsed,
      availableCredit: paymentAgent.creditLeft,
      duePending: paymentAgent.duePending,
      totalOrders: paymentAgent.totalOrders,
    },
    transactionRows,
    paymentRows,
    orderRows,
    paymentEventRows,
  };
}
