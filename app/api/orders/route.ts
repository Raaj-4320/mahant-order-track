import { NextResponse } from "next/server";
import { JsonStoreError, listRecycledOrders, restoreRecycledOrder, softDeleteOrder } from "@/lib/json-store";
import { createOrder, readOrdersWithIntegrity, updateOrder } from "@/lib/order-engine";
import { PaymentIntegrityError } from "@/lib/payment-domain";

export const runtime = "nodejs";

const logOrdersApiPipeline = (payload: Record<string, unknown>) => {
  void payload;
};

const logOrderUpdateTrace = (payload: Record<string, unknown>) => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    trace: "order-update",
    layer: "api.orders",
    ...payload,
  }));
};

const logField = (record: unknown, fieldName: string) =>
  record && typeof record === "object" && fieldName in record
    ? (record as Record<string, unknown>)[fieldName]
    : "";

const errorResponse = (error: unknown, fallback: string) => {
  logOrdersApiPipeline({
    event: "api.orders.error_response",
    stage: "failure",
    errorName: error instanceof Error ? error.name : "Unknown",
    errorMessage: error instanceof Error ? error.message : fallback,
  });
  if (error instanceof JsonStoreError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof PaymentIntegrityError) {
    return NextResponse.json({ error: error.message }, { status: 422 });
  }
  return NextResponse.json({ error: error instanceof Error ? error.message : fallback }, { status: 500 });
};

const parseBody = async (request: Request) => {
  logOrdersApiPipeline({ event: "api.orders.parse_body.initiated", stage: "start", method: request.method });
  try {
    const body = await request.json() as unknown;
    logOrdersApiPipeline({ event: "api.orders.parse_body.confirmation_received", stage: "success", method: request.method });
    return { body };
  } catch {
    logOrdersApiPipeline({ event: "api.orders.parse_body.failure", stage: "failure", method: request.method });
    return { error: NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }) };
  }
};

export async function GET(request: Request) {
  logOrdersApiPipeline({ event: "api.orders.get.received", stage: "start", direction: "ui-to-api", method: request.method });
  try {
    const result = await readOrdersWithIntegrity();
    logOrdersApiPipeline({
      event: "api.orders.get.returning",
      stage: "success",
      direction: "api-to-ui",
      rowCount: result.orders.length,
      scanned: result.summary.scanned,
      invalid: result.summary.invalid,
    });
    return NextResponse.json({
      orders: result.orders,
      integrity: result.summary,
      total: result.orders.length,
    });
  } catch (error) {
    return errorResponse(error, "Unable to read orders.");
  }
}

export async function POST(request: Request) {
  logOrdersApiPipeline({ event: "api.orders.post.received", stage: "start", direction: "ui-to-api", method: request.method });
  const parsed = await parseBody(request);
  if (parsed.error) return parsed.error;
  if (!parsed.body || typeof parsed.body !== "object" || Array.isArray(parsed.body)) {
    return NextResponse.json({ error: "Payload must be an object." }, { status: 400 });
  }
  try {
    const created = await createOrder(parsed.body as Record<string, unknown>);
    logOrdersApiPipeline({ event: "api.orders.post.returning", stage: "success", direction: "api-to-ui", orderId: logField(created, "order_id"), orderNumber: logField(created, "order_number") });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return errorResponse(error, "Unable to create order.");
  }
}

