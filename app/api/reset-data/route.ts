import { NextResponse } from "next/server";
import { ensureMongoIndexes, getMongoDb } from "@/lib/mongodb";

export const runtime = "nodejs";

const resetConfirmationText = "RESET ALL APPLICATION DATA";
const targetCollectionNames = [
  "orders",
  "customers",
  "products",
  "payment_agents",
  "payment_agent_payments",
  "recycle_bin_orders",
] as const;

type ResetRequestBody = {
  confirmationText?: unknown;
};

const textValue = (value: unknown) => (value == null ? "" : String(value));

const getCollectionCounts = async (db: Awaited<ReturnType<typeof getMongoDb>>) => {
  const entries = await Promise.all(
    targetCollectionNames.map(async (collectionName) => [
      collectionName,
      await db.collection(collectionName).countDocuments({}),
    ] as const),
  );
  return Object.fromEntries(entries) as Record<typeof targetCollectionNames[number], number>;
};

export async function GET() {
  try {
    const db = await getMongoDb();
    return NextResponse.json({
      ok: true,
      databaseName: db.databaseName,
      targetCollections: targetCollectionNames,
      counts: await getCollectionCounts(db),
      requiredConfirmationText: resetConfirmationText,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Unable to preview reset." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: ResetRequestBody;

  try {
    body = await request.json() as ResetRequestBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (textValue(body.confirmationText).trim() !== resetConfirmationText) {
    return NextResponse.json({
      ok: false,
      error: `Type "${resetConfirmationText}" to reset application data.`,
      requiredConfirmationText: resetConfirmationText,
    }, { status: 400 });
  }

  try {
    const db = await getMongoDb();
    const beforeCounts = await getCollectionCounts(db);
    const deletedCounts: Record<string, number> = {};

    for (const collectionName of targetCollectionNames) {
      const result = await db.collection(collectionName).deleteMany({});
      deletedCounts[collectionName] = result.deletedCount;
    }

    await ensureMongoIndexes(db);
    const afterCounts = await getCollectionCounts(db);

    return NextResponse.json({
      ok: true,
      databaseName: db.databaseName,
      targetCollections: targetCollectionNames,
      beforeCounts,
      deletedCounts,
      afterCounts,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Unable to reset application data." },
      { status: 500 },
    );
  }
}
