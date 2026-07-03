import type { Order, PaymentAgentOrderSplit, PaymentAgentPaymentEvent } from "@/lib/types";
import { getOrderPaymentAgentSplits } from "@/services/settlement/paymentAgentSplits";

const devLogEnabled = process.env.NODE_ENV !== "production";

const normalizeText = (value?: string | null) => (value || "").trim();
const normalizeAmount = (value: unknown) => {
  const next = Number(value);
  return Number.isFinite(next) ? next : 0;
};

const normalizePaymentAgentSnapshot = (snapshot?: { id?: string; name?: string; code?: string } | null) =>
  snapshot
    ? {
        id: normalizeText(snapshot.id),
        name: normalizeText(snapshot.name),
        code: normalizeText(snapshot.code),
      }
    : undefined;

const isComparableSplitEmpty = (split: PaymentAgentOrderSplit) =>
  !(
    normalizeText(split.paymentAgentId)
    || normalizeText(split.paymentBy)
    || normalizeText(split.paymentAgentName)
    || normalizeText(split.paymentAgentSnapshot?.name)
    || normalizeAmount(split.assignedAmount)
    || normalizeAmount(split.paidNow)
    || normalizeText(split.note)
  );

const isComparableEventEmpty = (event: PaymentAgentPaymentEvent) =>
  !(
    normalizeText(event.paymentAgentId)
    || normalizeText(event.paymentBy)
    || normalizeText(event.paymentAgentName)
    || normalizeText(event.paymentAgentSnapshot?.name)
    || normalizeAmount(event.amount)
    || normalizeText(event.note)
  );

const normalizeComparableSplit = (split: PaymentAgentOrderSplit) => ({
  paymentAgentId: normalizeText(split.paymentAgentId),
  paymentBy: normalizeText(split.paymentBy),
  paymentAgentName: normalizeText(split.paymentAgentName),
  paymentAgentSnapshot: normalizePaymentAgentSnapshot(split.paymentAgentSnapshot),
  assignedAmount: normalizeAmount(split.assignedAmount),
  paidNow: normalizeAmount(split.paidNow),
  note: normalizeText(split.note),
});

const normalizeComparableEvent = (event: PaymentAgentPaymentEvent) => ({
  paymentAgentId: normalizeText(event.paymentAgentId),
  paymentBy: normalizeText(event.paymentBy),
  paymentAgentName: normalizeText(event.paymentAgentName),
  paymentAgentSnapshot: normalizePaymentAgentSnapshot(event.paymentAgentSnapshot),
  amount: normalizeAmount(event.amount),
  note: normalizeText(event.note),
});

const getComparableSplits = (order: Order) =>
  getOrderPaymentAgentSplits(order)
    .filter((split) => !isComparableSplitEmpty(split))
    .map(normalizeComparableSplit)
    .sort((left, right) =>
      `${left.paymentAgentId}|${left.paymentBy}|${left.paymentAgentName}|${left.assignedAmount}|${left.note}`.localeCompare(
        `${right.paymentAgentId}|${right.paymentBy}|${right.paymentAgentName}|${right.assignedAmount}|${right.note}`,
      ),
    );

const getComparableEvents = (order: Order) => {
  const rawEvents = (order.paymentAgentPaymentEvents ?? [])
    .filter((event) => !isComparableEventEmpty(event))
    .map(normalizeComparableEvent);

  if (rawEvents.length > 0) {
    return rawEvents.sort((left, right) =>
      `${left.paymentAgentId}|${left.paymentBy}|${left.paymentAgentName}|${left.amount}|${left.note}`.localeCompare(
        `${right.paymentAgentId}|${right.paymentBy}|${right.paymentAgentName}|${right.amount}|${right.note}`,
      ),
    );
  }

  return getComparableSplits(order).map((split) => ({
    paymentAgentId: split.paymentAgentId,
    paymentBy: split.paymentBy,
    paymentAgentName: split.paymentAgentName,
    paymentAgentSnapshot: split.paymentAgentSnapshot,
    amount: split.assignedAmount || split.paidNow,
    note: split.note,
  }));
};

