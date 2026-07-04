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

const jiti = require("jiti")(path.join(root, "scripts", "verify-payment-agent-model-consistency.cjs"));
const fromRoot = (relativePath) => path.join(root, relativePath);

const { getPaymentAgentModel } = jiti(fromRoot("services/models/paymentAgentModel.ts"));
const { getPaymentAgentLedgerModel } = jiti(fromRoot("services/models/paymentAgentLedgerTruthModel.ts"));
const { buildPaymentAgentAccountingSummary } = jiti(fromRoot("services/settlement/paymentAgentAccounting.ts"));

const clampMoney = (value) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);

const customers = [
  { id: "cus-1", name: "Alpha Textiles", createdAt: "2026-07-04T08:00:00.000Z", updatedAt: "2026-07-04T08:00:00.000Z" },
  { id: "cus-2", name: "Beta Fabrics", createdAt: "2026-07-04T08:00:00.000Z", updatedAt: "2026-07-04T08:00:00.000Z" },
  { id: "cus-3", name: "Gamma Stores", createdAt: "2026-07-04T08:00:00.000Z", updatedAt: "2026-07-04T08:00:00.000Z" },
];

const agents = [
  {
    id: "pa-knit",
    name: "KNITTING ITEM BOSS",
    agentCode: "KIB-1",
    status: "active",
    openingCreditBalance: 10000,
    creditBalance: 29588,
    totalOrdersPaid: 7,
    totalPaidAmount: 19588,
    totalOrderAmount: 88888,
    currentDuePayable: 4444,
    totalUsedAmount: 9999,
    createdAt: "2026-07-01T08:00:00.000Z",
    updatedAt: "2026-07-04T08:00:00.000Z",
  },
  {
    id: "pa-sil",
    name: "Silicone",
    agentCode: "SIL-1",
    status: "active",
    openingCreditBalance: 2000,
    creditBalance: 9999,
    totalOrdersPaid: 4,
    totalPaidAmount: 7654,
    totalOrderAmount: 99999,
    currentDuePayable: 1111,
    totalUsedAmount: 4567,
    createdAt: "2026-07-01T08:00:00.000Z",
    updatedAt: "2026-07-04T08:00:00.000Z",
  },
  {
    id: "pa-dia",
    name: "DIAMOND",
    agentCode: "DIA-1",
    status: "active",
    openingCreditBalance: 3000,
    creditBalance: 7777,
    totalOrdersPaid: 9,
    totalPaidAmount: 8888,
    totalOrderAmount: 55555,
    currentDuePayable: 2222,
    totalUsedAmount: 6666,
    createdAt: "2026-07-01T08:00:00.000Z",
    updatedAt: "2026-07-04T08:00:00.000Z",
  },
];

const makeLine = (id, customerId, customerName, marka, qty, rate) => ({
  id,
  customerId,
  customerName,
  marka,
  detail1: marka,
  detail2: "",
  detail3: "",
  totalCtns: qty,
  pcsPerCtn: 1,
  rmbPerPcs: rate,
});

const makeSplit = (id, agentId, agentName, orderPortionTotal, creditUsed, remainingPayable, createdAt) => ({
  id,
  paymentAgentId: agentId,
  paymentBy: agentId,
  paymentAgentName: agentName,
  paymentAgentSnapshot: { id: agentId, name: agentName, code: "" },
  assignedAmount: orderPortionTotal,
  paidNow: creditUsed,
  settlementSnapshot: {
    orderPortionTotal,
    existingCredit: orderPortionTotal,
    creditUsed,
    payableAfterCredit: remainingPayable,
    remainingPayable,
    newCreditCreated: 0,
    resultingCreditBalance: Math.max(0, orderPortionTotal - creditUsed),
    paidNow: 0,
    status: remainingPayable > 0 ? "partial" : "paid",
    createdAt,
    updatedAt: createdAt,
  },
  createdAt,
  updatedAt: createdAt,
});

