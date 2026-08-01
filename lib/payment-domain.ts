import { validateOrderLoadingAllocations, type OrderLineLike } from "./order-utils";

export type PaymentSource = "order_create" | "order_edit" | "firebase_historical_import" | "admin_correction";

export type PaymentAgentPaymentEvent = {
  payment_event_id: string;
  sequence: number;
  amount: number;
  occurred_at: string;
  created_at: string;
  source: PaymentSource;
  note?: string;
  idempotency_key?: string;
  corrected_event_id?: string;
  correction_reason?: string;
  corrected_by?: string;
};

export type PaymentAgentPaymentGroup = {
  schema_version: 1;
  payment_group_id: string;
  payment_agent_id: string;
  payment_events: PaymentAgentPaymentEvent[];
};

export type PaymentStatus = "pending" | "partial" | "paid";

export type CanonicalPaymentOrder = {
  grand_total?: unknown;
  paid_amount?: unknown;
  due_amount?: unknown;
  payment_status?: unknown;
  order_products_json?: OrderLineLike[] | null;
  shipping_price?: unknown;
  discount?: unknown;
  payment_agent_payment_groups_json?: PaymentAgentPaymentGroup[] | null;
  payment_agent_allocations_json?: unknown;
};

export class PaymentIntegrityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaymentIntegrityError";
  }
}

export const canonicalPaymentSchemaVersion = 1;

export const toText = (value: unknown) => (value == null ? "" : String(value));

export const toStrictFiniteNumber = (value: unknown, fieldName: string) => {
  if (typeof value === "string" && !value.trim()) {
    throw new PaymentIntegrityError(`${fieldName} is required.`);
  }
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    throw new PaymentIntegrityError(`${fieldName} must be a finite number.`);
  }
  return numeric;
};

export const toOptionalFiniteNumber = (value: unknown, fieldName: string) => {
  if (value == null || value === "") return 0;
  return toStrictFiniteNumber(value, fieldName);
};

export const roundMoney = (value: number) => Number(value.toFixed(6));

export const normalizeOrderMoney = (value: number) => {
  const finite = Number.isFinite(value) ? value : 0;
  return finite < 0 ? Math.ceil(finite) : Math.trunc(finite);
};

export const calculateOrderGrandTotal = (order: Pick<CanonicalPaymentOrder, "order_products_json" | "shipping_price" | "discount" | "grand_total">) => {
  if (order.grand_total != null && order.grand_total !== "") {
    return normalizeOrderMoney(toStrictFiniteNumber(order.grand_total, "grand_total"));
  }
  const subtotal = (order.order_products_json || []).reduce(
    (sum, line) => sum + toOptionalFiniteNumber(line.line_amount, "line_amount"),
    0,
  );
  const shipping = normalizeOrderMoney(toOptionalFiniteNumber(order.shipping_price, "shipping_price"));
  const discount = normalizeOrderMoney(toOptionalFiniteNumber(order.discount, "discount"));
  return normalizeOrderMoney(Math.max(0, normalizeOrderMoney(subtotal) + shipping - discount));
};

export const calculatePaymentGroupTotal = (group: PaymentAgentPaymentGroup) =>
  normalizeOrderMoney(group.payment_events.reduce((sum, event) => sum + event.amount, 0));

export const calculateOrderPaidAmount = (groups: PaymentAgentPaymentGroup[] = []) =>
  normalizeOrderMoney(groups.reduce((sum, group) => sum + calculatePaymentGroupTotal(group), 0));

export const calculatePaymentStatus = (grandTotal: number, paidAmount: number): PaymentStatus => {
  if (paidAmount === 0) return "pending";
  if (paidAmount === grandTotal) return "paid";
  return "partial";
};

export const calculateOrderPaymentSummary = (order: CanonicalPaymentOrder) => {
  const grandTotal = calculateOrderGrandTotal(order);
  const groups = getCanonicalPaymentGroups(order);
  const paidAmount = calculateOrderPaidAmount(groups);
  const dueAmount = normalizeOrderMoney(grandTotal - paidAmount);
  if (paidAmount > grandTotal) {
    throw new PaymentIntegrityError(`Order payment total ${paidAmount} exceeds grand total ${grandTotal}.`);
  }
  return {
    grandTotal,
    paidAmount,
    dueAmount,
    paymentStatus: calculatePaymentStatus(grandTotal, paidAmount),
  };
};

export const assertNoLegacyOrderPaymentFields = (order: CanonicalPaymentOrder) => {
  if (Array.isArray(order.payment_agent_allocations_json) && order.payment_agent_allocations_json.length > 0) {
    throw new PaymentIntegrityError("Legacy payment_agent_allocations_json is not valid in the active payment engine.");
  }
};

export const getCanonicalPaymentGroups = (order: CanonicalPaymentOrder): PaymentAgentPaymentGroup[] => {
  assertNoLegacyOrderPaymentFields(order);
  if (!Array.isArray(order.payment_agent_payment_groups_json)) return [];
  return order.payment_agent_payment_groups_json;
};

