const jsonHeaders = { "Content-Type": "application/json" };

export async function loadRecords<T>(endpoint: string): Promise<T[]> {
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`Unable to load ${endpoint}.`);
  return await response.json() as T[];
}

export async function createRecord<T>(endpoint: string, record: T): Promise<T> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(record),
  });
  if (!response.ok) throw new Error(`Unable to create record in ${endpoint}.`);
  return await response.json() as T;
}

export async function updateRecord<T>(endpoint: string, id: string, changes: Partial<T>): Promise<T> {
  const response = await fetch(endpoint, {
    method: "PATCH",
    headers: jsonHeaders,
    body: JSON.stringify({ id, ...changes }),
  });
  if (!response.ok) throw new Error(`Unable to update record in ${endpoint}.`);
  return await response.json() as T;
}

export async function deleteRecord(endpoint: string, id: string): Promise<void> {
  const response = await fetch(endpoint, {
    method: "DELETE",
    headers: jsonHeaders,
    body: JSON.stringify({ id }),
  });
  if (!response.ok) throw new Error(`Unable to delete record in ${endpoint}.`);
}

export async function uploadImage(file: File, uploadType?: "orders" | "products" | "dimensions"): Promise<string> {
  const formData = new FormData();
  formData.set("file", file);
  if (uploadType) formData.set("uploadType", uploadType);
  const response = await fetch("/api/uploads", {
    method: "POST",
    body: formData,
  });
  const payload = await response.json() as { error?: string; url?: string };
  if (!response.ok) throw new Error(payload.error || "Unable to upload image.");
  if (!payload.url) throw new Error("Upload did not return an image URL.");
  return payload.url;
}
