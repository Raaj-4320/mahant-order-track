import { randomUUID } from "node:crypto";
import {
  getCanonicalLoadingAllocations,
  type OrderLineLike,
  textValue,
  validateOrderLoadingAllocations,
} from "./order-utils";
import { ensureMongoInfrastructure, getMongoDb } from "./mongodb";

export type CollectionName = "orders" | "customers" | "products" | "payment-agents" | "payment-agent-payments";
export type RecycledOrderRecord = {
  order_id: string;
  deleted_at: string;
  order: Record<string, unknown>;
};

export class JsonStoreError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "JsonStoreError";
    this.status = status;
  }
}

const collectionNames: Record<CollectionName, string> = {
  orders: "orders",
  customers: "customers",
  products: "products",
  "payment-agents": "payment_agents",
  "payment-agent-payments": "payment_agent_payments",
};

const collectionIdFields: Record<CollectionName, string> = {
  orders: "order_id",
  customers: "customer_id",
  products: "product_ref",
  "payment-agents": "agent_id",
  "payment-agent-payments": "payment_record_id",
};

const recycleBinCollectionName = "recycle_bin_orders";

export const getCollectionIdField = (collection: CollectionName) => collectionIdFields[collection];

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const deepMergePatch = (current: unknown, changes: unknown): unknown => {
  if (!isPlainObject(current) || !isPlainObject(changes)) return changes;
  const merged: Record<string, unknown> = { ...current };
  for (const [key, value] of Object.entries(changes)) {
    merged[key] = isPlainObject(value) && isPlainObject(merged[key])
      ? deepMergePatch(merged[key], value)
      : value;
  }
  return merged;
};

const validateRequiredId = (collection: CollectionName, record: Record<string, unknown>) => {
  const idField = getCollectionIdField(collection);
  const value = textValue(record[idField]).trim();
  if (!value) {
    throw new JsonStoreError(`${idField} is required.`, 400);
  }
};

const ensureManualPaymentRecordProtection = (
  existing: Record<string, unknown> | null,
  changes?: Record<string, unknown>,
) => {
  const paymentRecordType = textValue(changes?.payment_record_type ?? existing?.payment_record_type).trim();
  if (!paymentRecordType) {
    throw new JsonStoreError("payment_record_type is required.", 400);
  }
  const agentId = textValue(changes?.agent_id ?? existing?.agent_id).trim();
  if (!agentId) {
    throw new JsonStoreError("agent_id is required.", 400);
  }
  const amount = Number(changes?.amount ?? existing?.amount ?? 0);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new JsonStoreError("payment_agent_payments.amount must be a non-negative number.", 400);
  }
  if (existing && changes && "payment_record_id" in changes && textValue(changes.payment_record_id).trim() !== textValue(existing.payment_record_id).trim()) {
    throw new JsonStoreError("payment_record_id cannot be changed.", 409);
  }
};

const validateRecord = (collection: CollectionName, record: Record<string, unknown>, existing?: Record<string, unknown> | null) => {
  validateRequiredId(collection, record);

  if (collection === "orders") {
    if (!Array.isArray(record.order_products_json)) {
      throw new JsonStoreError("orders.order_products_json must be an array.", 400);
    }
    if (Number(record.discount ?? 0) < 0) {
      throw new JsonStoreError("orders.discount cannot be negative.", 400);
    }
    const orderLines = record.order_products_json as OrderLineLike[];
    const loadingValidationError = validateOrderLoadingAllocations(orderLines);
    if (loadingValidationError) {
      throw new JsonStoreError(loadingValidationError, 400);
    }
    const orderAllocationIds = new Set<string>();
    for (const [lineIndex, line] of (orderLines as Array<Record<string, unknown>>).entries()) {
      const allocations = Array.isArray(line.loading_allocations) ? line.loading_allocations : [];
      for (const [allocationIndex, allocation] of allocations.entries()) {
        const loadingId = textValue((allocation as Record<string, unknown>)?.loading_id).trim();
        if (!loadingId) {
          throw new JsonStoreError(`Line ${lineIndex + 1} allocation ${allocationIndex + 1} is missing loading_id.`, 400);
        }
        if (orderAllocationIds.has(loadingId)) {
          throw new JsonStoreError(`Loading allocation ID ${loadingId} must be unique within an order.`, 409);
        }
        orderAllocationIds.add(loadingId);
      }
    }
  }

  if (collection === "payment-agents" && !textValue(record.agent_name).trim()) {
    throw new JsonStoreError("payment_agents.agent_name is required.", 400);
  }

  if (collection === "payment-agent-payments") {
    ensureManualPaymentRecordProtection(existing || null, record);
  }
};

const getRecordId = (collection: CollectionName, record: Record<string, unknown>) =>
  String(record[getCollectionIdField(collection)] ?? "");

