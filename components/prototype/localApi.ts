const jsonHeaders = { "Content-Type": "application/json" };

export type OrdersApiIntegrity = {
  scanned: number;
  valid: number;
  invalid: number;
};

export type OrdersApiResult<TOrder> = {
  orders: TOrder[];
  integrity: OrdersApiIntegrity;
  total?: number;
};

let ordersFetchInFlight: Promise<OrdersApiResult<unknown>> | null = null;
const recordsCache = new Map<string, unknown[]>();
const recordsFetchesInFlight = new Map<string, Promise<unknown[]>>();

export const clearRecordsCache = () => {
  ordersFetchInFlight = null;
  recordsCache.clear();
  recordsFetchesInFlight.clear();
};

const logUiPipeline = (payload: Record<string, unknown>) => {
  void payload;
};

const logOrderUpdateTrace = (payload: Record<string, unknown>) => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    trace: "order-update",
    layer: "ui.localApi",
    ...payload,
  }));
};

const recordMatchesId = (entry: unknown, id: string) => {
  if (!entry || typeof entry !== "object") return false;
  const record = entry as Record<string, unknown>;
  return [record.id, record.order_id, record.customer_id, record.product_ref, record.agent_id, record.payment_record_id]
    .some((value) => String(value || "") === id);
};

export async function loadRecords<T>(endpoint: string): Promise<T[]> {
  const cachedRows = recordsCache.get(endpoint);
  if (cachedRows) {
    logUiPipeline({ event: "ui.fetch.cache_hit", stage: "success", direction: "memory-to-ui", method: "GET", endpoint, rowCount: cachedRows.length });
    return cachedRows as T[];
  }

  if (!recordsFetchesInFlight.has(endpoint)) {
    recordsFetchesInFlight.set(endpoint, (async () => {
      logUiPipeline({ event: "ui.fetch.initiated", stage: "start", direction: "ui-to-api", method: "GET", endpoint });
      const response = await fetch(endpoint);
      logUiPipeline({ event: "ui.fetch.confirmation_received", stage: response.ok ? "success" : "failure", direction: "api-to-ui", method: "GET", endpoint, status: response.status });
      if (!response.ok) throw new Error(`Unable to load ${endpoint}.`);
      const data = await response.json() as T[] | { orders?: T[] };
      const rows = Array.isArray(data) ? data : Array.isArray(data.orders) ? data.orders : [];
      recordsCache.set(endpoint, rows as unknown[]);
      logUiPipeline({ event: "ui.fetch.data_returned", stage: "success", direction: "api-to-ui", method: "GET", endpoint, rowCount: rows.length });
      return rows as unknown[];
    })().finally(() => {
      recordsFetchesInFlight.delete(endpoint);
    }));
  } else {
    logUiPipeline({ event: "ui.fetch.inflight_reuse", stage: "success", direction: "memory-to-ui", method: "GET", endpoint });
  }

  return await recordsFetchesInFlight.get(endpoint) as T[];
}

export async function loadOrdersResult<TOrder>(): Promise<OrdersApiResult<TOrder>> {
  const endpoint = "/api/orders";
  logUiPipeline({ event: "ui.fetch.initiated", stage: "start", direction: "ui-to-api", method: "GET", endpoint });
  if (!ordersFetchInFlight) {
    ordersFetchInFlight = loadRecords<unknown>(endpoint)
      .then((orders) => ({
        orders,
        integrity: { scanned: orders.length, valid: orders.length, invalid: 0 },
        total: orders.length,
      }))
      .finally(() => {
        ordersFetchInFlight = null;
      });
  } else {
    logUiPipeline({ event: "ui.fetch.load_balanced_reuse", stage: "success", direction: "ui-to-api", method: "GET", endpoint });
  }

  return await ordersFetchInFlight as OrdersApiResult<TOrder>;
}

