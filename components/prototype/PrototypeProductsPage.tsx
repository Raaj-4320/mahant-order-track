"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Download, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { getOrderSeriesLabel, textValue } from "@/lib/order-utils";
import { type PrototypeOrder, type PrototypeProduct } from "./staticData";
import { createRecord, deleteRecord, loadRecords, updateRecord } from "./localApi";

type ProductUsageOrder = {
  orderId: string;
  orderNumber: string;
  orderDate: string;
  orderSeries: string;
  customer: string;
  ctns: number;
  pcs: number;
  rate: number;
  amount: number;
};

type ProductAnalytics = {
  ordersCount: number;
  totalCtns: number;
  totalPcs: number;
  totalValue: number;
  averageRate: number;
  lastOrdered: string;
  customers: string[];
  orderSeries: string[];
  recentOrders: ProductUsageOrder[];
};

type ProductRow = PrototypeProduct & {
  displayTitle: string;
  detailsLabel: string;
  thumbnailUrl: string;
  analytics: ProductAnalytics;
};

type ProductEditorState = {
  product: ProductRow;
  marka: string;
  detail1: string;
  detail2: string;
  detail3: string;
};

const money = (value: number) => value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const integerLabel = (value: number) => value.toLocaleString("en-IN", { maximumFractionDigits: 0 });

const formatDateLabel = (value?: string) => {
  if (!value) return "Not yet ordered";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-GB");
};

const getOptimizedPrototypeImageUrl = (rawUrl?: unknown, size = 160) => {
  const url = textValue(rawUrl);
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/[^/]*(?:c_|w_|h_|q_|f_)/.test(url)) return url;
  return url.replace("/upload/", `/upload/c_fill,w_${size},h_${size},q_auto:eco,f_auto/`);
};

const getProductDetailsLabel = (product: PrototypeProduct) =>
  [product.detail1, product.detail2, product.detail3].map((entry) => textValue(entry).trim()).filter(Boolean).join(" / ") || "No detail notes";

const getProductDisplayTitle = (product: Pick<PrototypeProduct, "marka">) =>
  textValue(product.marka).trim() || "Unnamed Product";

const getUsageStatus = (row: ProductRow) => row.analytics.ordersCount > 0 ? "used" : "unused";

const getTopLabel = (rows: ProductRow[], pickValue: (row: ProductRow) => number) => {
  const ranked = [...rows].sort((left, right) => pickValue(right) - pickValue(left))[0];
  return ranked ? ranked.displayTitle : "No usage";
};

