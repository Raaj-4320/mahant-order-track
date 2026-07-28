import { NextResponse } from "next/server";
import { getMongoClient, getMongoDbName } from "@/lib/mongodb";
import { JsonStoreError } from "@/lib/json-store";
import { textValue } from "@/lib/order-utils";

export const runtime = "nodejs";

const EDITABLE_FIELDS = [
  "marka",
  "detail1",
  "detail2",
  "detail3",
  "product_photo_url",
  "dimension_photo_url",
] as const;

type EditableField = (typeof EDITABLE_FIELDS)[number];
type ProductDocument = Record<string, unknown>;
type OrderDocument = Record<string, unknown> & {
  order_id?: string;
  order_number?: string;
  order_products_json?: Array<Record<string, unknown>>;
};

const sanitizeProduct = (product: ProductDocument | null) => {
  if (!product) return null;
  const { _id: mongoId, ...rest } = product;
  return {
    ...rest,
    _id: textValue(mongoId).trim(),
  };
};

const buildLinkedOrderImpact = (orders: OrderDocument[]) => {
  const orderNumbers = Array.from(
    new Set(
      orders.map((order) => textValue(order.order_number || order.order_id).trim()).filter(Boolean),
    ),
  );
  const lineCount = orders.reduce((sum, order) => (
    sum + (order.order_products_json || []).filter(
      (line: Record<string, unknown>) => textValue(line.product_ref).trim().length > 0,
    ).length
  ), 0);
  return {
    orderCount: orders.length,
    lineCount,
    orderNumbers,
  };
};

const getLinkedOrdersByProductRef = async (productRef: string) => {
  const client = await getMongoClient();
  const db = client.db(getMongoDbName());
  const orders = await db.collection<OrderDocument>("orders").find({
    "order_products_json.product_ref": productRef,
  }).project({
    _id: 0,
    order_id: 1,
    order_number: 1,
    order_products_json: 1,
  }).toArray();

  const normalizedOrders = orders.map((order) => ({
    ...order,
    order_products_json: (order.order_products_json || []).filter(
      (line: Record<string, unknown>) => textValue(line.product_ref).trim() === productRef,
    ),
  }));

  return {
    impact: buildLinkedOrderImpact(normalizedOrders),
  };
};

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

const buildProductPatch = (current: ProductDocument, changes: Record<string, unknown>) => {
  const patch: Partial<Record<EditableField, string>> = {};
  for (const field of EDITABLE_FIELDS) {
    if (!(field in changes)) continue;
    const nextValue = textValue(changes[field]).trim();
    const currentValue = textValue(current[field]).trim();
    if (nextValue !== currentValue) {
      patch[field] = nextValue;
    }
  }
  return patch;
};

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  }

  try {
    const client = await getMongoClient();
    const db = client.db(getMongoDbName());
    const product = await db.collection<ProductDocument>("products").findOne({ product_ref: id });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    const linked = await getLinkedOrdersByProductRef(textValue(product.product_ref).trim());
    return NextResponse.json({
      product: sanitizeProduct(product),
      linkedOrders: linked.impact,
    });
  } catch (error) {
    return errorResponse(error, "Unable to load product editor data.");
  }
}

export async function PATCH(request: Request) {
  const parsed = await parseBody(request);
  if (parsed.error) return parsed.error;
  if (!parsed.body || typeof parsed.body !== "object" || Array.isArray(parsed.body)) {
    return NextResponse.json({ error: "Payload must be an object." }, { status: 400 });
  }

  const { id, changes } = parsed.body as {
    id?: unknown;
    changes?: unknown;
  };

  const currentRef = textValue(id).trim();
  if (!currentRef) {
    return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  }
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
    return NextResponse.json({ error: "changes must be an object." }, { status: 400 });
  }

  try {
    const client = await getMongoClient();
    const db = client.db(getMongoDbName());
    const products = db.collection<ProductDocument>("products");
    const current = await products.findOne({ product_ref: currentRef });
    if (!current) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const patch = buildProductPatch(current, changes as Record<string, unknown>);
    if (Object.keys(patch).length > 0) {
      await products.updateOne({ product_ref: currentRef }, { $set: patch });
    }

    const updatedProduct = await products.findOne({ product_ref: currentRef });
    const refreshedLinked = await getLinkedOrdersByProductRef(currentRef);
    return NextResponse.json({
      product: sanitizeProduct(updatedProduct),
      linkedOrders: refreshedLinked.impact,
      patch,
    });
  } catch (error) {
    return errorResponse(error, "Unable to update product.");
  }
}
