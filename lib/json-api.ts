import { NextResponse } from "next/server";
import { createRecord, deleteRecord, JsonStoreError, readCollection, updateRecord, type CollectionName } from "@/lib/json-store";

const errorResponse = (error: unknown, fallback: string) => {
  if (error instanceof JsonStoreError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json({ error: error instanceof Error ? error.message : fallback }, { status: 500 });
};

const parseBody = async (request: Request) => {
  try {
    return { body: await request.json() as unknown };
  } catch {
    return { error: NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }) };
  }
};

const getRequestId = (request: Request, body: unknown) => {
  if (body && typeof body === "object" && "id" in body) return String((body as { id?: unknown }).id || "");
  return new URL(request.url).searchParams.get("id") || "";
};

export const createCollectionHandlers = (collection: CollectionName) => ({
  async GET() {
    try {
      return NextResponse.json(await readCollection(collection));
    } catch (error) {
      return errorResponse(error, "Unable to read collection.");
    }
  },

  async POST(request: Request) {
    const parsed = await parseBody(request);
    if (parsed.error) return parsed.error;
    if (!parsed.body || typeof parsed.body !== "object" || Array.isArray(parsed.body)) {
      return NextResponse.json({ error: "Payload must be an object." }, { status: 400 });
    }
    try {
      const record = await createRecord(collection, parsed.body as Record<string, unknown>);
      return NextResponse.json(record, { status: 201 });
    } catch (error) {
      return errorResponse(error, "Unable to create record.");
    }
  },

  async PATCH(request: Request) {
    const parsed = await parseBody(request);
    if (parsed.error) return parsed.error;
    if (!parsed.body || typeof parsed.body !== "object" || Array.isArray(parsed.body)) {
      return NextResponse.json({ error: "Payload must be an object." }, { status: 400 });
    }
    const id = getRequestId(request, parsed.body);
    if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
    const { id: _id, ...changes } = parsed.body as Record<string, unknown>;
    try {
      const record = await updateRecord(collection, id, changes);
      if (!record) return NextResponse.json({ error: "Record not found." }, { status: 404 });
      return NextResponse.json(record);
    } catch (error) {
      return errorResponse(error, "Unable to update record.");
    }
  },

  async DELETE(request: Request) {
    const parsed = await parseBody(request);
    const body = parsed.error ? null : parsed.body;
    const id = getRequestId(request, body);
    if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
    try {
      const deleted = await deleteRecord(collection, id);
      if (!deleted) return NextResponse.json({ error: "Record not found." }, { status: 404 });
      return NextResponse.json({ ok: true });
    } catch (error) {
      return errorResponse(error, "Unable to delete record.");
    }
  },
});
