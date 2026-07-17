import type { Order, PaymentAgentOrderSplit, PaymentAgentPaymentEvent } from "@/lib/types";
import { parseOrderNumber } from "@/lib/orderNumberSeries";

export const today = () => new Date().toISOString().slice(0, 10);

export const createPaymentAgentSplitId = () => `pas-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const createPaymentAgentPaymentEventId = () => `pae-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const createEmptyPaymentAgentSplit = (): PaymentAgentOrderSplit => ({
  id: createPaymentAgentSplitId(),
  paymentAgentId: "",
  paymentBy: "",
  paymentAgentName: "",
  assignedAmount: 0,
  paidNow: 0,
});

export const createEmptyPaymentAgentPaymentEvent = (seed?: Partial<PaymentAgentPaymentEvent>): PaymentAgentPaymentEvent => ({
  id: createPaymentAgentPaymentEventId(),
  paymentAgentId: seed?.paymentAgentId || "",
  paymentBy: seed?.paymentBy || "",
  paymentAgentName: seed?.paymentAgentName || "",
  paymentAgentSnapshot: seed?.paymentAgentSnapshot,
  amount: Number(seed?.amount) || 0,
  note: seed?.note,
});

export const normalizeOrderLineSortOrder = (lines: Order["lines"]) =>
  [...lines]
    .sort((left, right) => {
      const leftOrder = typeof left.sortOrder === "number" ? left.sortOrder : Number.MAX_SAFE_INTEGER;
      const rightOrder = typeof right.sortOrder === "number" ? right.sortOrder : Number.MAX_SAFE_INTEGER;
      return leftOrder - rightOrder;
    })
    .map((line, index) => ({ ...line, sortOrder: index }));

export const getDefaultMarkaFromOrderNumber = (orderNumber?: string | null) => {
  const parsed = parseOrderNumber(orderNumber || "");
  const rawPrefix = parsed?.prefix?.trim() || "";
  const normalizedPrefix = rawPrefix.replace(/(?:\s*-\s*)+$/g, "").trim();
  return normalizedPrefix ? `${normalizedPrefix} - ` : "";
};

export const normalizePaymentAgentValue = (value?: string) => (value || "").trim().toLowerCase();

export const getEffectiveLineLoadingDate = (line: Order["lines"][number], orderLoadingDate?: string) => {
  if (Object.prototype.hasOwnProperty.call(line, "loadingDate")) {
    return (line.loadingDate || "").trim();
  }
  return (line.loadingDate || orderLoadingDate || "").trim();
};

export const countOrderLinesWithLoadingDate = (order: Order) =>
  order.lines.reduce((count, line) => count + (getEffectiveLineLoadingDate(line, order.loadingDate) ? 1 : 0), 0);

export const getOrderLoadingDateCoverage = (order: Order) => {
  if (order.lines.length === 0) return "none" as const;
  const datedLineCount = countOrderLinesWithLoadingDate(order);
  if (datedLineCount === 0) return "none" as const;
  if (datedLineCount === order.lines.length) return "complete" as const;
  return "partial" as const;
};

export const getOrderLoadingDateDisplayState = (order: Order, orderLoadingDateOverride?: string) => {
  const effectiveDates = order.lines.map((line) => getEffectiveLineLoadingDate(line, orderLoadingDateOverride));
  const nonEmptyDates = effectiveDates.filter(Boolean);
  if (nonEmptyDates.length === 0) {
    return { kind: "none" as const };
  }
  if (nonEmptyDates.length !== order.lines.length) {
    return { kind: "partial" as const };
  }
  const uniqueDates = Array.from(new Set(nonEmptyDates));
  if (uniqueDates.length === 1) {
    return { kind: "single" as const, date: uniqueDates[0] };
  }
  return { kind: "multiple" as const };
};

export const derivePersistedOrderLoadingDate = (lines: Order["lines"], fallback?: string) => {
  const nonEmptyDates = lines.map((line) => (line.loadingDate || "").trim()).filter(Boolean);
  if (nonEmptyDates.length === 0) return undefined;
  const uniqueDates = Array.from(new Set(nonEmptyDates));
  if (nonEmptyDates.length === lines.length && uniqueDates.length === 1) return uniqueDates[0];
  const normalizedFallback = (fallback || "").trim();
  return normalizedFallback || uniqueDates[0];
};

export const normalizeSearchText = (...parts: Array<string | number | undefined | null>) =>
  parts
    .flatMap((part) => String(part ?? "").split(/\s+/))
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .join(" ");

export const matchesSearchQuery = (searchableText: string, rawQuery: string) => {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) return true;
  if (searchableText.includes(normalizedQuery)) return true;
  const words = normalizedQuery.split(" ").filter(Boolean);
  return words.every((word) => searchableText.includes(word));
};

export const normalizePaymentSplitAmount = (value: number | undefined) => {
  const next = Number(value);
  return Number.isFinite(next) ? next : 0;
};

export const normalizePaymentEventAmount = (value: number | undefined) => {
  const next = Number(value);
  return Number.isFinite(next) ? next : 0;
};

export const calculateOrderAgentPaidTotal = (splits: PaymentAgentOrderSplit[]) =>
  splits.reduce((sum, split) => {
    if (split.settlementSnapshot) {
      const payableAfterCredit = normalizePaymentSplitAmount(split.settlementSnapshot.payableAfterCredit);
      const remainingPayable = normalizePaymentSplitAmount(split.settlementSnapshot.remainingPayable);
      if (payableAfterCredit > 0 || remainingPayable > 0) {
        return sum + Math.max(0, payableAfterCredit - remainingPayable);
      }
      return sum + Math.max(
        0,
        normalizePaymentSplitAmount(split.settlementSnapshot.paidNow)
        - normalizePaymentSplitAmount(split.settlementSnapshot.newCreditCreated),
      );
    }
    return sum + normalizePaymentSplitAmount(split.paidNow);
  }, 0);

