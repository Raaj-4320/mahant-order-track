import { doc, setDoc } from "firebase/firestore";
import { paymentAgentLedgerEntryToFirestore } from "@/lib/firebase/mappers";
import { getFirestoreDb, requireFirebaseBusinessId } from "@/lib/firebase/client";
import { paymentAgentLedgerPath } from "@/lib/firebase/paths";
import type { PaymentAgentLedgerEntry, PaymentAgentOrderSplit } from "@/lib/types";
import { buildOrderSplitSettlementEntry } from "@/services/settlement/paymentAgentLedger";
import { getOrderPaymentAgentSplits, getPaymentAgentSplitAgentId } from "@/services/settlement/paymentAgentSplits";
import type { PaymentAgentIdentity, PaymentAgentsLedgerSnapshot } from "./paymentAgentsLedgerData";

type ReconciliationStatus = "valid" | "missing" | "reversed_or_inactive";

export type LedgerParityPerAgent = {
  liveOrderCount: number;
  expectedSettlementCount: number;
  validSettlementCount: number;
  missingSettlementCount: number;
  reversedOrInactiveSettlementCount: number;
  nonLiveHistoricalSettlementCount: number;
};

export type LedgerParityItem = {
  agentId: string;
  agentName: string;
  orderId: string;
  orderNumber: string;
  splitId: string;
  settlementEntryId: string;
  status: ReconciliationStatus;
  desiredEntry: PaymentAgentLedgerEntry | null;
  existingCanonicalEntry: PaymentAgentLedgerEntry | null;
  activeReversalIds: string[];
  repairReason?: string;
};

export type PaymentAgentsLedgerParityReport = {
  liveOrderIds: string[];
  validSettlementEntryIds: string[];
  missingSettlementCount: number;
  reversedButLiveCount: number;
  historicalNonLiveSettlementCount: number;
  orphanLedgerAgentCount: number;
  orphanLedgerAgentIds: string[];
  perAgent: Record<string, LedgerParityPerAgent>;
  items: LedgerParityItem[];
};

export type ApplyLedgerParityRepairItemResult = {
  agentName: string;
  orderId: string;
  orderNumber: string;
  splitId: string;
  reason: string;
};

export type ApplyLedgerParityRepairResult = {
  missingDetected: number;
  missingCreated: number;
  missingSkipped: number;
  missingFailed: number;
  reversedDetected: number;
  reversedRestored: number;
  reversedFailed: number;
  deactivatedReversalCount: number;
  skipped: ApplyLedgerParityRepairItemResult[];
  failed: ApplyLedgerParityRepairItemResult[];
};

const clamp = (value: number) => Math.max(0, Number.isFinite(value) ? value : 0);

const toCanonicalSettlementSnapshot = (
  split: Pick<PaymentAgentOrderSplit, "assignedAmount" | "paidNow" | "settlementSnapshot">,
) => {
  const now = new Date().toISOString();
  if (split.settlementSnapshot) {
    return {
      orderPortionTotal: clamp(split.settlementSnapshot.orderPortionTotal),
      existingCredit: clamp(split.settlementSnapshot.existingCredit),
      creditUsed: clamp(split.settlementSnapshot.creditUsed),
      payableAfterCredit: clamp(split.settlementSnapshot.payableAfterCredit),
      remainingPayable: clamp(split.settlementSnapshot.remainingPayable),
      newCreditCreated: clamp(split.settlementSnapshot.newCreditCreated),
      resultingCreditBalance: clamp(split.settlementSnapshot.resultingCreditBalance),
      paidNow: clamp(split.settlementSnapshot.paidNow),
      status: split.settlementSnapshot.status,
      createdAt: split.settlementSnapshot.createdAt || now,
      updatedAt: split.settlementSnapshot.updatedAt || now,
    };
  }

  const usedAmount = clamp(split.paidNow ?? split.assignedAmount);

  return {
    orderPortionTotal: usedAmount,
    existingCredit: 0,
    creditUsed: usedAmount,
    payableAfterCredit: 0,
    remainingPayable: 0,
    newCreditCreated: 0,
    resultingCreditBalance: 0,
    paidNow: 0,
    status: usedAmount > 0 ? "paid" : "unpaid",
    createdAt: now,
    updatedAt: now,
  } as const;
};

const isEntryActive = (entry: PaymentAgentLedgerEntry | undefined | null) =>
  Boolean(entry && entry.active !== false && entry.isReversed !== true);

const toCanonicalSplit = (split: PaymentAgentOrderSplit): PaymentAgentOrderSplit => {
  const agentId = getPaymentAgentSplitAgentId(split);
  return {
    ...split,
    paymentAgentId: agentId,
    paymentBy: agentId,
    paymentAgentName: split.paymentAgentName || split.paymentAgentSnapshot?.name || split.paymentBy || "",
    settlementSnapshot: toCanonicalSettlementSnapshot(split),
  };
};

