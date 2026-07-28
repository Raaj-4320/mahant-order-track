"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Copy, ImagePlus, RefreshCcw, Search, Trash2, Upload, X } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { loadRecords, uploadImage } from "./localApi";
import { type PrototypeProduct } from "./staticData";
import { textValue } from "@/lib/order-utils";

type ProductEditorRecord = {
  _id: string;
  product_ref: string;
  marka: string;
  detail1: string;
  detail2: string;
  detail3: string;
  product_photo_url: string;
  dimension_photo_url: string;
};

type LinkedOrdersImpact = {
  orderCount: number;
  lineCount: number;
  orderNumbers: string[];
};

type ProductEditorResponse = {
  product: Record<string, unknown>;
  linkedOrders: LinkedOrdersImpact;
  patch?: Record<string, string>;
};

type ImagePreviewState = {
  product_photo_url: string | null;
  dimension_photo_url: string | null;
};

const BUSINESS_FIELDS = [
  "marka",
  "detail1",
  "detail2",
  "detail3",
  "product_photo_url",
  "dimension_photo_url",
] as const;

type BusinessField = (typeof BUSINESS_FIELDS)[number];

const FIELD_LABELS: Record<BusinessField, string> = {
  marka: "Marka",
  detail1: "Detail 1",
  detail2: "Detail 2",
  detail3: "Detail 3",
  product_photo_url: "Product Image URL",
  dimension_photo_url: "Dimension Image URL",
};

type ProductRecordLike = Partial<Record<keyof ProductEditorRecord, unknown>> | PrototypeProduct | null | undefined;

const normalizeProduct = (product?: Record<string, unknown> | PrototypeProduct | null): ProductEditorRecord => {
  const source = (product || {}) as Record<string, unknown>;
  return {
    _id: textValue(source._id).trim(),
    product_ref: textValue(source.product_ref).trim(),
    marka: textValue(source.marka).trim(),
    detail1: textValue(source.detail1).trim(),
    detail2: textValue(source.detail2).trim(),
    detail3: textValue(source.detail3).trim(),
    product_photo_url: textValue(source.product_photo_url).trim(),
    dimension_photo_url: textValue(source.dimension_photo_url).trim(),
  };
};

const getDisplayDetails = (record?: ProductRecordLike) =>
  [record?.detail1, record?.detail2, record?.detail3].map((value) => textValue(value).trim()).filter(Boolean);

const getDisplayTitle = (record?: ProductRecordLike) => {
  const marka = textValue(record?.marka).trim();
  const details = getDisplayDetails(record);
  if (marka) return marka;
  if (details.length > 0) return details.join(" / ");
  return "Unnamed Product";
};

const getDisplaySubtitle = (record?: ProductRecordLike) => {
  const details = getDisplayDetails(record);
  return details.length > 0 ? details.join(" / ") : "No detail fields assigned yet";
};

const getThumbnailUrl = (record?: ProductRecordLike) =>
  textValue(record?.product_photo_url || record?.dimension_photo_url).trim();

const getChangedFields = (original: ProductEditorRecord | null, draft: ProductEditorRecord | null) => {
  if (!original || !draft) return [] as BusinessField[];
  return BUSINESS_FIELDS.filter((field) => original[field] !== draft[field]);
};

const buildPatch = (original: ProductEditorRecord | null, draft: ProductEditorRecord | null) => {
  if (!original || !draft) return {} as Partial<Record<BusinessField, string>>;
  return Object.fromEntries(
    BUSINESS_FIELDS
      .filter((field) => original[field] !== draft[field])
      .map((field) => [field, draft[field]]),
  ) as Partial<Record<BusinessField, string>>;
};

const imageLabel = (field: "product_photo_url" | "dimension_photo_url") =>
  field === "product_photo_url" ? "Product Image" : "Dimension Image";