export async function PATCH(request: Request) {
  logOrderUpdateTrace({ event: "api.patch.received", stage: "start", direction: "ui-to-api", method: request.method });
  const parsed = await parseBody(request);
  if (parsed.error) return parsed.error;
  if (!parsed.body || typeof parsed.body !== "object" || Array.isArray(parsed.body)) {
    logOrderUpdateTrace({ event: "api.patch.invalid_payload", stage: "failure", direction: "api-to-ui", method: request.method });
    return NextResponse.json({ error: "Payload must be an object." }, { status: 400 });
  }
  const { id, ...changes } = parsed.body as Record<string, unknown>;
  const orderId = String(id || new URL(request.url).searchParams.get("id") || "");
  logOrderUpdateTrace({
    event: "api.patch.body_received",
    stage: "success",
    direction: "ui-to-api",
    method: request.method,
    orderId,
    changedFields: Object.keys(changes),
  });
  if (!orderId) {
    logOrderUpdateTrace({ event: "api.patch.missing_order_id", stage: "failure", direction: "api-to-ui", method: request.method });
    return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
  }
  try {
    logOrderUpdateTrace({ event: "api.patch.engine_call.initiated", stage: "start", direction: "api-to-engine", orderId });
    const record = await updateOrder(orderId, changes);
    if (!record) {
      logOrderUpdateTrace({ event: "api.patch.not_found", stage: "failure", direction: "api-to-ui", orderId });
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
    logOrderUpdateTrace({
      event: "api.patch.returning",
      stage: "success",
      direction: "api-to-ui",
      orderId: logField(record, "order_id"),
      orderNumber: logField(record, "order_number"),
    });
    return NextResponse.json(record);
  } catch (error) {
    logOrderUpdateTrace({
      event: "api.patch.failure",
      stage: "failure",
      direction: "api-to-ui",
      orderId,
      errorName: error instanceof Error ? error.name : "Unknown",
      errorMessage: error instanceof Error ? error.message : "Unable to update order.",
      status: error instanceof JsonStoreError ? error.status : error instanceof PaymentIntegrityError ? 422 : 500,
    });
    return errorResponse(error, "Unable to update order.");
  }
}

const getRequestId = async (request: Request) => {
  logOrdersApiPipeline({ event: "api.orders.request_id.extract.initiated", stage: "start", method: request.method });
  try {
    const body = await request.json() as { id?: unknown };
    if (body?.id) {
      const id = String(body.id);
      logOrdersApiPipeline({ event: "api.orders.request_id.extract.confirmation_received", stage: "success", source: "body", id });
      return id;
    }
  } catch {
    // Ignore invalid JSON here and fall back to query params.
  }
  const id = new URL(request.url).searchParams.get("id") || "";
  logOrdersApiPipeline({ event: "api.orders.request_id.extract.confirmation_received", stage: "success", source: "query", id });
  return id;
};

export async function DELETE(request: Request) {
  logOrdersApiPipeline({ event: "api.orders.delete.received", stage: "start", direction: "ui-to-api", method: request.method });
  const id = await getRequestId(request);
  if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
  try {
    const deleted = await softDeleteOrder(id);
    if (!deleted) return NextResponse.json({ error: "Record not found." }, { status: 404 });
    logOrdersApiPipeline({ event: "api.orders.delete.returning", stage: "success", direction: "api-to-ui", orderId: id });
    return NextResponse.json({ ok: true, recycled: deleted });
  } catch (error) {
    return errorResponse(error, "Unable to delete order.");
  }
}

export async function PUT(request: Request) {
  logOrdersApiPipeline({ event: "api.orders.put.received", stage: "start", direction: "ui-to-api", method: request.method });
  const id = await getRequestId(request);
  if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
  try {
    const restored = await restoreRecycledOrder(id);
    if (!restored) return NextResponse.json({ error: "Record not found." }, { status: 404 });
    logOrdersApiPipeline({ event: "api.orders.put.returning", stage: "success", direction: "api-to-ui", orderId: id });
    return NextResponse.json(restored);
  } catch (error) {
    return errorResponse(error, "Unable to restore order.");
  }
}

export async function HEAD() {
  logOrdersApiPipeline({ event: "api.orders.head.received", stage: "start", direction: "ui-to-api", method: "HEAD" });
  try {
    const recycled = await listRecycledOrders();
    logOrdersApiPipeline({ event: "api.orders.head.returning", stage: "success", direction: "api-to-ui", recycledCount: recycled.length });
    return new NextResponse(null, { status: 200, headers: { "x-recycled-orders-count": String(recycled.length) } });
  } catch (error) {
    return errorResponse(error, "Unable to inspect recycle bin.");
  }
}
