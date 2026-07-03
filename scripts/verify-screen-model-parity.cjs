const fs = require("fs");
const path = require("path");
const Module = require("module");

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

const jiti = require("jiti")(path.join(root, "scripts", "verify-screen-model-parity.cjs"));

const fromRoot = (relativePath) => path.join(root, relativePath);

const { getPaymentAgentsService } = jiti(fromRoot("services/paymentAgentsService.ts"));
const { getOrdersService } = jiti(fromRoot("services/ordersService.ts"));
const { getCustomersService } = jiti(fromRoot("services/customersService.ts"));
const { getPaymentAgentDirectFinance } = jiti(fromRoot("services/paymentAgentFinance.ts"));
const {
  buildPaymentAgentAccountingSummary,
} = jiti(fromRoot("services/settlement/paymentAgentAccounting.ts"));
const { getPaymentAgentModel } = jiti(fromRoot("services/models/paymentAgentModel.ts"));
const { getOrderModel } = jiti(fromRoot("services/models/orderModel.ts"));
const { getOrderPaymentAgentDisplay } = jiti(fromRoot("lib/orderDisplay.ts"));
const {
  getOrderPaymentAgentSplits,
  getOrderPaymentAgentPaymentEvents,
} = jiti(fromRoot("services/settlement/paymentAgentSplits.ts"));
const { getPaymentAgentDirectOrderFacts } = jiti(fromRoot("services/paymentAgentDirectFinanceSync.ts"));
const { orderTotal } = jiti(fromRoot("lib/types.ts"));

const clampMoney = (value) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);
const sortableTime = (value) => {
  if (!value) return 0;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
};
const entryTime = (entry) => entry.paymentDate || entry.updatedAt || entry.createdAt || "";

const stable = (value) => JSON.stringify(value, null, 2);

const getOrderCustomerSummary = (order, customers) => {
  const { getLineCustomerDisplay } = jiti(fromRoot("services/customers/customerResolution.ts"));
  const names = Array.from(new Set((order.lines || []).map((line) => getLineCustomerDisplay(line, customers)).filter(Boolean)));
  return names.join(", ") || "-";
};

const computeOldPaymentAgentTableRow = (agent, orders, entries, customers) => {
  const summary = buildPaymentAgentAccountingSummary(agent, orders, entries, customers);
  const finance = getPaymentAgentDirectFinance(agent);
  return {
    agentId: agent.id,
    availableCredit: finance.creditLeft,
    usedCredit: finance.totalUsed,
    due: finance.duePending,
    ordersCount: finance.totalOrders,
    advancePayments: finance.totalAdvanced,
    paymentsMade: finance.totalAdvanced,
    totalOrderAmount: Math.max(0, Number(agent.totalOrderAmount) || 0),
    paymentApplied: summary.paymentApplied,
  };
};

const computeNewPaymentAgentTableRow = (agent, orders, entries, customers) => {
  const model = getPaymentAgentModel(agent, orders, entries, customers);
  return {
    agentId: agent.id,
    availableCredit: model.creditLeft,
    usedCredit: model.totalUsed,
    due: model.duePending,
    ordersCount: model.totalOrders,
    advancePayments: model.totalAdvanced,
    paymentsMade: model.paymentsMade,
    totalOrderAmount: model.totalOrderAmount,
    paymentApplied: model.paymentApplied,
  };
};