const orders = [
  {
    id: "ord-knit-1",
    number: "K-1001",
    orderNumber: "K-1001",
    status: "saved",
    date: "2026-07-02",
    loadingDate: "2026-07-06",
    paymentAgentId: "pa-knit",
    paymentBy: "pa-knit",
    paymentByName: "KNITTING ITEM BOSS",
    paymentAgentName: "KNITTING ITEM BOSS",
    paymentAgentSnapshot: { id: "pa-knit", name: "KNITTING ITEM BOSS", code: "KIB-1" },
    paymentAgentSplits: [makeSplit("split-knit-1", "pa-knit", "KNITTING ITEM BOSS", 9000, 2037, 1000, "2026-07-02T10:00:00.000Z")],
    paymentAgentPaymentEvents: [],
    paymentAgentSettlementSnapshot: {
      orderTotal: 9000,
      existingCredit: 9000,
      creditUsed: 2037,
      payableAfterCredit: 1000,
      remainingPayable: 1000,
      newCreditCreated: 0,
      resultingCreditBalance: 12963,
      paidNow: 0,
      status: "partial",
      paymentAgentId: "pa-knit",
      paymentAgentName: "KNITTING ITEM BOSS",
      createdAt: "2026-07-02T10:00:00.000Z",
      updatedAt: "2026-07-02T10:00:00.000Z",
    },
    lines: [makeLine("line-knit-1", "cus-1", "Alpha Textiles", "KNIT-ONE", 10, 900)],
    createdAt: "2026-07-02T09:00:00.000Z",
    updatedAt: "2026-07-02T10:00:00.000Z",
  },
  {
    id: "ord-sil-1",
    number: "S-1001",
    orderNumber: "S-1001",
    status: "saved",
    date: "2026-07-03",
    loadingDate: "2026-07-07",
    paymentAgentId: "pa-sil",
    paymentBy: "pa-sil",
    paymentByName: "Silicone",
    paymentAgentName: "Silicone",
    paymentAgentSnapshot: { id: "pa-sil", name: "Silicone", code: "SIL-1" },
    paymentAgentSplits: [makeSplit("split-sil-1", "pa-sil", "Silicone", 3500, 1250, 0, "2026-07-03T10:00:00.000Z")],
    paymentAgentPaymentEvents: [],
    paymentAgentSettlementSnapshot: {
      orderTotal: 3500,
      existingCredit: 3500,
      creditUsed: 1250,
      payableAfterCredit: 0,
      remainingPayable: 0,
      newCreditCreated: 0,
      resultingCreditBalance: 2750,
      paidNow: 0,
      status: "paid",
      paymentAgentId: "pa-sil",
      paymentAgentName: "Silicone",
      createdAt: "2026-07-03T10:00:00.000Z",
      updatedAt: "2026-07-03T10:00:00.000Z",
    },
    lines: [
      makeLine("line-sil-1", "cus-2", "Beta Fabrics", "SIL-A", 5, 350),
      makeLine("line-sil-2", "cus-2", "Beta Fabrics", "SIL-B", 5, 350),
    ],
    createdAt: "2026-07-03T09:00:00.000Z",
    updatedAt: "2026-07-03T10:00:00.000Z",
  },
  {
    id: "ord-dia-1",
    number: "D-1001",
    orderNumber: "D-1001",
    status: "saved",
    date: "2026-07-04",
    loadingDate: "2026-07-08",
    paymentAgentId: "pa-dia",
    paymentBy: "pa-dia",
    paymentByName: "DIAMOND",
    paymentAgentName: "DIAMOND",
    paymentAgentSnapshot: { id: "pa-dia", name: "DIAMOND", code: "DIA-1" },
    paymentAgentSplits: [makeSplit("split-dia-1", "pa-dia", "DIAMOND", 4200, 1800, 300, "2026-07-04T10:00:00.000Z")],
    paymentAgentPaymentEvents: [],
    paymentAgentSettlementSnapshot: {
      orderTotal: 4200,
      existingCredit: 4200,
      creditUsed: 1800,
      payableAfterCredit: 300,
      remainingPayable: 300,
      newCreditCreated: 0,
      resultingCreditBalance: 3200,
      paidNow: 0,
      status: "partial",
      paymentAgentId: "pa-dia",
      paymentAgentName: "DIAMOND",
      createdAt: "2026-07-04T10:00:00.000Z",
      updatedAt: "2026-07-04T10:00:00.000Z",
    },
    lines: [makeLine("line-dia-1", "cus-3", "Gamma Stores", "DIA-A", 6, 700)],
    createdAt: "2026-07-04T09:00:00.000Z",
    updatedAt: "2026-07-04T10:00:00.000Z",
  },
];

