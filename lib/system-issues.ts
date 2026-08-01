export type SystemIssueSeverity = "error" | "warning";
export type SystemIssueArea = "orders";

export type SystemIssue = {
  issue_id: string;
  observed_at: string;
  severity: SystemIssueSeverity;
  area: SystemIssueArea;
  collection: "orders";
  code: string;
  title: string;
  message: string;
  record_id: string;
  record_label: string;
  field_names: string[];
  remediation: string;
};

export type SystemIssueSummary = {
  scanned: number;
  valid: number;
  invalid: number;
};

export type OrderReadResult<TOrder> = {
  orders: TOrder[];
  issues: SystemIssue[];
  summary: SystemIssueSummary;
};

const textValue = (value: unknown) => (value == null ? "" : String(value));

export const legacyOrderPaymentSchemaCode = "LEGACY_ORDER_PAYMENT_SCHEMA";

export const createLegacyOrderPaymentIssue = (
  order: Record<string, unknown>,
  error: Error,
  observedAt = new Date().toISOString(),
): SystemIssue => {
  const orderId = textValue(order.order_id).trim() || "unknown-order-id";
  const orderNumber = textValue(order.order_number).trim() || "Unknown order";
  return {
    issue_id: `orders:${legacyOrderPaymentSchemaCode}:${orderId}`,
    observed_at: observedAt,
    severity: "error",
    area: "orders",
    collection: "orders",
    code: legacyOrderPaymentSchemaCode,
    title: "Order uses legacy payment data",
    message: `Order ${orderNumber} contains payment_agent_allocations_json and does not contain canonical payment_agent_payment_groups_json.`,
    record_id: orderId,
    record_label: orderNumber,
    field_names: ["payment_agent_allocations_json"],
    remediation: "Transform and reimport this order using the canonical payment-event schema.",
  };
};

export const isKnownOrderIntegrityError = (error: unknown) =>
  error instanceof Error
    && error.name === "PaymentIntegrityError"
    && /payment_agent_allocations_json|payment_agent_payment_groups_json|payment event|payment group|canonical/i.test(error.message);
