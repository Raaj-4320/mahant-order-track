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

const jiti = require("jiti")(path.join(root, "scripts", "verify-order-noop-save.cjs"));
const fromRoot = (relativePath) => path.join(root, relativePath);

const { getOrderSaveExecutionPlan, isOrderBusinessNoop } = jiti(fromRoot("services/orders/saveOrderCanonical.ts"));

const baseOrder = {
  id: "ord-noop-1",
  date: "2026-07-03",
  number: "YY-501",
  orderNumber: "YY-501",
  status: "saved",
  loadingDate: "2026-07-05",
  wechatId: "wx-1",
  shippingPrice: 150,
  subtotal: 1000,
  grandTotal: 1150,
  paidAmount: 700,
  dueAmount: 450,
  paymentStatus: "partial",
  paymentAgentId: "pa-1",
  paymentBy: "pa-1",
  paymentByName: "Agent One",
  paymentAgentName: "Agent One",
  lines: [
    {
      id: "line-1",
      marka: "M1",
      detail1: "d1",
      detail2: "",
      detail3: "",
      totalCtns: 10,
      pcsPerCtn: 2,
      rmbPerPcs: 50,
      customerId: "cus-1",
      customerName: "Customer One",
    },
  ],
  createdAt: "2026-07-03T08:00:00.000Z",
  updatedAt: "2026-07-03T08:00:00.000Z",
  savedAt: "2026-07-03T08:00:00.000Z",
  lastEditedAt: "2026-07-03T08:00:00.000Z",
};

const timestampOnlyChanged = {
  ...baseOrder,
  updatedAt: "2026-07-03T09:00:00.000Z",
  savedAt: "2026-07-03T09:00:00.000Z",
  lastEditedAt: "2026-07-03T09:00:00.000Z",
};

const businessChanged = {
  ...baseOrder,
  shippingPrice: 175,
  grandTotal: 1175,
  dueAmount: 475,
  updatedAt: "2026-07-03T09:00:00.000Z",
};

assert.strictEqual(
  isOrderBusinessNoop(baseOrder, timestampOnlyChanged),
  true,
  "Timestamp-only changes should be treated as no-op",
);

assert.deepStrictEqual(
  getOrderSaveExecutionPlan(baseOrder, timestampOnlyChanged),
  { isNoop: true, shouldRunSideEffects: false },
  "Timestamp-only changes should skip side effects",
);

assert.strictEqual(
  isOrderBusinessNoop(baseOrder, businessChanged),
  false,
  "Business field changes must not be treated as no-op",
);

assert.deepStrictEqual(
  getOrderSaveExecutionPlan(baseOrder, businessChanged),
  { isNoop: false, shouldRunSideEffects: true },
  "Business changes must keep side effects enabled",
);

const ordersPageSource = fs.readFileSync(fromRoot("app/orders/page.tsx"), "utf8");
assert(
  ordersPageSource.includes('action: "fullSave"') && ordersPageSource.includes("order_side_effects_skipped_noop"),
  "Orders save flow is not using canonical no-op side-effect gating",
);

const report = {
  noopCase: {
    ignoredFields: ["updatedAt", "savedAt", "lastEditedAt"],
    isNoop: true,
    shouldRunSideEffects: false,
  },
  businessChangeCase: {
    changedFields: ["shippingPrice", "grandTotal", "dueAmount"],
    isNoop: false,
    shouldRunSideEffects: true,
  },
  sourceRouting: {
    file: "app/orders/page.tsx",
    canonicalNoopGatePresent: true,
    canonicalFullSaveRoutePresent: true,
  },
};

const reportPath = fromRoot(".tmp-order-noop-save.json");
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log("Order noop-save verifier PASSED.");
console.log(`Report: ${reportPath}`);