const ledgerEntries = [
  {
    id: "pay-knit-1",
    agentId: "pa-knit",
    type: "agent_payment",
    amount: 5000,
    active: true,
    isReversed: false,
    paymentDate: "2026-07-02",
    paymentMethod: "Cash",
    note: "Manual advance",
    createdAt: "2026-07-02T08:00:00.000Z",
    updatedAt: "2026-07-02T08:00:00.000Z",
  },
  {
    id: "settle-knit-1",
    agentId: "pa-knit",
    type: "order_settlement",
    settlementEntryKey: "ord-knit-1:split-knit-1",
    sourceOrderId: "ord-knit-1",
    sourceOrderNumber: "K-1001",
    sourcePaymentAgentSplitId: "split-knit-1",
    amount: 9000,
    creditUsed: 2037,
    payableAfterCredit: 1000,
    remainingPayable: 1000,
    paidNow: 0,
    newCreditCreated: 0,
    resultingCreditBalance: 12963,
    active: true,
    isReversed: false,
    createdAt: "2026-07-02T10:00:00.000Z",
    updatedAt: "2026-07-02T10:00:00.000Z",
  },
  {
    id: "pay-sil-1",
    agentId: "pa-sil",
    type: "agent_payment",
    amount: 2000,
    active: true,
    isReversed: false,
    paymentDate: "2026-07-03",
    paymentMethod: "Bank",
    note: "Silicone advance",
    createdAt: "2026-07-03T08:00:00.000Z",
    updatedAt: "2026-07-03T08:00:00.000Z",
  },
  {
    id: "settle-sil-1",
    agentId: "pa-sil",
    type: "order_settlement",
    settlementEntryKey: "ord-sil-1:split-sil-1",
    sourceOrderId: "ord-sil-1",
    sourceOrderNumber: "S-1001",
    sourcePaymentAgentSplitId: "split-sil-1",
    amount: 3500,
    creditUsed: 1250,
    payableAfterCredit: 0,
    remainingPayable: 0,
    paidNow: 0,
    newCreditCreated: 0,
    resultingCreditBalance: 2750,
    active: true,
    isReversed: false,
    createdAt: "2026-07-03T10:00:00.000Z",
    updatedAt: "2026-07-03T10:00:00.000Z",
  },
  {
    id: "pay-dia-1",
    agentId: "pa-dia",
    type: "agent_payment",
    amount: 2000,
    active: true,
    isReversed: false,
    paymentDate: "2026-07-04",
    paymentMethod: "Cash",
    note: "Diamond advance",
    createdAt: "2026-07-04T08:00:00.000Z",
    updatedAt: "2026-07-04T08:00:00.000Z",
  },
  {
    id: "settle-dia-1",
    agentId: "pa-dia",
    type: "order_settlement",
    settlementEntryKey: "ord-dia-1:split-dia-1",
    sourceOrderId: "ord-dia-1",
    sourceOrderNumber: "D-1001",
    sourcePaymentAgentSplitId: "split-dia-1",
    amount: 4200,
    creditUsed: 1800,
    payableAfterCredit: 300,
    remainingPayable: 300,
    paidNow: 0,
    newCreditCreated: 0,
    resultingCreditBalance: 3200,
    active: true,
    isReversed: false,
    createdAt: "2026-07-04T10:00:00.000Z",
    updatedAt: "2026-07-04T10:00:00.000Z",
  },
];

const models = agents.map((agent) => {
  const summary = buildPaymentAgentAccountingSummary(agent, orders, ledgerEntries, customers);
  const paymentAgentModel = getPaymentAgentModel(agent, orders, ledgerEntries, customers);
  const ledgerModel = getPaymentAgentLedgerModel(paymentAgentModel, ledgerEntries, orders, customers);
  return { agent, summary, paymentAgentModel, ledgerModel };
});

const byName = Object.fromEntries(models.map((entry) => [entry.agent.name, entry]));

