import assert from "node:assert/strict";
import {
  calculateOrderPaymentSummary,
  PaymentIntegrityError,
  validateCanonicalPaymentGroups,
  type CanonicalPaymentOrder,
  type PaymentAgentPaymentGroup,
} from "../lib/payment-domain";
import {
  createLegacyOrderPaymentIssue,
  isKnownOrderIntegrityError,
  type SystemIssue,
} from "../lib/system-issues";

type TestOrder = Record<string, unknown>;

const agents = new Set(["agent-a", "agent-b", "agent-c"]);

const canonicalGroup = (agentId: string, amounts: number[]): PaymentAgentPaymentGroup => ({
  schema_version: 1,
  payment_group_id: `group-${agentId}`,
  payment_agent_id: agentId,
  payment_events: amounts.map((amount, index) => ({
    payment_event_id: `event-${agentId}-${index + 1}`,
    sequence: index + 1,
    amount,
    occurred_at: `2026-07-${String(index + 1).padStart(2, "0")}T00:00:00.000Z`,
    created_at: `2026-07-${String(index + 1).padStart(2, "0")}T00:00:00.000Z`,
    source: index === 0 ? "order_create" : "order_edit",
  })),
});

const canonicalOrder = (orderNumber: string, groups: PaymentAgentPaymentGroup[], grandTotal = 13000): CanonicalPaymentOrder & TestOrder => ({
  order_id: `ord-${orderNumber}`,
  order_number: orderNumber,
  grand_total: grandTotal,
  payment_agent_payment_groups_json: groups,
  order_products_json: [{
    line_id: "line-1",
    line_number: "1",
    ctns: 1,
    pcs_per_ctn: 1,
    total_pcs: 1,
    rate_per_pcs: grandTotal,
    line_amount: grandTotal,
    loading_allocations: [],
  }],
});

const legacyOrder = (): TestOrder => ({
  order_id: "ord-legacy",
  order_number: "VD-1",
  grand_total: 18000,
  payment_agent_allocations_json: [{
    allocation_id: "legacy-allocation",
    payment_agent_id: "agent-a",
    assigned_amount: 18000,
    paid_now: 18000,
    settlement_status: "paid",
    events: [],
  }],
});

const isolateOrdersForTest = (orders: TestOrder[]) => {
  const valid: TestOrder[] = [];
  const issues: SystemIssue[] = [];
  for (const order of orders) {
    try {
      validateCanonicalPaymentGroups(order as CanonicalPaymentOrder, agents, { requireKnownAgents: true });
      valid.push(order);
    } catch (error) {
      if (!isKnownOrderIntegrityError(error)) throw error;
      issues.push(createLegacyOrderPaymentIssue(order, error as Error));
    }
  }
  return { valid, issues };
};

export function runOrderIntegrityIsolationTests() {
  const validA = canonicalOrder("SS-1", [canonicalGroup("agent-a", [4000])], 4000);
  const validB = canonicalOrder("SS-2", [canonicalGroup("agent-b", [3000])], 3000);
  const invalid = legacyOrder();
  const isolated = isolateOrdersForTest([validA, invalid, validB]);

  assert.equal(isolated.valid.length, 2);
  assert.equal(isolated.issues.length, 1);
  assert.equal(isolated.issues[0].code, "LEGACY_ORDER_PAYMENT_SCHEMA");
  assert.equal(isolated.issues[0].record_id, "ord-legacy");
  assert.equal(isolated.issues[0].record_label, "VD-1");
  assert.deepEqual(isolated.issues[0].field_names, ["payment_agent_allocations_json"]);
  assert.equal("payment_agent_payment_groups_json" in invalid, false);
  assert.equal(Array.isArray(invalid.payment_agent_allocations_json), true);

  assert.throws(
    () => validateCanonicalPaymentGroups(invalid as CanonicalPaymentOrder, agents, { requireKnownAgents: true }),
    PaymentIntegrityError,
  );

  assert.throws(
    () => isolateOrdersForTest([{
      order_id: "ord-programming-error",
      order_number: "BUG-1",
      payment_agent_payment_groups_json: null,
    }]),
    PaymentIntegrityError,
  );

  const manyInvalid = isolateOrdersForTest([legacyOrder(), { ...legacyOrder(), order_id: "ord-legacy-2", order_number: "VD-2" }]);
  assert.equal(manyInvalid.issues.length, 2);

  const scenario = canonicalOrder("SCENARIO-13000", [
    canonicalGroup("agent-a", [4000, 3000]),
    canonicalGroup("agent-b", [3000]),
    canonicalGroup("agent-c", [3000]),
  ]);
  assert.deepEqual(calculateOrderPaymentSummary(scenario), {
    grandTotal: 13000,
    paidAmount: 13000,
    dueAmount: 0,
    paymentStatus: "paid",
  });

  const failedEndpoint = Promise.reject(new Error("Orders failed"));
  const successfulEndpoint = Promise.resolve(["customers"]);
  return Promise.allSettled([failedEndpoint, successfulEndpoint]).then((results) => {
    assert.equal(results[0].status, "rejected");
    assert.equal(results[1].status, "fulfilled");
  });
}