const buildComparablePaymentAgentState = (order: Order) => ({
  paymentAgentId: normalizeText(order.paymentAgentId),
  paymentBy: normalizeText(order.paymentBy),
  paymentByName: normalizeText(order.paymentByName),
  paymentAgentName: normalizeText(order.paymentAgentName),
  paymentAgentSnapshot: normalizePaymentAgentSnapshot(order.paymentAgentSnapshot),
  paidToPaymentAgentNow: normalizeAmount(order.paidToPaymentAgentNow),
  paidBy: normalizeText((order as Order & { paidBy?: string }).paidBy),
  paidByName: normalizeText((order as Order & { paidByName?: string }).paidByName),
  paymentAgentAlias: normalizeText((order as Order & { paymentAgent?: string }).paymentAgent),
  paymentAgentSplits: getComparableSplits(order),
  paymentAgentPaymentEvents: getComparableEvents(order),
});

export const hasMeaningfulPaymentAgentBreakdownInput = (order: Order) => {
  const comparable = buildComparablePaymentAgentState(order);
  return Boolean(
    comparable.paymentAgentId
    || comparable.paymentBy
    || comparable.paymentByName
    || comparable.paymentAgentName
    || comparable.paymentAgentSnapshot?.name
    || comparable.paidToPaymentAgentNow
    || comparable.paidBy
    || comparable.paidByName
    || comparable.paymentAgentAlias
    || comparable.paymentAgentSplits.length
    || comparable.paymentAgentPaymentEvents.length
  );
};

export const logPaymentAgentStateTransition = (
  tag: "[PAYMENT_AGENT_STATE_PRESERVED]" | "[PAYMENT_AGENT_STATE_REBUILT]",
  meta: Record<string, unknown>,
) => {
  if (!devLogEnabled) return;
  console.info(tag, meta);
};

export const didPaymentAgentBreakdownChange = (previousOrder: Order, nextOrder: Order) =>
  JSON.stringify(buildComparablePaymentAgentState(previousOrder)) !== JSON.stringify(buildComparablePaymentAgentState(nextOrder));

export const preservePaymentAgentStateForNonPaymentUpdate = (
  existingOrder: Order,
  nextOrder: Order,
  options?: { reason?: string },
): Order => {
  const existingDependencyMap = existingOrder.dependencyMap;
  const nextDependencyMap = nextOrder.dependencyMap;
  const preservedDependencyMap =
    existingDependencyMap || nextDependencyMap
      ? {
          ...(nextDependencyMap ?? existingDependencyMap),
          createdPaymentAgentIds: existingDependencyMap?.createdPaymentAgentIds ?? nextDependencyMap?.createdPaymentAgentIds ?? [],
          paymentAgentLedgerEntryIds: existingDependencyMap?.paymentAgentLedgerEntryIds ?? nextDependencyMap?.paymentAgentLedgerEntryIds ?? [],
          affectedPaymentAgentIds: existingDependencyMap?.affectedPaymentAgentIds ?? nextDependencyMap?.affectedPaymentAgentIds ?? [],
        }
      : undefined;

  const preservedOrder = {
    ...nextOrder,
    paymentAgentId: existingOrder.paymentAgentId,
    paymentBy: existingOrder.paymentBy,
    paymentByName: existingOrder.paymentByName,
    paymentAgentName: existingOrder.paymentAgentName,
    paymentAgentSnapshot: existingOrder.paymentAgentSnapshot,
    paymentAgentSplits: existingOrder.paymentAgentSplits,
    paymentAgentPaymentEvents: existingOrder.paymentAgentPaymentEvents,
    paymentAgentSettlementSnapshot: existingOrder.paymentAgentSettlementSnapshot,
    paidAmount: existingOrder.paidAmount,
    dueAmount: existingOrder.dueAmount,
    paymentStatus: existingOrder.paymentStatus,
    paidToPaymentAgentNow: existingOrder.paidToPaymentAgentNow,
    dependencyMap: preservedDependencyMap,
  } as Order & {
    paymentAgent?: unknown;
    paidBy?: unknown;
    paidByName?: unknown;
  };

  preservedOrder.paymentAgent = (existingOrder as Order & { paymentAgent?: unknown }).paymentAgent;
  preservedOrder.paidBy = (existingOrder as Order & { paidBy?: unknown }).paidBy ?? existingOrder.paymentBy;
  preservedOrder.paidByName = (existingOrder as Order & { paidByName?: unknown }).paidByName ?? existingOrder.paymentByName;

  logPaymentAgentStateTransition("[PAYMENT_AGENT_STATE_PRESERVED]", {
    orderId: existingOrder.id || nextOrder.id,
    reason: options?.reason || "non_payment_update",
  });

  return preservedOrder;
};
