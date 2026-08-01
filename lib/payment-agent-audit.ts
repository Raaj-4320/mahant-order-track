import "server-only";
import { getMongoDb } from "@/lib/mongodb";
import {
  calculatePaymentGroupTotal,
  validateCanonicalPaymentGroups,
  type CanonicalPaymentOrder,
  type PaymentAgentPaymentGroup,
} from "@/lib/payment-domain";

type RawRecord = Record<string, unknown>;

export type PaymentAgentAuditIssue = {
  severity: "info" | "warning";
  message: string;
};

export type PaymentAgentAuditRow = {
  orderId: string;
  orderNumber: string;
  sourcePath: string;
  allocationId: string;
  source: string;
  classification: "order_payment" | "direct_payment" | "empty";
  assignedAmount: number;
  paidNow: number;
  creditUsed: number;
  existingCredit: number;
  payableAfterCredit: number;
  remainingPayable: number;
  resultingCreditBalance: number;
  eventCount: number;
  eventSum: number;
  paymentAgentName: string;
  issues: PaymentAgentAuditIssue[];
  repairable: boolean;
};

export type PaymentAgentAuditReport = {
  agent: {
    agentId: string;
    agentCode: string;
    agentName: string;
  };
  summary: {
    orderCount: number;
    allocationCount: number;
    paymentRecordCount: number;
    advancePayments: number;
    creditActivityTotal: number;
    netCreditUsed: number;
    directAllocationTotal: number;
    duePending: number;
    mismatchAmount: number;
    liveSplitAllocationCount: number;
    importedLikeAllocationCount: number;
    repairableAllocationCount: number;
  };
  verdicts: string[];
  rows: PaymentAgentAuditRow[];
};

export type PaymentAgentAuditRepairResult = {
  ok: boolean;
  updatedOrders: number;
  updatedAllocations: number;
  report: PaymentAgentAuditReport;
};

const textValue = (value: unknown) => (value == null ? "" : String(value));
const numberValue = (value: unknown) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
};

const isFundingPaymentRecord = (payment: RawRecord) => {
  const type = textValue(payment.payment_record_type).trim();
  return type === "opening_balance" || type === "manual_payment" || type === "firebase_historical_import";
};

async function loadAgentAuditContext(agentId: string) {
  const db = await getMongoDb();
  const agent = await db.collection<RawRecord>("payment_agents").findOne(
    { agent_id: agentId },
    { projection: { _id: 0, agent_id: 1, agent_code: 1, agent_name: 1 } },
  );
  if (!agent) {
    throw new Error(`Payment agent ${agentId} was not found.`);
  }
  const [orders, paymentRecords, allAgents] = await Promise.all([
    db.collection<RawRecord>("orders").find(
      { "payment_agent_payment_groups_json.payment_agent_id": agentId },
      { projection: { _id: 0, order_id: 1, order_number: 1, source_path: 1, payment_agent_payment_groups_json: 1 } },
    ).toArray(),
    db.collection<RawRecord>("payment_agent_payments").find(
      { agent_id: agentId },
      { projection: { _id: 0, amount: 1, payment_record_type: 1 } },
    ).toArray(),
    db.collection<RawRecord>("payment_agents").find({}, { projection: { _id: 0, agent_id: 1 } }).toArray(),
  ]);
  return { agent, orders, paymentRecords, knownAgentIds: new Set(allAgents.map((entry) => textValue(entry.agent_id).trim()).filter(Boolean)) };
}

export async function getPaymentAgentAudit(agentId: string): Promise<PaymentAgentAuditReport> {
  const { agent, orders, paymentRecords, knownAgentIds } = await loadAgentAuditContext(agentId);
  const rows = orders.flatMap((order) => {
    const groups = Array.isArray(order.payment_agent_payment_groups_json)
      ? order.payment_agent_payment_groups_json as PaymentAgentPaymentGroup[]
      : [];
    const orderIssues: PaymentAgentAuditIssue[] = [];
    try {
      validateCanonicalPaymentGroups(order as CanonicalPaymentOrder, knownAgentIds, { requireKnownAgents: true });
    } catch (error) {
      orderIssues.push({ severity: "warning", message: error instanceof Error ? error.message : "Invalid payment group." });
    }
    return groups
      .filter((group) => group.payment_agent_id === agentId)
      .flatMap((group) => group.payment_events.map((event) => ({
        orderId: textValue(order.order_id),
        orderNumber: textValue(order.order_number),
        sourcePath: textValue(order.source_path),
        allocationId: group.payment_group_id,
        source: event.source,
        classification: "order_payment" as const,
        assignedAmount: event.amount,
        paidNow: event.amount,
        creditUsed: event.amount,
        existingCredit: 0,
        payableAfterCredit: 0,
        remainingPayable: 0,
        resultingCreditBalance: 0,
        eventCount: group.payment_events.length,
        eventSum: calculatePaymentGroupTotal(group),
        paymentAgentName: textValue(agent.agent_name),
        issues: orderIssues,
        repairable: false,
      })));
  });

  const advancePayments = paymentRecords.reduce((sum, payment) => isFundingPaymentRecord(payment) ? sum + numberValue(payment.amount) : sum, 0);
  const orderPayments = rows.reduce((sum, row) => sum + row.paidNow, 0);
  const invalidRows = rows.filter((row) => row.issues.some((issue) => issue.severity === "warning")).length;

  return {
    agent: {
      agentId,
      agentCode: textValue(agent.agent_code),
      agentName: textValue(agent.agent_name),
    },
    summary: {
      orderCount: new Set(rows.map((row) => row.orderId)).size,
      allocationCount: rows.length,
      paymentRecordCount: paymentRecords.length,
      advancePayments,
      creditActivityTotal: orderPayments,
      netCreditUsed: orderPayments,
      directAllocationTotal: orderPayments,
      duePending: 0,
      mismatchAmount: 0,
      liveSplitAllocationCount: rows.length,
      importedLikeAllocationCount: rows.filter((row) => row.source === "firebase_historical_import").length,
      repairableAllocationCount: 0,
    },
    verdicts: invalidRows > 0
      ? [`${invalidRows} canonical payment event row(s) have integrity warnings. Repair must be done through migration or correction operations.`]
      : ["Canonical payment events are internally consistent for this payment agent."],
    rows,
  };
}

export async function repairPaymentAgentAudit(agentId: string): Promise<PaymentAgentAuditRepairResult> {
  return {
    ok: false,
    updatedOrders: 0,
    updatedAllocations: 0,
    report: await getPaymentAgentAudit(agentId),
  };
}
