"use client";

import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import { type Dispatch, type MouseEvent, type ReactNode, type SetStateAction, useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { prototypeOrders, type PrototypeOrder, type PrototypeOrderProduct } from "./staticData";

type LoadingDatePdfPreviewRow = {
  orderId: string;
  lineId: string;
  orderNumber: string;
  imageUrl: string;
  marka: string;
  ctns: number;
  pcsPerCtn: number;
  totalPcs: number;
  customer: string;
  customerRate: string;
};

type DashboardOrderRowUI = {
  groupKey: string;
  orderId: string;
  orderNumber: string;
  imageUrl: string;
  marka: string;
  customer: string;
  paymentAgent: string;
  totalCtns: number;
  amountLabel: string;
};

type DashboardLoadingGroupUI = {
  key: string;
  loadingDateLabel: string;
  notes: string;
  orderNumbers: string[];
  orderLinks: Array<{ orderId: string; orderNumber: string }>;
  customerNames: string[];
  paymentAgents: string[];
  productsCount: number;
  totalCtns: number;
  totalAmountLabel: string;
  ordersCount: number;
  orders: DashboardOrderRowUI[];
  pdfRows: LoadingDatePdfPreviewRow[];
};

const DASHBOARD_UPPERCASE_LABEL = "text-[12.5px] font-semibold uppercase tracking-[0.04em] text-fg-subtle";
const DASHBOARD_DIVIDER_CELL = "border-l border-border px-2";
const DASHBOARD_METRIC_VALUE = "text-[16px] font-semibold tabular-nums leading-none text-fg";
const DASHBOARD_SWITCH_BUTTON =
  "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border bg-bg-card text-fg-subtle transition-colors hover:bg-bg-subtle hover:text-fg";

const summaryGridLayout = {
  template: "42px minmax(138px,0.9fr) minmax(180px,1.1fr) minmax(190px,1.1fr) 90px 90px 130px minmax(170px,1fr) 84px minmax(170px,1fr) 128px",
  minWidth: "1380px",
};

const getOptimizedPrototypeImageUrl = (url?: string, size = 160) => {
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/[^/]*(?:c_|w_|h_|q_|f_)/.test(url)) return url;
  return url.replace("/upload/", `/upload/c_fill,w_${size},h_${size},q_auto:eco,f_auto/`);
};

