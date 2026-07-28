import { NextResponse } from "next/server";
import { JsonStoreError, listRecycledOrders, permanentlyDeleteRecycledOrder, restoreRecycledOrder } from "@/lib/json-store";

export const runtime = "nodejs";

const errorResponse = (error: unknown, fallback: string) => {
  if (error instanceof JsonStoreError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json({ error: error instanceof Error ? error.message : fallback }, { status: 500 });
};

const getRequestId = async (request: Request) => {
  try {
    const body = await request.json() as { id?: unknown };
    if (body?.id) return String(body.id);
  } catch {
    // Ignore invalid JSON here and fall back to query params.
  }
  return new URL(request.url).searchParams.get("id") || "";
};

export async function GET() {
  try {
    return NextResponse.json(await listRecycledOrders());
  } catch (error) {
    return errorResponse(error, "Unable to read recycled orders.");
  }
}

export async function POST(request: Request) {
  const id = await getRequestId(request);
  if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
  try {
    const restored = await restoreRecycledOrder(id);
    if (!restored) return NextResponse.json({ error: "Record not found." }, { status: 404 });
    return NextResponse.json(restored);
  } catch (error) {
    return errorResponse(error, "Unable to restore recycled order.");
  }
}

export async function DELETE(request: Request) {
  const id = await getRequestId(request);
  if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
  try {
    const deleted = await permanentlyDeleteRecycledOrder(id);
    if (!deleted) return NextResponse.json({ error: "Record not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error, "Unable to permanently delete recycled order.");
  }
}
