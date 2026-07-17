import type { Order } from "@/lib/types";

const SETTLEMENT_ACTIVE_STATUSES = new Set(["", "saved", "packed", "received", "delayed"]);

export function getOrderCreditExclusionReason(order: Order): string | null {
  if (!order) return "missing_order";
  const normalizedStatus = (order.status || "").trim().toLowerCase();
  if (normalizedStatus === "draft") return "draft";
  if (normalizedStatus === "cancelled") return "cancelled";
  if (normalizedStatus === "archived") return "archived";
  if (!SETTLEMENT_ACTIVE_STATUSES.has(normalizedStatus)) return "status_not_credit_consuming";
  return null;
}

export function isOrderEligibleForCreditSettlement(order: Order): boolean {
  return getOrderCreditExclusionReason(order) === null;
}
