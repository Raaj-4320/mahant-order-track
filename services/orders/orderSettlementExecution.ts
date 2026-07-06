import type { Order, PaymentAgentLedgerEntry, PaymentAgentOrderSplit, PaymentAgentSplitSettlementSnapshot } from "@/lib/types";
import type { PaymentAgentsService } from "@/services/contracts";
import { isOrderEligibleForCreditSettlement } from "@/services/settlement/orderCreditEligibility";
import {
  getOrderPaymentAgentSplits,
  getOrderPaymentAgentLedgerEntryIds,
  getOrderPaymentAgentSplitSettlementEntryId,
  hasRealPaymentAgentSplits,
  isVirtualLegacyPaymentAgentSplit,
} from "@/services/settlement/paymentAgentSplits";

export type OrderSettlementExecutionPolicy = "creditEligibility" | "paymentAgentLink";

export type ExecuteOrderSettlementChangeContext = {
  isFirebaseOrdersMode: boolean;
  paymentAgentsService: Pick<PaymentAgentsService, "applyOrderSettlement" | "reverseOrderSettlement" | "listPaymentAgentLedger">;
  persistSettlementSnapshot?: (order: Order) => Promise<Order>;
  policy: OrderSettlementExecutionPolicy;
};

export type OrderSettlementExecutionOutcome = "applied" | "reversed" | "skipped";

export type OrderSettlementExecutionResult = {
  outcome: OrderSettlementExecutionOutcome;
  order: Order;
};

const hasLinkedPaymentAgent = (order: Order | null | undefined) =>
  Boolean(
    order
    && (
      order.paymentAgentId
      || order.paymentBy
      || getOrderPaymentAgentSplits(order).length > 0
    ),
  );

const clampMoney = (value: number | undefined | null) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);

const getSnapshotStatus = (
  orderPortionTotal: number,
  remainingPayable: number,
  newCreditCreated: number,
): PaymentAgentSplitSettlementSnapshot["status"] => {
  if (newCreditCreated > 0 && orderPortionTotal <= 0) return "credit";
  if (orderPortionTotal <= 0) return "unpaid";
  if (remainingPayable > 0) return "partial";
  return "paid";
};

const isEntryActive = (entry: PaymentAgentLedgerEntry | null | undefined) =>
  Boolean(entry && entry.active !== false && entry.isReversed !== true);

const toSplitSettlementSnapshot = (entry: PaymentAgentLedgerEntry): PaymentAgentSplitSettlementSnapshot => {
  const orderPortionTotal = clampMoney(entry.amount);
  const remainingPayable = clampMoney(entry.remainingPayable);
  const newCreditCreated = clampMoney(entry.newCreditCreated);
  return {
    orderPortionTotal,
    existingCredit: clampMoney((entry.resultingCreditBalance ?? 0) + (entry.creditUsed ?? 0) - newCreditCreated),
    creditUsed: clampMoney(entry.creditUsed),
    payableAfterCredit: clampMoney(entry.payableAfterCredit ?? remainingPayable),
    remainingPayable,
    newCreditCreated,
    resultingCreditBalance: clampMoney(entry.resultingCreditBalance),
    paidNow: clampMoney(entry.paidNow),
    status: getSnapshotStatus(orderPortionTotal, remainingPayable, newCreditCreated),
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt || entry.createdAt,
  };
};

const buildCanonicalOrderSnapshot = (
  split: PaymentAgentOrderSplit,
  snapshot: PaymentAgentSplitSettlementSnapshot,
) => ({
  orderTotal: snapshot.orderPortionTotal,
  existingCredit: snapshot.existingCredit,
  creditUsed: snapshot.creditUsed,
  payableAfterCredit: snapshot.payableAfterCredit,
  remainingPayable: snapshot.remainingPayable,
  newCreditCreated: snapshot.newCreditCreated,
  resultingCreditBalance: snapshot.resultingCreditBalance,
  paidNow: snapshot.paidNow,
  status: snapshot.status,
  paymentAgentId: split.paymentAgentId || split.paymentBy || split.paymentAgentSnapshot?.id || "",
  paymentAgentName: split.paymentAgentName || split.paymentAgentSnapshot?.name || split.paymentBy || "",
  createdAt: snapshot.createdAt,
  updatedAt: snapshot.updatedAt,
});

const normalizeSnapshotValue = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(normalizeSnapshotValue);
  if (!value || typeof value !== "object") return value;
  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (key === "updatedAt" || key === "savedAt" || key === "lastEditedAt" || key === "draftAutosavedAt") continue;
    result[key] = normalizeSnapshotValue(entry);
  }
  return result;
};

