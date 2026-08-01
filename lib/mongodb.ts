// import "server-only";
import { MongoClient, type Db } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME;

const logDbPipeline = (payload: Record<string, unknown>) => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    pipeline: "db-ui",
    layer: "mongodb",
    ...payload,
  }));
};

const getRequiredMongoUri = () => {
  logDbPipeline({ event: "env.mongodb_uri.check", stage: "start" });
  if (!MONGODB_URI) {
    logDbPipeline({ event: "env.mongodb_uri.check", stage: "failure", reason: "missing" });
    throw new Error("MONGODB_URI is not configured.");
  }
  logDbPipeline({ event: "env.mongodb_uri.check", stage: "success" });
  return MONGODB_URI;
};

const getRequiredMongoDbName = () => {
  logDbPipeline({ event: "env.mongodb_db_name.check", stage: "start" });
  if (!MONGODB_DB_NAME) {
    logDbPipeline({ event: "env.mongodb_db_name.check", stage: "failure", reason: "missing" });
    throw new Error("MONGODB_DB_NAME is not configured.");
  }
  logDbPipeline({ event: "env.mongodb_db_name.check", stage: "success", databaseName: MONGODB_DB_NAME });
  return MONGODB_DB_NAME;
};

export async function getMongoClient(): Promise<MongoClient> {
  logDbPipeline({ event: "mongodb.connection.initiated", stage: "start", direction: "server-to-db" });
  const client = new MongoClient(getRequiredMongoUri());
  logDbPipeline({ event: "mongodb.client.created", stage: "success", direction: "server-to-db" });
  await client.connect();
  logDbPipeline({ event: "mongodb.connection.confirmation_received", stage: "success", direction: "db-to-server" });
  return client;
}

export async function getMongoDb(): Promise<Db> {
  logDbPipeline({ event: "mongodb.database.select.initiated", stage: "start", direction: "server-to-db" });
  const client = await getMongoClient();
  const databaseName = getRequiredMongoDbName();
  const db = client.db(databaseName);
  logDbPipeline({ event: "mongodb.database.select.confirmation_received", stage: "success", direction: "db-to-server", databaseName });
  return db;
}

export async function ensureMongoInfrastructure(): Promise<void> {
  logDbPipeline({ event: "mongodb.infrastructure.ensure.initiated", stage: "start" });
  await getMongoDb();
  logDbPipeline({ event: "mongodb.infrastructure.ensure.confirmation_received", stage: "success" });
}

export async function pingMongoDb() {
  logDbPipeline({ event: "mongodb.ping.initiated", stage: "start", direction: "server-to-db" });
  const db = await getMongoDb();
  await db.command({ ping: 1 });
  const result = { ok: true, dbName: getRequiredMongoDbName() };
  logDbPipeline({ event: "mongodb.ping.confirmation_received", stage: "success", direction: "db-to-server", databaseName: result.dbName });
  return result;
}

export const getMongoDbName = () => {
  logDbPipeline({ event: "mongodb.database_name.requested", stage: "start" });
  const databaseName = getRequiredMongoDbName();
  logDbPipeline({ event: "mongodb.database_name.returned", stage: "success", databaseName });
  return databaseName;
};

export const ensureMongoIndexes = async (db: Db) => {
  logDbPipeline({ event: "mongodb.indexes.ensure.initiated", stage: "start", databaseName: db.databaseName });
  await Promise.all([
    db.collection("orders").createIndex({ order_id: 1 }, { unique: true, name: "order_id_unique" }),
    db.collection("orders").createIndex({ "order_products_json.loading_allocations.loading_date": 1 }, { name: "order_loading_allocations_loading_date" }),
    db.collection("orders").createIndex({ "payment_agent_payment_groups_json.payment_agent_id": 1 }, { name: "order_payment_agent_groups_agent_id" }),
    db.collection("customers").createIndex({ customer_id: 1 }, { unique: true, name: "customer_id_unique" }),
    db.collection("products").createIndex({ product_ref: 1 }, { unique: true, name: "product_ref_unique" }),
    db.collection("payment_agents").createIndex({ agent_id: 1 }, { unique: true, name: "agent_id_unique" }),
    db.collection("payment_agent_payments").createIndex({ payment_record_id: 1 }, { unique: true, name: "payment_record_id_unique" }),
    db.collection("recycle_bin_orders").createIndex({ order_id: 1 }, { unique: true, name: "recycle_order_id_unique" }),
    db.collection("recycle_bin_orders").createIndex({ deleted_at: -1 }, { name: "recycle_deleted_at_desc" }),
  ]);
  logDbPipeline({ event: "mongodb.indexes.ensure.confirmation_received", stage: "success", databaseName: db.databaseName });
};