const ensureAgentStats = (
  map: Map<string, LedgerParityPerAgent>,
  agentId: string,
): LedgerParityPerAgent => {
  const existing = map.get(agentId);
  if (existing) return existing;
  const created: LedgerParityPerAgent = {
    liveOrderCount: 0,
    expectedSettlementCount: 0,
    validSettlementCount: 0,
    missingSettlementCount: 0,
    reversedOrInactiveSettlementCount: 0,
    nonLiveHistoricalSettlementCount: 0,
  };
  map.set(agentId, created);
  return created;
};

const buildAgentDirectory = (agents: PaymentAgentIdentity[]) =>
  new Map(agents.map((agent) => [agent.id, agent] as const));

export function buildPaymentAgentsLedgerParityReport(
  snapshot: PaymentAgentsLedgerSnapshot,
): PaymentAgentsLedgerParityReport {
  const liveOrderIds = new Set(snapshot.liveOrders.map((order) => order.id));
  const knownAgentIds = new Set(snapshot.agents.map((agent) => agent.id));
  const agentDirectory = buildAgentDirectory(snapshot.agents);
  const ledgerById = new Map(snapshot.ledger.map((entry) => [entry.id, entry] as const));
  const activeReversalIdsByOriginal = new Map<string, string[]>();
  const perAgentStats = new Map<string, LedgerParityPerAgent>();
  const items: LedgerParityItem[] = [];
  const validSettlementEntryIds = new Set<string>();

  for (const row of snapshot.ledger) {
    if (
      row.type === "order_settlement_reversal"
      && row.active !== false
      && row.isReversed !== true
      && row.reversalOfId
    ) {
      const existing = activeReversalIdsByOriginal.get(row.reversalOfId) ?? [];
      existing.push(row.id);
      activeReversalIdsByOriginal.set(row.reversalOfId, existing);
    }
  }

  for (const order of snapshot.liveOrders) {
    const countedAgentIds = new Set<string>();
    for (const split of getOrderPaymentAgentSplits(order)) {
      const agentId = getPaymentAgentSplitAgentId(split);
      if (!agentId || !knownAgentIds.has(agentId)) continue;
      countedAgentIds.add(agentId);
      const agentStats = ensureAgentStats(perAgentStats, agentId);

      let desiredEntry: PaymentAgentLedgerEntry | null = null;
      let existingCanonicalEntry: PaymentAgentLedgerEntry | null = null;
      let activeReversalIds: string[] = [];
      let repairReason: string | undefined;
      let status: ReconciliationStatus = "missing";

      try {
        desiredEntry = buildOrderSplitSettlementEntry(order, toCanonicalSplit(split));
        existingCanonicalEntry = ledgerById.get(desiredEntry.id) ?? null;
        activeReversalIds = activeReversalIdsByOriginal.get(desiredEntry.id) ?? [];
        const canonicalIsValid =
          isEntryActive(existingCanonicalEntry)
          && activeReversalIds.length === 0
          && existingCanonicalEntry?.agentId === desiredEntry.agentId
          && (existingCanonicalEntry?.settlementHash || "") === desiredEntry.settlementHash;
        status = canonicalIsValid
          ? "valid"
          : existingCanonicalEntry || activeReversalIds.length > 0
            ? "reversed_or_inactive"
            : "missing";
      } catch (error) {
        repairReason = error instanceof Error ? error.message : "Canonical settlement builder failed.";
      }

      agentStats.expectedSettlementCount += 1;
      if (status === "valid") {
        agentStats.validSettlementCount += 1;
        validSettlementEntryIds.add(desiredEntry!.id);
      } else if (status === "missing") {
        agentStats.missingSettlementCount += 1;
      } else {
        agentStats.reversedOrInactiveSettlementCount += 1;
      }

      items.push({
        agentId,
        agentName: agentDirectory.get(agentId)?.name || agentId,
        orderId: order.id,
        orderNumber: order.number || order.orderNumber || "-",
        splitId: split.id,
        settlementEntryId: desiredEntry?.id || "",
        status,
        desiredEntry,
        existingCanonicalEntry,
        activeReversalIds,
        repairReason,
      });
    }

    countedAgentIds.forEach((agentId) => {
      ensureAgentStats(perAgentStats, agentId).liveOrderCount += 1;
    });
  }

  const orphanLedgerAgentIds = Array.from(
    new Set(
      snapshot.ledger
        .map((row) => row.agentId)
        .filter((agentId) => agentId && !knownAgentIds.has(agentId)),
    ),
  ).sort((left, right) => left.localeCompare(right));

  for (const row of snapshot.ledger) {
    if (row.type !== "order_settlement") continue;
    if (!isEntryActive(row)) continue;
    if (!row.agentId || !knownAgentIds.has(row.agentId)) continue;
    if (!row.sourceOrderId || liveOrderIds.has(row.sourceOrderId)) continue;
    ensureAgentStats(perAgentStats, row.agentId).nonLiveHistoricalSettlementCount += 1;
  }

  return {
    liveOrderIds: Array.from(liveOrderIds),
    validSettlementEntryIds: Array.from(validSettlementEntryIds),
    missingSettlementCount: items.filter((item) => item.status === "missing").length,
    reversedButLiveCount: items.filter((item) => item.status === "reversed_or_inactive").length,
    historicalNonLiveSettlementCount: Array.from(perAgentStats.values()).reduce(
      (sum, stats) => sum + stats.nonLiveHistoricalSettlementCount,
      0,
    ),
    orphanLedgerAgentCount: orphanLedgerAgentIds.length,
    orphanLedgerAgentIds,
    perAgent: Object.fromEntries(perAgentStats.entries()),
    items,
  };
}