const normalizeOrderRecord = (record: Record<string, unknown>) => {
  const nextRecord: Record<string, unknown> = { ...record };
  if (nextRecord.discount == null || nextRecord.discount === "") {
    nextRecord.discount = "0";
  }
  if (Array.isArray(nextRecord.order_products_json)) {
    nextRecord.order_products_json = nextRecord.order_products_json.map((line, index) => {
      if (!isPlainObject(line)) return line;
      const nextLine = { ...line };
      if (!Array.isArray(nextLine.loading_allocations)) {
        const canonicalAllocations = getCanonicalLoadingAllocations(nextLine as OrderLineLike, index);
        if (canonicalAllocations.length > 0) {
          nextLine.loading_allocations = canonicalAllocations;
        }
      }
      return nextLine;
    });
  }
  return nextRecord;
};

const normalizeRecordForResponse = (collection: CollectionName, record: Record<string, unknown>) =>
  collection === "orders" ? normalizeOrderRecord(record) : record;

const normalizeRecycledOrderRecord = (record: RecycledOrderRecord): RecycledOrderRecord => ({
  ...record,
  order: normalizeOrderRecord(record.order),
});

const getCollection = async (collection: CollectionName) => {
  await ensureMongoInfrastructure();
  const db = await getMongoDb();
  return db.collection<Record<string, unknown>>(collectionNames[collection]);
};

const getRecycleBinCollection = async () => {
  await ensureMongoInfrastructure();
  const db = await getMongoDb();
  return db.collection<RecycledOrderRecord>(recycleBinCollectionName);
};

const collectDeleteConflicts = async (collection: CollectionName, id: string) => {
  const conflicts: string[] = [];
  const db = await getMongoDb();
  if (collection === "customers") {
    const orders = await db.collection<Record<string, unknown>>("orders").find({
      $or: [
        { "customer_refs_json.customer_id": id },
        { "order_products_json.customer_id": id },
      ],
    }).project({ order_id: 1, order_number: 1 }).toArray();
    orders.forEach((order) => conflicts.push(`orders in ${String(order.order_id || order.order_number || "unknown order")}`));
  }
  if (collection === "products") {
    const orders = await db.collection<Record<string, unknown>>("orders").find({
      "order_products_json.product_ref": id,
    }).project({ order_id: 1, order_number: 1 }).toArray();
    orders.forEach((order) => conflicts.push(`orders in ${String(order.order_id || order.order_number || "unknown order")}`));
  }
  if (collection === "payment-agents") {
    const [orders, payments] = await Promise.all([
      db.collection<Record<string, unknown>>("orders").find({
        "payment_agent_payment_groups_json.payment_agent_id": id,
      }).project({ order_id: 1, order_number: 1 }).toArray(),
      db.collection<Record<string, unknown>>("payment_agent_payments").find({
        agent_id: id,
      }).project({ payment_record_id: 1 }).toArray(),
    ]);
    orders.forEach((order) => conflicts.push(`orders in ${String(order.order_id || order.order_number || "unknown order")}`));
    payments.forEach((payment) => conflicts.push(`payment_agent_payments in ${String(payment.payment_record_id || "unknown payment")}`));
  }
  return Array.from(new Set(conflicts));
};

const enforceReferenceIntegrity = async (collection: CollectionName, record: Record<string, unknown>, existing?: Record<string, unknown> | null) => {
  const db = await getMongoDb();
  if (collection === "payment-agent-payments") {
    const agentId = textValue(record.agent_id).trim();
    const agent = await db.collection("payment_agents").findOne({ agent_id: agentId }, { projection: { _id: 1 } });
    if (!agent) {
      throw new JsonStoreError(`Payment agent ${agentId} does not exist.`, 409);
    }
    if (textValue(existing?.payment_record_type || record.payment_record_type).trim() === "opening_balance" && record._delete === true) {
      throw new JsonStoreError("Opening balance payments cannot be deleted.", 409);
    }
  }
};

export async function readCollection<T>(collection: CollectionName): Promise<T[]> {
  const mongoCollection = await getCollection(collection);
  const rows = await mongoCollection.find({}).toArray();
  return rows.map((row) => {
    const { _id: _mongoId, ...rest } = row;
    return normalizeRecordForResponse(collection, rest) as T;
  });
}

export async function writeCollection<T>(_collection: CollectionName, _data: T[]): Promise<T[]> {
  throw new JsonStoreError("Direct collection writes are not supported in MongoDB mode.", 405);
}

export async function createRecord<T extends Record<string, unknown>>(collection: CollectionName, record: T): Promise<T> {
  const idField = getCollectionIdField(collection);
  const nextRecord = { ...record, [idField]: textValue(record[idField]).trim() || randomUUID() } as T;
  validateRecord(collection, nextRecord);
  await enforceReferenceIntegrity(collection, nextRecord);
  const mongoCollection = await getCollection(collection);
  const insertableRecord = { ...nextRecord };
  try {
    await mongoCollection.insertOne(insertableRecord);
  } catch (error) {
    if (String((error as { code?: unknown }).code || "") === "11000") {
      throw new JsonStoreError(`${idField} already exists.`, 409);
    }
    throw error;
  }
  return normalizeRecordForResponse(collection, nextRecord) as T;
}

