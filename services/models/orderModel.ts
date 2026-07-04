import {
  lineTotalPcs,
  lineTotalRmb,
  orderLinesTotal,
  orderShippingPrice,
  orderTotal,
  type Customer,
  type Order,
  type PaymentAgent,
  type PaymentAgentLedgerEntry,
  type PaymentAgentOrderSplit,
  type PaymentAgentPaymentEvent,
} from "@/lib/types";
import { getOrderPaymentAgentDisplay } from "@/lib/orderDisplay";
import { joinLineDetails } from "@/lib/orderLineDetails";
import { getPaymentAgentModelMap, type PaymentAgentModel } from "@/services/models/paymentAgentModel";
import { normalizeOrderPaymentAgentOwnership } from "@/services/orders/saveOrderCanonical";
import { getLineCustomerDisplay } from "@/services/customers/customerResolution";
import {
  getOrderPaymentAgentPaymentEvents,
  getOrderPaymentAgentSplits,
  getPaymentAgentSplitAgentId,
  groupPaymentEventsToSplits,
} from "@/services/settlement/paymentAgentSplits";

const clampMoney = (value: number | undefined | null) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);
const normalizeValue = (value?: string | null) => (value || "").trim().toLowerCase();
const meaningfulLine = (line: Order["lines"][number]) =>
  !!(joinLineDetails(line) || line.marka?.trim() || line.productPhotoUrl || line.photoUrl || line.totalCtns || line.pcsPerCtn || line.rmbPerPcs);
const normalizeSearchText = (...parts: Array<string | number | undefined | null>) =>
  parts
    .flatMap((part) => String(part ?? "").split(/\s+/))
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .join(" ");
const summarizeUnique = (values: string[]) => {
  const unique = Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
  if (unique.length === 0) return "—";
  if (unique.length === 1) return unique[0]!;
  return `${unique[0]} & ${unique.length - 1} more`;
};

