import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const sourceFile = process.argv[2];
const outputDir = process.argv[3] || ".tmp-firebase-transform";

if (!sourceFile) {
  console.error("Usage: node scripts/firebase-transform.mjs <firebase-export.json> [output-dir]");
  process.exit(1);
}

const stableId = (prefix, ...parts) =>
  `${prefix}-${createHash("sha256").update(parts.map((part) => String(part ?? "")).join("|")).digest("hex").slice(0, 18)}`;

const numberValue = (value, label, errors) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    errors.push(`${label} must be a finite number.`);
    return 0;
  }
  return Number(numeric.toFixed(6));
};

const asArray = (value) => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return Object.values(value);
  return [];
};

const transformOrder = (order, agentIds) => {
  const errors = [];
  const orderId = String(order.order_id || order.id || stableId("ord", order.order_number)).trim();
  const orderNumber = String(order.order_number || order.orderNumber || orderId).trim();
  const grandTotal = numberValue(order.grand_total ?? order.grandTotal ?? order.total, `${orderNumber} grand_total`, errors);
  const rawPayments = asArray(order.payment_agent_payment_groups_json || order.payment_agent_allocations_json || order.payments);
  const groupsByAgent = new Map();

  for (const [index, payment] of rawPayments.entries()) {
    const agentId = String(payment.payment_agent_id || payment.agent_id || "").trim();
    if (!agentId) {
      errors.push(`${orderNumber} payment ${index + 1} is missing payment_agent_id.`);
      continue;
    }
    if (!agentIds.has(agentId)) {
      errors.push(`${orderNumber} payment ${index + 1} references unknown agent ${agentId}.`);
      continue;
    }
    const sourceEvents = asArray(payment.payment_events || payment.events);
    const amounts = sourceEvents.length > 0
      ? sourceEvents.map((event) => ({
          amount: numberValue(event.amount, `${orderNumber} ${agentId} event amount`, errors),
          occurred_at: String(event.occurred_at || event.created_at || order.order_date || new Date(0).toISOString()),
          note: String(event.note || ""),
        }))
      : [{
          amount: numberValue(payment.amount ?? payment.assigned_amount ?? payment.paid_now, `${orderNumber} ${agentId} historical amount`, errors),
          occurred_at: String(payment.occurred_at || payment.created_at || order.order_date || new Date(0).toISOString()),
          note: "Imported from a single reliable historical total.",
        }];

    if (!groupsByAgent.has(agentId)) {
      groupsByAgent.set(agentId, {
        schema_version: 1,
        payment_group_id: stableId("pag", orderId, agentId),
        payment_agent_id: agentId,
        payment_events: [],
      });
    }
    const group = groupsByAgent.get(agentId);
    for (const event of amounts) {
      if (event.amount <= 0) {
        errors.push(`${orderNumber} ${agentId} has a non-positive payment amount.`);
        continue;
      }
      const sequence = group.payment_events.length + 1;
      group.payment_events.push({
        payment_event_id: stableId("pae", orderId, agentId, sequence, event.amount, event.occurred_at),
        sequence,
        amount: event.amount,
        occurred_at: event.occurred_at,
        created_at: event.occurred_at,
        source: "firebase_historical_import",
        note: event.note,
      });
    }
  }

  const paymentGroups = Array.from(groupsByAgent.values());
  const paidAmount = Number(paymentGroups.flatMap((group) => group.payment_events).reduce((sum, event) => sum + event.amount, 0).toFixed(6));
  const dueAmount = Number((grandTotal - paidAmount).toFixed(6));
  if (paidAmount > grandTotal) errors.push(`${orderNumber} is overpaid: paid ${paidAmount}, total ${grandTotal}.`);

  return {
    ok: errors.length === 0,
    errors,
    order: {
      ...order,
      order_id: orderId,
      order_number: orderNumber,
      grand_total: grandTotal,
      paid_amount: paidAmount,
      due_amount: dueAmount,
      payment_status: paidAmount === 0 ? "pending" : dueAmount === 0 ? "paid" : "partial",
      order_version: 1,
      payment_agent_payment_groups_json: paymentGroups,
    },
  };
};

const raw = JSON.parse(await readFile(sourceFile, "utf8"));
const sourceAgents = asArray(raw.payment_agents || raw.paymentAgents || raw.agents);
const agentIds = new Set(sourceAgents.map((agent) => String(agent.agent_id || agent.id || "").trim()).filter(Boolean));
const sourceOrders = asArray(raw.orders);
const transformed = [];
const rejected = [];

for (const order of sourceOrders) {
  const result = transformOrder(order, agentIds);
  if (result.ok) transformed.push(result.order);
  else rejected.push({ order, reasons: result.errors });
}

await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, "orders.transformed.json"), JSON.stringify(transformed, null, 2));
await writeFile(path.join(outputDir, "orders.rejected.json"), JSON.stringify(rejected, null, 2));
await writeFile(path.join(outputDir, "preview.json"), JSON.stringify({
  sourceOrders: sourceOrders.length,
  transformedOrders: transformed.length,
  rejectedOrders: rejected.length,
  paymentEvents: transformed.reduce((sum, order) => sum + order.payment_agent_payment_groups_json.flatMap((group) => group.payment_events).length, 0),
}, null, 2));