export async function applyPaymentAgentsLedgerRepair(
  report: PaymentAgentsLedgerParityReport,
): Promise<ApplyLedgerParityRepairResult> {
  const db = getFirestoreDb();
  if (!db) {
    throw new Error("Firebase is not configured for this environment.");
  }

  const businessId = requireFirebaseBusinessId();
  const ledgerCollectionPath = paymentAgentLedgerPath(businessId);
  const now = new Date().toISOString();
  const missingItems = report.items.filter((item) => item.status === "missing");
  const reversedItems = report.items.filter((item) => item.status === "reversed_or_inactive");

  const result: ApplyLedgerParityRepairResult = {
    missingDetected: missingItems.length,
    missingCreated: 0,
    missingSkipped: 0,
    missingFailed: 0,
    reversedDetected: reversedItems.length,
    reversedRestored: 0,
    reversedFailed: 0,
    deactivatedReversalCount: 0,
    skipped: [],
    failed: [],
  };

  const writeCanonicalSettlement = async (item: LedgerParityItem) => {
    if (!item.desiredEntry || !item.settlementEntryId) {
      throw new Error(item.repairReason || "Canonical settlement entry could not be built.");
    }
    const canonicalRef = doc(db, ledgerCollectionPath, item.settlementEntryId);
    await setDoc(
      canonicalRef,
      paymentAgentLedgerEntryToFirestore({
        ...item.desiredEntry,
        id: item.settlementEntryId,
        active: true,
        isReversed: false,
        createdAt: item.existingCanonicalEntry?.createdAt || item.desiredEntry.createdAt || now,
        updatedAt: now,
      }),
      { merge: true },
    );
  };

  for (const item of missingItems) {
    if (!item.desiredEntry || !item.settlementEntryId) {
      result.missingSkipped += 1;
      result.skipped.push({
        agentName: item.agentName,
        orderId: item.orderId,
        orderNumber: item.orderNumber,
        splitId: item.splitId,
        reason: item.repairReason || "Canonical settlement entry could not be built.",
      });
      continue;
    }

    try {
      await writeCanonicalSettlement(item);
      result.missingCreated += 1;
    } catch (error) {
      result.missingFailed += 1;
      result.failed.push({
        agentName: item.agentName,
        orderId: item.orderId,
        orderNumber: item.orderNumber,
        splitId: item.splitId,
        reason: error instanceof Error ? error.message : "Missing settlement write failed.",
      });
    }
  }

  for (const item of reversedItems) {
    if (!item.desiredEntry || !item.settlementEntryId) {
      result.reversedFailed += 1;
      result.failed.push({
        agentName: item.agentName,
        orderId: item.orderId,
        orderNumber: item.orderNumber,
        splitId: item.splitId,
        reason: item.repairReason || "Canonical settlement entry could not be built.",
      });
      continue;
    }

    try {
      await writeCanonicalSettlement(item);
      result.reversedRestored += 1;
    } catch (error) {
      result.reversedFailed += 1;
      result.failed.push({
        agentName: item.agentName,
        orderId: item.orderId,
        orderNumber: item.orderNumber,
        splitId: item.splitId,
        reason: error instanceof Error ? error.message : "Reversed settlement restore failed.",
      });
      continue;
    }

    for (const reversalId of item.activeReversalIds) {
      try {
        const reversalRef = doc(db, ledgerCollectionPath, reversalId);
        await setDoc(reversalRef, { active: false, updatedAt: now }, { merge: true });
        result.deactivatedReversalCount += 1;
      } catch (error) {
        result.failed.push({
          agentName: item.agentName,
          orderId: item.orderId,
          orderNumber: item.orderNumber,
          splitId: item.splitId,
          reason: error instanceof Error ? error.message : `Failed to deactivate reversal ${reversalId}.`,
        });
      }
    }
  }

  return result;
}
