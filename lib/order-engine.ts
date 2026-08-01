import "server-only";
import { randomUUID } from "node:crypto";
import type { Collection, Db } from "mongodb";
import { getMongoDb } from "./mongodb";
import { JsonStoreError } from "./json-store";
import {
  calculateOrderGrandTotal,
  calculateOrderPaymentSummary,
  canonicalPaymentSchemaVersion,
  normalizeOrderMoney,
  roundMoney,
  toOptionalFiniteNumber,
  toStrictFiniteNumber,
  toText,
  validateCanonicalPaymentGroups,
  validateOrderProductsForPaymentEngine,
  type CanonicalPaymentOrder,
  type PaymentAgentPaymentEvent,
  type PaymentAgentPaymentGroup,
  type PaymentSource,
} from "./payment-domain";
import {
  deriveMasterLoadingDate,
  extractOrderSequenceNumber,
  normalizeOrderSeriesLabel,
  type OrderLineLike,
} from "./order-utils";
import {
  createLegacyOrderPaymentIssue,
  isKnownOrderIntegrityError,
  type OrderReadResult,
  type SystemIssue,
} from "./system-issues";

type RawRecord = Record<string, unknown>;

type PaymentDraft = {
  payment_agent_id?: unknown;
  amount?: unknown;
  note?: unknown;
  occurred_at?: unknown;
  idempotency_key?: unknown;
};

type PaymentCorrection = {
  payment_event_id?: unknown;
  amount?: unknown;
  reason?: unknown;
  corrected_by?: unknown;
  idempotency_key?: unknown;
};

type PaymentDeletion = {
  payment_event_id?: unknown;
};

const agentsCollection = (db: Db) => db.collection<RawRecord>("payment_agents");

const logOrderPipeline = (payload: Record<string, unknown>) => {
  void payload;
};

const logOrderUpdateTrace = (payload: Record<string, unknown>) => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    trace: "order-update",
    layer: "order-engine",
    ...payload,
  }));
};

const logOrderReadTrace = (payload: Record<string, unknown>) => {
  void payload;
};

const ordersCollection = (db: Db) => {
  logOrderReadTrace({
    event: "orders.collection.selected",
    stage: "success",
    databaseName: db.databaseName,
    collection: "orders",
  });
  return db.collection<RawRecord>("orders");
};

const logField = (record: unknown, fieldName: string) =>
  record && typeof record === "object" && fieldName in record
    ? (record as Record<string, unknown>)[fieldName]
    : "";

const nowIso = () => new Date().toISOString();
const createId = (prefix: string) => `${prefix}-${randomUUID()}`;

const getPaymentGroups = (order: RawRecord): PaymentAgentPaymentGroup[] =>
  Array.isArray(order.payment_agent_payment_groups_json)
    ? order.payment_agent_payment_groups_json as PaymentAgentPaymentGroup[]
    : [];

const asCanonicalPaymentOrder = (order: RawRecord): CanonicalPaymentOrder => order as CanonicalPaymentOrder;

const getKnownAgentIds = async (db: Db) => {
  logOrderPipeline({ event: "payment_agents.query.initiated", stage: "start", collection: "payment_agents", query: {}, projection: { agent_id: 1 } });
  const rows = await agentsCollection(db).find({}).project({ agent_id: 1 }).toArray();
  const ids = new Set(rows.map((agent) => toText(agent.agent_id).trim()).filter(Boolean));
  logOrderPipeline({ event: "payment_agents.query.confirmation_received", stage: "success", collection: "payment_agents", rowCount: rows.length, knownAgentCount: ids.size });
  return ids;
};

const normalizeOrderLines = (lines: unknown): OrderLineLike[] => {
  if (!Array.isArray(lines)) throw new JsonStoreError("orders.order_products_json must be an array.", 400);
  return lines.map((line, index) => ({
    ...(line && typeof line === "object" ? line as RawRecord : {}),
    line_number: toText((line as RawRecord)?.line_number || index + 1),
    line_id: toText((line as RawRecord)?.line_id).trim() || `line-${Date.now()}-${index}`,
  }));
};

