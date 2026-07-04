const fs = require("fs");
const path = require("path");
const Module = require("module");
const assert = require("assert");

const root = process.cwd();

const loadEnvFile = (filePath) => {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const key = match[1];
    let value = match[2] || "";
    if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
};

loadEnvFile(path.join(root, ".env"));
loadEnvFile(path.join(root, ".env.local"));

const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function patchedResolveFilename(request, parent, isMain, options) {
  if (typeof request === "string" && request.startsWith("@/")) {
    request = path.join(root, request.slice(2));
  }
  return originalResolveFilename.call(this, request, parent, isMain, options);
};

const jiti = require("jiti")(path.join(root, "scripts", "verify-write-path-centralization.cjs"));

const fromRoot = (relativePath) => path.join(root, relativePath);

const { saveOrderCanonical } = jiti(fromRoot("services/orders/saveOrderCanonical.ts"));
const { savePaymentAgentCanonical } = jiti(fromRoot("services/paymentAgents/savePaymentAgentCanonical.ts"));
const { saveCustomerCanonical } = jiti(fromRoot("services/customers/saveCustomerCanonical.ts"));
const { saveProductCanonical } = jiti(fromRoot("services/products/saveProductCanonical.ts"));
const { saveLifecycleCanonical } = jiti(fromRoot("services/lifecycle/saveLifecycleCanonical.ts"));

const stable = (value) => JSON.stringify(value, null, 2);

const ORDER_ALLOWED_NORMALIZATION_FIELDS = [
  "paymentAgentId",
  "paymentBy",
  "paymentByName",
  "paymentAgentName",
  "paymentAgentSnapshot",
  "paymentAgentSplits",
  "paymentAgentPaymentEvents",
  "paymentAgentSettlementSnapshot",
];

const normalizeForComparison = (value) => {
  if (value === undefined) return "__undefined__";
  return JSON.parse(JSON.stringify(value));
};

const diffAllowedNormalizationFields = (expected, actual, allowedFields) => {
  const changedFields = [];
  const unexpectedFields = [];
  const allKeys = new Set([
    ...Object.keys(expected || {}),
    ...Object.keys(actual || {}),
  ]);
  for (const key of allKeys) {
    const left = normalizeForComparison((expected || {})[key]);
    const right = normalizeForComparison((actual || {})[key]);
    if (stable(left) === stable(right)) continue;
    changedFields.push(key);
    if (!allowedFields.includes(key)) {
      unexpectedFields.push(key);
    }
  }
  return { changedFields, unexpectedFields };
};

const assertForwardedPayload = async (label, runner, payload, options = {}) => {
  const { allowedNormalizationFields = [] } = options;
  const seen = [];
  const result = await runner(payload, (value) => {
    seen.push(value);
    return { ok: true, label, payload: value };
  });
  assert.strictEqual(seen.length, 1, `${label}: perform should be called exactly once`);
  const normalizedInput = normalizeForComparison(payload);
  const normalizedSeen = normalizeForComparison(seen[0]);
  const diff = diffAllowedNormalizationFields(normalizedInput, normalizedSeen, allowedNormalizationFields);
  assert.strictEqual(
    diff.unexpectedFields.length,
    0,
    `${label}: canonical owner changed unexpected payload fields: ${diff.unexpectedFields.join(", ")}`,
  );
  const expectedResult = { ok: true, label, payload: seen[0] };
  assert.deepStrictEqual(result, expectedResult, `${label}: result passthrough changed`);
  return {
    payloadMatched: diff.changedFields.length === 0,
    callCount: seen.length,
    expectedNormalization: {
      allowedFields: allowedNormalizationFields,
      changedFields: diff.changedFields,
      applied: diff.changedFields.length > 0,
    },
  };
};

const sourceChecks = [
  { file: "services/ordersService.ts", pattern: "saveOrderCanonical(" },
  { file: "services/paymentAgentsService.ts", pattern: "savePaymentAgentCanonical(" },
  { file: "services/customersService.ts", pattern: "saveCustomerCanonical(" },
  { file: "services/productsService.ts", pattern: "saveProductCanonical(" },
  { file: "services/orderLifecycleService.ts", pattern: "saveLifecycleCanonical(" },
];

const sourceResults = sourceChecks.map(({ file, pattern }) => {
  const content = fs.readFileSync(fromRoot(file), "utf8");
  assert(
    content.includes(pattern),
    `${file} is not routed through its canonical owner. Missing pattern: ${pattern}`,
  );
  return { file, pattern, routed: true };
});

const orderPayload = { id: "ord-1", status: "saved", lines: [], paymentAgentId: "", paymentBy: "" };
const paymentPayload = { agentId: "pa-1", payment: { amount: 120, paymentDate: "2026-07-03" } };
const customerPayload = { customerId: "cus-1", input: { amount: 80, paymentDate: "2026-07-03" } };
const productPayload = { id: "prod-1", name: "Widget" };
const lifecyclePayload = { orderId: "ord-1", deletedBy: "verifier" };

(async () => {
  const report = {
    order: await assertForwardedPayload(
      "saveOrderCanonical",
      (payload, perform) => saveOrderCanonical("upsertOrder", payload, { perform }),
      orderPayload,
      { allowedNormalizationFields: ORDER_ALLOWED_NORMALIZATION_FIELDS },
    ),
    paymentAgent: await assertForwardedPayload(
      "savePaymentAgentCanonical",
      (payload, perform) => savePaymentAgentCanonical("recordPaymentToAgent", payload, { perform }),
      paymentPayload,
    ),
    customer: await assertForwardedPayload(
      "saveCustomerCanonical",
      (payload, perform) => saveCustomerCanonical("recordPaymentToCustomer", payload, { perform }),
      customerPayload,
    ),
    product: await assertForwardedPayload(
      "saveProductCanonical",
      (payload, perform) => saveProductCanonical("upsertProduct", payload, { perform }),
      productPayload,
    ),
    lifecycle: await assertForwardedPayload(
      "saveLifecycleCanonical",
      (payload, perform) => saveLifecycleCanonical("softDeleteOrder", payload, { perform }),
      lifecyclePayload,
    ),
    expectedNormalization: {
      saveOrderCanonical: ORDER_ALLOWED_NORMALIZATION_FIELDS,
    },
    sourceResults,
  };

  const reportPath = fromRoot(".tmp-write-path-centralization.json");
  fs.writeFileSync(reportPath, `${stable(report)}\n`);
  console.log("Write-path centralization PASSED.");
  console.log(`Report: ${reportPath}`);
})().catch((error) => {
  console.error("Write-path centralization FAILED.");
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exit(1);
});