export const calculateOrderRemainingPayable = (orderAmount: number, splits: PaymentAgentOrderSplit[]) =>
  Math.max(0, orderAmount - calculateOrderAgentPaidTotal(splits));

export const getOrderPaymentStatusFromDue = (totalAmount: number, dueAmount: number) => {
  if (dueAmount <= 0) return "paid" as const;
  if (dueAmount >= totalAmount) return "pending" as const;
  return "partial" as const;
};

export const normalizeDraftPaymentSplit = (split: PaymentAgentOrderSplit): PaymentAgentOrderSplit => ({
  ...split,
  id: split.id || createPaymentAgentSplitId(),
  paymentAgentId: (split.paymentAgentId || "").trim(),
  paymentBy: (split.paymentBy || "").trim(),
  paymentAgentName: (split.paymentAgentName || "").trim(),
  paymentAgentSnapshot: split.paymentAgentSnapshot
    ? {
        id: (split.paymentAgentSnapshot.id || "").trim(),
        name: (split.paymentAgentSnapshot.name || "").trim(),
        code: (split.paymentAgentSnapshot.code || "").trim() || undefined,
      }
    : undefined,
  assignedAmount: normalizePaymentSplitAmount(split.assignedAmount),
  paidNow: normalizePaymentSplitAmount(split.paidNow),
  note: (split.note || "").trim() || undefined,
});

export const normalizeDraftPaymentEvent = (event: PaymentAgentPaymentEvent): PaymentAgentPaymentEvent => ({
  ...event,
  id: event.id || createPaymentAgentPaymentEventId(),
  paymentAgentId: (event.paymentAgentId || "").trim(),
  paymentBy: (event.paymentBy || "").trim(),
  paymentAgentName: (event.paymentAgentName || "").trim(),
  paymentAgentSnapshot: event.paymentAgentSnapshot
    ? {
        id: (event.paymentAgentSnapshot.id || "").trim(),
        name: (event.paymentAgentSnapshot.name || "").trim(),
        code: (event.paymentAgentSnapshot.code || "").trim() || undefined,
      }
    : undefined,
  amount: normalizePaymentEventAmount(event.amount),
  note: (event.note || "").trim() || undefined,
});

export const isPaymentAgentSplitEmpty = (split: PaymentAgentOrderSplit) =>
  !(split.paymentAgentId || split.paymentBy || split.paymentAgentName || split.paymentAgentSnapshot?.name || normalizePaymentSplitAmount(split.assignedAmount) || normalizePaymentSplitAmount(split.paidNow) || (split.note || "").trim());

export const isPaymentAgentPaymentEventEmpty = (event: PaymentAgentPaymentEvent) =>
  !(event.paymentAgentId || event.paymentBy || event.paymentAgentName || event.paymentAgentSnapshot?.name || normalizePaymentEventAmount(event.amount) || (event.note || "").trim());

export const getPaymentAgentEventKey = (event: PaymentAgentPaymentEvent) =>
  normalizePaymentAgentValue(event.paymentAgentId || event.paymentBy || event.paymentAgentName || event.paymentAgentSnapshot?.name);

export const getPaymentAgentSplitKey = (split: PaymentAgentOrderSplit) =>
  normalizePaymentAgentValue(split.paymentAgentId || split.paymentBy || split.paymentAgentName || split.paymentAgentSnapshot?.name);

export const buildEditablePaymentAgentSplitsFromEvents = (
  events: PaymentAgentPaymentEvent[],
  splits: PaymentAgentOrderSplit[],
): PaymentAgentOrderSplit[] => {
  const grouped = new Map<string, { split: PaymentAgentOrderSplit; totalAmount: number }>();

  events.forEach((event) => {
    const key = getPaymentAgentEventKey(event);
    if (!key) return;
    const current = grouped.get(key);
    if (current) {
      current.totalAmount += normalizePaymentEventAmount(event.amount);
      return;
    }
    const sourceSplit = splits.find((split) => getPaymentAgentSplitKey(split) === key) ?? null;
    grouped.set(key, {
      split: normalizeDraftPaymentSplit({
        id: sourceSplit?.id || `editable-${event.id}`,
        paymentAgentId: event.paymentAgentId,
        paymentBy: event.paymentBy,
        paymentAgentName: event.paymentAgentName,
        paymentAgentSnapshot: event.paymentAgentSnapshot,
        assignedAmount: normalizePaymentEventAmount(event.amount),
        paidNow: normalizePaymentEventAmount(event.amount),
        note: event.note,
      }),
      totalAmount: normalizePaymentEventAmount(event.amount),
    });
  });

  const groupedSplits = Array.from(grouped.values()).map(({ split, totalAmount }) => ({
    ...split,
    assignedAmount: totalAmount,
    paidNow: totalAmount,
  }));
  const groupedKeys = new Set(grouped.keys());
  const passthroughSplits = splits
    .map(normalizeDraftPaymentSplit)
    .filter((split) => {
      const splitKey = getPaymentAgentSplitKey(split);
      if (!splitKey) return true;
      return !groupedKeys.has(splitKey);
    });
  return [...groupedSplits, ...passthroughSplits];
};

export const normalizeEditableOrderNumber = (value?: string) => {
  const trimmed = (value || "").trim();
  if (!trimmed) return "";
  if (/^.+-\d+$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/^(.*?)(\d+)$/);
  if (!match) return trimmed;
  const [, prefix, digits] = match;
  return `${prefix}${String(Number(digits))}`;
};