const normalizeBaseOrder = (body: RawRecord, existing?: RawRecord | null) => {
  const lines = normalizeOrderLines(body.order_products_json ?? existing?.order_products_json);
  validateOrderProductsForPaymentEngine(lines);
  const grandTotal = calculateOrderGrandTotal({
    order_products_json: lines,
    shipping_price: body.shipping_price ?? existing?.shipping_price,
    discount: body.discount ?? existing?.discount,
  });
  return {
    order_id: toText(existing?.order_id || body.order_id).trim() || createId("ord"),
    order_number: toText(body.order_number ?? existing?.order_number).trim() || `ORDER-${Date.now()}`,
    order_date: toText(body.order_date ?? existing?.order_date).trim() || new Date().toISOString().slice(0, 10),
    notes: toText(body.notes ?? existing?.notes),
    status: toText(body.status ?? existing?.status).trim() || "saved",
    wechat_id: toText(body.wechat_id ?? existing?.wechat_id),
    order_prefix: normalizeOrderSeriesLabel(body.order_number ?? existing?.order_number, body.order_prefix ?? existing?.order_prefix),
    order_sequence_number: extractOrderSequenceNumber(body.order_number ?? existing?.order_number),
    master_loading_date: deriveMasterLoadingDate(lines, body.master_loading_date ?? existing?.master_loading_date),
    shipping_price: normalizeOrderMoney(toOptionalFiniteNumber(body.shipping_price ?? existing?.shipping_price, "shipping_price")),
    discount: normalizeOrderMoney(Math.max(0, toOptionalFiniteNumber(body.discount ?? existing?.discount, "discount"))),
    subtotal: normalizeOrderMoney(lines.reduce((sum, line) => sum + toOptionalFiniteNumber(line.line_amount, "line_amount"), 0)),
    grand_total: grandTotal,
    line_count: lines.length,
    total_ctns: roundMoney(lines.reduce((sum, line) => sum + toOptionalFiniteNumber(line.ctns, "ctns"), 0)),
    total_pcs: roundMoney(lines.reduce((sum, line) => sum + toOptionalFiniteNumber(line.total_pcs, "total_pcs"), 0)),
    customer_refs_json: Array.from(
      new Map(
        lines
          .map((line) => [toText(line.customer_id || line.customer_name).trim(), {
            customer_id: toText(line.customer_id).trim(),
            customer_name: toText(line.customer_name).trim(),
          }] as const)
          .filter(([key]) => Boolean(key)),
      ).values(),
    ),
    product_refs_json: lines.map((line) => toText(line.product_ref).trim()).filter(Boolean),
    order_products_json: lines,
  };
};

const assertNoClientTotals = (body: RawRecord) => {
  for (const fieldName of ["paid_amount", "due_amount", "payment_status"]) {
    if (fieldName in body) {
      throw new JsonStoreError(`${fieldName} is calculated by the server and cannot be submitted by the client.`, 400);
    }
  }
  if ("payment_agent_allocations_json" in body) {
    throw new JsonStoreError("payment_agent_allocations_json is legacy migration data and cannot be submitted to the active order engine.", 400);
  }
};

const normalizePaymentDraft = (draft: PaymentDraft, knownAgentIds: Set<string>) => {
  const agentId = toText(draft.payment_agent_id).trim();
  if (!agentId) throw new JsonStoreError("payment_agent_id is required for every payment.", 400);
  if (!knownAgentIds.has(agentId)) throw new JsonStoreError(`Payment agent ${agentId} does not exist.`, 409);
  const amount = roundMoney(toStrictFiniteNumber(draft.amount, "payment amount"));
  if (amount <= 0) throw new JsonStoreError("Payment amount must be greater than zero.", 400);
  const idempotencyKey = toText(draft.idempotency_key).trim();
  if (!idempotencyKey) throw new JsonStoreError("idempotency_key is required for every new payment.", 400);
  return {
    paymentAgentId: agentId,
    amount,
    note: toText(draft.note).trim(),
    occurredAt: toText(draft.occurred_at).trim() || nowIso(),
    idempotencyKey,
  };
};

