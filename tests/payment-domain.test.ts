import "./system-issues-contract.test";
import assert from "node:assert/strict";
import {
  calculateOrderPaymentSummary,
  getPaymentAgentBreakdown,
  validateCanonicalPaymentGroups,
  type CanonicalPaymentOrder,
  type PaymentAgentPaymentGroup,
} from "../lib/payment-domain";

const agents = new Set(["agent-a", "agent-b", "agent-c"]);

const group = (agentId: string, amounts: number[]): PaymentAgentPaymentGroup => ({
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

const order = (groups: PaymentAgentPaymentGroup[], grandTotal = 13000): CanonicalPaymentOrder => ({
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

export function runPaymentDomainTests() {
  const initial = order([group("agent-a", [4000]), group("agent-b", [3000])]);
  validateCanonicalPaymentGroups(initial, agents, { requireKnownAgents: true });
  assert.deepEqual(calculateOrderPaymentSummary(initial), {
    grandTotal: 13000,
    paidAmount: 7000,
    dueAmount: 6000,
    paymentStatus: "partial",
  });

  const firstEdit = order([group("agent-a", [4000]), group("agent-b", [3000]), group("agent-c", [3000])]);
  assert.equal(calculateOrderPaymentSummary(firstEdit).paidAmount, 10000);
  assert.equal(calculateOrderPaymentSummary(firstEdit).dueAmount, 3000);

  const secondEdit = order([group("agent-a", [4000, 3000]), group("agent-b", [3000]), group("agent-c", [3000])]);
  validateCanonicalPaymentGroups(secondEdit, agents, { requireKnownAgents: true });
  assert.deepEqual(calculateOrderPaymentSummary(secondEdit), {
    grandTotal: 13000,
    paidAmount: 13000,
    dueAmount: 0,
    paymentStatus: "paid",
  });
  assert.deepEqual(
    getPaymentAgentBreakdown(secondEdit, new Map([
      ["agent-a", "Agent A"],
      ["agent-b", "Agent B"],
      ["agent-c", "Agent C"],
    ])).map((entry) => [entry.paymentAgentName, entry.agentTotal, entry.events.map((event) => event.payment_event_id)]),
    [
      ["Agent A", 7000, ["event-agent-a-1", "event-agent-a-2"]],
      ["Agent B", 3000, ["event-agent-b-1"]],
      ["Agent C", 3000, ["event-agent-c-1"]],
    ],
  );

  assert.throws(
    () => validateCanonicalPaymentGroups(order([group("missing-agent", [100])]), agents, { requireKnownAgents: true }),
    /does not exist/,
  );
  assert.throws(
    () => calculateOrderPaymentSummary(order([group("agent-a", [14000])])),
    /exceeds grand total/,
  );
  assert.throws(
    () => validateCanonicalPaymentGroups({
      ...order([]),
      payment_agent_allocations_json: [{}],
    }, agents),
    /Legacy payment_agent_allocations_json/,
  );
}
