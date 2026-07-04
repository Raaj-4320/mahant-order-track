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

const jiti = require("jiti")(path.join(root, "scripts", "verify-order-payment-agent-clear.cjs"));
const fromRoot = (relativePath) => path.join(root, relativePath);

const { saveOrderCanonical } = jiti(fromRoot("services/orders/saveOrderCanonical.ts"));
const { getOrderModel } = jiti(fromRoot("services/models/orderModel.ts"));
const { PAYMENT_AGENT_NOT_LINKED } = jiti(fromRoot("lib/orderDisplay.ts"));

const removedAgentPayload = {
  id: "ord-clear-1",
  date: "2026-07-04",
  number: "YY-601",
  orderNumber: "YY-601",
  status: "saved",
  loadingDate: "2026-07-06",
  wechatId: "wx-clear-1",
  shippingPrice: 120,
  subtotal: 880,
  grandTotal: 1000,
  paidAmount: 0,
  dueAmount: 1000,
  paymentStatus: "unpaid",
  paymentAgentId: "",
  paymentBy: "",
  paymentByName: "Deleted Agent",
  paymentAgentName: "Deleted Agent",
  paymentAgentSnapshot: {
    id: "pa-deleted",
    name: "Deleted Agent",
    code: "DA-1",
  },
  paymentAgentSplits: [
    {
      id: "split-empty-1",
      paymentAgentId: "",
      paymentBy: "",
      paymentAgentName: "",
      paymentAgentSnapshot: undefined,
      assignedAmount: 0,
      paidNow: 0,
      createdAt: "2026-07-04T10:00:00.000Z",
      updatedAt: "2026-07-04T10:00:00.000Z",
    },
  ],
  paymentAgentPaymentEvents: [],
  paymentAgentSettlementSnapshot: {
    orderTotal: 1000,
    existingCredit: 0,
    creditUsed: 0,
    payableAfterCredit: 1000,
    remainingPayable: 1000,
    newCreditCreated: 0,
    resultingCreditBalance: 0,
    paidNow: 0,
    status: "unpaid",
    paymentAgentId: "pa-deleted",
    paymentAgentName: "Deleted Agent",
    createdAt: "2026-07-04T10:00:00.000Z",
    updatedAt: "2026-07-04T10:00:00.000Z",
  },
  lines: [
    {
      id: "line-1",
      marka: "M1",
      detail1: "d1",
      detail2: "",
      detail3: "",
      totalCtns: 8,
      pcsPerCtn: 2,
      rmbPerPcs: 55,
      customerId: "cus-1",
      customerName: "Customer One",
    },
  ],
  createdAt: "2026-07-04T09:00:00.000Z",
  updatedAt: "2026-07-04T09:30:00.000Z",
};

async function main() {
  let persistedPayload = null;
  const savedOrder = await saveOrderCanonical("upsertOrder", removedAgentPayload, {
    perform: async (payload) => {
      persistedPayload = payload;
      return payload;
    },
  });

  assert(persistedPayload, "Canonical save did not return a payload.");

  assert.strictEqual(savedOrder.paymentAgentId, "", "paymentAgentId should be cleared.");
  assert.strictEqual(savedOrder.paymentBy, "", "paymentBy should be cleared.");
  assert.strictEqual(savedOrder.paymentByName, "", "paymentByName should be cleared.");
  assert.strictEqual(savedOrder.paymentAgentName, "", "paymentAgentName should be cleared.");
  assert.strictEqual(savedOrder.paymentAgentSnapshot, undefined, "paymentAgentSnapshot should be cleared.");
  assert.deepStrictEqual(savedOrder.paymentAgentSplits ?? [], [], "paymentAgentSplits should be cleared.");
  assert.deepStrictEqual(savedOrder.paymentAgentPaymentEvents ?? [], [], "paymentAgentPaymentEvents should be cleared.");
  assert.strictEqual(savedOrder.paymentAgentSettlementSnapshot, undefined, "paymentAgentSettlementSnapshot should be cleared.");

  const reloadedModel = getOrderModel(savedOrder, {
    paymentAgents: [],
    orders: [savedOrder],
    ledgerEntries: [],
    customers: [],
  });

  assert.deepStrictEqual(
    reloadedModel.paymentAgentDisplay,
    { value: PAYMENT_AGENT_NOT_LINKED, isMissing: true },
    "Reloaded order model should not display a payment agent after removal.",
  );
  assert.strictEqual(reloadedModel.paymentAgentSummary, PAYMENT_AGENT_NOT_LINKED, "Payment agent summary should remain cleared after reload.");
  assert.deepStrictEqual(reloadedModel.paymentAgentSplits, [], "Reloaded model should not rebuild payment-agent splits.");
  assert.deepStrictEqual(reloadedModel.paymentAgentPaymentEvents, [], "Reloaded model should not rebuild payment-agent payment events.");

  const report = {
    scenario: "remove agent -> save -> reload model",
    clearedFields: [
      "paymentAgentId",
      "paymentBy",
      "paymentByName",
      "paymentAgentName",
      "paymentAgentSnapshot",
      "paymentAgentSplits",
      "paymentAgentPaymentEvents",
      "paymentAgentSettlementSnapshot",
    ],
    displayAfterReload: reloadedModel.paymentAgentDisplay,
  };

  const reportPath = fromRoot(".tmp-order-payment-agent-clear.json");
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log("Order payment-agent clear verifier PASSED.");
  console.log(`Report: ${reportPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