export function PrototypeProductsPage() {
  const [products, setProducts] = useState<PrototypeProduct[]>([]);
  const [orders, setOrders] = useState<PrototypeOrder[]>([]);
  const [query, setQuery] = useState("");
  const [usageStatus, setUsageStatus] = useState("all");
  const [orderSeries, setOrderSeries] = useState("all");
  const [customerFilter, setCustomerFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("value");
  const [loadingMessage, setLoadingMessage] = useState("Loading live product analytics...");
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<ProductRow | null>(null);
  const [editorState, setEditorState] = useState<ProductEditorState | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadRecords<PrototypeProduct>("/api/products"),
      loadRecords<PrototypeOrder>("/api/orders"),
    ])
      .then(([nextProducts, nextOrders]) => {
        if (cancelled) return;
        setProducts(nextProducts);
        setOrders(nextOrders);
        setLoadingMessage("");
        setErrorMessage("");
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadingMessage("");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load live product analytics.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rows = useMemo<ProductRow[]>(() => (
    products.map((product) => {
      const relatedOrders = orders.flatMap((order) =>
        (order.order_products_json || [])
          .filter((line) => textValue(line.product_ref).trim() === textValue(product.product_ref).trim())
          .map((line) => ({
            orderId: order.order_id,
            orderNumber: order.order_number,
            orderDate: textValue(order.order_date),
            orderSeries: getOrderSeriesLabel(order) || "Unseriesed",
            customer: textValue(line.customer_name || line.customer_id).trim() || "Not Set",
            ctns: Number(line.ctns || 0),
            pcs: Number(line.total_pcs || 0),
            rate: Number(line.rate_per_pcs || 0),
            amount: Number(line.line_amount || 0),
          })),
      ).sort((left, right) => right.orderDate.localeCompare(left.orderDate));

      const totalPcs = relatedOrders.reduce((sum, entry) => sum + entry.pcs, 0);
      const totalValue = relatedOrders.reduce((sum, entry) => sum + entry.amount, 0);
      const weightedRate = totalPcs > 0 ? totalValue / totalPcs : 0;

      return {
        ...product,
        displayTitle: getProductDisplayTitle(product),
        detailsLabel: getProductDetailsLabel(product),
        thumbnailUrl: textValue(product.product_photo_url || product.dimension_photo_url).trim(),
        analytics: {
          ordersCount: new Set(relatedOrders.map((entry) => entry.orderId)).size,
          totalCtns: relatedOrders.reduce((sum, entry) => sum + entry.ctns, 0),
          totalPcs,
          totalValue,
          averageRate: weightedRate,
          lastOrdered: relatedOrders[0]?.orderDate || "",
          customers: Array.from(new Set(relatedOrders.map((entry) => entry.customer).filter(Boolean))),
          orderSeries: Array.from(new Set(relatedOrders.map((entry) => entry.orderSeries).filter(Boolean))),
          recentOrders: relatedOrders.slice(0, 6),
        },
      };
    })
  ), [orders, products]);

  const seriesOptions = useMemo(
    () => Array.from(new Set(rows.flatMap((row) => row.analytics.orderSeries))).filter(Boolean).sort((left, right) => left.localeCompare(right)),
    [rows],
  );

  const customerOptions = useMemo(
    () => Array.from(new Set(rows.flatMap((row) => row.analytics.customers))).filter(Boolean).sort((left, right) => left.localeCompare(right)),
    [rows],
  );

  const filteredRows = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();
    return rows
      .filter((row) => {
        const usage = getUsageStatus(row);
        if (usageStatus !== "all" && usage !== usageStatus) return false;
        if (orderSeries !== "all" && !row.analytics.orderSeries.includes(orderSeries)) return false;
        if (customerFilter !== "all" && !row.analytics.customers.includes(customerFilter)) return false;
        if (dateFrom && row.analytics.lastOrdered && row.analytics.lastOrdered < dateFrom) return false;
        if (dateTo && row.analytics.lastOrdered && row.analytics.lastOrdered > dateTo) return false;
        if (!normalizedQuery) return true;
        return [
          row.marka,
          row.detail1,
          row.detail2,
          row.detail3,
          row.product_ref,
          row.analytics.customers.join(" "),
          row.analytics.orderSeries.join(" "),
        ].join(" ").toLowerCase().includes(normalizedQuery);
      })
      .sort((left, right) => {
        if (sortBy === "ctns") return right.analytics.totalCtns - left.analytics.totalCtns;
        if (sortBy === "pcs") return right.analytics.totalPcs - left.analytics.totalPcs;
        if (sortBy === "orders") return right.analytics.ordersCount - left.analytics.ordersCount;
        if (sortBy === "latest") return right.analytics.lastOrdered.localeCompare(left.analytics.lastOrdered);
        return right.analytics.totalValue - left.analytics.totalValue;
      });
  }, [customerFilter, dateFrom, dateTo, deferredQuery, orderSeries, rows, sortBy, usageStatus]);

  const analytics = useMemo(() => {
    const usedRows = rows.filter((row) => row.analytics.ordersCount > 0);
    const totalValue = rows.reduce((sum, row) => sum + row.analytics.totalValue, 0);
    const totalPcs = rows.reduce((sum, row) => sum + row.analytics.totalPcs, 0);
    return {
      totalProducts: rows.length,
      usedProducts: usedRows.length,
      unusedProducts: Math.max(0, rows.length - usedRows.length),
      totalCtns: rows.reduce((sum, row) => sum + row.analytics.totalCtns, 0),
      totalPcs,
      totalValue,
      averageRate: totalPcs > 0 ? totalValue / totalPcs : 0,
      mostUsedProduct: getTopLabel(rows, (row) => row.analytics.ordersCount),
    };
  }, [rows]);

  const addProduct = async () => {
    try {
      const created = await createRecord<PrototypeProduct>("/api/products", {
        product_ref: `product-${Date.now()}`,
        marka: "New Product",
        detail1: "",
        detail2: "",
        detail3: "",
        product_photo_url: "",
        dimension_photo_url: "",
      });
      setProducts((current) => [created, ...current]);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to add product.");
    }
  };

  const removeProduct = async (productRef: string) => {
    try {
      await deleteRecord("/api/products", productRef);
      setProducts((current) => current.filter((product) => product.product_ref !== productRef));
      setSelectedProduct((current) => current?.product_ref === productRef ? null : current);
      setEditorState((current) => current?.product.product_ref === productRef ? null : current);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete product.");
    }
  };

  const openEditor = (row: ProductRow) => {
    setEditorState({
      product: row,
      marka: textValue(row.marka),
      detail1: textValue(row.detail1),
      detail2: textValue(row.detail2),
      detail3: textValue(row.detail3),
    });
  };

  const saveEditor = async () => {
    if (!editorState || savingProduct) return;
    setSavingProduct(true);
    try {
      const updated = await updateRecord<PrototypeProduct>("/api/products", editorState.product.product_ref, {
        marka: editorState.marka,
        detail1: editorState.detail1,
        detail2: editorState.detail2,
        detail3: editorState.detail3,
      });
      setProducts((current) => current.map((product) => product.product_ref === updated.product_ref ? updated : product));
      setSelectedProduct((current) => current?.product_ref === updated.product_ref ? {
        ...current,
        ...updated,
        displayTitle: getProductDisplayTitle(updated),
        detailsLabel: getProductDetailsLabel(updated),
        thumbnailUrl: textValue(updated.product_photo_url || updated.dimension_photo_url).trim(),
      } : current);
      setEditorState(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update product.");
    } finally {
      setSavingProduct(false);
    }
  };

  return (
    <PageShell title="Products">
      <div className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-5 py-5 xl:px-6">
        {loadingMessage ? (
          <div className="rounded-[22px] border border-border bg-bg-card px-5 py-4 text-[13px] font-medium text-fg-muted">
            {loadingMessage}
          </div>
        ) : null}
        {errorMessage ? (
          <div className="rounded-[22px] border border-rose-200 bg-rose-50 px-5 py-4 text-[13px] font-medium text-rose-700">
            {errorMessage}
          </div>
        ) : null}

        <section className="rounded-[24px] border border-border bg-bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">Product Analytics Workspace</div>
              <div className="text-[28px] font-semibold tracking-[-0.02em] text-fg">Catalog performance from live order usage</div>
              <div className="max-w-[780px] text-[13px] leading-6 text-fg-muted">
                Products remain master data. Every usage, quantity, value, and recency metric below is derived live from active orders in MongoDB.
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary"><Download size={14} />Export</Button>
              <Button variant="primary" onClick={() => { void addProduct(); }}><Plus size={14} />Add Product</Button>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-8">
            {[
              { label: "Total Products", value: integerLabel(analytics.totalProducts), accent: "bg-slate-950/90" },
              { label: "Products Used", value: integerLabel(analytics.usedProducts), accent: "bg-emerald-600/90" },
              { label: "Unused Products", value: integerLabel(analytics.unusedProducts), accent: "bg-amber-500/90" },
              { label: "Ordered CTNs", value: integerLabel(analytics.totalCtns), accent: "bg-sky-600/90" },
              { label: "Ordered PCS", value: integerLabel(analytics.totalPcs), accent: "bg-indigo-600/90" },
              { label: "Order Value", value: money(analytics.totalValue), accent: "bg-slate-700/90" },
              { label: "Avg Rate / PCS", value: money(analytics.averageRate), accent: "bg-emerald-700/90" },
              { label: "Most Used", value: analytics.mostUsedProduct, accent: "bg-violet-700/90", compact: true },
            ].map((item) => (
              <div key={item.label} className="rounded-[20px] border border-border bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-subtle">{item.label}</div>
                  <span className={`h-2.5 w-2.5 rounded-full ${item.accent}`} />
                </div>
                <div className={`mt-3 font-semibold tracking-[-0.02em] text-fg ${item.compact ? "text-[18px] leading-7" : "text-[28px] tabular-nums"}`}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[24px] border border-border bg-bg-card p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[260px] flex-1">
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search product, details, ref, customer, or series..." leadingIcon={<Search size={14} />} />
            </div>
            <div className="w-[160px]">
              <Select value={usageStatus} onChange={(event) => setUsageStatus(event.target.value)} options={[
                { value: "all", label: "All Usage" },
                { value: "used", label: "Used" },
                { value: "unused", label: "Unused" },
              ]} />
            </div>
            <div className="w-[170px]">
              <Select value={orderSeries} onChange={(event) => setOrderSeries(event.target.value)} options={[
                { value: "all", label: "All Series" },
                ...seriesOptions.map((item) => ({ value: item, label: item })),
              ]} />
            </div>
            <div className="w-[190px]">
              <Select value={customerFilter} onChange={(event) => setCustomerFilter(event.target.value)} options={[
                { value: "all", label: "All Customers" },
                ...customerOptions.map((item) => ({ value: item, label: item })),
              ]} />
            </div>
            <div className="w-[150px]">
              <Input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
            </div>
            <div className="w-[150px]">
              <Input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
            </div>
            <div className="w-[170px]">
              <Select value={sortBy} onChange={(event) => setSortBy(event.target.value)} options={[
                { value: "value", label: "Sort: Order Value" },
                { value: "ctns", label: "Sort: CTNs" },
                { value: "pcs", label: "Sort: PCS" },
                { value: "orders", label: "Sort: Orders" },
                { value: "latest", label: "Sort: Latest Ordered" },
              ]} />
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[24px] border border-border bg-bg-card">
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <div className="text-[18px] font-semibold text-fg">Product Usage Table</div>
              <div className="mt-1 text-[13px] text-fg-muted">
                {filteredRows.length === 0 ? "No matching products" : `${filteredRows.length} products matched the current analytics filters`}
              </div>
            </div>
            <div className="text-[12px] font-medium uppercase tracking-[0.12em] text-fg-subtle">Live From Orders</div>
          </div>

          {loadingMessage ? null : rows.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="text-[18px] font-semibold text-fg">No products yet</div>
              <div className="mt-2 text-[13px] text-fg-muted">Create the first product to start building product and order analytics.</div>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="text-[18px] font-semibold text-fg">No filter results</div>
              <div className="mt-2 text-[13px] text-fg-muted">Try broadening the search, series, customer, or date filters.</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1220px] table-fixed text-[13px]">
                <thead className="border-b border-border bg-bg-subtle/45 text-[11px] uppercase tracking-[0.12em] text-fg-subtle">
                  <tr>
                    <th className="w-[280px] px-5 py-3 text-left">Product</th>
                    <th className="w-[180px] px-3 py-3 text-left">Marka</th>
                    <th className="w-[240px] px-3 py-3 text-left">Details</th>
                    <th className="w-[84px] px-3 py-3 text-right">Orders</th>
                    <th className="w-[110px] px-3 py-3 text-right">Total CTNs</th>
                    <th className="w-[110px] px-3 py-3 text-right">Total PCS</th>
                    <th className="w-[110px] px-3 py-3 text-right">Average Rate</th>
                    <th className="w-[128px] px-3 py-3 text-right">Total Value</th>
                    <th className="w-[120px] px-3 py-3 text-left">Last Ordered</th>
                    <th className="w-[110px] px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr
                      key={row.product_ref}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedProduct(row)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedProduct(row);
                        }
                      }}
                      className="border-b border-border transition-colors hover:bg-bg-subtle/35 focus-visible:bg-bg-subtle/40"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-bg-subtle">
                            {row.thumbnailUrl ? (
                              <img src={getOptimizedPrototypeImageUrl(row.thumbnailUrl, 120)} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                            ) : (
                              <span className="text-[11px] font-semibold text-fg-subtle">No Img</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-fg">{row.displayTitle}</div>
                            <div className="mt-1 truncate text-[12px] text-fg-muted" title={row.detailsLabel}>
                              {row.detailsLabel}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 font-medium text-fg">{row.displayTitle}</td>
                      <td className="px-3 py-4">
                        <div className="truncate text-fg" title={row.detailsLabel}>{row.detailsLabel}</div>
                      </td>
                      <td className="px-3 py-4 text-right font-semibold tabular-nums text-fg">{integerLabel(row.analytics.ordersCount)}</td>
                      <td className="px-3 py-4 text-right font-semibold tabular-nums text-fg">{integerLabel(row.analytics.totalCtns)}</td>
                      <td className="px-3 py-4 text-right font-semibold tabular-nums text-fg">{integerLabel(row.analytics.totalPcs)}</td>
                      <td className="px-3 py-4 text-right font-semibold tabular-nums text-emerald-700">{money(row.analytics.averageRate)}</td>
                      <td className="px-3 py-4 text-right font-semibold tabular-nums text-fg">{money(row.analytics.totalValue)}</td>
                      <td className="px-3 py-4 text-fg">{formatDateLabel(row.analytics.lastOrdered)}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              openEditor(row);
                            }}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-fg transition-colors hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
                            aria-label={`Edit ${row.displayTitle}`}
                            title="Edit product"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              void removeProduct(row.product_ref);
                            }}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"
                            aria-label={`Delete ${row.displayTitle}`}
                            title="Delete product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {selectedProduct ? (
        <div className="fixed inset-0 z-[120] bg-black/45 p-4" onClick={() => setSelectedProduct(null)}>
          <div className="ml-auto h-full w-full max-w-[620px] overflow-hidden rounded-[24px] border border-border bg-bg-card shadow-card" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-5">
              <div className="min-w-0">
                <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-fg-subtle">Product Analytics</div>
                <div className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-fg">{selectedProduct.displayTitle}</div>
                <div className="mt-1 text-[13px] text-fg-muted">{selectedProduct.detailsLabel}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-fg transition-colors hover:bg-bg-subtle"
                aria-label="Close product analytics"
              >
                <X size={16} />
              </button>
            </div>

            <div className="h-[calc(100%-101px)] overflow-y-auto px-5 py-5">
              <div className="grid gap-4 sm:grid-cols-[120px_minmax(0,1fr)]">
                <div className="grid h-[120px] w-[120px] place-items-center overflow-hidden rounded-[20px] border border-border bg-bg-subtle">
                  {selectedProduct.thumbnailUrl ? (
                    <img src={getOptimizedPrototypeImageUrl(selectedProduct.thumbnailUrl, 260)} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                  ) : (
                    <span className="text-[12px] font-semibold text-fg-subtle">No Image</span>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { label: "Total Orders", value: integerLabel(selectedProduct.analytics.ordersCount) },
                    { label: "Total CTNs", value: integerLabel(selectedProduct.analytics.totalCtns) },
                    { label: "Total PCS", value: integerLabel(selectedProduct.analytics.totalPcs) },
                    { label: "Total Value", value: money(selectedProduct.analytics.totalValue) },
                    { label: "Average Rate", value: money(selectedProduct.analytics.averageRate) },
                    { label: "Last Ordered", value: formatDateLabel(selectedProduct.analytics.lastOrdered) },
                  ].map((item) => (
                    <div key={item.label} className="rounded-[18px] border border-border bg-bg-subtle/35 p-3">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{item.label}</div>
                      <div className="mt-2 text-[20px] font-semibold tabular-nums text-fg">{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-[20px] border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-[14px] font-semibold text-fg">Customers</div>
                  <div className="text-[12px] text-fg-muted">{selectedProduct.analytics.customers.length} linked</div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedProduct.analytics.customers.length === 0 ? (
                    <span className="text-[13px] text-fg-muted">No customer usage yet.</span>
                  ) : selectedProduct.analytics.customers.map((customer) => (
                    <span key={customer} className="rounded-full border border-border px-3 py-1 text-[12px] font-medium text-fg">{customer}</span>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-[20px] border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-[14px] font-semibold text-fg">Recent Orders</div>
                  <div className="text-[12px] text-fg-muted">Latest activity</div>
                </div>
                <div className="mt-3 space-y-3">
                  {selectedProduct.analytics.recentOrders.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border px-3 py-5 text-[13px] text-fg-muted">This product has not been used in any active order yet.</div>
                  ) : selectedProduct.analytics.recentOrders.map((order) => (
                    <div key={`${order.orderId}-${order.orderNumber}`} className="rounded-xl border border-border bg-bg-subtle/25 px-3 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[13px] font-semibold text-fg">
                            <span className="truncate">{order.orderNumber}</span>
                            <ArrowUpRight size={13} className="text-fg-muted" />
                          </div>
                          <div className="mt-1 text-[12px] text-fg-muted">{order.customer} | {order.orderSeries} | {formatDateLabel(order.orderDate)}</div>
                        </div>
                        <div className="text-right text-[12px] tabular-nums text-fg">
                          <div>{integerLabel(order.ctns)} CTNs</div>
                          <div>{integerLabel(order.pcs)} PCS</div>
                        </div>
                      </div>
                      <div className="mt-2 text-[12px] font-medium text-fg-muted">
                        Rate {money(order.rate)} / PCS | Value {money(order.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {editorState ? (
        <div className="fixed inset-0 z-[130] bg-black/45 p-4" onClick={() => !savingProduct && setEditorState(null)}>
          <div className="mx-auto mt-10 w-full max-w-[520px] rounded-[24px] border border-border bg-bg-card shadow-card" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
              <div>
                <div className="text-[20px] font-semibold text-fg">Edit Product</div>
                <div className="mt-1 text-[13px] text-fg-muted">{editorState.product.detailsLabel}</div>
              </div>
              <button type="button" onClick={() => !savingProduct && setEditorState(null)} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-fg transition-colors hover:bg-bg-subtle" aria-label="Close edit product">
                <X size={16} />
              </button>
            </div>
            <div className="grid gap-4 px-5 py-5">
              <label className="space-y-1.5">
                <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Marka</span>
                <Input value={editorState.marka} onChange={(event) => setEditorState((current) => current ? { ...current, marka: event.target.value } : current)} />
              </label>
              <label className="space-y-1.5">
                <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Detail 1</span>
                <Input value={editorState.detail1} onChange={(event) => setEditorState((current) => current ? { ...current, detail1: event.target.value } : current)} />
              </label>
              <label className="space-y-1.5">
                <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Detail 2</span>
                <Input value={editorState.detail2} onChange={(event) => setEditorState((current) => current ? { ...current, detail2: event.target.value } : current)} />
              </label>
              <label className="space-y-1.5">
                <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Detail 3</span>
                <Input value={editorState.detail3} onChange={(event) => setEditorState((current) => current ? { ...current, detail3: event.target.value } : current)} />
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
              <Button variant="secondary" onClick={() => setEditorState(null)} disabled={savingProduct}>Cancel</Button>
              <Button variant="primary" onClick={() => { void saveEditor(); }} disabled={savingProduct}>{savingProduct ? "Saving..." : "Save Changes"}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}
