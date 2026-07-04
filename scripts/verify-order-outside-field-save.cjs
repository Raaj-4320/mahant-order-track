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

const jiti = require("jiti")(path.join(root, "scripts", "verify-order-outside-field-save.cjs"));
const fromRoot = (relativePath) => path.join(root, relativePath);

const { saveOrderCanonical } = jiti(fromRoot("services/orders/saveOrderCanonical.ts"));

const previousOrder = {
  id: "ord-outside-1",
  status: "saved",
  number: "YY-901",
  orderNumber: "YY-901",
  lines: [],
  paymentAgentId: "pa-1",
  paymentBy: "pa-1",
};

const nextOrder = {
  ...previousOrder,
  wechatId: "wx-updated",
};

async function runFirebaseCase() {
  const calls = [];
  const result = await saveOrderCanonical({
    action: "outsideFieldSave",
    field: "wechat",
    previousOrder,
    order: nextOrder,
    context: {
      persistOrder: async (order) => {
        calls.push({ type: "persist", order });
        return order;
      },
      runBackgroundSync: async (previous, saved) => {
        calls.push({ type: "background", previous, saved });
      },
      isFirebaseOrdersMode: true,
    },
  });
  await result.backgroundSync;
  return { calls, result };
}

async function runLocalCase() {
  const calls = [];
  const result = await saveOrderCanonical({
    action: "outsideFieldSave",
    field: "wechat",
    previousOrder,
    order: nextOrder,
    context: {
      persistOrder: async (order) => {
        calls.push({ type: "persistLocal", order });
        return order;
      },
      runBackgroundSync: async () => {
        calls.push({ type: "backgroundUnexpected" });
      },
      isFirebaseOrdersMode: false,
    },
  });
  return { calls, result };
}

(async () => {
  const firebase = await runFirebaseCase();
  assert.deepStrictEqual(
    firebase.calls.map((entry) => entry.type),
    ["persist", "background"],
    "outsideFieldSave firebase flow should persist then launch background sync",
  );
  assert(firebase.result.backgroundSync && typeof firebase.result.backgroundSync.then === "function", "outsideFieldSave firebase flow should return a background sync promise");

  const local = await runLocalCase();
  assert.deepStrictEqual(
    local.calls.map((entry) => entry.type),
    ["persistLocal"],
    "outsideFieldSave local flow should persist only",
  );
  assert.strictEqual(local.result.backgroundSync, null, "outsideFieldSave local flow should not return a background sync promise");

  const ordersPageSource = fs.readFileSync(fromRoot("app/orders/page.tsx"), "utf8");
  assert(
    ordersPageSource.includes('action: "outsideFieldSave"'),
    "Orders page outside-field save is not routed through canonical outsideFieldSave action",
  );

  const report = {
    firebase: {
      callSequence: firebase.calls.map((entry) => entry.type),
      hasBackgroundSyncPromise: true,
    },
    local: {
      callSequence: local.calls.map((entry) => entry.type),
      hasBackgroundSyncPromise: false,
    },
    sourceRouting: {
      ordersPageUsesCanonicalOutsideFieldSave: true,
    },
  };

  const reportPath = fromRoot(".tmp-order-outside-field-save.json");
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log("Order outside-field-save verifier PASSED.");
  console.log(`Report: ${reportPath}`);
})().catch((error) => {
  console.error("Order outside-field-save verifier FAILED.");
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exit(1);
});