const buildModalRows = ({ agent, creditLeftFallback, entries, orders, customers }) => {
  const directOrderFacts = getPaymentAgentDirectOrderFacts(agent, orders);

  const transactionRows = (() => {
    const usageRows = directOrderFacts
      .filter((fact) => fact.usedAmount > 0)
      .map((fact) => ({
        id: `${fact.order.id}:${fact.split.id}`,
        date:
          fact.split.settlementSnapshot?.updatedAt
          || fact.split.settlementSnapshot?.createdAt
          || fact.split.updatedAt
          || fact.split.createdAt
          || fact.order.updatedAt
          || fact.order.createdAt
          || fact.order.date
          || "",
        orderNumber: fact.order.number || fact.order.orderNumber || "-",
        customer: getOrderCustomerSummary(fact.order, customers),
        amount: clampMoney(fact.usedAmount),
        runningCreditLeft: 0,
      }));

    const datedEvents = [
      ...(clampMoney(agent.openingCreditBalance) > 0
        ? [{
            id: `opening-${agent.id}`,
            date: agent.createdAt || agent.updatedAt || "",
            delta: clampMoney(agent.openingCreditBalance),
            usageRowId: "",
          }]
        : []),
      ...entries
        .filter((entry) => entry.agentId === agent.id && entry.type === "agent_payment" && entry.active !== false && entry.isReversed !== true)
        .map((entry) => ({
          id: `payment-${entry.id}`,
          date: entryTime(entry),
          delta: clampMoney(entry.amount),
          usageRowId: "",
        })),
      ...usageRows.map((row) => ({
        id: `usage-${row.id}`,
        date: row.date,
        delta: -row.amount,
        usageRowId: row.id,
      })),
    ].sort((left, right) => sortableTime(left.date) - sortableTime(right.date) || left.id.localeCompare(right.id));

    let runningCredit = 0;
    const runningByUsageId = new Map();
    datedEvents.forEach((event) => {
      runningCredit = Math.max(0, runningCredit + event.delta);
      if (event.usageRowId) {
        runningByUsageId.set(event.usageRowId, runningCredit);
      }
    });

    return usageRows
      .map((row) => ({
        ...row,
        runningCreditLeft: runningByUsageId.get(row.id) ?? creditLeftFallback ?? 0,
      }))
      .sort((left, right) => sortableTime(right.date) - sortableTime(left.date) || right.id.localeCompare(left.id));
  })();

  const paymentRows = (() => {
    const rows = [];
    const openingAmount = clampMoney(agent.openingCreditBalance);
    if (openingAmount > 0) {
      rows.push({
        id: `opening-${agent.id}`,
        date: agent.createdAt || agent.updatedAt || "",
        amount: openingAmount,
        method: "Opening Balance",
        notes: "Opening advance balance",
        canDelete: false,
      });
    }
    entries
      .filter((entry) => entry.agentId === agent.id && entry.type === "agent_payment" && entry.active !== false && entry.isReversed !== true)
      .forEach((entry) => {
        rows.push({
          id: entry.id,
          date: entry.paymentDate || entry.createdAt || "",
          amount: clampMoney(entry.amount),
          method: entry.paymentMethod?.trim() || "Manual Payment",
          notes: entry.note?.trim() || "-",
          canDelete: true,
        });
      });
    return rows.sort((left, right) => sortableTime(right.date) - sortableTime(left.date) || right.id.localeCompare(left.id));
  })();

  const orderRows = directOrderFacts
    .flatMap((fact) => {
      const orderNumber = fact.order.number || fact.order.orderNumber || "-";
      const orderDate = fact.order.date || fact.order.createdAt || fact.order.updatedAt || "";
      const customer = getOrderCustomerSummary(fact.order, customers);
      const lineCount = Math.max(1, fact.order.lines?.length || 0);
      const perLineAmount = lineCount > 0 ? clampMoney(fact.orderPortionAmount) / lineCount : clampMoney(fact.orderPortionAmount);

      return (fact.order.lines?.length ? fact.order.lines : [null]).map((line, index) => ({
        id: `${fact.order.id}-${line?.id || index}`,
        date: orderDate,
        orderNumber,
        customer,
        lineLabel:
          line
            ? [line.marka, line.detail1 || line.details, line.detail2, line.detail3].filter(Boolean).join(" · ") || `Line ${index + 1}`
            : `Line ${index + 1}`,
        amount: perLineAmount,
      }));
    })
    .sort((left, right) => {
      const dateDiff = sortableTime(right.date) - sortableTime(left.date);
      if (dateDiff !== 0) return dateDiff;
      const orderDiff = right.orderNumber.localeCompare(left.orderNumber, undefined, { numeric: true, sensitivity: "base" });
      if (orderDiff !== 0) return orderDiff;
      return left.id.localeCompare(right.id);
    });

  const paymentEventRows = orders
    .filter((order) => order.status === "saved")
    .flatMap((order) =>
      getOrderPaymentAgentPaymentEvents(order)
        .filter((event) => {
          const eventAgentId = event.paymentAgentId?.trim() || event.paymentBy?.trim() || event.paymentAgentSnapshot?.id?.trim() || "";
          return eventAgentId === agent.id;
        })
        .map((event) => ({
          id: `${order.id}-${event.id}`,
          date: event.updatedAt || event.createdAt || order.updatedAt || order.createdAt || order.date || "",
          orderNumber: order.number || order.orderNumber || "-",
          customer: getOrderCustomerSummary(order, customers),
          amount: clampMoney(event.amount),
          note: event.note?.trim() || "-",
        })),
    )
    .sort((left, right) => sortableTime(right.date) - sortableTime(left.date) || right.id.localeCompare(left.id));

  return {
    transactionRows,
    paymentRows,
    orderRows,
    paymentEventRows,
    creditActivityTotal: transactionRows.reduce((sum, row) => sum + clampMoney(row.amount), 0),
    advancePaymentsTotal: paymentRows.reduce((sum, row) => sum + clampMoney(row.amount), 0),
  };
};

