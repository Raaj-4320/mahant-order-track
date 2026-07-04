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

const jiti = require("jiti")(path.join(root, "scripts", "verify-order-row-save.cjs"));
const fromRoot = (relativePath) => path.join(root, relativePath);

const { saveOrderCanonical } = jiti(fromRoot("services/orders/saveOrderCanonical.ts"));

const rowOrder = {
  id: "ord-row-1",
  status: "packed",
  loadingDate: "2026-07-05",
  lines: [],
  paymentAgentId: "pa-1",
  paymentBy: "pa-1",
};

async function runFirebaseCase(action, eligible) {
  const calls = [];
  await saveOrderCanonical({
    action,
    order: { ...rowOrder, status: eligible ? "packed" : "saved", loadingDate: eligible ? "2026-07-05" : undefined },
    context: {
      currentOrder: rowOrder,
      upsertFirebaseOrder: async (order) => {
        calls.push({ type: "persist", order });
        return order;
      },
      upsertLocalOrder: async (order) => order,
      paymentAgentsService: {
        applyOrderSettlement: async (order) => { calls.push({ type: "apply", order }); },
        reverseOrderSettlement: async (order) => { calls.push({ type: "reverse", order }); },
      },
      recalculateFromOrders: async (orders) => { calls.push({ type: "recalculate", orders }); },
      existingOrders: [rowOrder],
      isFirebaseOrdersMode: true,
    },
  });
  return calls;
}

async function runLocalCase(action) {
  const calls = [];
  await saveOrderCanonical({
    action,
    order: { ...rowOrder, status: "saved", loadingDate: undefined },
    context: {
      currentOrder: rowOrder,
      upsertFirebaseOrder: async (order) => order,
      upsertLocalOrder: async (order) => {
        calls.push({ type: "persistLocal", order });
        return order;
      },
      paymentAgentsService: {
        applyOrderSettlement: async () => { calls.push({ type: "apply" }); },
        reverseOrderSettlement: async () => { calls.push({ type: "reverse" }); },
      },
      recalculateFromOrders: async (orders) => { calls.push({ type: "recalculate", orders }); },
      existingOrders: [rowOrder],
      isFirebaseOrdersMode: false,
    },
  });
  return calls;
}

(async () => {
  const firebaseApply = await runFirebaseCase("rowSave", true);
  assert.deepStrictEqual(firebaseApply.map((entry) => entry.type), ["persist", "apply"], "rowSave firebase flow should persist then apply settlement only");

  const firebaseReverse = await runFirebaseCase("dashboardRowSave", false);
  assert.deepStrictEqual(firebaseReverse.map((entry) => entry.type), ["persist", "reverse"], "dashboardRowSave firebase flow should persist then reverse settlement only");

  const localRow = await runLocalCase("rowSave");
  assert.deepStrictEqual(localRow.map((entry) => entry.type), ["persistLocal", "recalculate"], "rowSave local flow should persist then recalculate only");

  const ordersPageSource = fs.readFileSync(fromRoot("app/orders/page.tsx"), "utf8");
  const dashboardPageSource = fs.readFileSync(fromRoot("app/dashboard/page.tsx"), "utf8");
  assert(ordersPageSource.includes('action: "rowSave"'), "Orders page row save is not routed through canonical rowSave action");
  assert(dashboardPageSource.includes('action: "dashboardRowSave"'), "Dashboard row save is not routed through canonical dashboardRowSave action");

  const report = {
    firebaseRowSave: firebaseApply.map((entry) => entry.type),
    firebaseDashboardRowSave: firebaseReverse.map((entry) => entry.type),
    localRowSave: localRow.map((entry) => entry.type),
    sourceRouting: {
      ordersPageUsesCanonicalRowSave: true,
      dashboardPageUsesCanonicalRowSave: true,
    },
  };

  const reportPath = fromRoot(".tmp-order-row-save.json");
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log("Order row-save verifier PASSED.");
  console.log(`Report: ${reportPath}`);
})().catch((error) => {
  console.error("Order row-save verifier FAILED.");
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exit(1);
});
