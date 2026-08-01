import assert from "node:assert/strict";
import {
  createLegacyOrderPaymentIssue,
  isKnownOrderIntegrityError,
  legacyOrderPaymentSchemaCode,
} from "../lib/system-issues";

const legacyOrder = {
  order_id: "order-legacy-1",
  order_number: "SS-legacy-1",
  payment_agent_allocations_json: "[]",
};

function makePaymentIntegrityError(message: string) {
  const error = new Error(message);
  error.name = "PaymentIntegrityError";
  return error;
}

function runSystemIssuesContractTests() {
  const observedAt = "2026-08-01T00:00:00.000Z";
  const issue = createLegacyOrderPaymentIssue(
    legacyOrder,
    makePaymentIntegrityError("payment_agent_allocations_json is not canonical"),
    observedAt,
  );

  assert.equal(issue.issue_id, `orders:${legacyOrderPaymentSchemaCode}:order-legacy-1`);
  assert.equal(issue.observed_at, observedAt);
  assert.equal(issue.severity, "error");
  assert.equal(issue.area, "orders");
  assert.equal(issue.collection, "orders");
  assert.equal(issue.code, legacyOrderPaymentSchemaCode);
  assert.equal(issue.record_id, "order-legacy-1");
  assert.equal(issue.record_label, "SS-legacy-1");
  assert.deepEqual(issue.field_names, ["payment_agent_allocations_json"]);
  assert.match(issue.message, /SS-legacy-1/);

  assert.equal(
    isKnownOrderIntegrityError(makePaymentIntegrityError("payment_agent_allocations_json is not canonical")),
    true,
  );
  assert.equal(isKnownOrderIntegrityError(new TypeError("programming failure")), false);
  assert.equal(isKnownOrderIntegrityError(new Error("MongoDB server selection failed")), false);
}

runSystemIssuesContractTests();