export async function createRecord<T>(endpoint: string, record: T): Promise<T> {
  logUiPipeline({ event: "ui.fetch.initiated", stage: "start", direction: "ui-to-api", method: "POST", endpoint });
  const response = await fetch(endpoint, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(record),
  });
  logUiPipeline({ event: "ui.fetch.confirmation_received", stage: response.ok ? "success" : "failure", direction: "api-to-ui", method: "POST", endpoint, status: response.status });
  if (!response.ok) throw new Error(`Unable to create record in ${endpoint}.`);
  const data = await response.json() as T;
  const cachedRows = recordsCache.get(endpoint);
  if (cachedRows) recordsCache.set(endpoint, [data as unknown, ...cachedRows]);
  logUiPipeline({ event: "ui.fetch.data_returned", stage: "success", direction: "api-to-ui", method: "POST", endpoint });
  return data;
}

export async function updateRecord<T>(endpoint: string, id: string, changes: Partial<T>): Promise<T> {
  if (endpoint === "/api/orders") {
    logOrderUpdateTrace({
      event: "ui.patch.initiated",
      stage: "start",
      direction: "ui-to-api",
      method: "PATCH",
      endpoint,
      orderId: id,
      changedFields: Object.keys(changes as Record<string, unknown>),
    });
  }
  const response = await fetch(endpoint, {
    method: "PATCH",
    headers: jsonHeaders,
    body: JSON.stringify({ id, ...changes }),
  });
  if (endpoint === "/api/orders") {
    logOrderUpdateTrace({
      event: "ui.patch.confirmation_received",
      stage: response.ok ? "success" : "failure",
      direction: "api-to-ui",
      method: "PATCH",
      endpoint,
      orderId: id,
      status: response.status,
    });
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: string } | null;
    if (endpoint === "/api/orders") {
      logOrderUpdateTrace({
        event: "ui.patch.error_payload_received",
        stage: "failure",
        direction: "api-to-ui",
        method: "PATCH",
        endpoint,
        orderId: id,
        status: response.status,
        errorMessage: payload?.error || `Unable to update record in ${endpoint}.`,
      });
    }
    throw new Error(payload?.error || `Unable to update record in ${endpoint}.`);
  }
  const data = await response.json() as T;
  const cachedRows = recordsCache.get(endpoint);
  if (cachedRows) recordsCache.set(endpoint, cachedRows.map((entry) => recordMatchesId(entry, id) ? data as unknown : entry));
  if (endpoint === "/api/orders") {
    logOrderUpdateTrace({
      event: "ui.patch.data_returned",
      stage: "success",
      direction: "api-to-ui",
      method: "PATCH",
      endpoint,
      orderId: id,
    });
  }
  return data;
}

export async function deleteRecord(endpoint: string, id: string): Promise<void> {
  logUiPipeline({ event: "ui.fetch.initiated", stage: "start", direction: "ui-to-api", method: "DELETE", endpoint, id });
  const response = await fetch(endpoint, {
    method: "DELETE",
    headers: jsonHeaders,
    body: JSON.stringify({ id }),
  });
  logUiPipeline({ event: "ui.fetch.confirmation_received", stage: response.ok ? "success" : "failure", direction: "api-to-ui", method: "DELETE", endpoint, id, status: response.status });
  if (!response.ok) throw new Error(`Unable to delete record in ${endpoint}.`);
  const cachedRows = recordsCache.get(endpoint);
  if (cachedRows) recordsCache.set(endpoint, cachedRows.filter((entry) => !recordMatchesId(entry, id)));
}

export async function uploadImage(file: File, uploadType?: "orders" | "products" | "dimensions"): Promise<string> {
  logUiPipeline({ event: "ui.upload.initiated", stage: "start", direction: "ui-to-api", method: "POST", endpoint: "/api/uploads", uploadType });
  const formData = new FormData();
  formData.set("file", file);
  if (uploadType) formData.set("uploadType", uploadType);
  const response = await fetch("/api/uploads", {
    method: "POST",
    body: formData,
  });
  const payload = await response.json() as { error?: string; url?: string };
  logUiPipeline({ event: "ui.upload.confirmation_received", stage: response.ok ? "success" : "failure", direction: "api-to-ui", method: "POST", endpoint: "/api/uploads", status: response.status, hasUrl: Boolean(payload.url) });
  if (!response.ok) throw new Error(payload.error || "Unable to upload image.");
  if (!payload.url) throw new Error("Upload did not return an image URL.");
  return payload.url;
}
