import { NextResponse } from "next/server";
import { createCollectionHandlers } from "@/lib/json-api";
import { JsonStoreError, listRecycledOrders, restoreRecycledOrder, softDeleteOrder } from "@/lib/json-store";

export const runtime = "nodejs";

const handlers = createCollectionHandlers("orders");

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;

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

export async function DELETE(request: Request) {
  const id = await getRequestId(request);
  if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
  try {
    const deleted = await softDeleteOrder(id);
    if (!deleted) return NextResponse.json({ error: "Record not found." }, { status: 404 });
    return NextResponse.json({ ok: true, recycled: deleted });
  } catch (error) {
    return errorResponse(error, "Unable to delete order.");
  }
}

export async function PUT(request: Request) {
  const id = await getRequestId(request);
  if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
  try {
    const restored = await restoreRecycledOrder(id);
    if (!restored) return NextResponse.json({ error: "Record not found." }, { status: 404 });
    return NextResponse.json(restored);
  } catch (error) {
    return errorResponse(error, "Unable to restore order.");
  }
}

export async function HEAD() {
  try {
    const recycled = await listRecycledOrders();
    return new NextResponse(null, { status: 200, headers: { "x-recycled-orders-count": String(recycled.length) } });
  } catch (error) {
    return errorResponse(error, "Unable to inspect recycle bin.");
  }
}