export type OrderLineModel = {
  line: Order["lines"][number];
  customerDisplay: string;
  productPhoto: string;
  marka: string;
  totalCtns: number;
  pcsPerCtn: number;
  totalPcs: number;
  rate: number;
  amount: number;
  searchText: string;
};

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
  shippingAmount: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: Order["paymentStatus"];
  paymentAgentDisplay: ReturnType<typeof getOrderPaymentAgentDisplay>;
  paymentAgentModelsById: Record<string, PaymentAgentModel>;
  paymentAgentSplits: PaymentAgentOrderSplit[];
  paymentAgentPaymentEvents: PaymentAgentPaymentEvent[];
  splitSummaries: OrderPaymentAgentSplitModel[];
  lineModels: OrderLineModel[];
  meaningfulLineModels: OrderLineModel[];
  lineModelsById: Record<string, OrderLineModel>;
  settlementSummary: {
    agentCredit: number;
    orderTotal: number;
    creditUsed: number;
    pendingDue: number;
    creditLeft: number;
  };
  paymentBreakdown: Array<{ agentName: string; amount: number }>;
  paymentAgentSummary: string;
  remainingPayable: number;
  isFullySettled: boolean;
  primaryPaymentAgentId: string;
  primaryPaymentAgentName: string;
  primaryPaymentAgentCreditLeft: number;
  searchText: string;
  displayWechatId: string;
  totalCtns: number;
  firstPhoto: string;
  draftMarkaSummary: string | null;
  sidebarCustomerSummary: string;
  sidebarSupplierSummary: string;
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
  const normalizedOrder = normalizeOrderPaymentAgentOwnership(order);
  const paymentAgentModelsById = input.paymentAgentModelsById ?? getPaymentAgentModelMap(
    input.paymentAgents,
    input.orders,
    input.ledgerEntries,
    input.customers ?? [],
  );
  const customers = input.customers ?? [];

  const splits = getOrderPaymentAgentSplits(normalizedOrder);
  const paymentAgentPaymentEvents = getOrderPaymentAgentPaymentEvents(normalizedOrder);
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
  const lineModels = (normalizedOrder.lines || []).map((line) => {
    const customerDisplay = getLineCustomerDisplay(line, customers);
    const productPhoto =
      (line as Order["lines"][number] & { productImage?: string; image?: string }).productPhotoUrl
      || (line as Order["lines"][number] & { productImage?: string; image?: string }).productImage
      || (line as Order["lines"][number] & { productImage?: string; image?: string }).image
      || line.photoUrl
      || "";
    const totalCtns = Number(line.totalCtns) || 0;
    const pcsPerCtn = Number(line.pcsPerCtn) || 0;
    const totalPcs = lineTotalPcs(line);
    const rate = Number(line.rmbPerPcs) || 0;
    const amount = lineTotalRmb(line);
    return {
      line,
      customerDisplay,
      productPhoto,
      marka: line.marka?.trim() || "-",
      totalCtns,
      pcsPerCtn,
      totalPcs,
      rate,
      amount,
      searchText: normalizeSearchText(
        normalizedOrder.number || normalizedOrder.orderNumber || "",
        normalizedOrder.wechatId || "",
        line.productSnapshot?.name,
        line.marka,
        line.detail1,
        line.detail2,
        line.detail3,
        line.details,
        joinLineDetails(line),
        customerDisplay,
        totalPcs,
        rate,
        amount,
      ),
    } satisfies OrderLineModel;
  });
  const meaningfulLineModels = lineModels.filter((entry) => meaningfulLine(entry.line));
  const lineModelsById = Object.fromEntries(lineModels.map((entry) => [entry.line.id, entry])) as Record<string, OrderLineModel>;

  const settlementSummary = splitSummaries.reduce(
    (acc, split) => ({
      agentCredit: acc.agentCredit + split.existingCredit,
      orderTotal: acc.orderTotal,
      creditUsed: acc.creditUsed + split.creditUsed,
      pendingDue: acc.pendingDue + split.payable,
      creditLeft: acc.creditLeft + split.creditLeft,
    }),
    { agentCredit: 0, orderTotal: orderTotal(normalizedOrder), creditUsed: 0, pendingDue: 0, creditLeft: 0 },
  );

  const paymentAgentDisplay = getOrderPaymentAgentDisplay(normalizedOrder, input.paymentAgents);
  const primarySplit = splitSummaries[0] ?? null;
  const total = orderTotal(normalizedOrder);
  const splitPaidAmount = splits.reduce((sum, split) => {
    const creditUsed = Number(split.settlementSnapshot?.creditUsed);
    if (Number.isFinite(creditUsed)) return sum + Math.max(0, creditUsed);
    const paidNow = Number(split.paidNow);
    return sum + (Number.isFinite(paidNow) ? Math.max(0, paidNow) : 0);
  }, 0);
  const hasSplitSettlementInfo = splits.some((split) =>
    Number.isFinite(Number(split.settlementSnapshot?.creditUsed)) || Number.isFinite(Number(split.paidNow)),
  );
  const paidAmount = Math.max(0, hasSplitSettlementInfo ? splitPaidAmount : clampMoney(normalizedOrder.paidAmount));
  const remainingPayable = Math.max(
    0,
    hasSplitSettlementInfo
      ? Math.max(0, total - paidAmount)
      : clampMoney(normalizedOrder.dueAmount || Math.max(0, total - paidAmount)),
  );
  const paymentAgentSummary =
    splits
      .map((split) => split.paymentAgentSnapshot?.name?.trim() || split.paymentAgentName?.trim() || split.paymentBy?.trim())
      .filter(Boolean)
      .join(", ")
    || paymentAgentDisplay.value;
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
  const displayWechatId = normalizedOrder.wechatId?.trim() || "Not Set";
  const totalCtns = (normalizedOrder.lines || []).reduce((sum, line) => sum + (Number(line.totalCtns) || 0), 0);
  const firstPhoto =
    lineModels.find((entry) => entry.productPhoto)?.productPhoto
    || "";
  const markas = Array.from(new Set((normalizedOrder.lines || []).map((line) => (line.marka || "").trim()).filter(Boolean)));
  const draftMarkaSummary = markas.length === 0 ? null : (markas.length === 1 ? markas[0]! : `${markas[0]} +${markas.length - 1} more`);
  const sidebarCustomerSummary = summarizeUnique(lineModels.map((entry) => entry.customerDisplay));
  const sidebarSupplierSummary = summarizeUnique(
    (normalizedOrder.lines || []).map((line) =>
      line.supplierSnapshot?.name?.trim() || line.supplierName?.trim() || (line.supplierId?.trim() ? "Invalid Supplier Reference" : "Not Linked"),
    ),
  );
  const searchText = normalizeSearchText(
    normalizedOrder.number || normalizedOrder.orderNumber || "",
    displayWechatId,
    paymentAgentDisplay.value,
    normalizedOrder.status,
    normalizedOrder.paymentStatus,
    normalizedOrder.date,
    normalizedOrder.loadingDate || "",
    total,
    totalCtns,
    ...lineModels.map((entry) => entry.searchText),
  );

  return {
    order: normalizedOrder,
    subtotal: orderLinesTotal(normalizedOrder),
    total,
    shippingAmount: orderShippingPrice(normalizedOrder),
    paidAmount,
    dueAmount: remainingPayable,
    paymentStatus: normalizedOrder.paymentStatus,
    paymentAgentDisplay,
    paymentAgentModelsById,
    paymentAgentSplits: splits,
    paymentAgentPaymentEvents,
    splitSummaries,
    lineModels,
    meaningfulLineModels,
    lineModelsById,
    settlementSummary,
    paymentBreakdown,
    paymentAgentSummary,
    remainingPayable,
    isFullySettled: remainingPayable <= 0,
    primaryPaymentAgentId: primarySplit?.agentId || "",
    primaryPaymentAgentName: primarySplit?.label || "",
    primaryPaymentAgentCreditLeft: primarySplit?.creditLeft ?? 0,
    searchText,
    displayWechatId,
    totalCtns,
    firstPhoto,
    draftMarkaSummary,
    sidebarCustomerSummary,
    sidebarSupplierSummary,
  };
}