const appendPaymentDrafts = (
  groups: PaymentAgentPaymentGroup[],
  drafts: PaymentDraft[],
  knownAgentIds: Set<string>,
  source: PaymentSource,
  createdAt: string,
) => {
  const nextGroups = groups.map((group) => ({
    ...group,
    payment_events: group.payment_events.map((event) => ({ ...event })),
  }));
  const seenOperationKeys = new Set(nextGroups.flatMap((group) => group.payment_events.map((event) => event.idempotency_key).filter(Boolean) as string[]));

  for (const rawDraft of drafts) {
    const draft = normalizePaymentDraft(rawDraft, knownAgentIds);
    if (seenOperationKeys.has(draft.idempotencyKey)) continue;
    let group = nextGroups.find((entry) => entry.payment_agent_id === draft.paymentAgentId);
    if (!group) {
      group = {
        schema_version: canonicalPaymentSchemaVersion,
        payment_group_id: createId("pag"),
        payment_agent_id: draft.paymentAgentId,
        payment_events: [],
      };
      nextGroups.push(group);
    }
    const sequence = group.payment_events.length + 1;
    group.payment_events.push({
      payment_event_id: createId("pae"),
      sequence,
      amount: draft.amount,
      occurred_at: draft.occurredAt,
      created_at: createdAt,
      source,
      note: draft.note,
      idempotency_key: draft.idempotencyKey,
    });
    seenOperationKeys.add(draft.idempotencyKey);
  }

  return nextGroups;
};

const applyCorrection = (
  groups: PaymentAgentPaymentGroup[],
  corrections: PaymentCorrection[],
  createdAt: string,
) => {
  if (corrections.length === 0) return groups;
  const nextGroups = groups.map((group) => ({
    ...group,
    payment_events: group.payment_events.map((event) => ({ ...event })),
  }));
  const seenKeys = new Set(nextGroups.flatMap((group) => group.payment_events.map((event) => event.idempotency_key).filter(Boolean) as string[]));

  for (const correction of corrections) {
    const eventId = toText(correction.payment_event_id).trim();
    const reason = toText(correction.reason).trim();
    const correctedBy = toText(correction.corrected_by).trim();
    const idempotencyKey = toText(correction.idempotency_key).trim();
    if (!eventId || !reason || !correctedBy || !idempotencyKey) {
      throw new JsonStoreError("Correction requires payment_event_id, reason, corrected_by, and idempotency_key.", 400);
    }
    if (seenKeys.has(idempotencyKey)) continue;
    const group = nextGroups.find((entry) => entry.payment_events.some((event) => event.payment_event_id === eventId));
    const original = group?.payment_events.find((event) => event.payment_event_id === eventId);
    if (!group || !original) throw new JsonStoreError(`Payment event ${eventId} was not found.`, 404);
    const nextAmount = roundMoney(toStrictFiniteNumber(correction.amount, "correction amount"));
    if (nextAmount < 0) throw new JsonStoreError("Correction amount cannot be negative.", 400);
    const delta = roundMoney(nextAmount - original.amount);
    if (delta === 0) continue;
    group.payment_events.push({
      payment_event_id: createId("pae"),
      sequence: group.payment_events.length + 1,
      amount: delta,
      occurred_at: createdAt,
      created_at: createdAt,
      source: "admin_correction",
      note: reason,
      idempotency_key: idempotencyKey,
      corrected_event_id: eventId,
      correction_reason: reason,
      corrected_by: correctedBy,
    });
    seenKeys.add(idempotencyKey);
  }

  return nextGroups;
};

const applyPaymentEventDeletions = (
  groups: PaymentAgentPaymentGroup[],
  deletions: PaymentDeletion[],
) => {
  const eventIdsToDelete = new Set(deletions.map((deletion) => toText(deletion.payment_event_id).trim()).filter(Boolean));
  if (eventIdsToDelete.size === 0) return groups;

  const existingEventIds = new Set(groups.flatMap((group) => group.payment_events.map((event) => event.payment_event_id)));
  const missingEventIds = Array.from(eventIdsToDelete).filter((eventId) => !existingEventIds.has(eventId));
  if (missingEventIds.length > 0) {
    throw new JsonStoreError(`Payment event ${missingEventIds[0]} was not found.`, 404);
  }

  return groups
    .map((group) => ({
      ...group,
      payment_events: group.payment_events
        .filter((event) => !eventIdsToDelete.has(event.payment_event_id))
        .map((event, index) => ({
          ...event,
          sequence: index + 1,
        })),
    }))
    .filter((group) => group.payment_events.length > 0);
};

