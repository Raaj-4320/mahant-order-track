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
import { getOrderPaymentAgentDisplay, resolveOrderPaymentAgentMatch } from "@/lib/orderDisplay";
import { joinLineDetails } from "@/lib/orderLineDetails";
import { getPaymentAgentModelMap, type PaymentAgentModel } from "@/services/models/paymentAgentModel";
import { clearOrderPaymentAgentOwnershipCluster, normalizeOrderPaymentAgentOwnership } from "@/services/orders/saveOrderCanonical";
import { getLineCustomerDisplay } from "@/services/customers/customerResolution";
import { getOrderSettlementTruth } from "@/services/settlement/settlementTruth";
import {
  getOrderPaymentAgentPaymentEvents,
  getOrderPaymentAgentSplits,
  groupPaymentEventsToSplits,
} from "@/services/settlement/paymentAgentSplits";

const trimValue = (value?: string | null) => (value || "").trim();
const normalizeAmount = (value: number | undefined) => {
  const next = Number(value);
  return Number.isFinite(next) ? next : 0;
};
const normalizeEditablePaymentAgentSplit = (split: PaymentAgentOrderSplit): PaymentAgentOrderSplit => ({
  ...split,
  id: trimValue(split.id),
  paymentAgentId: trimValue(split.paymentAgentId),
  paymentBy: trimValue(split.paymentBy),
  paymentAgentName: trimValue(split.paymentAgentName),
  paymentAgentSnapshot: split.paymentAgentSnapshot
    ? {
        id: trimValue(split.paymentAgentSnapshot.id),
        name: trimValue(split.paymentAgentSnapshot.name),
        code: trimValue(split.paymentAgentSnapshot.code) || undefined,
      }
    : undefined,
  assignedAmount: normalizeAmount(split.assignedAmount),
  paidNow: split.paidNow === undefined ? undefined : normalizeAmount(split.paidNow),
  note: trimValue(split.note) || undefined,
  settlementSnapshot: split.settlementSnapshot
    ? {
        ...split.settlementSnapshot,
        orderPortionTotal: normalizeAmount(split.settlementSnapshot.orderPortionTotal),
        existingCredit: normalizeAmount(split.settlementSnapshot.existingCredit),
        creditUsed: normalizeAmount(split.settlementSnapshot.creditUsed),
        payableAfterCredit: normalizeAmount(split.settlementSnapshot.payableAfterCredit),
        remainingPayable: normalizeAmount(split.settlementSnapshot.remainingPayable),
        newCreditCreated: normalizeAmount(split.settlementSnapshot.newCreditCreated),
        resultingCreditBalance: normalizeAmount(split.settlementSnapshot.resultingCreditBalance),
        paidNow: normalizeAmount(split.settlementSnapshot.paidNow),
      }
    : undefined,
});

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

export function getOrderModel(order: Order, input: OrderModelInput): OrderModel {
  const normalizedOrder = normalizeOrderPaymentAgentOwnership(order);
  const paymentAgentResolution = resolveOrderPaymentAgentMatch(normalizedOrder, input.paymentAgents);
  const renderOrder = paymentAgentResolution.matchType === "blocked"
    ? clearOrderPaymentAgentOwnershipCluster(normalizedOrder)
    : normalizedOrder;
  const paymentAgentModelsById = input.paymentAgentModelsById ?? getPaymentAgentModelMap(
    input.paymentAgents,
    input.orders,
    input.ledgerEntries,
    input.customers ?? [],
  );
  const customers = input.customers ?? [];

  const splits = getOrderPaymentAgentSplits(renderOrder);
  const settlementTruth = getOrderSettlementTruth(renderOrder, input.paymentAgents, paymentAgentModelsById);
  const paymentAgentPaymentEvents = settlementTruth.paymentEvents;
  const splitSummaries = settlementTruth.splitSummaries;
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
        renderOrder.number || renderOrder.orderNumber || "",
        renderOrder.wechatId || "",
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

  const settlementSummary = settlementTruth.settlementSummary;

  const paymentAgentDisplay = getOrderPaymentAgentDisplay(normalizedOrder, input.paymentAgents);
  const primarySplit = splitSummaries[0] ?? null;
  const total = orderTotal(renderOrder);
  const paidAmount = settlementTruth.paidAmount;
  const remainingPayable = settlementTruth.remainingPayable;
  const paymentAgentSummary =
    splits
      .map((split) => split.paymentAgentSnapshot?.name?.trim() || split.paymentAgentName?.trim() || split.paymentBy?.trim())
      .filter(Boolean)
      .join(", ")
    || paymentAgentDisplay.value;
  const paymentBreakdown = settlementTruth.paymentBreakdown;
  const displayWechatId = renderOrder.wechatId?.trim() || "Not Set";
  const totalCtns = (renderOrder.lines || []).reduce((sum, line) => sum + (Number(line.totalCtns) || 0), 0);
  const firstPhoto =
    lineModels.find((entry) => entry.productPhoto)?.productPhoto
    || "";
  const markas = Array.from(new Set((renderOrder.lines || []).map((line) => (line.marka || "").trim()).filter(Boolean)));
  const draftMarkaSummary = markas.length === 0 ? null : (markas.length === 1 ? markas[0]! : `${markas[0]} +${markas.length - 1} more`);
  const sidebarCustomerSummary = summarizeUnique(lineModels.map((entry) => entry.customerDisplay));
  const sidebarSupplierSummary = summarizeUnique(
    (renderOrder.lines || []).map((line) =>
      line.supplierSnapshot?.name?.trim() || line.supplierName?.trim() || (line.supplierId?.trim() ? "Invalid Supplier Reference" : "Not Linked"),
    ),
  );
  const searchText = normalizeSearchText(
    renderOrder.number || renderOrder.orderNumber || "",
    displayWechatId,
    paymentAgentDisplay.value,
    renderOrder.status,
    renderOrder.paymentStatus,
    renderOrder.date,
    renderOrder.loadingDate || "",
    total,
    totalCtns,
    ...lineModels.map((entry) => entry.searchText),
  );

  return {
    order: renderOrder,
    subtotal: orderLinesTotal(renderOrder),
    total,
    shippingAmount: orderShippingPrice(renderOrder),
    paidAmount,
    dueAmount: remainingPayable,
    paymentStatus: renderOrder.paymentStatus,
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
  if (Array.isArray(order.paymentAgentSplits) && order.paymentAgentSplits.length > 0) {
    return order.paymentAgentSplits
      .filter((split) => split && trimValue(split.id))
      .map(normalizeEditablePaymentAgentSplit);
  }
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