export function getOrderModels(orders: Order[], input: OrderModelInput): OrderModel[] {
  const paymentAgentModelsById = input.paymentAgentModelsById ?? getPaymentAgentModelMap(
    input.paymentAgents,
    input.orders,
    input.ledgerEntries,
    input.customers ?? [],
  );
  return orders.map((order) => getOrderModel(order, { ...input, paymentAgentModelsById }));
}

export function getOrderModelMap(orders: Order[], input: OrderModelInput): Record<string, OrderModel> {
  return Object.fromEntries(getOrderModels(orders, input).map((model) => [model.order.id, model]));
}

export function getEditableOrderPaymentAgentSplits(order: Order): PaymentAgentOrderSplit[] {
  return getOrderPaymentAgentSplits(order);
}

export function getEditableOrderPaymentAgentPaymentEvents(order: Order): PaymentAgentPaymentEvent[] {
  return getOrderPaymentAgentPaymentEvents(order);
}

export function deriveOrderPaymentAgentSplitsFromEvents(
  order: Order,
  events: PaymentAgentPaymentEvent[],
): PaymentAgentOrderSplit[] {
  return groupPaymentEventsToSplits(events, order);
}

export function applyOrderPaymentAgentEvents(order: Order, events: PaymentAgentPaymentEvent[]): Order {
  const paymentAgentPaymentEvents = events.filter((event) =>
    Boolean(
      (event.paymentAgentId || "").trim()
      || (event.paymentBy || "").trim()
      || (event.paymentAgentName || "").trim()
      || event.paymentAgentSnapshot?.name?.trim()
      || Number(event.amount) > 0
      || (event.note || "").trim(),
    ),
  );
  const paymentAgentSplits = groupPaymentEventsToSplits(paymentAgentPaymentEvents, order);
  return {
    ...order,
    paymentAgentPaymentEvents,
    paymentAgentSplits,
  };
}