const computeOldPaymentAgentModal = (agent, orders, entries, customers) => {
  const finance = getPaymentAgentDirectFinance(agent);
  return {
    kpis: {
      availableCredit: finance.creditLeft,
      usedCredit: finance.totalUsed,
      due: finance.duePending,
      ordersCount: finance.totalOrders,
      advancePayments: finance.totalAdvanced,
    },
    ...buildModalRows({
      agent,
      creditLeftFallback: finance.creditLeft,
      entries,
      orders,
      customers,
    }),
  };
};

const computeNewPaymentAgentModal = (agent, orders, entries, customers) => {
  const model = getPaymentAgentModel(agent, orders, entries, customers);
  return {
    kpis: {
      availableCredit: model.creditLeft,
      usedCredit: model.totalUsed,
      due: model.duePending,
      ordersCount: model.totalOrders,
      advancePayments: model.totalAdvanced,
    },
    ...buildModalRows({
      agent: model.agent,
      creditLeftFallback: model.creditLeft,
      entries,
      orders,
      customers,
    }),
  };
};

const computeOldOrderView = (order, paymentAgents) => {
  const splits = getOrderPaymentAgentSplits(order);
  const splitSummaries = splits
    .map((split, index) => {
      const agent =
        paymentAgents.find((candidate) => candidate.id === split.paymentAgentId)
        || paymentAgents.find((candidate) => candidate.id === split.paymentBy)
        || null;
      const paidNow = Number(split.paidNow) || 0;
      const existingCredit = agent ? getPaymentAgentDirectFinance(agent).creditLeft : 0;
      const creditUsed = Math.min(paidNow, existingCredit);
      const payable = Math.max(0, paidNow - creditUsed);
      const label =
        split.paymentAgentSnapshot?.name?.trim()
        || split.paymentAgentName?.trim()
        || split.paymentBy?.trim()
        || (index === 0 ? "Primary payment agent" : `Payment agent ${index + 1}`);

      return {
        id: split.id,
        label,
        paidAmount: paidNow,
        existingCredit,
        creditUsed,
        payable,
        creditLeft: Math.max(0, existingCredit - creditUsed),
      };
    })
    .filter((entry) => entry.label || entry.paidAmount > 0 || entry.creditUsed > 0 || entry.creditLeft > 0);

  const settlementSummary = splits.reduce(
    (acc, split) => {
      const agent =
        paymentAgents.find((candidate) => candidate.id === split.paymentAgentId)
        || paymentAgents.find((candidate) => candidate.id === split.paymentBy)
        || null;
      const availableCredit = agent ? getPaymentAgentDirectFinance(agent).creditLeft : 0;
      const enteredAmount = Number(split.paidNow) || 0;
      const usedAmount = Math.min(enteredAmount, availableCredit);
      const payableAmount = Math.max(0, enteredAmount - usedAmount);
      acc.agentCredit += availableCredit;
      acc.creditUsed += usedAmount;
      acc.pendingDue += payableAmount;
      acc.creditLeft += Math.max(0, availableCredit - usedAmount);
      return acc;
    },
    { agentCredit: 0, orderTotal: orderTotal(order), creditUsed: 0, pendingDue: 0, creditLeft: 0 },
  );

  return {
    orderId: order.id,
    paymentAgentDisplay: getOrderPaymentAgentDisplay(order, paymentAgents),
    splitSummaries,
    settlementSummary,
    loadingDate: order.loadingDate || "",
    status: order.status,
    paymentEvents: getOrderPaymentAgentPaymentEvents(order).map((event) => ({
      id: event.id,
      paymentAgentId: event.paymentAgentId || event.paymentBy || event.paymentAgentSnapshot?.id || "",
      paymentAgentName: event.paymentAgentName || event.paymentAgentSnapshot?.name || event.paymentBy || "",
      amount: clampMoney(event.amount),
      note: event.note || "",
      createdAt: event.createdAt || "",
      updatedAt: event.updatedAt || "",
      source: event.source,
    })),
  };
};

