import type { Order, PaymentAgent } from "@/lib/types";
import { isPaymentAgentActive } from "@/lib/orderDisplay";
import { clearOrderPaymentAgentOwnershipCluster } from "@/services/orders/saveOrderCanonical";

const trimValue = (value?: string | null) => (value || "").trim();

const PAYMENT_AGENT_CLUSTER_FIELD_LABELS = [
  { key: "paymentAgentId", label: "paymentAgentId" },
  { key: "paymentBy", label: "paymentBy" },
  { key: "paymentByName", label: "paymentByName" },
  { key: "paymentAgentName", label: "paymentAgentName" },
  { key: "paymentAgentSnapshot", label: "paymentAgentSnapshot" },
  { key: "paymentAgentSplits", label: "paymentAgentSplits" },
  { key: "paymentAgentPaymentEvents", label: "paymentAgentPaymentEvents" },
  { key: "paymentAgentSettlementSnapshot", label: "paymentAgentSettlementSnapshot" },
] as const;

type InvalidReferenceState = "missing" | "inactive";

export type PaymentAgentReferenceMigrationMode = "dry-run" | "apply";

export type PaymentAgentReferenceMigrationInvalidReference = {
  source: string;
  id: string;
  state: InvalidReferenceState;
};

export type PaymentAgentReferenceMigrationPlanItem = {
  orderId: string;
  orderNumber: string;
  invalidReferences: PaymentAgentReferenceMigrationInvalidReference[];
  proposedChanges: string[];
  currentOrder: Order;
  repairedOrder: Order;
};

export type PaymentAgentReferenceMigrationSkippedReason =
  | "already_clear"
  | "valid_reference"
  | "ambiguous_legacy_reference";

export type PaymentAgentReferenceMigrationSkippedItem = {
  orderId: string;
  orderNumber: string;
  reason: PaymentAgentReferenceMigrationSkippedReason;
};

export type PaymentAgentReferenceMigrationReport = {
  mode: PaymentAgentReferenceMigrationMode;
  ordersScanned: number;
  ordersRequiringRepair: number;
  repairsApplied: number;
  unchangedOrders: number;
  targetedOrders: PaymentAgentReferenceMigrationPlanItem[];
  skippedOrders: PaymentAgentReferenceMigrationSkippedItem[];
};

type BuildPaymentAgentReferenceMigrationPlanInput = {
  orders: Order[];
  paymentAgents: PaymentAgent[];
};

type RunPaymentAgentReferenceMigrationInput = BuildPaymentAgentReferenceMigrationPlanInput & {
  mode: PaymentAgentReferenceMigrationMode;
  persistOrder?: (order: Order) => Promise<Order> | Order;
};

type ExplicitReference = {
  source: string;
  id: string;
};

const hasPaymentAgentClusterData = (order: Order) =>
  Boolean(
    trimValue(order.paymentAgentId)
    || trimValue(order.paymentBy)
    || trimValue(order.paymentByName)
    || trimValue(order.paymentAgentName)
    || trimValue(order.paymentAgentSnapshot?.id)
    || trimValue(order.paymentAgentSnapshot?.name)
    || order.paymentAgentSettlementSnapshot
    || (Array.isArray(order.paymentAgentSplits) && order.paymentAgentSplits.length > 0)
    || (Array.isArray(order.paymentAgentPaymentEvents) && order.paymentAgentPaymentEvents.length > 0),
  );

const collectExplicitReferences = (order: Order, paymentAgents: PaymentAgent[]): ExplicitReference[] => {
  const knownAgentIds = new Set(paymentAgents.map((agent) => trimValue(agent.id)).filter(Boolean));
  const references: ExplicitReference[] = [];
  const pushReference = (source: string, value?: string | null, options?: { knownOnly?: boolean }) => {
    const id = trimValue(value);
    if (!id) return;
    if (options?.knownOnly && !knownAgentIds.has(id)) return;
    references.push({ source, id });
  };

  pushReference("order.paymentAgentId", order.paymentAgentId);
  pushReference("order.paymentAgentSnapshot.id", order.paymentAgentSnapshot?.id);
  pushReference("order.paymentBy", order.paymentBy, { knownOnly: true });

  (order.paymentAgentSplits ?? []).forEach((split, index) => {
    pushReference(`order.paymentAgentSplits[${index}].paymentAgentId`, split.paymentAgentId);
    pushReference(`order.paymentAgentSplits[${index}].paymentAgentSnapshot.id`, split.paymentAgentSnapshot?.id);
    pushReference(`order.paymentAgentSplits[${index}].paymentBy`, split.paymentBy, { knownOnly: true });
  });

  (order.paymentAgentPaymentEvents ?? []).forEach((event, index) => {
    pushReference(`order.paymentAgentPaymentEvents[${index}].paymentAgentId`, event.paymentAgentId);
    pushReference(`order.paymentAgentPaymentEvents[${index}].paymentAgentSnapshot.id`, event.paymentAgentSnapshot?.id);
    pushReference(`order.paymentAgentPaymentEvents[${index}].paymentBy`, event.paymentBy, { knownOnly: true });
  });

  return Array.from(new Map(references.map((reference) => [`${reference.source}:${reference.id}`, reference])).values());
};