export async function updateRecord<T extends Record<string, unknown>>(collection: CollectionName, id: string, changes: Partial<T>): Promise<T | null> {
  const idField = getCollectionIdField(collection);
  const mongoCollection = await getCollection(collection);
  const current = await mongoCollection.findOne({ [idField]: id });
  if (!current) return null;

  if (idField in (changes as Record<string, unknown>) && textValue((changes as Record<string, unknown>)[idField]).trim() !== id) {
    throw new JsonStoreError(`${idField} cannot be changed.`, 409);
  }

  const merged = {
    ...(deepMergePatch(current, changes) as T),
    [idField]: current[idField],
  } as T;

  validateRecord(collection, merged, current);
  await enforceReferenceIntegrity(collection, merged, current);

  const actualChanges = Object.fromEntries(
    Object.entries(changes as Record<string, unknown>).filter(([key, value]) =>
      JSON.stringify((current as Record<string, unknown>)[key] ?? null) !== JSON.stringify(value ?? null),
    ),
  );

  if (Object.keys(actualChanges).length === 0) {
    const { _id: _mongoId, ...rest } = current;
    return normalizeRecordForResponse(collection, rest) as T;
  }

  try {
    await mongoCollection.updateOne({ [idField]: id }, { $set: actualChanges });
  } catch (error) {
    if (String((error as { code?: unknown }).code || "") === "11000") {
      throw new JsonStoreError(`${idField} already exists.`, 409);
    }
    throw error;
  }

  const { _id: _mongoId, ...rest } = {
    ...current,
    ...actualChanges,
  };
  return normalizeRecordForResponse(collection, rest) as T;
}

export async function deleteRecord(collection: CollectionName, id: string): Promise<boolean> {
  const mongoCollection = await getCollection(collection);
  const existing = await mongoCollection.findOne({ [getCollectionIdField(collection)]: id });
  if (!existing) return false;
  if (collection === "payment-agent-payments") {
    if (textValue(existing.payment_record_type).trim() === "opening_balance") {
      throw new JsonStoreError("Opening balance payments cannot be deleted.", 409);
    }
  } else {
    const conflicts = await collectDeleteConflicts(collection, id);
    if (conflicts.length > 0) {
      throw new JsonStoreError(`Cannot delete ${id}; referenced by ${conflicts.slice(0, 5).join(", ")}${conflicts.length > 5 ? ` and ${conflicts.length - 5} more` : ""}.`, 409);
    }
  }
  const result = await mongoCollection.deleteOne({ [getCollectionIdField(collection)]: id });
  return result.deletedCount > 0;
}

export async function listRecycledOrders() {
  const recycleCollection = await getRecycleBinCollection();
  const rows = await recycleCollection.find({}).sort({ deleted_at: -1 }).toArray();
  return rows.map((entry) => {
    const { _id: _mongoId, ...rest } = entry as RecycledOrderRecord & { _id?: unknown };
    return normalizeRecycledOrderRecord(rest);
  });
}

export async function softDeleteOrder(id: string): Promise<RecycledOrderRecord | null> {
  const ordersCollection = await getCollection("orders");
  const recycleCollection = await getRecycleBinCollection();
  const order = await ordersCollection.findOne({ order_id: id });
  if (!order) return null;
  const { _id: _mongoId, ...rawOrder } = order;
  const recycledRecord: RecycledOrderRecord = {
    order_id: id,
    deleted_at: new Date().toISOString(),
    order: rawOrder,
  };
  await recycleCollection.deleteMany({ order_id: id });
  await recycleCollection.insertOne({ ...recycledRecord, order: { ...recycledRecord.order } });
  await ordersCollection.deleteOne({ order_id: id });
  return recycledRecord;
}

export async function restoreRecycledOrder(id: string): Promise<Record<string, unknown> | null> {
  const ordersCollection = await getCollection("orders");
  const recycleCollection = await getRecycleBinCollection();
  const recycledRecord = await recycleCollection.findOne({ order_id: id });
  if (!recycledRecord) return null;
  validateRecord("orders", recycledRecord.order);
  const existingOrder = await ordersCollection.findOne({ order_id: id }, { projection: { _id: 1 } });
  if (existingOrder) {
    throw new JsonStoreError(`Order ${id} already exists in active orders.`, 409);
  }
  const restoredOrder = { ...recycledRecord.order };
  await ordersCollection.insertOne(restoredOrder);
  await recycleCollection.deleteOne({ order_id: id });
  return restoredOrder;
}

export async function permanentlyDeleteRecycledOrder(id: string): Promise<boolean> {
  const recycleCollection = await getRecycleBinCollection();
  const result = await recycleCollection.deleteOne({ order_id: id });
  return result.deletedCount > 0;
}

export async function resetLocalTestData() {
  throw new JsonStoreError("Local JSON reset is disabled while MongoDB Atlas persistence is active.", 405);
}