const toRenderedOrderSplitSummaries = (rows) =>
  rows.map((row) => ({
    id: row.id,
    label: row.label,
    existingCredit: row.existingCredit,
    paidAmount: row.paidAmount,
    creditUsed: row.creditUsed,
    payable: row.payable,
    creditLeft: row.creditLeft,
  }));

const computeNewOrderView = (order, paymentAgents, orders, ledgerEntries, customers) => {
  const model = getOrderModel(order, { paymentAgents, orders, ledgerEntries, customers });
  return {
    orderId: order.id,
    paymentAgentDisplay: model.paymentAgentDisplay,
    splitSummaries: model.splitSummaries,
    settlementSummary: model.settlementSummary,
    loadingDate: model.order.loadingDate || "",
    status: model.order.status,
    paymentEvents: getOrderPaymentAgentPaymentEvents(model.order).map((event) => ({
      id: event.id,
      paymentAgentId: event.paymentAgentId || event.paymentBy || event.paymentAgentSnapshot?.id || "",
      paymentAgentName: event.paymentAgentName || event.paymentAgentSnapshot?.name || event.paymentBy || "",
      amount: clampMoney(event.amount),
      note: event.note || "",
      createdAt: event.createdAt || "",
      updatedAt: event.updatedAt || "",
      source: event.source,
    })),
  };
};

const compareSection = (label, oldValue, newValue, mismatches) => {
  if (stable(oldValue) === stable(newValue)) return;
  mismatches.push({
    section: label,
    oldValue,
    newValue,
  });
};

