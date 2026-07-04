const fs = require("fs");
const path = require("path");
const Module = require("module");
const assert = require("assert");

const root = process.cwd();

const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function patchedResolveFilename(request, parent, isMain, options) {
  if (typeof request === "string" && request.startsWith("@/")) {
    request = path.join(root, request.slice(2));
  }
  return originalResolveFilename.call(this, request, parent, isMain, options);
};

const jiti = require("jiti")(path.join(root, "scripts", "verify-order-payment-event-save.cjs"));
const fromRoot = (relativePath) => path.join(root, relativePath);

const { saveOrderCanonical } = jiti(fromRoot("services/orders/saveOrderCanonical.ts"));

const nextOrder = {
  id: "ord-payment-event-1",
  status: "saved",
  number: "YY-801",
  orderNumber: "YY-801",
  lines: [],
  paymentAgentId: "pa-1",
  paymentBy: "pa-1",
  paymentAgentPaymentEvents: [
    {
      id: "evt-1",
      paymentAgentId: "pa-1",
      paymentBy: "pa-1",
      paymentAgentName: "Agent One",
      amount: 200,
    },
  ],
};

async function runFirebaseCase(hasAgent) {
  const calls = [];
  await saveOrderCanonical({
    action: "paymentEventDetailSave",
    order: {
      ...nextOrder,
      paymentAgentId: hasAgent ? "pa-1" : "",
      paymentBy: hasAgent ? "pa-1" : "",
    },
    context: {
      upsertFirebaseOrder: async (order) => {
        calls.push({ type: "persist", order });
        return order;
      },
      upsertLocalOrder: async (order) => {
        calls.push({ type: "persistLocalUnexpected", order });
        return order;
      },
      paymentAgentsService: {
        applyOrderSettlement: async (order) => { calls.push({ type: "apply", order }); },
        reverseOrderSettlement: async (order) => { calls.push({ type: "reverse", order }); },
      },
      recalculateFromOrders: async (orders) => { calls.push({ type: "recalculateUnexpected", orders }); },
      activeOrders: [nextOrder],
      isFirebaseOrdersMode: true,
    },
  });
  return calls;
}

async function runLocalCase() {
  const calls = [];
  await saveOrderCanonical({
    action: "paymentEventDetailSave",
    order: nextOrder,
    context: {
      upsertFirebaseOrder: async (order) => {
        calls.push({ type: "persistUnexpected", order });
        return order;
      },
      upsertLocalOrder: async (order) => {
        calls.push({ type: "persistLocal", order });
        return order;
      },
      paymentAgentsService: {
        applyOrderSettlement: async () => { calls.push({ type: "applyUnexpected" }); },
        reverseOrderSettlement: async () => { calls.push({ type: "reverseUnexpected" }); },
      },
      recalculateFromOrders: async (orders) => { calls.push({ type: "recalculate", orders }); },
      activeOrders: [nextOrder],
      isFirebaseOrdersMode: false,
    },
  });
  return calls;
}

(async () => {
  const firebaseApply = await runFirebaseCase(true);
  assert.deepStrictEqual(
    firebaseApply.map((entry) => entry.type),
    ["persist", "apply"],
    "paymentEventDetailSave firebase flow should persist then apply settlement when agent is linked",
  );

  const firebaseReverse = await runFirebaseCase(false);
  assert.deepStrictEqual(
    firebaseReverse.map((entry) => entry.type),
    ["persist", "reverse"],
    "paymentEventDetailSave firebase flow should persist then reverse settlement when agent is cleared",
  );

  const localCalls = await runLocalCase();
  assert.deepStrictEqual(
    localCalls.map((entry) => entry.type),
    ["persistLocal", "recalculate"],
    "paymentEventDetailSave local flow should persist then recalculate only",
  );

  const ordersPageSource = fs.readFileSync(fromRoot("app/orders/page.tsx"), "utf8");
  assert(
    ordersPageSource.includes('action: "paymentEventDetailSave"'),
    "Orders page payment-event detail save is not routed through canonical paymentEventDetailSave action",
  );

  const report = {
    firebaseApply: firebaseApply.map((entry) => entry.type),
    firebaseReverse: firebaseReverse.map((entry) => entry.type),
    local: localCalls.map((entry) => entry.type),
    sourceRouting: {
      ordersPageUsesCanonicalPaymentEventDetailSave: true,
    },
  };

  const reportPath = fromRoot(".tmp-order-payment-event-save.json");
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log("Order payment-event-save verifier PASSED.");
  console.log(`Report: ${reportPath}`);
})().catch((error) => {
  console.error("Order payment-event-save verifier FAILED.");
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exit(1);
});