export const validateCanonicalPaymentGroups = (
  order: CanonicalPaymentOrder,
  existingAgentIds: Set<string>,
  options: { requireKnownAgents?: boolean } = {},
) => {
  assertNoLegacyOrderPaymentFields(order);
  const groups = Array.isArray(order.payment_agent_payment_groups_json) ? order.payment_agent_payment_groups_json : [];
  const groupIds = new Set<string>();
  const groupAgents = new Set<string>();
  const eventIds = new Set<string>();

  for (const [groupIndex, group] of groups.entries()) {
    if (!group || typeof group !== "object") throw new PaymentIntegrityError(`Payment group ${groupIndex + 1} is invalid.`);
    if (group.schema_version !== canonicalPaymentSchemaVersion) throw new PaymentIntegrityError(`Payment group ${groupIndex + 1} has an invalid schema version.`);
    if (!toText(group.payment_group_id).trim()) throw new PaymentIntegrityError(`Payment group ${groupIndex + 1} is missing payment_group_id.`);
    if (groupIds.has(group.payment_group_id)) throw new PaymentIntegrityError(`Duplicate payment_group_id ${group.payment_group_id}.`);
    groupIds.add(group.payment_group_id);
    if (!toText(group.payment_agent_id).trim()) throw new PaymentIntegrityError(`Payment group ${group.payment_group_id} is missing payment_agent_id.`);
    if (groupAgents.has(group.payment_agent_id)) throw new PaymentIntegrityError(`Duplicate payment group for agent ${group.payment_agent_id}.`);
    groupAgents.add(group.payment_agent_id);
    if (options.requireKnownAgents && !existingAgentIds.has(group.payment_agent_id)) {
      throw new PaymentIntegrityError(`Payment agent ${group.payment_agent_id} does not exist.`);
    }
    if (!Array.isArray(group.payment_events)) throw new PaymentIntegrityError(`Payment group ${group.payment_group_id} is missing payment_events.`);
    group.payment_events.forEach((event, eventIndex) => {
      const expectedSequence = eventIndex + 1;
      if (!event.payment_event_id) throw new PaymentIntegrityError(`Payment group ${group.payment_group_id} has an event without payment_event_id.`);
      if (eventIds.has(event.payment_event_id)) throw new PaymentIntegrityError(`Duplicate payment_event_id ${event.payment_event_id}.`);
      eventIds.add(event.payment_event_id);
      if (event.sequence !== expectedSequence) throw new PaymentIntegrityError(`Payment event ${event.payment_event_id} has invalid sequence.`);
      if (!Number.isFinite(event.amount) || event.amount <= 0) throw new PaymentIntegrityError(`Payment event ${event.payment_event_id} has an invalid amount.`);
      if (!event.occurred_at || !event.created_at) throw new PaymentIntegrityError(`Payment event ${event.payment_event_id} is missing timestamps.`);
      if (!["order_create", "order_edit", "firebase_historical_import", "admin_correction"].includes(event.source)) {
        throw new PaymentIntegrityError(`Payment event ${event.payment_event_id} has invalid source.`);
      }
    });
  }
};

export const assertOrderTotalsMatchCanonicalPayments = (order: CanonicalPaymentOrder) => {
  const summary = calculateOrderPaymentSummary(order);
  const savedPaid = toOptionalFiniteNumber(order.paid_amount, "paid_amount");
  const savedDue = toOptionalFiniteNumber(order.due_amount, "due_amount");
  const savedStatus = toText(order.payment_status).trim();
  if (roundMoney(savedPaid) !== summary.paidAmount) throw new PaymentIntegrityError(`Saved paid_amount ${savedPaid} does not match payment events ${summary.paidAmount}.`);
  if (roundMoney(savedDue) !== summary.dueAmount) throw new PaymentIntegrityError(`Saved due_amount ${savedDue} does not match payment events ${summary.dueAmount}.`);
  if (savedStatus && savedStatus !== summary.paymentStatus) throw new PaymentIntegrityError(`Saved payment_status ${savedStatus} does not match payment events ${summary.paymentStatus}.`);
};

export const validateOrderProductsForPaymentEngine = (lines: OrderLineLike[]) => {
  if (!Array.isArray(lines) || lines.length === 0) throw new PaymentIntegrityError("orders.order_products_json must be a non-empty array.");
  const loadingError = validateOrderLoadingAllocations(lines);
  if (loadingError) throw new PaymentIntegrityError(loadingError);
  lines.forEach((line, index) => {
    ["ctns", "pcs_per_ctn", "rate_per_pcs", "line_amount"].forEach((fieldName) => {
      const value = (line as Record<string, unknown>)[fieldName];
      const numeric = toOptionalFiniteNumber(value, `line ${index + 1} ${fieldName}`);
      if (numeric < 0) throw new PaymentIntegrityError(`Line ${index + 1} ${fieldName} cannot be negative.`);
    });
  });
};

export const getPaymentAgentBreakdown = (order: CanonicalPaymentOrder, namesById: Map<string, string> = new Map()) =>
  getCanonicalPaymentGroups(order).map((group) => ({
    paymentAgentId: group.payment_agent_id,
    paymentAgentName: namesById.get(group.payment_agent_id) || group.payment_agent_id,
    agentTotal: calculatePaymentGroupTotal(group),
    events: group.payment_events.map((event) => ({ ...event })),
  }));

export const calculatePaymentAgentOrderTotal = (orders: CanonicalPaymentOrder[], agentId: string) =>
  roundMoney(
    orders.reduce((sum, order) => {
      const groups = getCanonicalPaymentGroups(order).filter((group) => group.payment_agent_id === agentId);
      return sum + groups.reduce((groupSum, group) => groupSum + calculatePaymentGroupTotal(group), 0);
    }, 0),
  );