async function main() {
  const paymentAgentsService = getPaymentAgentsService();
  const ordersService = getOrdersService();
  const customersService = getCustomersService();

  const [paymentAgents, orders, customers, ledgerEntries] = await Promise.all([
    paymentAgentsService.listPaymentAgents(),
    ordersService.listOrders(),
    customersService.listCustomers(),
    paymentAgentsService.listPaymentAgentLedger(),
  ]);

  const activeOrders = orders.filter((order) => order.status !== "archived");
  const report = {
    generatedAt: new Date().toISOString(),
    environment: {
      ordersDataSource: process.env.NEXT_PUBLIC_ORDERS_DATA_SOURCE || "unset",
      paymentAgentsDataSource: process.env.NEXT_PUBLIC_PAYMENT_AGENTS_DATA_SOURCE || "unset",
      customersDataSource: process.env.NEXT_PUBLIC_CUSTOMERS_DATA_SOURCE || "unset",
      businessId: process.env.NEXT_PUBLIC_FIREBASE_BUSINESS_ID || null,
    },
    counts: {
      paymentAgents: paymentAgents.length,
      orders: orders.length,
      activeOrders: activeOrders.length,
      customers: customers.length,
      ledgerEntries: ledgerEntries.length,
    },
    paymentAgents: [],
    orders: [],
    mismatches: [],
  };

  for (const agent of paymentAgents) {
    const oldTable = computeOldPaymentAgentTableRow(agent, activeOrders, ledgerEntries, customers);
    const newTable = computeNewPaymentAgentTableRow(agent, activeOrders, ledgerEntries, customers);
    const oldModal = computeOldPaymentAgentModal(agent, activeOrders, ledgerEntries, customers);
    const newModal = computeNewPaymentAgentModal(agent, activeOrders, ledgerEntries, customers);
    const mismatches = [];

    compareSection("payment-agent.table", oldTable, newTable, mismatches);
    compareSection("payment-agent.modal.kpis", oldModal.kpis, newModal.kpis, mismatches);
    compareSection("payment-agent.modal.credit-activity", oldModal.transactionRows, newModal.transactionRows, mismatches);
    compareSection("payment-agent.modal.advance-payments", oldModal.paymentRows, newModal.paymentRows, mismatches);
    compareSection("payment-agent.modal.orders", oldModal.orderRows, newModal.orderRows, mismatches);
    compareSection("payment-agent.modal.payment-events", oldModal.paymentEventRows, newModal.paymentEventRows, mismatches);

    report.paymentAgents.push({
      agentId: agent.id,
      agentName: agent.name,
      oldTable,
      newTable,
      oldModalSummary: {
        kpis: oldModal.kpis,
        creditActivityCount: oldModal.transactionRows.length,
        creditActivityTotal: oldModal.creditActivityTotal,
        advancePaymentsCount: oldModal.paymentRows.length,
        advancePaymentsTotal: oldModal.advancePaymentsTotal,
        orderRowsCount: oldModal.orderRows.length,
        paymentEventRowsCount: oldModal.paymentEventRows.length,
      },
      newModalSummary: {
        kpis: newModal.kpis,
        creditActivityCount: newModal.transactionRows.length,
        creditActivityTotal: newModal.creditActivityTotal,
        advancePaymentsCount: newModal.paymentRows.length,
        advancePaymentsTotal: newModal.advancePaymentsTotal,
        orderRowsCount: newModal.orderRows.length,
        paymentEventRowsCount: newModal.paymentEventRows.length,
      },
      mismatches,
    });

    if (mismatches.length > 0) {
      report.mismatches.push({
        type: "payment-agent",
        id: agent.id,
        name: agent.name,
        mismatches,
      });
    }
  }

  for (const order of activeOrders) {
    const oldView = computeOldOrderView(order, paymentAgents);
    const newView = computeNewOrderView(order, paymentAgents, activeOrders, ledgerEntries, customers);
    const mismatches = [];

    compareSection("order.payment-agent-display", oldView.paymentAgentDisplay, newView.paymentAgentDisplay, mismatches);
    compareSection("order.split-summaries", toRenderedOrderSplitSummaries(oldView.splitSummaries), toRenderedOrderSplitSummaries(newView.splitSummaries), mismatches);
    compareSection("order.settlement-summary", oldView.settlementSummary, newView.settlementSummary, mismatches);
    compareSection("order.loading-date", oldView.loadingDate, newView.loadingDate, mismatches);
    compareSection("order.status", oldView.status, newView.status, mismatches);
    compareSection("order.payment-events", oldView.paymentEvents, newView.paymentEvents, mismatches);

    report.orders.push({
      orderId: order.id,
      orderNumber: order.number || order.orderNumber,
      oldView,
      newView,
      mismatches,
    });

    if (mismatches.length > 0) {
      report.mismatches.push({
        type: "order",
        id: order.id,
        name: order.number || order.orderNumber || order.id,
        mismatches,
      });
    }
  }

  const outputPath = path.join(root, ".tmp-screen-model-parity.json");
  fs.writeFileSync(outputPath, `${stable(report)}\n`, "utf8");

  if (report.mismatches.length > 0) {
    console.error(`Screen-model parity FAILED. Mismatches: ${report.mismatches.length}`);
    console.error(`Report: ${outputPath}`);
    const first = report.mismatches[0];
    console.error(stable(first));
    process.exit(1);
  }

  console.log(`Screen-model parity PASSED.`);
  console.log(`Report: ${outputPath}`);
}

main().catch((error) => {
  console.error("Screen-model parity run failed.");
  console.error(error && error.stack ? error.stack : error);
  process.exit(1);
});