const normalizePaymentDeletions = (value: unknown): PaymentDeletion[] => {
  if (!Array.isArray(value)) return [];
  return value.map((entry) => (
    entry && typeof entry === "object"
      ? entry as PaymentDeletion
      : { payment_event_id: entry }
  ));
};

const finalizeOrderRecord = (baseOrder: RawRecord, groups: PaymentAgentPaymentGroup[], knownAgentIds: Set<string>) => {
  const nextOrder = {
    ...baseOrder,
    payment_agent_payment_groups_json: groups,
  };
  validateCanonicalPaymentGroups(nextOrder, knownAgentIds, { requireKnownAgents: true });
  const summary = calculateOrderPaymentSummary(nextOrder);
  return {
    ...nextOrder,
    grand_total: summary.grandTotal,
    paid_amount: summary.paidAmount,
    due_amount: summary.dueAmount,
    payment_status: summary.paymentStatus,
  };
};

export async function readOrders() {
  const result = await readOrdersWithIntegrity();
  return result.orders;
}

export async function readOrdersWithIntegrity(): Promise<OrderReadResult<RawRecord>> {
  logOrderReadTrace({
    event: "orders.api.data_provider.entered",
    stage: "start",
    functionName: "readOrdersWithIntegrity",
  });
  logOrderPipeline({ event: "orders.read.initiated", stage: "start", direction: "api-to-engine" });
  logOrderReadTrace({
    event: "orders.db.request.initiated",
    stage: "start",
    functionName: "getMongoDb",
  });
  const db = await getMongoDb();
  logOrderReadTrace({
    event: "orders.db.request.confirmation_received",
    stage: "success",
    databaseName: db.databaseName,
  });
  logOrderPipeline({ event: "orders.collection.query.initiated", stage: "start", direction: "server-to-db", collection: "orders", query: {} });
  logOrderReadTrace({
    event: "orders.query.initiated",
    stage: "start",
    databaseName: db.databaseName,
    collection: "orders",
    query: {},
    operation: "find(...).toArray()",
  });
  const collection = ordersCollection(db);
  const rows = await collection
    .find({})
    .sort({ order_sequence_number: -1, order_number: -1 })
    .toArray();
  logOrderReadTrace({
    event: "orders.query.confirmation_received",
    stage: "success",
    databaseName: db.databaseName,
    collection: "orders",
    rowCount: rows.length,
    totalRowCount: rows.length,
    sampleOrderIds: rows.slice(0, 5).map((row) => logField(row, "order_id")),
    sampleOrderNumbers: rows.slice(0, 5).map((row) => logField(row, "order_number")),
  });
  logOrderPipeline({ event: "orders.collection.query.confirmation_received", stage: "success", direction: "db-to-server", collection: "orders", rowCount: rows.length });
  if (rows.length === 0) {
    return {
      orders: [],
      issues: [],
      summary: {
        scanned: 0,
        valid: 0,
        invalid: 0,
      },
    };
  }
  logOrderReadTrace({
    event: "orders.known_agents.request.initiated",
    stage: "start",
    collection: "payment_agents",
  });
  const knownAgentIds = await getKnownAgentIds(db);
  logOrderReadTrace({
    event: "orders.known_agents.request.confirmation_received",
    stage: "success",
    knownAgentCount: knownAgentIds.size,
  });
  logOrderPipeline({ event: "orders.transform.initiated", stage: "start", rowCount: rows.length });
  logOrderReadTrace({
    event: "orders.transform.initiated",
    stage: "start",
    rowCount: rows.length,
  });
  const issues: SystemIssue[] = [];
  const orders: RawRecord[] = [];
  rows.forEach((row, index) => {
    const { _id: _mongoId, ...order } = row;
    logOrderReadTrace({
      event: "orders.row.validation.initiated",
      stage: "start",
      rowIndex: index,
      orderId: logField(order, "order_id"),
      orderNumber: logField(order, "order_number"),
    });
    try {
      validateCanonicalPaymentGroups(asCanonicalPaymentOrder(order), knownAgentIds, { requireKnownAgents: true });
      const summary = calculateOrderPaymentSummary(asCanonicalPaymentOrder(order));
      const nextOrder = {
        ...order,
        grand_total: summary.grandTotal,
        paid_amount: summary.paidAmount,
        due_amount: summary.dueAmount,
        payment_status: summary.paymentStatus,
      };
      logOrderReadTrace({
        event: "orders.row.validation.confirmation_received",
        stage: "success",
        rowIndex: index,
        orderId: logField(order, "order_id"),
        orderNumber: logField(order, "order_number"),
        grandTotal: summary.grandTotal,
        paidAmount: summary.paidAmount,
        dueAmount: summary.dueAmount,
        paymentStatus: summary.paymentStatus,
      });
      orders.push(nextOrder);
    } catch (error) {
      if (!isKnownOrderIntegrityError(error)) {
        throw error;
      }
      const issue = createLegacyOrderPaymentIssue(
        order,
        error instanceof Error ? error : new Error("Unknown order integrity error."),
      );
      issues.push(issue);
      logOrderReadTrace({
        event: "orders.row.validation.failure",
        stage: "failure",
        rowIndex: index,
        orderId: logField(order, "order_id"),
        orderNumber: logField(order, "order_number"),
        code: issue.code,
        errorName: error instanceof Error ? error.name : "Unknown",
        errorMessage: error instanceof Error ? error.message : String(error),
      });
    }
  });
  logOrderPipeline({ event: "orders.read.returning", stage: "success", direction: "engine-to-api", rowCount: orders.length });
  logOrderReadTrace({
    event: "orders.validation.completed",
    stage: "success",
    scanned: rows.length,
    valid: orders.length,
    invalid: issues.length,
  });
  logOrderReadTrace({
    event: "orders.api.data_provider.returning",
    stage: "success",
    functionName: "readOrdersWithIntegrity",
    rowCount: orders.length,
  });
  return {
    orders,
    issues,
    summary: {
      scanned: rows.length,
      valid: orders.length,
      invalid: issues.length,
    },
  };
}