async function fetchProductEditorData(productRef: string): Promise<ProductEditorResponse> {
  const response = await fetch(`/api/products/image-edit?id=${encodeURIComponent(productRef)}`, { cache: "no-store" });
  const payload = await response.json() as ProductEditorResponse & { error?: string };
  if (!response.ok) {
    throw new Error(payload.error || "Unable to load product editor data.");
  }
  return payload;
}

export function PrototypeProductImageEditPage() {
  const router = useRouter();
  const [products, setProducts] = useState<PrototypeProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [selectedRef, setSelectedRef] = useState("");
  const [originalRecord, setOriginalRecord] = useState<ProductEditorRecord | null>(null);
  const [draftRecord, setDraftRecord] = useState<ProductEditorRecord | null>(null);
  const [linkedOrders, setLinkedOrders] = useState<LinkedOrdersImpact>({ orderCount: 0, lineCount: 0, orderNumbers: [] });
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [recordError, setRecordError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showTechnicalData, setShowTechnicalData] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<ImagePreviewState>({ product_photo_url: null, dimension_photo_url: null });
  const [uploadingField, setUploadingField] = useState<keyof ImagePreviewState | null>(null);
  const [previewOverlay, setPreviewOverlay] = useState<{ url: string; label: string } | null>(null);
  const [copiedField, setCopiedField] = useState<string>("");
  const productImageInputRef = useRef<HTMLInputElement | null>(null);
  const dimensionImageInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingProducts(true);
    loadRecords<PrototypeProduct>("/api/products")
      .then((rows) => {
        if (cancelled) return;
        setProducts(rows);
        setProductsError("");
        if (!selectedRef && rows[0]?.product_ref) {
          setSelectedRef(textValue(rows[0].product_ref).trim());
        }
      })
      .catch((error) => {
        if (cancelled) return;
        setProductsError(error instanceof Error ? error.message : "Unable to load products.");
      })
      .finally(() => {
        if (!cancelled) setLoadingProducts(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();
    const rows = [...products].sort((left, right) =>
      getDisplayTitle(left).localeCompare(getDisplayTitle(right)),
    );
    if (!normalizedQuery) return rows;
    return rows.filter((product) => [
      product.marka,
      product.detail1,
      product.detail2,
      product.detail3,
      product.product_ref,
      product.product_photo_url,
      product.dimension_photo_url,
    ].join(" ").toLowerCase().includes(normalizedQuery));
  }, [deferredQuery, products]);

  useEffect(() => {
    if (!filteredProducts.length) {
      setSelectedRef("");
      return;
    }
    if (!selectedRef || !filteredProducts.some((product) => textValue(product.product_ref).trim() === selectedRef)) {
      setSelectedRef(textValue(filteredProducts[0]?.product_ref).trim());
    }
  }, [filteredProducts, selectedRef]);

  useEffect(() => {
    if (!selectedRef) {
      setOriginalRecord(null);
      setDraftRecord(null);
      setLinkedOrders({ orderCount: 0, lineCount: 0, orderNumbers: [] });
      return;
    }
    let cancelled = false;
    setLoadingRecord(true);
    setRecordError("");
    setSuccessMessage("");
    fetchProductEditorData(selectedRef)
      .then((payload) => {
        if (cancelled) return;
        const normalized = normalizeProduct(payload.product);
        setOriginalRecord(normalized);
        setDraftRecord(normalized);
        setLinkedOrders(payload.linkedOrders);
        setShowTechnicalData(false);
        setImagePreviews({ product_photo_url: null, dimension_photo_url: null });
      })
      .catch((error) => {
        if (cancelled) return;
        setRecordError(error instanceof Error ? error.message : "Unable to load product record.");
      })
      .finally(() => {
        if (!cancelled) setLoadingRecord(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedRef]);

  useEffect(() => () => {
    Object.values(imagePreviews).forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
  }, [imagePreviews]);

  const changedFields = useMemo(() => getChangedFields(originalRecord, draftRecord), [originalRecord, draftRecord]);
  const patch = useMemo(() => buildPatch(originalRecord, draftRecord), [originalRecord, draftRecord]);
  const selectedIndex = useMemo(
    () => filteredProducts.findIndex((product) => textValue(product.product_ref).trim() === selectedRef),
    [filteredProducts, selectedRef],
  );
  const displayTitle = useMemo(() => getDisplayTitle(draftRecord || originalRecord), [draftRecord, originalRecord]);
  const displaySubtitle = useMemo(() => getDisplaySubtitle(draftRecord || originalRecord), [draftRecord, originalRecord]);

  const copyValue = async (label: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => {
        setCopiedField((current) => current === label ? "" : current);
      }, 1500);
    } catch {
      setRecordError(`Unable to copy ${label}.`);
    }
  };

  const setDraftField = (field: BusinessField, value: string) => {
    setDraftRecord((current) => current ? { ...current, [field]: value } : current);
    setSuccessMessage("");
    setRecordError("");
  };

  const handleSelectImage = async (field: keyof ImagePreviewState, file: File | null) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setImagePreviews((current) => {
      if (current[field]) URL.revokeObjectURL(current[field]!);
      return { ...current, [field]: objectUrl };
    });
    setUploadingField(field);
    setRecordError("");
    setSuccessMessage("");
    try {
      const uploadedUrl = await uploadImage(file, field === "dimension_photo_url" ? "dimensions" : "products");
      setDraftRecord((current) => current ? { ...current, [field]: uploadedUrl } : current);
    } catch (error) {
      setRecordError(error instanceof Error ? error.message : "Unable to upload image.");
      setImagePreviews((current) => {
        if (current[field]) URL.revokeObjectURL(current[field]!);
        return { ...current, [field]: null };
      });
    } finally {
      setUploadingField((current) => current === field ? null : current);
    }
  };

  const resetChanges = () => {
    if (!originalRecord) return;
    setDraftRecord(originalRecord);
    setRecordError("");
    setSuccessMessage("");
    setImagePreviews((current) => {
      Object.values(current).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
      return { product_photo_url: null, dimension_photo_url: null };
    });
  };

  const refreshProducts = async (nextSelectedRef?: string) => {
    const rows = await loadRecords<PrototypeProduct>("/api/products");
    setProducts(rows);
    const nextRef = nextSelectedRef || selectedRef;
    if (nextRef) setSelectedRef(nextRef);
  };

  const saveChanges = async () => {
    if (!draftRecord || !originalRecord || saving || changedFields.length === 0) return;
    setSaving(true);
    setRecordError("");
    setSuccessMessage("");
    try {
      const response = await fetch("/api/products/image-edit", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: originalRecord.product_ref,
          changes: patch,
        }),
      });
      const payload = await response.json() as ProductEditorResponse & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Unable to update product.");
      }
      const normalized = normalizeProduct(payload.product);
      setOriginalRecord(normalized);
      setDraftRecord(normalized);
      setLinkedOrders(payload.linkedOrders);
      setShowConfirm(false);
      setSuccessMessage(`Updated ${getDisplayTitle(normalized)} successfully.`);
      setImagePreviews((current) => {
        Object.values(current).forEach((url) => {
          if (url) URL.revokeObjectURL(url);
        });
        return { product_photo_url: null, dimension_photo_url: null };
      });
      await refreshProducts(normalized.product_ref);
    } catch (error) {
      setRecordError(error instanceof Error ? error.message : "Unable to update product.");
    } finally {
      setSaving(false);
    }
  };

  const renderImageEditor = (field: keyof ImagePreviewState, label: string, currentUrl: string, editedUrl: string) => {
    const previewUrl = imagePreviews[field] || editedUrl;
    const fileInputRef = field === "product_photo_url" ? productImageInputRef : dimensionImageInputRef;
    return (
      <div className="grid gap-3">
        <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{label}</div>
        <div className="grid gap-3 lg:grid-cols-2">
          {[{ title: "Current", url: currentUrl, editable: false }, { title: "Edited", url: previewUrl, editable: true }].map((entry) => (
            <div
              key={`${label}-${entry.title}`}
              className={`rounded-[18px] border p-3 ${entry.title === "Edited" && currentUrl !== editedUrl ? "border-sky-200 bg-sky-50/40" : "border-border bg-bg-card"}`}
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{entry.title}</div>
                {entry.editable ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-[12px] font-medium text-fg transition-colors hover:bg-bg-subtle"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploadingField === field ? <RefreshCcw size={13} className="animate-spin" /> : <Upload size={13} />}
                      {uploadingField === field ? "Uploading" : "Replace"}
                    </button>
                    <button
                      type="button"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-rose-600 transition-colors hover:bg-rose-50"
                      onClick={() => setDraftField(field, "")}
                      aria-label={`Remove ${label}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ) : null}
              </div>
              <div className="grid min-h-[220px] place-items-center overflow-hidden rounded-[16px] border border-border bg-bg-subtle">
                {entry.url ? (
                  <button
                    type="button"
                    className="grid h-full w-full place-items-center overflow-hidden bg-transparent"
                    onClick={() => setPreviewOverlay({ url: entry.url, label })}
                  >
                    <img src={entry.url} alt="" className="h-full max-h-[220px] w-full object-contain" />
                  </button>
                ) : (
                  <div className="grid place-items-center gap-2 px-4 py-10 text-center text-[13px] text-fg-muted">
                    <ImagePlus size={22} />
                    <div>No image selected</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderBusinessFieldCard = (field: Exclude<BusinessField, "product_photo_url" | "dimension_photo_url">, record: ProductEditorRecord, changed = false) => (
    <div key={field} className={`rounded-[16px] border p-3 ${changed ? "border-amber-200 bg-amber-50/50" : "border-border bg-bg-card"}`}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{FIELD_LABELS[field]}</div>
      <div className="mt-2 break-words text-[13px] text-fg">{record[field] || <span className="text-fg-muted">Empty</span>}</div>
    </div>
  );

  return (
    <PageShell title="Product Image Edit">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-5 py-5 xl:px-6">
        <section className="rounded-[24px] border border-border bg-bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">Product Record Cleanup</div>
              <div className="mt-2 text-[28px] font-semibold tracking-[-0.02em] text-fg">Direct Mongo product image editor</div>
              <div className="mt-2 max-w-[860px] text-[13px] leading-6 text-fg-muted">
                Edit only the product business fields, compare before and after clearly, and save a minimal patch back to MongoDB.
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" onClick={() => router.push("/products")}><ArrowLeft size={14} />Back to Products</Button>
              <Button variant="secondary" onClick={resetChanges} disabled={!changedFields.length || loadingRecord || saving}><RefreshCcw size={14} />Reset Changes</Button>
              <Button variant="primary" onClick={() => setShowConfirm(true)} disabled={!changedFields.length || loadingRecord || saving}>
                <Check size={14} />Update
              </Button>
            </div>
          </div>
        </section>

        {productsError ? <div className="rounded-[20px] border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">{productsError}</div> : null}
        {recordError ? <div className="rounded-[20px] border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">{recordError}</div> : null}
        {successMessage ? <div className="rounded-[20px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-700">{successMessage}</div> : null}

        <div className="grid gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
          <section className="rounded-[24px] border border-border bg-bg-card p-4">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search marka, details, refs, or image filename..."
              leadingIcon={<Search size={14} />}
            />
            <div className="mt-4 flex items-center justify-between text-[12px] text-fg-muted">
              <div>{loadingProducts ? "Loading products..." : `${filteredProducts.length} products`}</div>
              <div>{selectedIndex >= 0 ? `${selectedIndex + 1} selected` : "No selection"}</div>
            </div>
            <div className="mt-4 max-h-[calc(100vh-320px)] space-y-2 overflow-y-auto pr-1">
              {loadingProducts ? (
                <div className="rounded-[18px] border border-dashed border-border px-4 py-8 text-center text-[13px] text-fg-muted">Loading product catalog...</div>
              ) : filteredProducts.length === 0 ? (
                <div className="rounded-[18px] border border-dashed border-border px-4 py-8 text-center text-[13px] text-fg-muted">No products match the current search.</div>
              ) : filteredProducts.map((product) => {
                const ref = textValue(product.product_ref).trim();
                const isActive = ref === selectedRef;
                const thumbnailUrl = getThumbnailUrl(product);
                return (
                  <button
                    key={ref}
                    type="button"
                    onClick={() => setSelectedRef(ref)}
                    className={`w-full rounded-[18px] border px-4 py-3 text-left transition-colors ${isActive ? "border-slate-900 bg-slate-900 text-white" : "border-border bg-white hover:bg-bg-subtle"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[14px] border ${isActive ? "border-white/15 bg-white/10" : "border-border bg-bg-subtle"}`}>
                        {thumbnailUrl ? (
                          <img src={thumbnailUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <ImagePlus size={16} className={isActive ? "text-white/70" : "text-fg-subtle"} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className={`truncate text-[14px] font-semibold ${isActive ? "text-white" : "text-fg"}`}>{getDisplayTitle(product)}</div>
                        <div className={`mt-1 line-clamp-2 text-[12px] leading-5 ${isActive ? "text-white/80" : "text-fg-muted"}`}>{getDisplaySubtitle(product)}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="min-w-0 rounded-[24px] border border-border bg-bg-card p-5">
            {!selectedRef ? (
              <div className="grid min-h-[420px] place-items-center rounded-[20px] border border-dashed border-border text-[14px] text-fg-muted">Select a product to begin editing.</div>
            ) : loadingRecord || !originalRecord || !draftRecord ? (
              <div className="grid min-h-[420px] place-items-center rounded-[20px] border border-dashed border-border text-[14px] text-fg-muted">Loading product record...</div>
            ) : (
              <div className="grid gap-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-[24px] font-semibold tracking-[-0.02em] text-fg">{displayTitle}</div>
                    <div className="mt-1 text-[13px] text-fg-muted">{displaySubtitle}</div>
                    <div className="mt-2 text-[13px] text-fg-muted">{linkedOrders.lineCount} linked order lines across {linkedOrders.orderCount} orders</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={() => selectedIndex > 0 && setSelectedRef(textValue(filteredProducts[selectedIndex - 1]?.product_ref).trim())} disabled={selectedIndex <= 0}>
                      <ChevronLeft size={14} />Previous Product
                    </Button>
                    <Button variant="secondary" onClick={() => selectedIndex >= 0 && selectedIndex < filteredProducts.length - 1 && setSelectedRef(textValue(filteredProducts[selectedIndex + 1]?.product_ref).trim())} disabled={selectedIndex < 0 || selectedIndex >= filteredProducts.length - 1}>
                      Next Product<ChevronRight size={14} />
                    </Button>
                  </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <section className="rounded-[20px] border border-border bg-white p-4">
                    <div className="mb-4 text-[18px] font-semibold text-fg">Current Record</div>
                    <div className="grid gap-3 md:grid-cols-2">
                      {(["marka", "detail1", "detail2", "detail3"] as const).map((field) => renderBusinessFieldCard(field, originalRecord, changedFields.includes(field)))}
                    </div>
                    <div className="mt-5 rounded-[18px] border border-border bg-bg-subtle/25 p-4">
                      <button type="button" onClick={() => setShowTechnicalData((current) => !current)} className="flex w-full items-center justify-between gap-3 text-left">
                        <div>
                          <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-fg-subtle">Technical Data</div>
                          <div className="mt-1 text-[13px] text-fg-muted">Read-only internal references used for MongoDB identity and linked orders.</div>
                        </div>
                        <span className="text-[12px] font-semibold text-fg">{showTechnicalData ? "Hide" : "Show"}</span>
                      </button>
                      {showTechnicalData ? (
                        <div className="mt-4 grid gap-3 md:grid-cols-2">
                          {[
                            { label: "_id", value: originalRecord._id },
                            { label: "product_ref", value: originalRecord.product_ref },
                          ].map((entry) => (
                            <div key={entry.label} className="rounded-[16px] border border-border bg-white p-3">
                              <div className="flex items-center justify-between gap-2">
                                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{entry.label}</div>
                                <button
                                  type="button"
                                  onClick={() => { void copyValue(entry.label, entry.value); }}
                                  className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 text-[11px] font-medium text-fg transition-colors hover:bg-bg-subtle"
                                >
                                  <Copy size={12} />
                                  {copiedField === entry.label ? "Copied" : "Copy"}
                                </button>
                              </div>
                              <div className="mt-2 break-all font-mono text-[12px] text-fg">{entry.value || <span className="font-sans text-fg-muted">Empty</span>}</div>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </section>

                  <section className="rounded-[20px] border border-sky-200 bg-sky-50/25 p-4">
                    <div className="mb-4 text-[18px] font-semibold text-fg">Edited Record</div>
                    <div className="grid gap-3 md:grid-cols-2">
                      {(["marka", "detail1", "detail2", "detail3"] as const).map((field) => (
                        <label key={field} className={`rounded-[16px] border p-3 ${changedFields.includes(field) ? "border-sky-300 bg-white" : "border-border bg-white"}`}>
                          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{FIELD_LABELS[field]}</div>
                          <Input value={draftRecord[field]} onChange={(event) => setDraftField(field, event.target.value)} className="mt-2" />
                        </label>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="grid gap-5">
                  {renderImageEditor("product_photo_url", imageLabel("product_photo_url"), originalRecord.product_photo_url, draftRecord.product_photo_url)}
                  {renderImageEditor("dimension_photo_url", imageLabel("dimension_photo_url"), originalRecord.dimension_photo_url, draftRecord.dimension_photo_url)}
                </div>

                <input
                  ref={productImageInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null;
                    void handleSelectImage("product_photo_url", file);
                    event.currentTarget.value = "";
                  }}
                />
                <input
                  ref={dimensionImageInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null;
                    void handleSelectImage("dimension_photo_url", file);
                    event.currentTarget.value = "";
                  }}
                />

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                  <section className="rounded-[20px] border border-border bg-white p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-[18px] font-semibold text-fg">Changed Fields</div>
                      <div className="text-[12px] text-fg-muted">{changedFields.length ? `${changedFields.length} pending` : "No changes"}</div>
                    </div>
                    <div className="mt-4 space-y-3">
                      {changedFields.length === 0 ? (
                        <div className="rounded-[16px] border border-dashed border-border px-4 py-8 text-center text-[13px] text-fg-muted">No field changes yet.</div>
                      ) : changedFields.map((field) => (
                        <div key={field} className="rounded-[16px] border border-border bg-bg-card p-3">
                          <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{FIELD_LABELS[field]}</div>
                          {field === "product_photo_url" || field === "dimension_photo_url" ? (
                            <div className="mt-3 grid gap-3 md:grid-cols-2">
                              {[{ label: "Current", url: originalRecord[field] }, { label: "Edited", url: imagePreviews[field] || draftRecord[field] }].map((entry) => (
                                <div key={`${field}-${entry.label}`} className="rounded-[14px] border border-border bg-white p-3">
                                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{entry.label}</div>
                                  <div className="mt-2 grid min-h-[120px] place-items-center overflow-hidden rounded-[12px] border border-border bg-bg-subtle">
                                    {entry.url ? (
                                      <button type="button" className="h-full w-full" onClick={() => setPreviewOverlay({ url: entry.url, label: FIELD_LABELS[field] })}>
                                        <img src={entry.url} alt="" className="h-full max-h-[120px] w-full object-contain" />
                                      </button>
                                    ) : (
                                      <span className="px-4 text-[12px] text-fg-muted">No image</span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="mt-2 grid gap-3 md:grid-cols-2">
                              <div>
                                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Current Value</div>
                                <div className="mt-1 break-words text-[13px] text-fg">{originalRecord[field] || <span className="text-fg-muted">Empty</span>}</div>
                              </div>
                              <div>
                                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Edited Value</div>
                                <div className="mt-1 break-words text-[13px] font-medium text-fg">{draftRecord[field] || <span className="text-fg-muted">Empty</span>}</div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-[20px] border border-border bg-white p-4">
                    <div className="text-[18px] font-semibold text-fg">Linked Order Impact</div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[16px] border border-border bg-bg-card p-3">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Affected Orders</div>
                        <div className="mt-2 text-[24px] font-semibold tabular-nums text-fg">{linkedOrders.orderCount}</div>
                      </div>
                      <div className="rounded-[16px] border border-border bg-bg-card p-3">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Affected Order Lines</div>
                        <div className="mt-2 text-[24px] font-semibold tabular-nums text-fg">{linkedOrders.lineCount}</div>
                      </div>
                    </div>
                    <div className="mt-4 rounded-[16px] border border-border bg-bg-card p-3">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Affected Order Numbers</div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {linkedOrders.orderNumbers.length === 0 ? (
                          <span className="text-[13px] text-fg-muted">No linked orders.</span>
                        ) : linkedOrders.orderNumbers.map((orderNumber) => (
                          <span key={orderNumber} className="rounded-full border border-border px-3 py-1 text-[12px] font-medium text-fg">{orderNumber}</span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 rounded-[16px] border border-border bg-slate-950 p-3 text-white">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70">Final PATCH Payload</div>
                      <pre className="mt-3 overflow-x-auto text-[12px] leading-6 text-white/90">{JSON.stringify(patch, null, 2)}</pre>
                    </div>
                  </section>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {showConfirm && originalRecord && draftRecord ? (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-black/45 p-4" onClick={() => !saving && setShowConfirm(false)}>
          <div className="w-full max-w-[720px] rounded-[24px] border border-border bg-bg-card shadow-card" onClick={(event) => event.stopPropagation()}>
            <div className="border-b border-border px-5 py-4">
              <div className="text-[22px] font-semibold text-fg">Confirm Product Update</div>
              <div className="mt-1 text-[13px] text-fg-muted">Only changed business fields will be patched into the current MongoDB product record.</div>
            </div>
            <div className="grid gap-4 px-5 py-5">
              <div className="rounded-[18px] border border-border bg-bg-card p-4">
                <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Product</div>
                <div className="mt-2 text-[16px] font-semibold text-fg">{displayTitle}</div>
                <div className="mt-1 text-[13px] text-fg-muted">{displaySubtitle}</div>
                <div className="mt-1 text-[13px] text-fg-muted">{changedFields.length} field changes ready to update</div>
              </div>
              <div className="rounded-[18px] border border-border bg-bg-subtle/30 p-4">
                <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Linked Orders</div>
                <div className="mt-2 text-[13px] text-fg">This update does not rewrite linked orders. Current order references remain untouched because `product_ref` is preserved.</div>
              </div>
              <div className="rounded-[18px] border border-border bg-slate-950 p-4 text-white">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70">PATCH Payload</div>
                <pre className="mt-3 overflow-x-auto text-[12px] leading-6 text-white/90">{JSON.stringify(patch, null, 2)}</pre>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
              <Button variant="secondary" onClick={() => setShowConfirm(false)} disabled={saving}>Cancel</Button>
              <Button variant="primary" onClick={() => { void saveChanges(); }} disabled={saving || changedFields.length === 0}>
                {saving ? "Updating..." : "Confirm Update"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {previewOverlay ? (
        <div className="fixed inset-0 z-[130] bg-black/80 p-6" onClick={() => setPreviewOverlay(null)}>
          <div className="flex h-full w-full flex-col">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="text-[16px] font-semibold text-white">{previewOverlay.label}</div>
              <button
                type="button"
                onClick={() => setPreviewOverlay(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
                aria-label="Close image preview"
              >
                <X size={16} />
              </button>
            </div>
            <div className="grid flex-1 place-items-center overflow-auto">
              <img src={previewOverlay.url} alt="" className="max-h-full max-w-full object-contain" />
            </div>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}
