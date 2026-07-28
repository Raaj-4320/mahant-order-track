import "server-only";
import dns from "node:dns";
import { MongoClient, ServerApiVersion, MongoServerSelectionError, type Db } from "mongodb";

const DNS_SERVERS = ["1.1.1.1", "8.8.8.8"] as const;

dns.setServers([...DNS_SERVERS]);
const dnsResolver = new dns.promises.Resolver();
dnsResolver.setServers([...DNS_SERVERS]);

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "mahant";
const requiredCollections = ["orders", "customers", "products", "payment_agents", "payment_agent_payments"] as const;

declare global {
  // eslint-disable-next-line no-var
  var __tradeflowMongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var __tradeflowMongoReadyPromise: Promise<void> | undefined;
  // eslint-disable-next-line no-var
  var __tradeflowMongoActiveDbLogged: boolean | undefined;
}

function createMongoClient() {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  return new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
    serverSelectionTimeoutMS: 10000,
  });
}

const clearMongoClientCache = () => {
  globalThis.__tradeflowMongoClientPromise = undefined;
};

const clearMongoInfrastructureCache = () => {
  globalThis.__tradeflowMongoReadyPromise = undefined;
};

const sanitizeMongoErrorMessage = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, "mongodb$1://<redacted>@");
};

const buildResolvedMongoUri = async (rawUri: string) => {
  if (!rawUri.startsWith("mongodb+srv://")) return rawUri;

  const parsed = new URL(rawUri);
  const srvRecords = await dnsResolver.resolveSrv(`_mongodb._tcp.${parsed.hostname}`);
  if (srvRecords.length === 0) {
    throw new Error(`MongoDB SRV lookup returned no hosts for ${parsed.hostname}.`);
  }

  const txtRecords = await dnsResolver.resolveTxt(parsed.hostname).catch(() => [] as string[][]);
  const searchParams = new URLSearchParams(parsed.searchParams);
  txtRecords
    .flat()
    .join("&")
    .split("&")
    .filter(Boolean)
    .forEach((entry) => {
      const [key, value = ""] = entry.split("=");
      if (!searchParams.has(key)) searchParams.set(key, value);
    });
  if (!searchParams.has("tls") && !searchParams.has("ssl")) {
    searchParams.set("tls", "true");
  }

  const credentials = parsed.username
    ? `${encodeURIComponent(parsed.username)}${parsed.password ? `:${encodeURIComponent(parsed.password)}` : ""}@`
    : "";
  const hostList = srvRecords.map((record) => `${record.name}:${record.port}`).join(",");
  const path = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "";
  const query = searchParams.toString();
  return `mongodb://${credentials}${hostList}${path}${query ? `?${query}` : ""}`;
};

async function createConnectedMongoClient() {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  const resolvedUri = await buildResolvedMongoUri(uri);
  const client = new MongoClient(resolvedUri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
    serverSelectionTimeoutMS: 10000,
  });
  try {
    await client.connect();
    return client;
  } catch (error) {
    await client.close().catch(() => undefined);
    if (error instanceof MongoServerSelectionError) {
      throw new Error(`MongoDB connection failed: ${sanitizeMongoErrorMessage(error)}.`);
    }
    throw new Error(`MongoDB connection failed: ${sanitizeMongoErrorMessage(error)}.`);
  }
}

export function getMongoClient() {
  if (!globalThis.__tradeflowMongoClientPromise) {
    globalThis.__tradeflowMongoClientPromise = createConnectedMongoClient().catch((error) => {
      clearMongoClientCache();
      throw error;
    });
  }
  return globalThis.__tradeflowMongoClientPromise;
}

const ensureRequiredCollections = async (db: Db) => {
  const existingCollections = new Set(
    (await db.listCollections({}, { nameOnly: true }).toArray()).map((entry) => entry.name),
  );
  for (const collectionName of requiredCollections) {
    if (!existingCollections.has(collectionName)) {
      throw new Error(`Required MongoDB collection "${collectionName}" was not found in database "${dbName}".`);
    }
  }
};

const ensureIndexes = async (db: Db) => {
  await Promise.all([
    db.collection("orders").createIndex({ order_id: 1 }, { unique: true, name: "order_id_unique" }),
    db.collection("orders").createIndex({ "order_products_json.loading_allocations.loading_date": 1 }, { name: "order_loading_allocations_loading_date" }),
    db.collection("orders").createIndex({ "payment_agent_allocations_json.payment_agent_id": 1 }, { name: "order_payment_agent_allocations_agent_id" }),
    db.collection("customers").createIndex({ customer_id: 1 }, { unique: true, name: "customer_id_unique" }),
    db.collection("products").createIndex({ product_ref: 1 }, { unique: true, name: "product_ref_unique" }),
    db.collection("payment_agents").createIndex({ agent_id: 1 }, { unique: true, name: "agent_id_unique" }),
    db.collection("payment_agent_payments").createIndex({ payment_record_id: 1 }, { unique: true, name: "payment_record_id_unique" }),
    db.collection("recycle_bin_orders").createIndex({ order_id: 1 }, { unique: true, name: "recycle_order_id_unique" }),
    db.collection("recycle_bin_orders").createIndex({ deleted_at: -1 }, { name: "recycle_deleted_at_desc" }),
  ]);
};

export async function ensureMongoInfrastructure() {
  if (!globalThis.__tradeflowMongoReadyPromise) {
    globalThis.__tradeflowMongoReadyPromise = (async () => {
      const client = await getMongoClient();
      const db = client.db(dbName);
      if (!globalThis.__tradeflowMongoActiveDbLogged) {
        console.info(`[tradeflow] Active MongoDB database: ${dbName}`);
        globalThis.__tradeflowMongoActiveDbLogged = true;
      }
      await ensureRequiredCollections(db);
      await ensureIndexes(db);
    })().catch((error) => {
      clearMongoInfrastructureCache();
      clearMongoClientCache();
      throw error;
    });
  }
  return await globalThis.__tradeflowMongoReadyPromise;
}

export async function getMongoDb(): Promise<Db> {
  await ensureMongoInfrastructure();
  const client = await getMongoClient();
  return client.db(dbName);
}

export async function pingMongoDb() {
  const db = await getMongoDb();
  await db.command({ ping: 1 });
  return { ok: true, dbName, dnsServers: dns.getServers() };
}

export const getMongoDbName = () => dbName;
export const getConfiguredDnsServers = () => dns.getServers();