for (const { agent, summary, paymentAgentModel, ledgerModel } of models) {
  assert.strictEqual(paymentAgentModel.totalOrders, summary.totalOrders, `${agent.name}: totalOrders must come from summary truth.`);
  assert.strictEqual(paymentAgentModel.totalAdvanced, summary.totalAdvanced, `${agent.name}: totalAdvanced must come from summary truth.`);
  assert.strictEqual(paymentAgentModel.totalUsed, summary.totalUsed, `${agent.name}: totalUsed must come from summary truth.`);
  assert.strictEqual(paymentAgentModel.duePending, summary.duePending, `${agent.name}: duePending must come from summary truth.`);
  assert.strictEqual(paymentAgentModel.creditLeft, summary.creditLeft, `${agent.name}: creditLeft must come from summary truth.`);
  assert.strictEqual(paymentAgentModel.paymentsMade, summary.paymentsMade, `${agent.name}: paymentsMade must come from summary truth.`);
  assert.strictEqual(paymentAgentModel.totalOrderAmount, summary.totalOrderAmount, `${agent.name}: totalOrderAmount must come from summary truth.`);

  const creditActivityTotal = ledgerModel.transactionRows.reduce((sum, row) => sum + clampMoney(row.amount), 0);
  const advancePaymentsTotal = ledgerModel.paymentRows.reduce((sum, row) => sum + clampMoney(row.amount), 0);
  const distinctOrderCount = new Set(ledgerModel.orderRows.map((row) => row.orderNumber)).size;

  assert.strictEqual(ledgerModel.kpis.netCreditUsed, creditActivityTotal, `${agent.name}: KPI Net Credit Used must equal Credit Activity total.`);
  assert.strictEqual(ledgerModel.kpis.availableCredit, paymentAgentModel.creditLeft, `${agent.name}: KPI Available Credit must equal model remaining credit.`);
  assert.strictEqual(ledgerModel.kpis.advancePayments, advancePaymentsTotal, `${agent.name}: Advance Payments must equal opening/manual payment rows.`);
  assert.strictEqual(ledgerModel.kpis.totalOrders, distinctOrderCount, `${agent.name}: Total Orders must match distinct order rows.`);
  assert.strictEqual(ledgerModel.kpis.totalOrders, paymentAgentModel.totalOrders, `${agent.name}: modal and table Total Orders must agree.`);
  assert.strictEqual(ledgerModel.kpis.availableCredit, paymentAgentModel.creditLeft, `${agent.name}: modal and table Available Credit must agree.`);
}

assert.strictEqual(byName["KNITTING ITEM BOSS"].paymentAgentModel.creditLeft, 12963, "KNITTING ITEM BOSS should render 12963 from model truth.");
assert.notStrictEqual(byName["KNITTING ITEM BOSS"].paymentAgentModel.creditLeft, 29588, "KNITTING ITEM BOSS must not fall back to stale cache 29588.");

assert.strictEqual(
  byName["Silicone"].ledgerModel.kpis.availableCredit,
  byName["Silicone"].paymentAgentModel.creditLeft,
  "Silicone modal and table credit must agree.",
);
assert.strictEqual(
  byName["DIAMOND"].ledgerModel.kpis.availableCredit,
  byName["DIAMOND"].paymentAgentModel.creditLeft,
  "DIAMOND modal and table credit must agree.",
);

const report = Object.fromEntries(
  models.map(({ agent, summary, paymentAgentModel, ledgerModel }) => [
    agent.name,
    {
      cacheCreditBalance: clampMoney(agent.creditBalance),
      derivedCreditLeft: paymentAgentModel.creditLeft,
      derivedTotalUsed: paymentAgentModel.totalUsed,
      derivedDuePending: paymentAgentModel.duePending,
      creditActivityTotal: ledgerModel.transactionRows.reduce((sum, row) => sum + clampMoney(row.amount), 0),
      advancePaymentsTotal: ledgerModel.paymentRows.reduce((sum, row) => sum + clampMoney(row.amount), 0),
      totalOrders: paymentAgentModel.totalOrders,
      summaryCreditLeft: summary.creditLeft,
    },
  ]),
);

const reportPath = fromRoot(".tmp-payment-agent-model-consistency.json");
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log("Payment-agent model consistency verifier PASSED.");
console.log(`Report: ${reportPath}`);
