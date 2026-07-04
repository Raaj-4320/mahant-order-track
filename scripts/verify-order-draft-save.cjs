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

const jiti = require("jiti")(path.join(root, "scripts", "verify-order-draft-save.cjs"));
const fromRoot = (relativePath) => path.join(root, relativePath);

const { saveOrderCanonical } = jiti(fromRoot("services/orders/saveOrderCanonical.ts"));

const draftOrder = {
  id: "ord-draft-1",
  status: "draft",
  number: "YY-701",
  orderNumber: "YY-701",
  lines: [],
  paymentAgentId: "",
  paymentBy: "",
};

async function runFirebaseCase() {
  const calls = [];
  await saveOrderCanonical({
    action: "draftSave",
    order: draftOrder,
    context: {
      upsertFirebaseOrder: async (order) => {
        calls.push({ type: "persist", order });
        return order;
      },
      upsertLocalOrder: async (order) => {
        calls.push({ type: "persistLocalUnexpected", order });
        return order;
      },
      isFirebaseOrdersMode: true,
    },
  });
  return calls;
}

async function runLocalCase() {
  const calls = [];
  await saveOrderCanonical({
    action: "draftSave",
    order: draftOrder,
    context: {
      upsertFirebaseOrder: async (order) => {
        calls.push({ type: "persistUnexpected", order });
        return order;
      },
      upsertLocalOrder: async (order) => {
        calls.push({ type: "persistLocal", order });
        return order;
      },
      isFirebaseOrdersMode: false,
    },
  });
  return calls;
}

(async () => {
  const firebaseCalls = await runFirebaseCase();
  assert.deepStrictEqual(
    firebaseCalls.map((entry) => entry.type),
    ["persist"],
    "draftSave firebase flow should persist only",
  );
  assert.strictEqual(
    typeof firebaseCalls[0].order.draftAutosavedAt,
    "string",
    "draftSave firebase flow should stamp draftAutosavedAt",
  );

  const localCalls = await runLocalCase();
  assert.deepStrictEqual(
    localCalls.map((entry) => entry.type),
    ["persistLocal"],
    "draftSave local flow should persist only",
  );
  assert.strictEqual(
    Object.prototype.hasOwnProperty.call(localCalls[0].order, "draftAutosavedAt"),
    false,
    "draftSave local flow should not add draftAutosavedAt",
  );

  const ordersPageSource = fs.readFileSync(fromRoot("app/orders/page.tsx"), "utf8");
  assert(
    ordersPageSource.includes('action: "draftSave"'),
    "Orders page draft save is not routed through canonical draftSave action",
  );

  const report = {
    firebaseDraftSave: {
      callSequence: firebaseCalls.map((entry) => entry.type),
      draftAutosavedAtStamped: typeof firebaseCalls[0].order.draftAutosavedAt === "string",
    },
    localDraftSave: {
      callSequence: localCalls.map((entry) => entry.type),
      draftAutosavedAtStamped: Object.prototype.hasOwnProperty.call(localCalls[0].order, "draftAutosavedAt"),
    },
    sourceRouting: {
      ordersPageUsesCanonicalDraftSave: true,
    },
  };

  const reportPath = fromRoot(".tmp-order-draft-save.json");
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log("Order draft-save verifier PASSED.");
  console.log(`Report: ${reportPath}`);
})().catch((error) => {
  console.error("Order draft-save verifier FAILED.");
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exit(1);
});
