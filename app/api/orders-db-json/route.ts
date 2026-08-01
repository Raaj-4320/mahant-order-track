import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

export const runtime = "nodejs";

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME;

const logOrdersDbJsonPipeline = (payload: Record<string, unknown>) => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    pipeline: "db-ui",
    layer: "api.orders-db-json",
    ...payload,
  }));
};

export async function GET() {
  logOrdersDbJsonPipeline({ event: "api.orders_db_json.get.received", stage: "start", direction: "ui-to-api" });
  const client = new MongoClient(MONGODB_URI || "");

  try {
    logOrdersDbJsonPipeline({ event: "api.orders_db_json.connection.initiated", stage: "start", direction: "server-to-db" });
    await client.connect();
    logOrdersDbJsonPipeline({ event: "api.orders_db_json.connection.confirmation_received", stage: "success", direction: "db-to-server" });
    const db = client.db(MONGODB_DB_NAME);
    logOrdersDbJsonPipeline({ event: "api.orders_db_json.database.selected", stage: "success", databaseName: MONGODB_DB_NAME });
    logOrdersDbJsonPipeline({ event: "api.orders_db_json.collections.list.initiated", stage: "start", direction: "server-to-db" });
    const collections = await db.listCollections().toArray();
    logOrdersDbJsonPipeline({ event: "api.orders_db_json.collections.list.confirmation_received", stage: "success", direction: "db-to-server", collectionCount: collections.length });

    if (collections.length === 0) {
      logOrdersDbJsonPipeline({ event: "api.orders_db_json.get.returning", stage: "success", direction: "api-to-ui", collectionCount: 0 });
      return NextResponse.json({
        ok: true,
        message: `No collections found in DB: ${MONGODB_DB_NAME}`,
        collections: {},
      });
    }

    const data = Object.fromEntries(
      await Promise.all(
        collections.map(async ({ name }) => {
          logOrdersDbJsonPipeline({ event: "api.orders_db_json.collection.query.initiated", stage: "start", direction: "server-to-db", collection: name, query: {} });
          const docs = await db.collection(name).find({}).toArray();
          logOrdersDbJsonPipeline({ event: "api.orders_db_json.collection.query.confirmation_received", stage: "success", direction: "db-to-server", collection: name, rowCount: docs.length });
          return [name, docs] as const;
        }),
      ),
    );

    logOrdersDbJsonPipeline({ event: "api.orders_db_json.get.returning", stage: "success", direction: "api-to-ui", collectionCount: Object.keys(data).length });
    return NextResponse.json({
      ok: true,
      databaseName: MONGODB_DB_NAME,
      collections: data,
    });
  } catch (err) {
    logOrdersDbJsonPipeline({ event: "api.orders_db_json.get.failure", stage: "failure", errorMessage: err instanceof Error ? err.message : String(err) });
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  } finally {
    await client.close();
    logOrdersDbJsonPipeline({ event: "api.orders_db_json.connection.closed", stage: "success", direction: "server-to-db" });
  }
}