const formatAmount = (value: number) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const splitDisplayItems = (value?: string) =>
  Array.from(
    new Set(
      String(value || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );

const clampNumber = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const estimateCarouselWidth = (value: string, min: number, max: number) =>
  clampNumber((value.trim().length || 1) * 8 + 54, min, max);

function cycleIndex(
  setter: Dispatch<SetStateAction<Record<string, number>>>,
  key: string,
  total: number,
  delta: number,
) {
  if (total <= 1) return;
  setter((prev) => {
    const nextIndex = ((prev[key] ?? 0) + delta + total) % total;
    return { ...prev, [key]: nextIndex };
  });
}

function renderSwitcher({
  items,
  activeIndex,
  onPrevious,
  onNext,
  className,
  stopPropagation = false,
  renderItem,
}: {
  items: string[];
  activeIndex: number;
  onPrevious: () => void;
  onNext: () => void;
  className?: string;
  stopPropagation?: boolean;
  renderItem?: (value: string) => ReactNode;
}) {
  const safeItems = items.length > 0 ? items : ["-"];
  const currentItem = safeItems[Math.min(activeIndex, safeItems.length - 1)] || "-";
  const width = estimateCarouselWidth(currentItem, 92, 250);
  const handleClick = (event: MouseEvent<HTMLButtonElement>, action: () => void) => {
    if (stopPropagation) event.stopPropagation();
    action();
  };

  return (
    <div className="min-w-0 overflow-hidden">
      <div className={cn("inline-flex max-w-full items-center gap-1 rounded-full border border-transparent", className)} style={{ width }}>
        {safeItems.length > 1 ? (
          <button type="button" className={DASHBOARD_SWITCH_BUTTON} onClick={(event) => handleClick(event, onPrevious)} aria-label="Show previous item">
            <ChevronLeft size={12} />
          </button>
        ) : null}
        <div className="min-w-0 truncate px-1" title={safeItems.join(", ")}>
          {renderItem ? renderItem(currentItem) : currentItem}
        </div>
        {safeItems.length > 1 ? (
          <button type="button" className={DASHBOARD_SWITCH_BUTTON} onClick={(event) => handleClick(event, onNext)} aria-label="Show next item">
            <ChevronRight size={12} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

function productLineAmount(line: PrototypeOrderProduct) {
  return Number(line.line_amount || 0);
}

function productLineCtns(line: PrototypeOrderProduct) {
  return Number(line.ctns || 0);
}

function productLinePcs(line: PrototypeOrderProduct) {
  return Number(line.total_pcs || 0);
}

function getPaymentAgentLabel(order: PrototypeOrder) {
  const names = (order.payment_agent_allocations_json || [])
    .map((entry) => entry.payment_agent_name || entry.payment_by || entry.payment_agent_id || "")
    .filter(Boolean);
  return Array.from(new Set(names)).join(", ") || "Not Paid";
}

function getOrderCustomerLabel(order: PrototypeOrder) {
  const names = (order.order_products_json || [])
    .map((line) => line.customer_name || line.customer_id || "")
    .filter(Boolean);
  return Array.from(new Set(names)).join(", ") || "-";
}

function getOrderMarkaLabel(order: PrototypeOrder) {
  const markas = (order.order_products_json || [])
    .map((line) => line.marka || "")
    .filter(Boolean);
  return Array.from(new Set(markas)).join(", ") || "-";
}

function getFirstImage(order: PrototypeOrder) {
  return (order.order_products_json || []).find((line) => line.product_photo_url || line.dimension_photo_url)?.product_photo_url
    || (order.order_products_json || []).find((line) => line.product_photo_url || line.dimension_photo_url)?.dimension_photo_url
    || "";
}

function buildPdfRows(order: PrototypeOrder, groupKey: string): LoadingDatePdfPreviewRow[] {
  return (order.order_products_json || []).map((line, index) => ({
    orderId: order.order_id,
    lineId: line.line_id || `${order.order_id}-line-${index}`,
    orderNumber: order.order_number,
    imageUrl: line.product_photo_url || line.dimension_photo_url || "",
    marka: line.marka || "-",
    ctns: productLineCtns(line),
    pcsPerCtn: Number(line.pcs_per_ctn || 0),
    totalPcs: productLinePcs(line),
    customer: line.customer_name || line.customer_id || "-",
    customerRate: "",
  }));
}

function buildDashboardGroups(query: string): DashboardLoadingGroupUI[] {
  const normalizedQuery = query.trim().toLowerCase();
  const groups = new Map<string, DashboardLoadingGroupUI>();

  prototypeOrders.forEach((order) => {
    const lines = order.order_products_json || [];
    const loadingDate = order.master_loading_date || lines.find((line) => line.product_loading_date)?.product_loading_date || "Not Set";
    const searchable = [
      loadingDate,
      order.order_number,
      order.wechat_id,
      getOrderMarkaLabel(order),
      getOrderCustomerLabel(order),
      getPaymentAgentLabel(order),
      ...lines.flatMap((line) => [line.marka, line.detail1, line.detail2, line.detail3, line.customer_name]),
    ].join(" ").toLowerCase();

    if (normalizedQuery && !searchable.includes(normalizedQuery)) return;

    const group = groups.get(loadingDate) || {
      key: loadingDate,
      loadingDateLabel: loadingDate,
      notes: "",
      orderNumbers: [],
      orderLinks: [],
      customerNames: [],
      paymentAgents: [],
      productsCount: 0,
      totalCtns: 0,
      totalAmountLabel: "0",
      ordersCount: 0,
      orders: [],
      pdfRows: [],
    };

    const totalCtns = Number(order.total_ctns || 0) || lines.reduce((sum, line) => sum + productLineCtns(line), 0);
    const amount = Number(order.grand_total || 0) || lines.reduce((sum, line) => sum + productLineAmount(line), 0);
    group.orderNumbers.push(order.order_number);
    group.orderLinks.push({ orderId: order.order_id, orderNumber: order.order_number });
    group.customerNames.push(...splitDisplayItems(getOrderCustomerLabel(order)));
    group.paymentAgents.push(...splitDisplayItems(getPaymentAgentLabel(order)));
    group.productsCount += Number(order.line_count || 0) || Math.max(lines.length, 1);
    group.totalCtns += totalCtns;
    group.ordersCount += 1;
    group.orders.push({
      groupKey: loadingDate,
      orderId: order.order_id,
      orderNumber: order.order_number,
      imageUrl: getFirstImage(order),
      marka: getOrderMarkaLabel(order),
      customer: getOrderCustomerLabel(order),
      paymentAgent: getPaymentAgentLabel(order),
      totalCtns,
      amountLabel: formatAmount(amount),
    });
    group.pdfRows.push(...buildPdfRows(order, loadingDate));
    groups.set(loadingDate, group);
  });

  return Array.from(groups.values())
    .map((group) => ({
      ...group,
      orderNumbers: Array.from(new Set(group.orderNumbers)),
      customerNames: Array.from(new Set(group.customerNames.filter((value) => value && value !== "-"))),
      paymentAgents: Array.from(new Set(group.paymentAgents.filter(Boolean))),
      totalAmountLabel: formatAmount(group.orders.reduce((sum, orderRow) => sum + Number(orderRow.amountLabel.replace(/,/g, "")), 0)),
    }))
    .sort((left, right) => {
      if (left.loadingDateLabel === "Not Set") return 1;
      if (right.loadingDateLabel === "Not Set") return -1;
      return right.loadingDateLabel.localeCompare(left.loadingDateLabel);
    });
}

function LoadingDatePdfReviewModal({
  open,
  loadingDateLabel,
  orderNumbers,
  rows,
  busy = false,
  onClose,
}: {
  open: boolean;
  loadingDateLabel: string;
  orderNumbers: string[];
  rows: LoadingDatePdfPreviewRow[];
  busy?: boolean;
  onClose: () => void;
}) {
  const [includeCustomerRate, setIncludeCustomerRate] = useState(false);
  const [draftRows, setDraftRows] = useState<LoadingDatePdfPreviewRow[]>(rows);

  useEffect(() => {
    if (open) setDraftRows(rows);
  }, [open, rows]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] overflow-auto bg-black/50 p-4" onClick={onClose}>
      <div
        className="mx-auto w-full max-w-[1100px] rounded-[28px] border border-border bg-bg-card shadow-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="space-y-1">
            <div className="text-[22px] font-semibold text-fg">Loading Date: {loadingDateLabel}</div>
            <div className="text-[14px] text-fg-subtle">Order Numbers: {orderNumbers.join(", ")}</div>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-[14px] text-fg">
            <input
              type="checkbox"
              checked={includeCustomerRate}
              onChange={(event) => setIncludeCustomerRate(event.target.checked)}
              className="h-4 w-4 rounded border-border"
            />
            Include Customer Rate
          </label>
        </div>

        <div className="max-h-[65vh] overflow-auto px-6 py-4">
          <div className="overflow-x-auto rounded-[20px] border border-border">
            <table className="w-fit min-w-[790px] max-w-full border-collapse text-[14px]">
              <thead className="bg-bg-subtle/60 text-[12px] uppercase tracking-[0.04em] text-fg-subtle">
                <tr className="align-middle">
                  <th className="border-b border-border px-3 py-2.5 text-left">Image</th>
                  <th className="border-b border-border px-3 py-2.5 text-left">Marka</th>
                  <th className="border-b border-border px-3 py-2.5 text-center">CTNS</th>
                  <th className="border-b border-border px-3 py-2.5 text-center">PCS/CTN</th>
                  <th className="border-b border-border px-3 py-2.5 text-center">Total PCS</th>
                  {includeCustomerRate ? <th className="border-b border-border px-3 py-2.5 text-left">Customer Rate</th> : null}
                  <th className="border-b border-border px-3 py-2.5 text-left">Customer Name</th>
                </tr>
              </thead>
              <tbody>
                {draftRows.map((row, index) => (
                  <tr key={row.lineId} className="border-b border-border/70 align-middle last:border-b-0">
                    <td className="px-3 py-2.5">
                      <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg border border-border bg-white">
                        {row.imageUrl ? (
                          <img
                            src={getOptimizedPrototypeImageUrl(row.imageUrl, 160)}
                            alt={row.marka}
                            className="h-full w-full object-contain"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <span className="text-[11px] text-fg-subtle">No image</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-fg">{row.marka}</td>
                    <td className="px-3 py-2.5 text-center tabular-nums text-fg">{row.ctns}</td>
                    <td className="px-3 py-2.5 text-center tabular-nums text-fg">{row.pcsPerCtn}</td>
                    <td className="px-3 py-2.5 text-center tabular-nums text-fg">{row.totalPcs}</td>
                    {includeCustomerRate ? (
                      <td className="px-3 py-2.5">
                        <Input
                          value={row.customerRate}
                          onChange={(event) =>
                            setDraftRows((prev) => prev.map((entry, entryIndex) => (
                              entryIndex === index ? { ...entry, customerRate: event.target.value } : entry
                            )))
                          }
                          placeholder="Customer Rate"
                          className="h-8 w-[110px] max-w-[120px]"
                        />
                      </td>
                    ) : null}
                    <td className={cn("px-3 py-2.5 text-fg", includeCustomerRate ? "" : "min-w-[180px]")}>{row.customer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-border px-6 py-3">
          <Button type="button" variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="button" variant="secondary" disabled={busy}>
            Save Changes
          </Button>
          <Button type="button" variant="primary" disabled={busy}>
            Generate PDF
          </Button>
        </div>
      </div>
    </div>
  );
}

export function PrototypeDashboardPage() {
  const [query, setQuery] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [groupNotes, setGroupNotes] = useState<Record<string, string>>({});
  const [summaryIndexes, setSummaryIndexes] = useState<Record<string, number>>({});
  const [detailIndexes, setDetailIndexes] = useState<Record<string, number>>({});
  const [reviewGroup, setReviewGroup] = useState<DashboardLoadingGroupUI | null>(null);

  const groups = useMemo(() => buildDashboardGroups(query), [query]);

  return (
    <PageShell title="Dashboard">
      <div className="space-y-4 p-6">
        <div className="space-y-4">
          <div className="card grid grid-cols-[minmax(280px,1fr)_auto] items-center gap-4 p-4 max-[720px]:grid-cols-1">
            <div className="min-w-0">
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search loading date groups, order no., marka, product, customer..."
                leadingIcon={<Search size={14} />}
              />
            </div>
            <div className="justify-self-end whitespace-nowrap pr-1 text-[12px] text-fg-subtle max-[720px]:justify-self-start">
              {groups.length} loading date group{groups.length === 1 ? "" : "s"}
            </div>
          </div>

          <div className="space-y-4">
            {groups.length > 0 ? (
              <div className="overflow-x-auto">
                <div className="space-y-3" style={{ minWidth: summaryGridLayout.minWidth }}>
                  <div className="card overflow-hidden border-b border-border bg-bg-card/70">
                    <div className="px-3.5 py-2">
                      <div
                        className={`${DASHBOARD_UPPERCASE_LABEL} grid min-h-[35px] items-center gap-x-0`}
                        style={{ gridTemplateColumns: summaryGridLayout.template }}
                      >
                        <div />
                        <div className="px-2">Loading Date</div>
                        <div className="px-2">Notes</div>
                        <div className="min-w-0 px-2">Order Numbers</div>
                        <div className={DASHBOARD_DIVIDER_CELL}>Products</div>
                        <div className={DASHBOARD_DIVIDER_CELL}>CTNS</div>
                        <div className={DASHBOARD_DIVIDER_CELL}>Amount</div>
                        <div className={DASHBOARD_DIVIDER_CELL}>Customers</div>
                        <div className={DASHBOARD_DIVIDER_CELL}>Orders</div>
                        <div className={DASHBOARD_DIVIDER_CELL}>Payment Agents</div>
                        <div className="border-l border-border px-2 text-right">Actions</div>
                      </div>
                    </div>
                  </div>

                  {groups.map((group) => {
                    const groupKey = group.key;
                    const orderIndex = Math.min(summaryIndexes[`${groupKey}:orders`] ?? 0, Math.max(group.orderLinks.length - 1, 0));
                    const customerIndex = Math.min(summaryIndexes[`${groupKey}:customers`] ?? 0, Math.max(group.customerNames.length - 1, 0));
                    const paymentAgentIndex = Math.min(summaryIndexes[`${groupKey}:agents`] ?? 0, Math.max(group.paymentAgents.length - 1, 0));

                    return (
                      <section key={groupKey} className="card overflow-hidden rounded-[24px]">
                        <div className="px-3.5 py-2">
                          <div
                            className="grid min-h-[60px] items-center gap-x-0 gap-y-1"
                            style={{ gridTemplateColumns: summaryGridLayout.template }}
                            onClick={() => setExpandedGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }))}
                          >
                            <button
                              type="button"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-fg-subtle transition-colors hover:bg-bg-subtle hover:text-fg"
                              aria-label={expandedGroups[groupKey] ? "Collapse loading date group" : "Expand loading date group"}
                            >
                              <ChevronDown size={16} className={expandedGroups[groupKey] ? "rotate-180 transition-transform" : "transition-transform"} />
                            </button>

                            <div className="min-w-0 px-2">
                              <div className="truncate text-[18px] font-semibold leading-tight text-fg" title={group.loadingDateLabel}>
                                {group.loadingDateLabel}
                              </div>
                            </div>

                            <div className="min-w-0 px-2" onClick={(event) => event.stopPropagation()}>
                              <Input
                                value={groupNotes[groupKey] ?? group.notes}
                                onChange={(event) => setGroupNotes((prev) => ({ ...prev, [groupKey]: event.target.value }))}
                                placeholder="Add loading-date notes"
                                className="h-8 w-full rounded-lg border border-border bg-bg-card px-2.5 text-[13px]"
                              />
                            </div>

                            <div className="min-w-0 overflow-hidden px-2">
                              {renderSwitcher({
                                items: group.orderLinks.map((item) => item.orderNumber),
                                activeIndex: orderIndex,
                                onPrevious: () => cycleIndex(setSummaryIndexes, `${groupKey}:orders`, group.orderLinks.length, -1),
                                onNext: () => cycleIndex(setSummaryIndexes, `${groupKey}:orders`, group.orderLinks.length, 1),
                                className: "text-[15px] leading-tight text-fg-subtle",
                                stopPropagation: true,
                                renderItem: (item) => (
                                  <Link
                                    href={`/orders?edit=${group.orderLinks[orderIndex]?.orderId || ""}`}
                                    className="text-brand hover:underline"
                                    onClick={(event) => event.stopPropagation()}
                                  >
                                    {item}
                                  </Link>
                                ),
                              })}
                            </div>

                            <div className={`${DASHBOARD_DIVIDER_CELL} flex min-h-[40px] items-center`}>
                              <div className={DASHBOARD_METRIC_VALUE}>{group.productsCount}</div>
                            </div>
                            <div className={`${DASHBOARD_DIVIDER_CELL} flex min-h-[40px] items-center`}>
                              <div className={DASHBOARD_METRIC_VALUE}>{group.totalCtns}</div>
                            </div>
                            <div className={`${DASHBOARD_DIVIDER_CELL} flex min-h-[40px] items-center`}>
                              <div className={DASHBOARD_METRIC_VALUE}>{group.totalAmountLabel}</div>
                            </div>
                            <div className={`min-w-0 ${DASHBOARD_DIVIDER_CELL} flex min-h-[40px] items-center overflow-hidden`}>
                              {renderSwitcher({
                                items: group.customerNames,
                                activeIndex: customerIndex,
                                onPrevious: () => cycleIndex(setSummaryIndexes, `${groupKey}:customers`, group.customerNames.length, -1),
                                onNext: () => cycleIndex(setSummaryIndexes, `${groupKey}:customers`, group.customerNames.length, 1),
                                stopPropagation: true,
                              })}
                            </div>
                            <div className={`${DASHBOARD_DIVIDER_CELL} flex min-h-[40px] items-center`}>
                              <div className={DASHBOARD_METRIC_VALUE}>{group.ordersCount}</div>
                            </div>
                            <div className={`min-w-0 ${DASHBOARD_DIVIDER_CELL} flex min-h-[40px] items-center overflow-hidden`}>
                              {renderSwitcher({
                                items: group.paymentAgents,
                                activeIndex: paymentAgentIndex,
                                onPrevious: () => cycleIndex(setSummaryIndexes, `${groupKey}:agents`, group.paymentAgents.length, -1),
                                onNext: () => cycleIndex(setSummaryIndexes, `${groupKey}:agents`, group.paymentAgents.length, 1),
                                stopPropagation: true,
                              })}
                            </div>
                            <div className="flex min-h-[40px] items-center justify-end border-l border-border px-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setReviewGroup(group);
                                }}
                              >
                                <Download size={14} />
                                Export PDF
                              </Button>
                            </div>
                          </div>
                        </div>

                        {expandedGroups[groupKey] ? (
                          <div className="border-t border-border">
                            <table className="w-full text-[14px]">
                              <thead className="bg-bg-card/95 text-[12.5px] uppercase tracking-[0.04em] text-fg-subtle">
                                <tr className="border-b border-border">
                                  <th className="px-3 py-2 text-left">Order ID</th>
                                  <th className="px-3 py-2 text-left">Product Image</th>
                                  <th className="px-3 py-2 text-left">Marka</th>
                                  <th className="px-3 py-2 text-left">Customer</th>
                                  <th className="px-3 py-2 text-left">Payment Agent(s)</th>
                                  <th className="px-3 py-2 text-center">CTNS</th>
                                  <th className="px-3 py-2 text-right">Total Amount</th>
                                </tr>
                              </thead>
                              <tbody>
                                {group.orders.map((orderRow) => {
                                  const markaItems = splitDisplayItems(orderRow.marka);
                                  const customerItems = splitDisplayItems(orderRow.customer);
                                  const paymentAgentItems = splitDisplayItems(orderRow.paymentAgent);
                                  const rowScope = `${orderRow.groupKey}:${orderRow.orderId}`;
                                  const markaKey = `${rowScope}:marka`;
                                  const customerKey = `${rowScope}:customer`;
                                  const paymentAgentKey = `${rowScope}:payment-agent`;
                                  const markaIndex = Math.min(detailIndexes[markaKey] ?? 0, Math.max(markaItems.length - 1, 0));
                                  const customerIndex = Math.min(detailIndexes[customerKey] ?? 0, Math.max(customerItems.length - 1, 0));
                                  const paymentAgentIndex = Math.min(detailIndexes[paymentAgentKey] ?? 0, Math.max(paymentAgentItems.length - 1, 0));

                                  return (
                                    <tr key={rowScope} className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-bg-subtle/30">
                                      <td className="px-3 py-2.5">
                                        <div className="text-[16px] font-semibold text-fg">{orderRow.orderNumber}</div>
                                        <div className="text-[12.5px] text-fg-subtle">{orderRow.orderId}</div>
                                      </td>
                                      <td className="px-3 py-2.5">
                                        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg border border-border bg-bg-subtle">
                                          {orderRow.imageUrl ? (
                                            <img
                                              src={getOptimizedPrototypeImageUrl(orderRow.imageUrl, 160)}
                                              alt={orderRow.marka}
                                              className="h-full w-full object-contain"
                                              loading="lazy"
                                              decoding="async"
                                            />
                                          ) : (
                                            <span className="text-[11px] text-fg-subtle">No image</span>
                                          )}
                                        </div>
                                      </td>
                                      <td className="px-3 py-2.5">
                                        {renderSwitcher({
                                          items: markaItems,
                                          activeIndex: markaIndex,
                                          onPrevious: () => cycleIndex(setDetailIndexes, markaKey, markaItems.length, -1),
                                          onNext: () => cycleIndex(setDetailIndexes, markaKey, markaItems.length, 1),
                                          className: "text-[16px] font-medium leading-tight text-fg",
                                        })}
                                      </td>
                                      <td className="px-3 py-2.5">
                                        {renderSwitcher({
                                          items: customerItems,
                                          activeIndex: customerIndex,
                                          onPrevious: () => cycleIndex(setDetailIndexes, customerKey, customerItems.length, -1),
                                          onNext: () => cycleIndex(setDetailIndexes, customerKey, customerItems.length, 1),
                                          className: "text-[15px] leading-tight text-fg-subtle",
                                        })}
                                      </td>
                                      <td className="px-3 py-2.5">
                                        {renderSwitcher({
                                          items: paymentAgentItems,
                                          activeIndex: paymentAgentIndex,
                                          onPrevious: () => cycleIndex(setDetailIndexes, paymentAgentKey, paymentAgentItems.length, -1),
                                          onNext: () => cycleIndex(setDetailIndexes, paymentAgentKey, paymentAgentItems.length, 1),
                                          className: "text-[15px] leading-tight text-fg-subtle",
                                        })}
                                      </td>
                                      <td className="px-3 py-2.5 text-center text-[14px] tabular-nums text-fg">{orderRow.totalCtns}</td>
                                      <td className="px-3 py-2.5 text-right text-[15px] font-semibold tabular-nums text-fg">{orderRow.amountLabel}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        ) : null}
                      </section>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {groups.length === 0 ? <div className="card px-4 py-8 text-center text-fg-subtle">No dashboard rows match this search.</div> : null}
          </div>
        </div>
      </div>

      <LoadingDatePdfReviewModal
        open={!!reviewGroup}
        loadingDateLabel={reviewGroup?.loadingDateLabel || ""}
        orderNumbers={reviewGroup?.orderNumbers || []}
        rows={reviewGroup?.pdfRows || []}
        onClose={() => setReviewGroup(null)}
      />
    </PageShell>
  );
}
