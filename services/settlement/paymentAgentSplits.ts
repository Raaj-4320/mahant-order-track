import { orderTotal, type Order, type PaymentAgentOrderSplit, type PaymentAgentPaymentEvent } from "@/lib/types";

const normalizeAmount = (value: number | undefined) => {
  const next = Number(value);
  return Number.isFinite(next) ? next : 0;
};

const trimValue = (value?: string | null) => (value || "").trim();

export type PaymentAgentSplitValidationResult = {
  isValid: boolean;
  issues: string[];
  totalAssignedAmount: number;
  expectedAmount: number;
};

const normalizeEvent = (event: PaymentAgentPaymentEvent): PaymentAgentPaymentEvent => ({
  ...event,
  id: trimValue(event.id),
  paymentAgentId: trimValue(event.paymentAgentId),
  paymentBy: trimValue(event.paymentBy),
  paymentAgentName: trimValue(event.paymentAgentName),
  paymentAgentSnapshot: event.paymentAgentSnapshot
    ? {
        id: trimValue(event.paymentAgentSnapshot.id),
        name: trimValue(event.paymentAgentSnapshot.name),
        code: trimValue(event.paymentAgentSnapshot.code) || undefined,
      }
    : undefined,
  amount: normalizeAmount(event.amount),
  note: trimValue(event.note) || undefined,
  createdAt: trimValue(event.createdAt) || undefined,
  updatedAt: trimValue(event.updatedAt) || undefined,
  source: event.source,
});

const getPaymentEventAgentGroupKey = (event: Pick<PaymentAgentPaymentEvent, "paymentAgentId" | "paymentBy" | "paymentAgentSnapshot" | "paymentAgentName">) =>
  trimValue(event.paymentAgentId)
  || trimValue(event.paymentBy)
  || trimValue(event.paymentAgentSnapshot?.id)
  || trimValue(event.paymentAgentName);

const buildDerivedSplitId = (agentKey: string) => {
  const normalized = agentKey
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `group-${normalized || "payment-agent"}`;
};

export const isVirtualLegacyPaymentAgentSplit = (order: Pick<Order, "paymentAgentSplits">, split: Pick<PaymentAgentOrderSplit, "id">) =>
  !hasRealPaymentAgentSplits(order) && split.id === "legacy-primary";

export const getPaymentAgentSplitAgentId = (split: Pick<PaymentAgentOrderSplit, "paymentAgentId" | "paymentBy" | "paymentAgentSnapshot">) =>
  trimValue(split.paymentAgentId) || trimValue(split.paymentBy) || trimValue(split.paymentAgentSnapshot?.id);

export const getOrderPaymentAgentSplitSettlementEntryId = (
  orderId: string,
  splitId: string,
  useLegacySingleEntry = false,
) => {
  if (useLegacySingleEntry || splitId === "legacy-primary") {
    return `order-settlement-${orderId}`;
  }
  return `order-settlement-${orderId}-${splitId}`;
};

export const getOrderPaymentAgentLedgerEntryIds = (order: Order) =>
  getOrderPaymentAgentSplits(order).map((split) =>
    getOrderPaymentAgentSplitSettlementEntryId(order.id, split.id, isVirtualLegacyPaymentAgentSplit(order, split)),
  );

export const getOrderPaymentAgentLinkedAgentIds = (order: Order) =>
  Array.from(new Set(getOrderPaymentAgentSplits(order).map((split) => getPaymentAgentSplitAgentId(split)).filter(Boolean)));