const compareRawOrdersByNumberDesc = (left: RawRecord, right: RawRecord) => {
  const leftNumber = Number(extractOrderSequenceNumber(left.order_number));
  const rightNumber = Number(extractOrderSequenceNumber(right.order_number));
  if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber) && leftNumber !== rightNumber) {
    return rightNumber - leftNumber;
  }
  return toText(right.order_number).localeCompare(toText(left.order_number), undefined, { numeric: true, sensitivity: "base" });
};

export async function createOrder(body: RawRecord) {
  logOrderPipeline({ event: "orders.create.initiated", stage: "start", direction: "api-to-engine", orderNumber: toText(body.order_number).trim() });
  assertNoClientTotals(body);
  const db = await getMongoDb();
  const knownAgentIds = await getKnownAgentIds(db);
  const createdAt = nowIso();
  const baseOrder = {
    ...normalizeBaseOrder(body),
    created_at: toText(body.created_at).trim() || createdAt,
    updated_at: createdAt,
    saved_at: createdAt,
  };
  const drafts = Array.isArray(body.new_payment_events) ? body.new_payment_events as PaymentDraft[] : [];
  logOrderPipeline({ event: "orders.create.payments.append.initiated", stage: "start", paymentDraftCount: drafts.length });
  const groups = appendPaymentDrafts([], drafts, knownAgentIds, "order_create", createdAt);
  const finalized = finalizeOrderRecord(baseOrder, groups, knownAgentIds);
  logOrderPipeline({ event: "orders.insert.initiated", stage: "start", direction: "server-to-db", collection: "orders", orderId: logField(finalized, "order_id"), orderNumber: logField(finalized, "order_number") });
  await ordersCollection(db).insertOne(finalized);
  logOrderPipeline({ event: "orders.insert.confirmation_received", stage: "success", direction: "db-to-server", collection: "orders", orderId: logField(finalized, "order_id"), orderNumber: logField(finalized, "order_number") });
  logOrderPipeline({ event: "orders.create.returning", stage: "success", direction: "engine-to-api", orderId: logField(finalized, "order_id"), orderNumber: logField(finalized, "order_number") });
  return finalized;
}