const hasSettlementSnapshotChanged = (previousOrder: Order, nextOrder: Order) =>
  JSON.stringify(normalizeSnapshotValue({
    paymentAgentSettlementSnapshot: previousOrder.paymentAgentSettlementSnapshot ?? null,
    paymentAgentSplits: previousOrder.paymentAgentSplits?.map((split) => ({
      id: split.id,
      settlementSnapshot: split.settlementSnapshot ?? null,
    })) ?? [],
  })) !== JSON.stringify(normalizeSnapshotValue({
    paymentAgentSettlementSnapshot: nextOrder.paymentAgentSettlementSnapshot ?? null,
    paymentAgentSplits: nextOrder.paymentAgentSplits?.map((split) => ({
      id: split.id,
      settlementSnapshot: split.settlementSnapshot ?? null,
    })) ?? [],
  }));

async function persistCanonicalSettlementSnapshots(
  previousOrder: Order | null | undefined,
  nextOrder: Order,
  context: ExecuteOrderSettlementChangeContext,
): Promise<Order> {
  if (!context.persistSettlementSnapshot) {
    return nextOrder;
  }

  const ledgerEntries = await context.paymentAgentsService.listPaymentAgentLedger();
  const candidateEntryIds = new Set<string>([
    ...getOrderPaymentAgentLedgerEntryIds(previousOrder ?? nextOrder),
    ...getOrderPaymentAgentLedgerEntryIds(nextOrder),
  ]);
  const activeEntries = ledgerEntries.filter((entry) =>
    isEntryActive(entry)
    && (
      candidateEntryIds.has(entry.id)
      || (entry.sourceOrderId && entry.sourceOrderId === nextOrder.id)
      || (entry.sourceOrderNumber && entry.sourceOrderNumber === (nextOrder.number || nextOrder.orderNumber))
    ),
  );
  const activeEntryBySplitId = new Map<string, PaymentAgentLedgerEntry>();
  const activeEntryById = new Map<string, PaymentAgentLedgerEntry>();
  activeEntries.forEach((entry) => {
    activeEntryById.set(entry.id, entry);
    if (entry.sourcePaymentAgentSplitId) {
      activeEntryBySplitId.set(entry.sourcePaymentAgentSplitId, entry);
    }
  });

  const nextSplits = Array.isArray(nextOrder.paymentAgentSplits)
    ? nextOrder.paymentAgentSplits.map((split) => {
        const entryId = split.id
          ? getOrderPaymentAgentSplitSettlementEntryId(
              nextOrder.id,
              split.id,
              isVirtualLegacyPaymentAgentSplit(nextOrder, split) && !hasRealPaymentAgentSplits(nextOrder),
            )
          : "";
        const entry = activeEntryBySplitId.get(split.id) || (entryId ? activeEntryById.get(entryId) : undefined);
        return {
          ...split,
          settlementSnapshot: entry ? toSplitSettlementSnapshot(entry) : undefined,
        };
      })
    : nextOrder.paymentAgentSplits;

  const primarySplitWithSnapshot = nextSplits?.find((split) => split?.settlementSnapshot) ?? null;
  const canonicalOrder = {
    ...nextOrder,
    paymentAgentSplits: nextSplits,
    paymentAgentSettlementSnapshot: primarySplitWithSnapshot?.settlementSnapshot
      ? buildCanonicalOrderSnapshot(primarySplitWithSnapshot, primarySplitWithSnapshot.settlementSnapshot)
      : undefined,
  };

  if (!hasSettlementSnapshotChanged(nextOrder, canonicalOrder)) {
    return nextOrder;
  }

  return context.persistSettlementSnapshot(canonicalOrder);
}

export async function executeOrderSettlementChange(
  previousOrder: Order | null | undefined,
  nextOrder: Order | null | undefined,
  context: ExecuteOrderSettlementChangeContext,
): Promise<OrderSettlementExecutionResult> {
  if (!context.isFirebaseOrdersMode || !nextOrder) {
    return { outcome: "skipped", order: nextOrder as Order };
  }

  if (context.policy === "creditEligibility") {
    if (isOrderEligibleForCreditSettlement(nextOrder)) {
      await context.paymentAgentsService.applyOrderSettlement?.(nextOrder);
      return {
        outcome: "applied",
        order: await persistCanonicalSettlementSnapshots(previousOrder, nextOrder, context),
      };
    }

    await context.paymentAgentsService.reverseOrderSettlement?.(nextOrder);
    return {
      outcome: "reversed",
      order: await persistCanonicalSettlementSnapshots(previousOrder, nextOrder, context),
    };
  }

  if (hasLinkedPaymentAgent(nextOrder)) {
    await context.paymentAgentsService.applyOrderSettlement?.(nextOrder);
    return {
      outcome: "applied",
      order: await persistCanonicalSettlementSnapshots(previousOrder, nextOrder, context),
    };
  }

  if (hasLinkedPaymentAgent(previousOrder) || !hasLinkedPaymentAgent(nextOrder)) {
    await context.paymentAgentsService.reverseOrderSettlement?.(nextOrder);
    return {
      outcome: "reversed",
      order: await persistCanonicalSettlementSnapshots(previousOrder, nextOrder, context),
    };
  }

  return { outcome: "skipped", order: nextOrder };
}