const createVirtualLegacySplit = (order: Order): PaymentAgentOrderSplit | null => {
  const paymentAgentId = trimValue(order.paymentAgentId);
  const paymentBy = trimValue(order.paymentBy);
  const paymentAgentName =
    trimValue(order.paymentAgentSnapshot?.name)
    || trimValue(order.paymentByName)
    || trimValue(order.paymentAgentName)
    || paymentBy;

  if (!paymentAgentId && !paymentBy && !paymentAgentName) {
    return null;
  }

  const settlement = order.paymentAgentSettlementSnapshot;
  const assignedAmount = settlement?.orderTotal ?? orderTotal(order);

  return {
    id: "legacy-primary",
    paymentAgentId,
    paymentBy,
    paymentAgentName,
    paymentAgentSnapshot: order.paymentAgentSnapshot
      ? {
          id: trimValue(order.paymentAgentSnapshot.id),
          name: trimValue(order.paymentAgentSnapshot.name),
          code: trimValue(order.paymentAgentSnapshot.code) || undefined,
        }
      : undefined,
    assignedAmount,
    paidNow: settlement?.paidNow ?? order.paidToPaymentAgentNow ?? 0,
    settlementSnapshot: settlement
      ? {
          orderPortionTotal: normalizeAmount(settlement.orderTotal),
          existingCredit: normalizeAmount(settlement.existingCredit),
          creditUsed: normalizeAmount(settlement.creditUsed),
          payableAfterCredit: normalizeAmount(settlement.payableAfterCredit),
          remainingPayable: normalizeAmount(settlement.remainingPayable),
          newCreditCreated: normalizeAmount(settlement.newCreditCreated),
          resultingCreditBalance: normalizeAmount(settlement.resultingCreditBalance),
          paidNow: normalizeAmount(settlement.paidNow),
          status: settlement.status,
          createdAt: settlement.createdAt,
          updatedAt: settlement.updatedAt,
        }
      : undefined,
    createdAt: settlement?.createdAt ?? order.createdAt,
    updatedAt: settlement?.updatedAt ?? order.updatedAt,
  };
};

const createVirtualLegacyEvent = (order: Order, split: PaymentAgentOrderSplit, index: number): PaymentAgentPaymentEvent => ({
  id: trimValue(split.id) || `legacy-virtual-${index + 1}`,
  paymentAgentId: trimValue(split.paymentAgentId),
  paymentBy: trimValue(split.paymentBy) || trimValue(split.paymentAgentId),
  paymentAgentName:
    trimValue(split.paymentAgentName)
    || trimValue(split.paymentAgentSnapshot?.name)
    || trimValue(split.paymentBy)
    || trimValue(split.paymentAgentId),
  paymentAgentSnapshot: split.paymentAgentSnapshot
    ? {
        id: trimValue(split.paymentAgentSnapshot.id),
        name: trimValue(split.paymentAgentSnapshot.name),
        code: trimValue(split.paymentAgentSnapshot.code) || undefined,
      }
    : undefined,
  amount: normalizeAmount(split.assignedAmount || split.paidNow),
  note: trimValue(split.note) || undefined,
  createdAt: split.createdAt,
  updatedAt: split.updatedAt,
  source: "legacy_virtual",
});

export function hasRealPaymentAgentSplits(order: Pick<Order, "paymentAgentSplits">): boolean {
  return Array.isArray(order.paymentAgentSplits) && order.paymentAgentSplits.length > 0;
}

export function getOrderPaymentAgentPaymentEvents(order: Order): PaymentAgentPaymentEvent[] {
  if (Array.isArray(order.paymentAgentPaymentEvents) && order.paymentAgentPaymentEvents.length > 0) {
    return order.paymentAgentPaymentEvents
      .filter((event) => event && trimValue(event.id))
      .map(normalizeEvent);
  }

  return getOrderPaymentAgentSplitsFromLegacy(order)
    .map((split, index) => createVirtualLegacyEvent(order, split, index))
    .filter((event) => event.amount > 0);
}

function getOrderPaymentAgentSplitsFromLegacy(order: Order): PaymentAgentOrderSplit[] {
  if (hasRealPaymentAgentSplits(order)) {
    return order.paymentAgentSplits!
      .filter((split) => split && trimValue(split.id))
      .map((split) => ({
        ...split,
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
      }));
  }

  const legacySplit = createVirtualLegacySplit(order);
  return legacySplit ? [legacySplit] : [];
}