const collectInvalidReferences = (order: Order, paymentAgents: PaymentAgent[]) => {
  const paymentAgentsById = new Map(paymentAgents.map((agent) => [trimValue(agent.id), agent]));
  return collectExplicitReferences(order, paymentAgents).reduce<PaymentAgentReferenceMigrationInvalidReference[]>((acc, reference) => {
    const matchedAgent = paymentAgentsById.get(reference.id) ?? null;
    if (!matchedAgent) {
      acc.push({ source: reference.source, id: reference.id, state: "missing" });
      return acc;
    }
    if (!isPaymentAgentActive(matchedAgent)) {
      acc.push({ source: reference.source, id: reference.id, state: "inactive" });
    }
    return acc;
  }, []);
};

const getOrderReference = (order: Order) => trimValue(order.orderNumber) || trimValue(order.number) || trimValue(order.id) || "unknown-order";

const describeProposedChanges = (currentOrder: Order, repairedOrder: Order): string[] =>
  PAYMENT_AGENT_CLUSTER_FIELD_LABELS
    .filter(({ key }) => JSON.stringify(currentOrder[key]) !== JSON.stringify(repairedOrder[key]))
    .map(({ label }) => `Clear ${label}`);

export function buildPaymentAgentReferenceMigrationPlan(
  input: BuildPaymentAgentReferenceMigrationPlanInput,
): PaymentAgentReferenceMigrationReport {
  const targetedOrders: PaymentAgentReferenceMigrationPlanItem[] = [];
  const skippedOrders: PaymentAgentReferenceMigrationSkippedItem[] = [];

  input.orders.forEach((order) => {
    const orderId = trimValue(order.id);
    const orderNumber = getOrderReference(order);
    const invalidReferences = collectInvalidReferences(order, input.paymentAgents);

    if (invalidReferences.length > 0) {
      const repairedOrder = clearOrderPaymentAgentOwnershipCluster(order);
      targetedOrders.push({
        orderId,
        orderNumber,
        invalidReferences,
        proposedChanges: describeProposedChanges(order, repairedOrder),
        currentOrder: order,
        repairedOrder,
      });
      return;
    }

    if (!hasPaymentAgentClusterData(order)) {
      skippedOrders.push({ orderId, orderNumber, reason: "already_clear" });
      return;
    }

    const explicitReferences = collectExplicitReferences(order, input.paymentAgents);
    if (explicitReferences.length === 0) {
      skippedOrders.push({ orderId, orderNumber, reason: "ambiguous_legacy_reference" });
      return;
    }

    skippedOrders.push({ orderId, orderNumber, reason: "valid_reference" });
  });

  return {
    mode: "dry-run",
    ordersScanned: input.orders.length,
    ordersRequiringRepair: targetedOrders.length,
    repairsApplied: 0,
    unchangedOrders: input.orders.length - targetedOrders.length,
    targetedOrders,
    skippedOrders,
  };
}

export async function runPaymentAgentReferenceMigration(
  input: RunPaymentAgentReferenceMigrationInput,
): Promise<PaymentAgentReferenceMigrationReport> {
  const plan = buildPaymentAgentReferenceMigrationPlan({
    orders: input.orders,
    paymentAgents: input.paymentAgents,
  });

  if (input.mode === "dry-run") {
    return {
      ...plan,
      mode: "dry-run",
      repairsApplied: 0,
    };
  }

  if (!input.persistOrder) {
    throw new Error("persistOrder is required when running payment-agent reference migration in apply mode.");
  }

  for (const item of plan.targetedOrders) {
    await Promise.resolve(input.persistOrder(item.repairedOrder));
  }

  return {
    ...plan,
    mode: "apply",
    repairsApplied: plan.targetedOrders.length,
  };
}

const formatInvalidReferences = (item: PaymentAgentReferenceMigrationPlanItem) =>
  item.invalidReferences
    .map((reference) => `  - ${reference.source}: ${reference.id} (${reference.state})`)
    .join("\n");

const formatProposedChanges = (item: PaymentAgentReferenceMigrationPlanItem) =>
  item.proposedChanges
    .map((change) => `  - ${change}`)
    .join("\n");

const formatSkippedReason = (reason: PaymentAgentReferenceMigrationSkippedReason) => {
  switch (reason) {
    case "already_clear":
      return "Already clear";
    case "valid_reference":
      return "Valid reference";
    case "ambiguous_legacy_reference":
      return "Ambiguous legacy reference";
    default:
      return reason;
  }
};

export function renderPaymentAgentReferenceMigrationReport(
  report: PaymentAgentReferenceMigrationReport,
): string {
  const targetedSections = report.targetedOrders.length === 0
    ? "- None"
    : report.targetedOrders.map((item) => [
        `- ${item.orderNumber} (${item.orderId})`,
        "  Invalid references:",
        formatInvalidReferences(item) || "  - None",
        "  Proposed changes:",
        formatProposedChanges(item) || "  - None",
      ].join("\n")).join("\n");

  const skippedSections = report.skippedOrders.length === 0
    ? "- None"
    : report.skippedOrders
      .map((item) => `- ${item.orderNumber} (${item.orderId}): ${formatSkippedReason(item.reason)}`)
      .join("\n");

  return [
    "# Migration Report",
    "",
    `Mode: ${report.mode}`,
    "",
    "## Orders scanned",
    "",
    `- ${report.ordersScanned}`,
    "",
    "## Orders requiring repair",
    "",
    `- ${report.ordersRequiringRepair}`,
    "",
    "## Proposed changes",
    "",
    targetedSections,
    "",
    "## Skipped orders",
    "",
    skippedSections,
    "",
    "## Repair summary",
    "",
    `- Repairs applied: ${report.repairsApplied}`,
    `- Orders unchanged: ${report.unchangedOrders}`,
  ].join("\n");
}