export async function updateOrder(id: string, body: RawRecord) {
  logOrderUpdateTrace({
    event: "engine.update.initiated",
    stage: "start",
    direction: "api-to-engine",
    orderId: id,
    changedFields: Object.keys(body),
  });
  assertNoClientTotals(body);
  logOrderUpdateTrace({ event: "engine.update.db_connection.initiated", stage: "start", direction: "engine-to-db", orderId: id });
  const db = await getMongoDb();
  logOrderUpdateTrace({ event: "engine.update.db_connection.confirmation_received", stage: "success", direction: "db-to-engine", orderId: id, databaseName: db.databaseName });
  const knownAgentIds = await getKnownAgentIds(db);
  const collection = ordersCollection(db) as Collection<RawRecord>;
  logOrderUpdateTrace({ event: "engine.update.find_one.initiated", stage: "start", direction: "engine-to-db", collection: "orders", query: { order_id: id } });
  const current = await collection.findOne({ order_id: id });
  logOrderUpdateTrace({
    event: "engine.update.find_one.confirmation_received",
    stage: current ? "success" : "failure",
    direction: "db-to-engine",
    collection: "orders",
    found: Boolean(current),
    orderId: id,
  });
  if (!current) return null;

  logOrderUpdateTrace({ event: "engine.update.validation.initiated", stage: "start", direction: "engine", orderId: id });
  validateCanonicalPaymentGroups(asCanonicalPaymentOrder(current), knownAgentIds, { requireKnownAgents: true });
  const updatedAt = nowIso();
  const { _id: _currentMongoId, ...currentOrder } = current;
  const baseOrder = {
    ...currentOrder,
    ...normalizeBaseOrder(body, currentOrder),
    order_id: currentOrder.order_id,
    created_at: currentOrder.created_at,
    updated_at: updatedAt,
    saved_at: updatedAt,
  };
  const drafts = Array.isArray(body.new_payment_events) ? body.new_payment_events as PaymentDraft[] : [];
  const corrections = Array.isArray(body.payment_corrections) ? body.payment_corrections as PaymentCorrection[] : [];
  const deletions = normalizePaymentDeletions(body.deleted_payment_events);
  logOrderUpdateTrace({
    event: "engine.update.payments.apply.initiated",
    stage: "start",
    direction: "engine",
    orderId: id,
    paymentDraftCount: drafts.length,
    correctionCount: corrections.length,
    deletionCount: deletions.length,
  });
  const groupsAfterDeletions = applyPaymentEventDeletions(getPaymentGroups(current), deletions);
  const groupsWithDrafts = appendPaymentDrafts(groupsAfterDeletions, drafts, knownAgentIds, "order_edit", updatedAt);
  const groups = applyCorrection(groupsWithDrafts, corrections, updatedAt);
  const finalized = finalizeOrderRecord(baseOrder, groups, knownAgentIds);
  logOrderUpdateTrace({
    event: "engine.update_one.initiated",
    stage: "start",
    direction: "engine-to-db",
    collection: "orders",
    query: { order_id: id },
    orderId: logField(finalized, "order_id"),
  });
  const updateResult = await collection.updateOne({ order_id: id }, { $set: finalized, $unset: { order_version: "" } });
  logOrderUpdateTrace({
    event: "engine.update_one.confirmation_received",
    stage: updateResult.modifiedCount === 1 ? "success" : "failure",
    direction: "db-to-engine",
    collection: "orders",
    orderId: logField(finalized, "order_id"),
    matchedCount: updateResult.matchedCount,
    modifiedCount: updateResult.modifiedCount,
  });
  delete (finalized as RawRecord).order_version;
  logOrderUpdateTrace({ event: "engine.update.returning", stage: "success", direction: "engine-to-api", orderId: logField(finalized, "order_id") });
  return finalized;
}