export function groupPaymentEventsToSplits(
  events: PaymentAgentPaymentEvent[],
  order?: Pick<Order, "paymentAgentSplits">,
): PaymentAgentOrderSplit[] {
  const groups = new Map<string, PaymentAgentOrderSplit>();

  events
    .map(normalizeEvent)
    .filter((event) => event.id && event.amount > 0)
    .forEach((event) => {
      const agentKey = getPaymentEventAgentGroupKey(event);
      if (!agentKey) return;

      const existing = groups.get(agentKey);
      if (!existing) {
        const splitId = order?.paymentAgentSplits?.find((split) =>
          getPaymentAgentSplitAgentId(split) === agentKey
          || trimValue(split.paymentAgentName) === trimValue(event.paymentAgentName),
        )?.id || buildDerivedSplitId(agentKey);

        groups.set(agentKey, {
          id: splitId,
          paymentAgentId: event.paymentAgentId,
          paymentBy: event.paymentBy || event.paymentAgentId,
          paymentAgentName:
            event.paymentAgentName
            || event.paymentAgentSnapshot?.name
            || event.paymentBy
            || event.paymentAgentId,
          paymentAgentSnapshot: event.paymentAgentSnapshot
            ? {
                id: trimValue(event.paymentAgentSnapshot.id),
                name: trimValue(event.paymentAgentSnapshot.name),
                code: trimValue(event.paymentAgentSnapshot.code) || undefined,
              }
            : undefined,
          assignedAmount: event.amount,
          paidNow: event.amount,
          note: undefined,
          createdAt: event.createdAt,
          updatedAt: event.updatedAt,
        });
        return;
      }

      existing.assignedAmount = normalizeAmount(existing.assignedAmount) + event.amount;
      existing.paidNow = normalizeAmount(existing.paidNow) + event.amount;
      existing.updatedAt = event.updatedAt || existing.updatedAt;
      existing.createdAt = existing.createdAt || event.createdAt;
      if (!existing.paymentAgentSnapshot && event.paymentAgentSnapshot) {
        existing.paymentAgentSnapshot = {
          id: trimValue(event.paymentAgentSnapshot.id),
          name: trimValue(event.paymentAgentSnapshot.name),
          code: trimValue(event.paymentAgentSnapshot.code) || undefined,
        };
      }
      if (!existing.paymentAgentName) {
        existing.paymentAgentName =
          event.paymentAgentName
          || event.paymentAgentSnapshot?.name
          || event.paymentBy
          || event.paymentAgentId;
      }
    });

  return Array.from(groups.values());
}

export function getOrderPaymentAgentSplits(order: Order): PaymentAgentOrderSplit[] {
  const paymentEvents = getOrderPaymentAgentPaymentEvents(order);
  if (paymentEvents.length > 0) {
    return groupPaymentEventsToSplits(paymentEvents, order);
  }
  return getOrderPaymentAgentSplitsFromLegacy(order);
}

export function getPaymentAgentSplitTotal(order: Order): number {
  return getOrderPaymentAgentSplits(order).reduce((sum, split) => sum + normalizeAmount(split.assignedAmount), 0);
}

export function validatePaymentAgentSplits(order: Order): PaymentAgentSplitValidationResult {
  const splits = getOrderPaymentAgentSplits(order);
  const issues: string[] = [];
  const expectedAmount = orderTotal(order);
  const totalAssignedAmount = getPaymentAgentSplitTotal(order);
  const seenAgents = new Set<string>();

  splits.forEach((split, index) => {
    const agentKey = trimValue(split.paymentAgentId) || trimValue(split.paymentBy) || trimValue(split.paymentAgentName);
    if (!agentKey) {
      issues.push(`Split ${index + 1}: payment agent is missing.`);
    }
    if (normalizeAmount(split.assignedAmount) < 0) {
      issues.push(`Split ${index + 1}: assigned amount cannot be negative.`);
    }
    if (normalizeAmount(split.paidNow) < 0) {
      issues.push(`Split ${index + 1}: paid amount cannot be negative.`);
    }
    if (agentKey) {
      if (seenAgents.has(agentKey.toLowerCase())) {
        issues.push(`Split ${index + 1}: duplicate payment agent split.`);
      }
      seenAgents.add(agentKey.toLowerCase());
    }
  });

  return {
    isValid: issues.length === 0,
    issues,
    totalAssignedAmount,
    expectedAmount,
  };
}

export function formatPaymentAgentSplitsDisplay(order: Order): string {
  const splits = getOrderPaymentAgentSplits(order);
  if (splits.length === 0) return "";
  return splits
    .map((split) => {
      const name = trimValue(split.paymentAgentName) || trimValue(split.paymentAgentSnapshot?.name) || trimValue(split.paymentBy) || trimValue(split.paymentAgentId);
      const amount = normalizeAmount(split.assignedAmount);
      return splits.length === 1 && !hasRealPaymentAgentSplits(order) ? name : `${name} ${amount}`;
    })
    .filter(Boolean)
    .join(" / ");
}
