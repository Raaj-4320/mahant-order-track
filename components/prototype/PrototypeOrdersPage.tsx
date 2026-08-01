"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { MouseEventHandler, ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Copy, Download, Eye, Filter, GripVertical, List, Moon, Plus, Search, SquarePen, Sun, Trash2, Upload, X } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MainLoadingCircle } from "@/components/ui/MainLoadingCircle";
import { LoadingDateControl } from "@/components/orders/LoadingDateControl";
import { attachPaymentAgentPayments, type PrototypeCustomer, type PrototypeLoadingAllocation, type PrototypeOrder, type PrototypeOrderPaymentEvent, type PrototypeOrderPaymentGroup, type PrototypeOrderProduct, type PrototypePaymentAgent, type PrototypePaymentAgentPayment } from "./liveData";
import { createRecord, deleteRecord, loadRecords, updateRecord, uploadImage } from "./localApi";
import {
  calculateOrderGrandTotal,
  calculateOrderPaidAmount,
  calculateOrderPaymentSummary,
  calculatePaymentGroupTotal,
  getPaymentAgentBreakdown,
} from "@/lib/payment-domain";
import {
  buildLineWithLoadingAllocations,
  deriveMasterLoadingDate,
  extractOrderSequenceNumber,
  formatOrderSeriesSuggestion,
  getCanonicalLoadingAllocations,
  getDefaultMarkaFromSeries,
  getEffectiveLoadingDate,
  getLineAllocationSlices,
  getLineAllocatedCtns,
  getLineCtns,
  getLineKey,
  getLineLoadingDateSummary,
  getLineRemainingCtns,
  getOrderSeriesLabel,
  isValidLoadingDate,
  normalizeOrderSeriesLabel,
  textValue,
  validateOrderLoadingAllocations,
} from "@/lib/order-utils";

const getFirstLine = (order: PrototypeOrder) => order.order_products_json?.[0] || null;
const getDefaultMarkaFromOrderNumber = (orderNumber?: unknown) => getDefaultMarkaFromSeries(orderNumber);
const createPaymentDraft = (amount = "") => ({
  amount,
  note: "",
  idempotencyKey: `payment-op-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
});

const logOrdersUiPipeline = (payload: Record<string, unknown>) => {
  void payload;
};

const getOptimizedPrototypeImageUrl = (rawUrl?: unknown, size = 160) => {
  const url = textValue(rawUrl);
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/[^/]*(?:c_|w_|h_|q_|f_)/.test(url)) return url;
  return url.replace("/upload/", `/upload/c_fill,w_${size},h_${size},q_auto:eco,f_auto/`);
};

const formatMoney = (value: unknown) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const getSavedOrderSubtotal = (order: PrototypeOrder) =>
  (order.order_products_json || []).reduce((sum, line) => sum + Number(line.line_amount), 0);

const getSavedOrderShipping = (order: PrototypeOrder) => Number(order.shipping_price);
const getSavedOrderDiscount = (order: PrototypeOrder) => Math.max(0, Number(order.discount));
const getSavedOrderGrandTotal = (order: PrototypeOrder) => calculateOrderGrandTotal(order);
const getSavedOrderPaidAmount = (order: PrototypeOrder) => calculateOrderPaymentSummary(order).paidAmount;
const getSavedOrderDueAmount = (order: PrototypeOrder) => calculateOrderPaymentSummary(order).dueAmount;

const orderHasSetLoadingDate = (order: PrototypeOrder) =>
  (order.order_products_json || []).some((line) => {
    const effectiveDate = textValue(getEffectiveLoadingDate(line, order.master_loading_date)).trim();
    return Boolean(effectiveDate) && isValidLoadingDate(effectiveDate);
  });

const getOrderLoadingState = (order: PrototypeOrder) => {
  const lines = order.order_products_json || [];
  const totalCtns = lines.reduce((sum, line) => sum + getLineCtns(line), 0);
  const remainingCtns = lines.reduce((sum, line, index) => sum + getLineRemainingCtns(line, index), 0);
  if (!orderHasSetLoadingDate(order)) return "none";
  if (remainingCtns > 0 || totalCtns <= 0) return "partial";
  return "full";
};

const getOrderPaymentBreakdown = (order: PrototypeOrder, paymentAgentNameById?: Map<string, string>) => {
  return getPaymentAgentBreakdown(order, paymentAgentNameById).map((entry) => ({
    name: entry.paymentAgentName,
    amount: entry.agentTotal,
  }));
};

const getAgentCreditDisplay = (value: unknown) => {
  const amount = Number(value || 0);
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return {
    label: safeAmount < 0 ? "Payable" : "Credit left",
    amount: Math.abs(safeAmount),
    className: safeAmount < 0 ? "text-rose-600" : safeAmount === 0 ? "text-amber-600" : "text-emerald-600",
  };
};

function OrderAmountHoverSummary({
  order,
  paymentAgentNameById,
}: {
  order: PrototypeOrder;
  paymentAgentNameById: Map<string, string>;
}) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const [anchor, setAnchor] = useState<{ left: number; top: number; placement: "above" | "below" } | null>(null);
  const subtotal = getSavedOrderSubtotal(order);
  const shipping = getSavedOrderShipping(order);
  const discount = getSavedOrderDiscount(order);
  const finalAmount = getSavedOrderGrandTotal(order);
  const paidAmount = getSavedOrderPaidAmount(order);
  const dueAmount = getSavedOrderDueAmount(order);
  const paymentBreakdown = getOrderPaymentBreakdown(order, paymentAgentNameById);

  const showSummary = () => {
    const rect = anchorRef.current?.getBoundingClientRect();
    if (!rect) return;
    const shouldOpenAbove = window.innerHeight - rect.bottom < 300 && rect.top > 300;
    setAnchor({
      left: rect.left + rect.width / 2,
      top: shouldOpenAbove ? rect.top - 8 : rect.bottom + 8,
      placement: shouldOpenAbove ? "above" : "below",
    });
  };

  return (
    <>
      <div
        ref={anchorRef}
        className="absolute inset-0 z-10"
        onMouseEnter={showSummary}
        onMouseMove={showSummary}
        onMouseLeave={() => setAnchor(null)}
      />
      {anchor ? (
        <div
          className={`pointer-events-none fixed z-[160] w-[300px] -translate-x-1/2 rounded-[18px] border border-border bg-bg-card p-3 text-left shadow-[0_22px_70px_rgba(15,23,42,0.22)] ${
            anchor.placement === "above" ? "-translate-y-full" : ""
          }`}
          style={{ left: anchor.left, top: anchor.top }}
        >
          <div className="text-[14px] font-semibold uppercase tracking-[0.14em] text-fg-subtle">Order Amount Summary</div>
          <div className="mt-3 space-y-3 text-[17px] text-fg">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-600">Total Amount</span>
              <span className="font-semibold tabular-nums text-slate-900">{formatMoney(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sky-700">Shipping</span>
              <span className="font-semibold tabular-nums text-sky-700">{formatMoney(shipping)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-amber-700">Discount</span>
              <span className="font-semibold tabular-nums text-amber-700">{formatMoney(discount)}</span>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-2">
              <span className="text-emerald-700">Final Amount</span>
              <span className="font-semibold tabular-nums text-emerald-700">{formatMoney(finalAmount)}</span>
            </div>
          </div>

          <div className="mt-3 border-t border-border pt-3">
            <div className="text-[14px] font-semibold uppercase tracking-[0.14em] text-fg-subtle">Paid Breakdown</div>
            <div className="mt-2 space-y-3 text-[17px] text-fg">
              {paymentBreakdown.length ? (
                paymentBreakdown.map((entry) => (
                  <div key={entry.name} className="flex items-center justify-between gap-3">
                    <span className="truncate text-violet-700">{entry.name}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-violet-700">{formatMoney(entry.amount)}</span>
                  </div>
                ))
              ) : (
                <div className="text-fg-subtle">Not Paid</div>
              )}
              <div className="flex items-center justify-between gap-3 border-t border-border pt-2">
                <span className="text-sky-700">Paid Total</span>
                <span className="font-semibold tabular-nums text-sky-700">{formatMoney(paidAmount)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className={dueAmount > 0 ? "text-rose-600" : "text-emerald-700"}>Pending</span>
                <span className={dueAmount > 0 ? "font-semibold tabular-nums text-rose-600" : "font-semibold tabular-nums text-emerald-700"}>
                  {dueAmount > 0 ? `${formatMoney(dueAmount)} pending` : "No pending amount"}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

const formatLoadingDateLabel = (date?: string) => {
  if (!date) return "Not Set";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-GB");
};

function LoadingDateHoverSummary({
  order,
  children,
  className,
  onClick,
  onContextMenu,
}: {
  order: PrototypeOrder;
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLDivElement>;
  onContextMenu?: MouseEventHandler<HTMLDivElement>;
}) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const [anchor, setAnchor] = useState<{ left: number; top: number; placement: "above" | "below" } | null>(null);
  const lines = order.order_products_json || [];

  const showSummary = () => {
    const rect = anchorRef.current?.getBoundingClientRect();
    if (!rect) return;
    const shouldOpenAbove = window.innerHeight - rect.bottom < 280 && rect.top > 280;
    setAnchor({
      left: rect.left + rect.width / 2,
      top: shouldOpenAbove ? rect.top - 8 : rect.bottom + 8,
      placement: shouldOpenAbove ? "above" : "below",
    });
  };

  return (
    <div
      ref={anchorRef}
      className={className}
      onMouseEnter={showSummary}
      onMouseMove={showSummary}
      onMouseLeave={() => setAnchor(null)}
      onClick={onClick}
      onContextMenu={onContextMenu}
    >
      {children}
      {anchor ? (
        <div
          className={`pointer-events-none fixed z-[160] w-[360px] -translate-x-1/2 rounded-[18px] border border-border bg-bg-card p-3 text-left shadow-[0_22px_70px_rgba(15,23,42,0.22)] ${
            anchor.placement === "above" ? "-translate-y-full" : ""
          }`}
          style={{ left: anchor.left, top: anchor.top }}
        >
          <div className="text-[14px] font-semibold uppercase tracking-[0.14em] text-fg-subtle">Loading Date Breakdown</div>
          <div className="mt-3 space-y-3 text-[14px] text-fg">
            {lines.length ? (
              lines.map((line, lineIndex) => {
                const slices = getLineAllocationSlices(line, lineIndex);
                return (
                  <div key={getLineKey(line, lineIndex)} className="rounded-xl border border-border bg-bg-subtle/35 p-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-[15px] font-semibold text-fg">{line.marka || `Product ${lineIndex + 1}`}</div>
                        <div className="mt-0.5 truncate text-[12px] text-fg-subtle">
                          {[line.detail1, line.detail2, line.detail3].filter(Boolean).join(" | ") || "-"}
                        </div>
                      </div>
                      <div className="shrink-0 text-right text-[13px] font-semibold tabular-nums text-fg-subtle">
                        Total {getLineCtns(line).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {slices.length ? (
                        slices.map((slice) => (
                          <div key={slice.loading_id} className="flex items-center justify-between gap-3">
                            <span className={slice.isRemaining ? "text-amber-700" : "text-emerald-700"}>
                              {slice.isRemaining ? "Remaining / Not Set" : formatLoadingDateLabel(slice.loading_date)}
                            </span>
                            <span className={`font-semibold tabular-nums ${slice.isRemaining ? "text-amber-700" : "text-emerald-700"}`}>
                              {slice.ctns.toLocaleString("en-IN", { maximumFractionDigits: 2 })} CTNS
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-center justify-between gap-3 text-amber-700">
                          <span>Remaining / Not Set</span>
                          <span className="font-semibold tabular-nums">{getLineCtns(line).toLocaleString("en-IN", { maximumFractionDigits: 2 })} CTNS</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-fg-subtle">No products found.</div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

const createBlankLine = (defaultMarka = ""): PrototypeOrderProduct => ({
  line_number: "1",
  line_id: `line-${Date.now()}`,
  marka: defaultMarka,
  detail1: "",
  detail2: "",
  detail3: "",
  ctns: "",
  pcs_per_ctn: "",
  total_pcs: "0",
  rate_per_pcs: "",
  line_amount: "0",
  loading_allocations: [],
  customer_name: "",
  product_photo_url: "",
  dimension_photo_url: "",
});

const createLineProductReference = (line: PrototypeOrderProduct) =>
  textValue(line.product_ref).trim()
    || [line.marka, line.detail1, line.detail2, line.detail3, line.product_photo_url].map((value) => textValue(value).trim()).join("|");

const createComposerLineId = (indexSeed: number) => `line-${Date.now()}-${indexSeed}-${Math.random().toString(36).slice(2, 8)}`;

const orderGridTemplate =
  "98px minmax(92px,0.62fr) 96px minmax(190px,1.2fr) 58px 62px 76px 72px 118px minmax(108px,0.85fr) 108px minmax(108px,0.8fr) 104px";
const lineGridTemplate =
  "28px 82px 72px 180px 112px 112px 112px 68px 84px 84px 92px 124px 160px 32px";
const LAST_SELECTED_ORDER_CATEGORY_KEY = "prototype-orders:lastSelectedCategory";
const ORDER_COPY_CLIPBOARD_KEY = "prototype-orders:copied-order-payload";
const EXPORT_HIDDEN_ATTR = "data-export-hidden";
const EDITABLE_ORDER_PATCH_FIELDS: Array<keyof PrototypeOrder> = [
  "order_number",
  "order_date",
  "notes",
  "status",
  "payment_status",
  "wechat_id",
  "order_prefix",
  "order_sequence_number",
  "master_loading_date",
  "shipping_price",
  "discount",
  "subtotal",
  "grand_total",
  "paid_amount",
  "due_amount",
  "line_count",
  "total_ctns",
  "total_pcs",
  "customer_refs_json",
  "product_refs_json",
  "order_products_json",
  "payment_agent_payment_groups_json",
];
const isSameSerializedValue = (left: unknown, right: unknown) => JSON.stringify(left ?? null) === JSON.stringify(right ?? null);

type OrdersFilterState = {
  status: "all" | "draft" | "saved" | "archived" | "packed" | "cancelled";
  loadingDate: "all" | "set" | "unset";
  paymentAgent: "all" | "set" | "unset";
  orderNumber: string;
  dateFrom: string;
  dateTo: string;
  customer: string;
  marka: string;
};

type ComposerPaymentByEntry = {
  id: string;
  name: string;
  credit: string;
  paymentGroupId?: string;
  existingEvents: PrototypeOrderPaymentEvent[];
  draftEvents: Array<{ amount: string; note: string; idempotencyKey: string }>;
};

type PrototypeOrderPaymentGroupItem = PrototypeOrderPaymentGroup;

const parseJsonArray = (value: string) => {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const compareOrdersByNumberDesc = (left: PrototypeOrder, right: PrototypeOrder) => {
  const leftNumber = Number(extractOrderSequenceNumber(left.order_number));
  const rightNumber = Number(extractOrderSequenceNumber(right.order_number));
  if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber) && leftNumber !== rightNumber) {
    return rightNumber - leftNumber;
  }
  return textValue(right.order_number).localeCompare(textValue(left.order_number), undefined, { numeric: true, sensitivity: "base" });
};

const getOrderPaymentGroups = (order: Partial<Pick<PrototypeOrder, "payment_agent_payment_groups_json">>): PrototypeOrderPaymentGroupItem[] => {
  const groups = order.payment_agent_payment_groups_json as unknown;
  const parsedGroups = Array.isArray(groups)
    ? groups
    : typeof groups === "string" && groups.trim()
      ? parseJsonArray(groups)
      : [];
  if (!Array.isArray(parsedGroups)) return [];
  return parsedGroups.map((group) => {
    const source = group as PrototypeOrderPaymentGroupItem & { events?: PrototypeOrderPaymentEvent[] | string };
    const rawEvents = (source.payment_events ?? source.events ?? []) as unknown;
    const paymentEvents = Array.isArray(rawEvents)
      ? rawEvents
      : typeof rawEvents === "string" && rawEvents.trim()
        ? parseJsonArray(rawEvents)
        : [];
    return {
      ...source,
      schema_version: source.schema_version || 1,
      payment_events: Array.isArray(paymentEvents) ? paymentEvents : [],
    };
  });
};

type LineImageField = "dimension_photo_url" | "product_photo_url";

type ActiveImageTarget = {
  lineId: string;
  field: LineImageField;
};

type CopiedOrderPayload = {
  wechatId: string;
  discount: string;
  lines: Array<{
    productImage: string;
    markaSuffix: string;
    totalCtns: number;
    pcsPerCtn: number;
    rmbPerPcs: number;
  }>;
};

type PrototypeOrderSeries = {
  id: string;
  label: string;
  suggestion: string;
};

type LoadingAllocationDraft = {
  loading_id: string;
  ctns: string;
  loading_date: string;
  note: string;
};

type LineLoadingDateModalState = {
  order: PrototypeOrder;
  allocationsByLine: Record<string, LoadingAllocationDraft[]>;
  saving: boolean;
  error: string;
};

const initialFilters: OrdersFilterState = {
  status: "all",
  loadingDate: "all",
  paymentAgent: "all",
  orderNumber: "",
  dateFrom: "",
  dateTo: "",
  customer: "",
  marka: "",
};

export function PrototypeOrdersPage() {
  const [orders, setOrders] = useState<PrototypeOrder[]>([]);
  const [customers, setCustomers] = useState<PrototypeCustomer[]>([]);
  const [paymentAgents, setPaymentAgents] = useState<PrototypePaymentAgent[]>([]);
  const [loadingMessage, setLoadingMessage] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"history" | "drafts">("history");
  const [category, setCategory] = useState(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(LAST_SELECTED_ORDER_CATEGORY_KEY) || "";
  });
  const [themeIconDark, setThemeIconDark] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerCloseConfirmOpen, setComposerCloseConfirmOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [paymentPickerOpen, setPaymentPickerOpen] = useState(false);
  const [paymentQuery, setPaymentQuery] = useState("");
  const [customerQuery, setCustomerQuery] = useState("");
  const [headerWechatOpen, setHeaderWechatOpen] = useState(false);
  const [seriesPickerOpen, setSeriesPickerOpen] = useState(false);
  const [showCreateSeriesModal, setShowCreateSeriesModal] = useState(false);
  const [seriesForm, setSeriesForm] = useState({ label: "", startNumber: "" });
  const [createdSeriesLabels, setCreatedSeriesLabels] = useState<string[]>([]);
  const [selectedOrderSeriesLabel, setSelectedOrderSeriesLabel] = useState("");
  const [customerPickerLineId, setCustomerPickerLineId] = useState<string | null>(null);
  const [filters, setFilters] = useState<OrdersFilterState>(initialFilters);
  const [selectedOrder, setSelectedOrder] = useState<PrototypeOrder | null>(null);
  const [pendingDeleteOrder, setPendingDeleteOrder] = useState<PrototypeOrder | null>(null);
  const [viewOrder, setViewOrder] = useState<PrototypeOrder | null>(null);
  const [manuallyEditedMarkaLineIds, setManuallyEditedMarkaLineIds] = useState<string[]>([]);
  const [previewImage, setPreviewImage] = useState<{ src: string; alt: string } | null>(null);
  const [jpgState, setJpgState] = useState<"idle" | "copying" | "copied" | "failed">("idle");
  const [pdfState, setPdfState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [activeImageTarget, setActiveImageTarget] = useState<ActiveImageTarget | null>(null);
  const [draggingLineId, setDraggingLineId] = useState<string | null>(null);
  const [copiedOrderPayload, setCopiedOrderPayload] = useState<CopiedOrderPayload | null>(null);
  const [initialComposerSnapshot, setInitialComposerSnapshot] = useState("");
  const [deletedPaymentEventIds, setDeletedPaymentEventIds] = useState<string[]>([]);
  const [orderContextMenu, setOrderContextMenu] = useState<{ order: PrototypeOrder; x: number; y: number } | null>(null);
  const [lineLoadingDateModal, setLineLoadingDateModal] = useState<LineLoadingDateModalState | null>(null);
  const [orderLineIndexes, setOrderLineIndexes] = useState<Record<string, number>>({});
  const [expandedProductOrderId, setExpandedProductOrderId] = useState<string | null>(null);
  const [inlineLoadingDateDrafts, setInlineLoadingDateDrafts] = useState<Record<string, string>>({});
  const [savingInlineLoadingDates, setSavingInlineLoadingDates] = useState<Record<string, boolean>>({});
  const filterRef = useRef<HTMLDivElement | null>(null);
  const paymentPickerRef = useRef<HTMLDivElement | null>(null);
  const seriesPickerRef = useRef<HTMLDivElement | null>(null);
  const headerWechatRef = useRef<HTMLDivElement | null>(null);
  const orderPreviewRef = useRef<HTMLDivElement | null>(null);
  const [composer, setComposer] = useState({
    date: new Date().toISOString().slice(0, 10),
    orderNumber: "",
    wechatId: "",
    paymentBy: [] as ComposerPaymentByEntry[],
    lines: [createBlankLine()],
    shipping: "",
    discount: "0",
    notes: "",
  });
  const deferredQuery = useDeferredValue(query);
  const deferredPaymentQuery = useDeferredValue(paymentQuery);
  const deferredCustomerQuery = useDeferredValue(customerQuery);
  const deferredWechatId = useDeferredValue(composer.wechatId);

  const setVisibleOrderLineIndex = (orderId: string, nextIndex: number) => {
    setOrderLineIndexes((current) => ({
      ...current,
      [orderId]: nextIndex,
    }));
  };

  useEffect(() => {
    const collapseExpandedProducts = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpandedProductOrderId(null);
    };
    document.addEventListener("keydown", collapseExpandedProducts);
    return () => document.removeEventListener("keydown", collapseExpandedProducts);
  }, []);

  const buildComposerSnapshot = (value: typeof composer) => JSON.stringify({
    date: value.date,
    orderNumber: value.orderNumber,
    wechatId: value.wechatId,
    shipping: value.shipping,
    discount: value.discount,
    notes: value.notes,
    paymentBy: value.paymentBy.map((entry) => ({
      id: entry.id,
      name: entry.name,
      credit: entry.credit,
      paymentGroupId: entry.paymentGroupId || "",
      existingEvents: entry.existingEvents.map((event) => ({
        payment_event_id: event.payment_event_id,
        sequence: event.sequence,
        amount: event.amount,
        occurred_at: event.occurred_at,
        created_at: event.created_at,
        source: event.source,
        note: event.note || "",
      })),
      draftEvents: entry.draftEvents.map((event) => ({
        amount: event.amount,
        note: event.note,
        idempotencyKey: event.idempotencyKey,
      })),
    })),
    lines: value.lines.map((line, index) => ({
      ...line,
      line_number: textValue(line.line_number || index + 1),
      line_id: textValue(line.line_id || `line-${index}`),
    })),
  });

  const composerHasUnsavedChanges = composerOpen && buildComposerSnapshot(composer) !== initialComposerSnapshot;

  const closeComposerImmediately = useCallback(() => {
    setComposerCloseConfirmOpen(false);
    setComposerOpen(false);
    setSelectedOrder(null);
    setActiveImageTarget(null);
    setCustomerPickerLineId(null);
    setPaymentPickerOpen(false);
    setSeriesPickerOpen(false);
    setHeaderWechatOpen(false);
    setDeletedPaymentEventIds([]);
  }, []);

  const requestComposerClose = useCallback(() => {
    if (!composerOpen) return;
    if (!composerHasUnsavedChanges) {
      closeComposerImmediately();
      return;
    }
    setComposerCloseConfirmOpen(true);
  }, [closeComposerImmediately, composerHasUnsavedChanges, composerOpen]);

  useEffect(() => {
    let cancelled = false;
    logOrdersUiPipeline({ event: "orders_page.initial_load.initiated", stage: "start", direction: "ui-to-api" });
    Promise.allSettled([
      loadRecords<PrototypeOrder>("/api/orders"),
      loadRecords<PrototypeCustomer>("/api/customers"),
      loadRecords<PrototypePaymentAgent>("/api/payment-agents"),
      loadRecords<PrototypePaymentAgentPayment>("/api/payment-agent-payments"),
    ])
      .then(([ordersResult, customersResult, paymentAgentsResult, paymentAgentPaymentsResult]) => {
        if (cancelled) return;
        const nextIssues: string[] = [];
        let nextOrders: PrototypeOrder[] = [];
        let nextCustomers: PrototypeCustomer[] = [];
        let nextPaymentAgents: PrototypePaymentAgent[] = [];
        let nextPaymentAgentPayments: PrototypePaymentAgentPayment[] = [];
        if (ordersResult.status === "fulfilled") {
          nextOrders = ordersResult.value.sort(compareOrdersByNumberDesc);
          setOrders(nextOrders);
        } else {
          nextIssues.push("Orders failed to load.");
        }
        if (customersResult.status === "fulfilled") {
          nextCustomers = customersResult.value;
        } else {
          nextIssues.push("Customers failed to load.");
        }
        if (paymentAgentsResult.status === "fulfilled") {
          nextPaymentAgents = paymentAgentsResult.value;
        } else {
          nextIssues.push("Payment agents failed to load.");
        }
        if (paymentAgentPaymentsResult.status === "fulfilled") {
          nextPaymentAgentPayments = paymentAgentPaymentsResult.value;
        } else {
          nextIssues.push("Payment-agent payments failed to load.");
        }
        logOrdersUiPipeline({
          event: nextIssues.length === 0 ? "orders_page.initial_load.confirmation_received" : "orders_page.initial_load.partial_confirmation_received",
          stage: nextIssues.length === 0 ? "success" : "warning",
          direction: "api-to-ui",
          orderCount: nextOrders.length,
          customerCount: nextCustomers.length,
          paymentAgentCount: nextPaymentAgents.length,
          paymentRecordCount: nextPaymentAgentPayments.length,
        });
        setCustomers(nextCustomers);
        setPaymentAgents(attachPaymentAgentPayments(nextPaymentAgents, nextPaymentAgentPayments));
        setLoadingMessage("");
        setErrorMessage(nextIssues.join(" "));
        logOrdersUiPipeline({ event: "orders_page.state.updated", stage: "success", direction: "ui-render", orderCount: nextOrders.length });
      })
      .catch((error) => {
        if (cancelled) return;
        logOrdersUiPipeline({
          event: "orders_page.initial_load.failure",
          stage: "failure",
          direction: "api-to-ui",
          errorMessage: error instanceof Error ? error.message : "Unable to load order data.",
        });
        setLoadingMessage("");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load order data.");
      });
    return () => {
      cancelled = true;
      logOrdersUiPipeline({ event: "orders_page.initial_load.cancelled", stage: "cancelled" });
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (composerCloseConfirmOpen) {
        setComposerCloseConfirmOpen(false);
        return;
      }
      if (previewImage) {
        setPreviewImage(null);
        return;
      }
      if (viewOrder) {
        setViewOrder(null);
        return;
      }
      if (paymentPickerOpen) {
        setPaymentPickerOpen(false);
        return;
      }
      if (seriesPickerOpen) {
        setSeriesPickerOpen(false);
        return;
      }
      if (headerWechatOpen) {
        setHeaderWechatOpen(false);
        return;
      }
      if (customerPickerLineId) {
        setCustomerPickerLineId(null);
        return;
      }
      if (filterOpen) {
        setFilterOpen(false);
        return;
      }
      if (composerOpen) requestComposerClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [composerCloseConfirmOpen, composerOpen, customerPickerLineId, filterOpen, headerWechatOpen, paymentPickerOpen, previewImage, requestComposerClose, seriesPickerOpen, viewOrder]);

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (filterRef.current && !filterRef.current.contains(target)) setFilterOpen(false);
      if (paymentPickerRef.current && !paymentPickerRef.current.contains(target)) setPaymentPickerOpen(false);
      if (seriesPickerRef.current && !seriesPickerRef.current.contains(target)) setSeriesPickerOpen(false);
      if (headerWechatRef.current && !headerWechatRef.current.contains(target)) setHeaderWechatOpen(false);
      if (target instanceof Element && !target.closest("[data-order-customer-picker]")) {
        setCustomerPickerLineId(null);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (!composerOpen || !activeImageTarget) return;
      const items = event.clipboardData?.items;
      if (!items) return;
      for (let index = 0; index < items.length; index += 1) {
        const item = items[index];
        if (!item.type.startsWith("image/")) continue;
        const file = item.getAsFile();
        if (!file) return;
        const nextUrl = URL.createObjectURL(file);
        setComposer((current) => ({
          ...current,
          lines: current.lines.map((line) =>
            line.line_id === activeImageTarget.lineId ? { ...line, [activeImageTarget.field]: nextUrl } : line,
          ),
        }));
        event.preventDefault();
        return;
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [activeImageTarget, composerOpen]);

  const categories = useMemo(() => {
    return Array.from(new Set(orders.map((order) => getOrderSeriesLabel(order)).filter(Boolean)))
      .sort((left, right) => right.localeCompare(left, undefined, { numeric: true, sensitivity: "base" }));
  }, [orders]);

  const orderSeries = useMemo<PrototypeOrderSeries[]>(() => {
    const labels = Array.from(new Set([...categories, ...createdSeriesLabels].filter(Boolean)));
    return labels.map((label) => {
      const nextNumber =
        orders.reduce((highest, order) => {
          if (getOrderSeriesLabel(order) !== label) return highest;
          const numeric = Number(extractOrderSequenceNumber(order.order_number));
          return Number.isFinite(numeric) ? Math.max(highest, numeric) : highest;
        }, 0) + 1;
      return { id: label, label, suggestion: formatOrderSeriesSuggestion(label, nextNumber) };
    });
  }, [categories, createdSeriesLabels, orders]);

  useEffect(() => {
    if (categories.length === 0) {
      if (category) setCategory("");
      return;
    }
    if (!category || !categories.includes(category)) setCategory(categories[0]);
  }, [categories, category]);

  useEffect(() => {
    if (!category || typeof window === "undefined") return;
    window.localStorage.setItem(LAST_SELECTED_ORDER_CATEGORY_KEY, category);
  }, [category]);

  const syncLoadedOrderCache = (savedOrder: PrototypeOrder) => {
    const savedCategory = getOrderSeriesLabel(savedOrder);
    if (savedCategory && !category) setCategory(savedCategory);
  };

  const removeLoadedOrderFromCache = (_removedOrder: PrototypeOrder) => {};

  const selectedOrderSeries = useMemo(
    () => orderSeries.find((series) => series.label === selectedOrderSeriesLabel) || orderSeries[0] || null,
    [orderSeries, selectedOrderSeriesLabel],
  );

  useEffect(() => {
    if (!selectedOrderSeriesLabel && selectedOrderSeries?.label) {
      setSelectedOrderSeriesLabel(selectedOrderSeries.label);
    }
  }, [selectedOrderSeries, selectedOrderSeriesLabel]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!copiedOrderPayload) {
      window.localStorage.removeItem(ORDER_COPY_CLIPBOARD_KEY);
      return;
    }
    window.localStorage.setItem(ORDER_COPY_CLIPBOARD_KEY, JSON.stringify(copiedOrderPayload));
  }, [copiedOrderPayload]);

  useEffect(() => {
    if (!orderContextMenu) return;
    const closeMenu = () => setOrderContextMenu(null);
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("mousedown", closeMenu);
    window.addEventListener("scroll", closeMenu, true);
    window.addEventListener("resize", closeMenu);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("mousedown", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [orderContextMenu]);

  const paymentAgentNameById = useMemo(() => {
    const names = new Map<string, string>();
    paymentAgents.forEach((agent) => {
      const id = textValue(agent.agent_id).trim();
      const name = textValue(agent.agent_name).trim();
      if (id && name) names.set(id, name);
    });
    return names;
  }, [paymentAgents]);

  const getPaymentAgentDisplayName = useCallback((group: PrototypeOrderPaymentGroupItem) => {
    const agentId = textValue(group.payment_agent_id).trim();
    return paymentAgentNameById.get(agentId) || agentId || "Not Paid";
  }, [paymentAgentNameById]);

  const getPaymentAgentComposerName = (agentId: unknown, fallbackName?: unknown) => {
    const normalizedAgentId = textValue(agentId).trim();
    const normalizedFallbackName = textValue(fallbackName).trim();
    return paymentAgentNameById.get(normalizedAgentId) || normalizedFallbackName || "Payment Agent";
  };

  const currentCreditByAgentId = useMemo(() => {
    const credits = new Map<string, number>();

    paymentAgents.forEach((agent) => {
      const advancePayments = (agent.payments_json || []).reduce((sum, payment) => {
        const type = textValue(payment.payment_record_type).trim();
        return type === "opening_balance" || type === "manual_payment" || type === "firebase_historical_import"
          ? sum + Number(payment.amount)
          : sum;
      }, 0);
      credits.set(agent.agent_id, advancePayments);
    });

    orders.forEach((order) => {
      getOrderPaymentGroups(order).forEach((group) => {
        const agentId = textValue(group.payment_agent_id).trim();
        if (!agentId) return;
        const currentCredit = credits.get(agentId) || 0;
        credits.set(agentId, currentCredit - calculatePaymentGroupTotal(group));
      });
    });

    return credits;
  }, [orders, paymentAgents]);

  const visibleOrders = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (category && getOrderSeriesLabel(order) !== category) return false;
      const status = (order.status || "saved").toLowerCase();
      if (mode === "drafts" && status !== "draft") return false;
      if (mode === "history" && status === "draft") return false;
      if (filters.status !== "all" && status !== filters.status) return false;
      const lines = order.order_products_json || [];
      const hasLoadingDate = orderHasSetLoadingDate(order);
      if (filters.loadingDate === "set" && !hasLoadingDate) return false;
      if (filters.loadingDate === "unset" && hasLoadingDate) return false;
      const hasPaymentAgent = Boolean(getOrderPaymentGroups(order).length);
      if (filters.paymentAgent === "set" && !hasPaymentAgent) return false;
      if (filters.paymentAgent === "unset" && hasPaymentAgent) return false;
      if (filters.orderNumber.trim() && !order.order_number.toLowerCase().includes(filters.orderNumber.trim().toLowerCase())) return false;
      if (filters.dateFrom && order.order_date && order.order_date < filters.dateFrom) return false;
      if (filters.dateTo && order.order_date && order.order_date > filters.dateTo) return false;
      if (filters.customer.trim()) {
        const customerQuery = filters.customer.trim().toLowerCase();
        if (!lines.some((line) => textValue(line.customer_name).toLowerCase().includes(customerQuery))) return false;
      }
      if (filters.marka.trim()) {
        const markaQuery = filters.marka.trim().toLowerCase();
        if (!lines.some((line) => [line.marka, line.detail1, line.detail2, line.detail3].join(" ").toLowerCase().includes(markaQuery))) return false;
      }
      if (!normalizedQuery) return true;
      const searchable = [
        order.order_number,
        order.wechat_id,
        order.status,
        order.payment_status,
        order.order_date,
        order.master_loading_date,
        ...(order.order_products_json || []).flatMap((line) => [
          line.marka,
          line.detail1,
          line.detail2,
          line.detail3,
          line.customer_name,
        ]),
        ...(order.order_products_json || []).map((line, index) => getLineLoadingDateSummary(line, order.master_loading_date, index)),
        ...getOrderPaymentGroups(order)
          .map((entry) => getPaymentAgentDisplayName(entry))
          .filter(Boolean),
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(normalizedQuery);
    }).sort(compareOrdersByNumberDesc);
  }, [category, deferredQuery, filters, getPaymentAgentDisplayName, mode, orders]);

  const customerSuggestions = useMemo(
    () =>
      Array.from(new Map(customers.map((customer) => [customer.customer_id, customer])).values())
        .filter((customer) => customer.customer_name)
        .sort((left, right) => left.customer_name.localeCompare(right.customer_name, undefined, { sensitivity: "base", numeric: true })),
    [customers],
  );

  const filteredCustomerSuggestions = useMemo(() => {
    const normalizedCustomerQuery = deferredCustomerQuery.trim().toLowerCase();
    return customerSuggestions
      .filter((customer) => !normalizedCustomerQuery || customer.customer_name.toLowerCase().includes(normalizedCustomerQuery))
      .slice(0, 8);
  }, [customerSuggestions, deferredCustomerQuery]);

  const paymentSuggestions = useMemo(() => {
    const normalizedPaymentQuery = deferredPaymentQuery.trim().toLowerCase();
    return paymentAgents
      .filter((agent) => {
        if (!normalizedPaymentQuery) return true;
        return [agent.agent_name, agent.agent_code, agent.agent_id, agent.wechat_id]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(normalizedPaymentQuery);
      })
      .slice(0, 8);
  }, [deferredPaymentQuery, paymentAgents]);

  const wechatSuggestions = useMemo(() => {
    const normalizedWechat = deferredWechatId.trim().toLowerCase();
    return Array.from(new Set(orders.map((order) => order.wechat_id).filter((wechatId): wechatId is string => Boolean(wechatId))))
      .sort((left, right) => left.localeCompare(right, undefined, { sensitivity: "base", numeric: true }))
      .filter((wechatId) => !normalizedWechat || wechatId.toLowerCase().includes(normalizedWechat))
      .slice(0, 6);
  }, [deferredWechatId, orders]);

  const getLineImageInputId = (lineId: string, field: LineImageField) => `order-line-${lineId}-${field}`;

  const updateLineImage = async (lineId: string, field: LineImageField, file: File | undefined) => {
    if (!file) return;
    const localPreviewUrl = URL.createObjectURL(file);
    setComposer((current) => ({
      ...current,
      lines: current.lines.map((entry) => entry.line_id === lineId ? { ...entry, [field]: localPreviewUrl } : entry),
    }));
    try {
      const nextUrl = await uploadImage(file, field === "dimension_photo_url" ? "dimensions" : "orders");
      setComposer((current) => ({
        ...current,
        lines: current.lines.map((entry) => entry.line_id === lineId ? { ...entry, [field]: nextUrl } : entry),
      }));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(localPreviewUrl), 1000);
    }
  };

  const clearLineImage = (lineId: string, field: LineImageField) => {
    setComposer((current) => ({
      ...current,
      lines: current.lines.map((entry) => entry.line_id === lineId ? { ...entry, [field]: "" } : entry),
    }));
  };

  const activateOrBrowseLineImage = (lineId: string, field: LineImageField) => {
    const alreadyActive = activeImageTarget?.lineId === lineId && activeImageTarget.field === field;
    if (!alreadyActive) {
      setActiveImageTarget({ lineId, field });
      return;
    }
    document.getElementById(getLineImageInputId(lineId, field))?.click();
  };

  const createLoadingAllocationId = (line: PrototypeOrderProduct, lineIndex: number) =>
    `${getLineKey(line, lineIndex)}-loading-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const normalizeAllocationDrafts = (line: PrototypeOrderProduct, lineIndex: number, allocations?: PrototypeLoadingAllocation[] | null): LoadingAllocationDraft[] =>
    getCanonicalLoadingAllocations({ ...line, loading_allocations: allocations ?? line.loading_allocations }, lineIndex).map((allocation) => ({
      loading_id: textValue(allocation.loading_id),
      ctns: textValue(allocation.ctns),
      loading_date: textValue(allocation.loading_date),
      note: textValue(allocation.note),
    }));

  const updateMarkaForSeriesChange = (
    line: PrototypeOrderProduct,
    lineIndex: number,
    previousDefaultMarka: string,
    nextDefaultMarka: string,
  ) => {
    const lineId = textValue(line.line_id) || String(lineIndex);
    if (manuallyEditedMarkaLineIds.includes(lineId)) return line;
    const currentMarka = textValue(line.marka).trim();
    if (!currentMarka) return { ...line, marka: nextDefaultMarka };
    if (previousDefaultMarka && currentMarka.startsWith(previousDefaultMarka)) {
      const suffix = currentMarka.slice(previousDefaultMarka.length).trim();
      return { ...line, marka: `${nextDefaultMarka}${suffix}`.trim() };
    }
    return line;
  };

  const applyOrderNumberToComposer = (nextOrderNumber: string) => {
    const nextDefaultMarka = getDefaultMarkaFromOrderNumber(nextOrderNumber);
    setComposer((current) => {
      const previousDefaultMarka = getDefaultMarkaFromOrderNumber(current.orderNumber);
      return {
        ...current,
        orderNumber: nextOrderNumber,
        lines: current.lines.map((line, index) =>
          updateMarkaForSeriesChange(line, index, previousDefaultMarka, nextDefaultMarka),
        ),
      };
    });
  };

  const persistOrderLoadingDates = async (
    order: PrototypeOrder,
    nextLines: PrototypeOrderProduct[],
  ) => {
    const savedOrder = await updateRecord<PrototypeOrder>("/api/orders", order.order_id, {
      order_products_json: nextLines,
      master_loading_date: deriveMasterLoadingDate(nextLines, ""),
    });
    setOrders((current) => current.map((entry) => entry.order_id === savedOrder.order_id ? savedOrder : entry));
    syncLoadedOrderCache(savedOrder);
    setSelectedOrder((current) => current?.order_id === savedOrder.order_id ? savedOrder : current);
    setViewOrder((current) => current?.order_id === savedOrder.order_id ? savedOrder : current);
    return savedOrder;
  };

  const getInlineLoadingDateDraftKey = (order: PrototypeOrder, lineIndex: number, line?: PrototypeOrderProduct | null) =>
    `${order.order_id}:${textValue(line?.line_id).trim() || lineIndex}`;

  const saveInlineLineLoadingDate = async (order: PrototypeOrder, lineIndex: number, nextValue: string) => {
    const nextLines = (order.order_products_json || []).map((line, currentIndex) =>
      currentIndex === lineIndex
        ? buildLineWithLoadingAllocations(
            line,
            nextValue
              ? [{
                  loading_id: textValue(getCanonicalLoadingAllocations(line, currentIndex)[0]?.loading_id) || createLoadingAllocationId(line, currentIndex),
                  ctns: textValue(line.ctns),
                  loading_date: nextValue,
                  note: textValue(getCanonicalLoadingAllocations(line, currentIndex)[0]?.note),
                }]
              : [],
            currentIndex,
          )
        : line,
    );
    try {
      await persistOrderLoadingDates(order, nextLines);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save loading date.");
    }
  };

  const saveInlineLoadingDateDraft = async (
    order: PrototypeOrder,
    lineIndex: number,
    draftKey: string,
  ) => {
    const nextValue = inlineLoadingDateDrafts[draftKey] || "";
    setSavingInlineLoadingDates((current) => ({ ...current, [draftKey]: true }));
    try {
      await saveInlineLineLoadingDate(order, lineIndex, nextValue);
      setInlineLoadingDateDrafts((current) => {
        const { [draftKey]: _saved, ...rest } = current;
        return rest;
      });
    } finally {
      setSavingInlineLoadingDates((current) => {
        const { [draftKey]: _saved, ...rest } = current;
        return rest;
      });
    }
  };

  const cancelInlineLoadingDateDraft = (draftKey: string) => {
    setInlineLoadingDateDrafts((current) => {
      const { [draftKey]: _cancelled, ...rest } = current;
      return rest;
    });
  };

  const buildCopiedOrderPayload = (order: PrototypeOrder): CopiedOrderPayload => {
    const orderPrefix = getDefaultMarkaFromOrderNumber(order.order_number);
    return {
      wechatId: textValue(order.wechat_id).trim(),
      discount: textValue(order.discount ?? "0").trim() || "0",
      lines: (order.order_products_json || []).map((line) => {
        const rawMarka = textValue(line.marka).trim();
        const markaSuffix = orderPrefix && rawMarka.startsWith(orderPrefix)
          ? rawMarka.slice(orderPrefix.length).trim()
          : rawMarka.replace(/^[^-]+-\s*/, "").trim() || rawMarka;
        return {
          productImage: textValue(line.product_photo_url || line.dimension_photo_url).trim(),
          markaSuffix,
          totalCtns: Number(line.ctns) || 0,
          pcsPerCtn: Number(line.pcs_per_ctn) || 0,
          rmbPerPcs: Number(line.rate_per_pcs) || 0,
        };
      }),
    };
  };

  const copyOrderForPaste = (order: PrototypeOrder) => {
    setCopiedOrderPayload(buildCopiedOrderPayload(order));
    setOrderContextMenu(null);
  };

  const pasteCopiedOrderIntoComposer = () => {
    if (!copiedOrderPayload) return;
    const defaultMarka = getDefaultMarkaFromOrderNumber(composer.orderNumber);
    setComposer((current) => ({
      ...current,
      wechatId: copiedOrderPayload.wechatId || current.wechatId,
      discount: copiedOrderPayload.discount || "0",
      lines: copiedOrderPayload.lines.length > 0
        ? copiedOrderPayload.lines.map((line, index) => ({
            ...createBlankLine(defaultMarka),
            line_number: String(index + 1),
            line_id: `pasted-line-${Date.now()}-${index}`,
            marka: `${defaultMarka}${line.markaSuffix}`.trim(),
            ctns: line.totalCtns ? String(line.totalCtns) : "",
            pcs_per_ctn: line.pcsPerCtn ? String(line.pcsPerCtn) : "",
            total_pcs: line.totalCtns && line.pcsPerCtn ? String(line.totalCtns * line.pcsPerCtn) : "0",
            rate_per_pcs: line.rmbPerPcs ? String(line.rmbPerPcs) : "",
            line_amount: line.totalCtns && line.pcsPerCtn && line.rmbPerPcs ? String(line.totalCtns * line.pcsPerCtn * line.rmbPerPcs) : "0",
            product_photo_url: line.productImage,
          }))
        : current.lines,
    }));
  };

  const openLineLoadingDateModal = (order: PrototypeOrder) => {
    setOrderContextMenu(null);
    setLineLoadingDateModal({
      order,
      allocationsByLine: Object.fromEntries((order.order_products_json || []).map((line, index) => [
        getLineKey(line, index),
        normalizeAllocationDrafts(line, index).length > 0
          ? normalizeAllocationDrafts(line, index)
          : [{
              loading_id: createLoadingAllocationId(line, index),
              ctns: "",
              loading_date: "",
              note: "",
            }],
      ])),
      saving: false,
      error: "",
    });
  };

  const updateLineLoadingAllocations = (
    lineKey: string,
    updater: (allocations: LoadingAllocationDraft[]) => LoadingAllocationDraft[],
  ) => {
    setLineLoadingDateModal((current) => {
      if (!current) return current;
      return {
        ...current,
        error: "",
        allocationsByLine: {
          ...current.allocationsByLine,
          [lineKey]: updater(current.allocationsByLine[lineKey] || []),
        },
      };
    });
  };

  const updateLineLoadingAllocationField = (
    lineKey: string,
    allocationId: string,
    field: keyof LoadingAllocationDraft,
    value: string,
  ) => {
    updateLineLoadingAllocations(lineKey, (allocations) =>
      allocations.map((allocation) => allocation.loading_id === allocationId ? { ...allocation, [field]: value } : allocation),
    );
  };

  const removeLineLoadingAllocation = (lineKey: string, allocationId: string) => {
    updateLineLoadingAllocations(lineKey, (allocations) =>
      allocations.filter((allocation) => allocation.loading_id !== allocationId),
    );
  };

  const createCustomerFromComposerLine = async (lineIndex: number) => {
    const customerName = customerQuery.trim() || textValue(composer.lines[lineIndex]?.customer_name).trim();
    if (!customerName) return;
    const customerId = `cust-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const nextCustomer: PrototypeCustomer = {
      customer_id: customerId,
      customer_key: customerName.toLowerCase().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || customerId,
      customer_name: customerName,
      wechat_ids: [],
    };
    try {
      const savedCustomer = await createRecord<PrototypeCustomer>("/api/customers", nextCustomer);
      setCustomers((current) => [...current.filter((customer) => customer.customer_id !== savedCustomer.customer_id), savedCustomer]);
      setComposer((current) => ({
        ...current,
        lines: current.lines.map((entry, currentIndex) =>
          currentIndex === lineIndex
            ? { ...entry, customer_id: savedCustomer.customer_id, customer_name: savedCustomer.customer_name }
            : entry,
        ),
      }));
      setCustomerQuery("");
      setCustomerPickerLineId(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create customer.");
    }
  };

  const getDatedDraftAllocatedCtns = (allocations: LoadingAllocationDraft[]) =>
    Number(allocations.reduce((sum, allocation) => {
      const nextValue = Number(allocation.ctns || 0);
      return sum + (Number.isFinite(nextValue) && isValidLoadingDate(allocation.loading_date) ? nextValue : 0);
    }, 0).toFixed(6));

  const prepareLoadingAllocationDraftsForSave = (
    allocations: LoadingAllocationDraft[],
    lineIndex: number,
  ): { allocations: LoadingAllocationDraft[]; error: string } => {
    const prepared: LoadingAllocationDraft[] = [];
    for (const allocation of allocations) {
      const ctns = textValue(allocation.ctns).trim();
      const loadingDate = textValue(allocation.loading_date).trim();
      const note = textValue(allocation.note).trim();
      const ctnNumber = Number(ctns || 0);
      const isBlankOrZeroDraft = !loadingDate && !note && (!ctns || ctnNumber <= 0);
      if (isBlankOrZeroDraft) continue;
      if (!Number.isFinite(ctnNumber) || ctnNumber <= 0) {
        return { allocations: [], error: `Line ${lineIndex + 1}: CTN must be greater than 0 when loading data is set.` };
      }
      if (!loadingDate) continue;
      prepared.push({ ...allocation, ctns, loading_date: loadingDate, note });
    }
    return { allocations: prepared, error: "" };
  };

  const saveLineLoadingDateModal = async () => {
    if (!lineLoadingDateModal || lineLoadingDateModal.saving) return;
    const { order, allocationsByLine } = lineLoadingDateModal;
    setLineLoadingDateModal((current) => current ? { ...current, saving: true } : current);
    const preparedAllocationsByLine: Record<string, LoadingAllocationDraft[]> = {};
    for (const [index, line] of (order.order_products_json || []).entries()) {
      const lineKey = getLineKey(line, index);
      const prepared = prepareLoadingAllocationDraftsForSave(allocationsByLine[lineKey] || [], index);
      if (prepared.error) {
        setLineLoadingDateModal((current) => current ? { ...current, saving: false, error: prepared.error } : current);
        return;
      }
      preparedAllocationsByLine[lineKey] = prepared.allocations;
    }
    const nextLines = (order.order_products_json || []).map((line, index) =>
      buildLineWithLoadingAllocations(line, preparedAllocationsByLine[getLineKey(line, index)] || [], index),
    );
    const allocationError = validateOrderLoadingAllocations(nextLines);
    if (allocationError) {
      setLineLoadingDateModal((current) => current ? { ...current, saving: false, error: allocationError } : current);
      return;
    }
    try {
      await persistOrderLoadingDates(order, nextLines);
      setLineLoadingDateModal(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save loading dates.");
      setLineLoadingDateModal((current) => current ? { ...current, saving: false, error: error instanceof Error ? error.message : "Unable to save loading dates." } : current);
    }
  };

  const getLineDetailsText = (line: PrototypeOrderProduct) =>
    [line.detail1, line.detail2, line.detail3].map((part) => textValue(part).trim()).filter(Boolean).join(" | ") || "-";

  const buildPreviewLineText = (order: PrototypeOrder, line: PrototypeOrderProduct, index: number) =>
    [
      `Order: ${order.order_number}`,
      `WeChat: ${order.wechat_id || "-"}`,
      `Line: ${index + 1}`,
      `Marka: ${line.marka || "-"}`,
      `Details: ${getLineDetailsText(line)}`,
      `CTNS: ${line.ctns || "0"}`,
      `PCS/CTN: ${line.pcs_per_ctn || "0"}`,
      `Total PCS: ${line.total_pcs || "0"}`,
      `Rate/PCS: ${line.rate_per_pcs || "0"}`,
      `Amount: ${Number(line.line_amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`,
      `Customer: ${line.customer_name || "-"}`,
    ].join("\n");

  const copyTextToClipboard = async (text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  };

  const copyPreviewLine = (order: PrototypeOrder, line: PrototypeOrderProduct, index: number) => {
    void copyTextToClipboard(buildPreviewLineText(order, line, index));
  };

  const copyAllPreviewLines = (order: PrototypeOrder) => {
    const text = (order.order_products_json || []).map((line, index) => buildPreviewLineText(order, line, index)).join("\n\n---\n\n");
    void copyTextToClipboard(text);
  };

  const scheduleJpgStateReset = (delay = 1400) => {
    window.setTimeout(() => setJpgState("idle"), delay);
  };

  const imageUrlToDataUrl = async (url: string): Promise<string | null> => {
    try {
      if (!url) return null;
      if (url.startsWith("data:")) return url;
      const normalizedUrl = /^https?:\/\//i.test(url) ? url : new URL(url, window.location.origin).toString();
      const response = await fetch(normalizedUrl, { mode: "cors", cache: "no-store" });
      if (!response.ok) return null;
      const blob = await response.blob();
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  };

  const copyComputedStyles = (source: HTMLElement, target: HTMLElement) => {
    const computedStyle = window.getComputedStyle(source);
    const cssText = Array.from(computedStyle)
      .map((property) => `${property}:${computedStyle.getPropertyValue(property)};`)
      .join("");
    target.setAttribute("style", cssText);
  };

  const prepareCloneImages = async (source: HTMLElement, clone: HTMLElement) => {
    const sourceImages = Array.from(source.querySelectorAll("img"));
    const cloneImages = Array.from(clone.querySelectorAll("img"));

    await Promise.all(
      cloneImages.map(async (cloneImage, index) => {
        const sourceImage = sourceImages[index];
        const rawSrc = sourceImage?.currentSrc || sourceImage?.getAttribute("src") || cloneImage.getAttribute("src") || "";
        if (!rawSrc) {
          cloneImage.removeAttribute("src");
          cloneImage.removeAttribute("srcset");
          cloneImage.removeAttribute("sizes");
          return;
        }
        const inlinedSrc = await imageUrlToDataUrl(rawSrc);
        if (inlinedSrc) {
          cloneImage.setAttribute("src", inlinedSrc);
          cloneImage.removeAttribute("srcset");
          cloneImage.removeAttribute("sizes");
          cloneImage.setAttribute("crossorigin", "anonymous");
          return;
        }
        cloneImage.removeAttribute("src");
        cloneImage.removeAttribute("srcset");
        cloneImage.removeAttribute("sizes");
        cloneImage.setAttribute("crossorigin", "anonymous");
      }),
    );
  };

  const prepareExportClone = async (node: HTMLElement) => {
    const clone = node.cloneNode(true) as HTMLElement;
    const sourceElements = [node, ...Array.from(node.querySelectorAll("*"))] as HTMLElement[];
    const cloneElements = [clone, ...Array.from(clone.querySelectorAll("*"))] as HTMLElement[];

    sourceElements.forEach((sourceElement, index) => {
      const cloneElement = cloneElements[index];
      if (!cloneElement) return;
      copyComputedStyles(sourceElement, cloneElement);
    });

    clone.querySelectorAll(`[${EXPORT_HIDDEN_ATTR}="true"]`).forEach((element) => element.remove());
    clone.style.margin = "0";
    clone.style.width = `${Math.ceil(node.getBoundingClientRect().width)}px`;
    clone.style.maxWidth = "none";
    clone.style.background = "#ffffff";
    clone.style.boxSizing = "border-box";
    await prepareCloneImages(node, clone);
    return clone;
  };

  const renderExportNodeToCanvas = async (node: HTMLElement) => {
    const clone = await prepareExportClone(node);
    const width = Math.max(1, Math.ceil(node.scrollWidth || node.getBoundingClientRect().width));
    const height = Math.max(1, Math.ceil(node.scrollHeight || node.getBoundingClientRect().height));

    const serializedNode = new XMLSerializer().serializeToString(clone);
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <foreignObject width="100%" height="100%">
          <div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;background:#ffffff;overflow:hidden;">
            ${serializedNode}
          </div>
        </foreignObject>
      </svg>
    `;
    const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const image = new Image();

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Failed to load export SVG image."));
      image.src = svgDataUrl;
    });

    const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas context unavailable");
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.scale(scale, scale);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    return canvas;
  };

  const copyPreviewAsJpg = async () => {
    const node = orderPreviewRef.current;
    if (!node) return;
    try {
      setJpgState("copying");
      const canvas = await renderExportNodeToCanvas(node);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((nextBlob) => {
          if (nextBlob) resolve(nextBlob);
          else reject(new Error("Image export failed"));
        }, "image/png");
      });
      const canWriteClipboardImage =
        typeof navigator !== "undefined" &&
        Boolean(navigator.clipboard?.write) &&
        typeof ClipboardItem !== "undefined" &&
        window.isSecureContext;
      if (!canWriteClipboardImage) throw new Error("Image clipboard is unavailable");
      await navigator.clipboard.write([new ClipboardItem({ [blob.type || "image/png"]: blob })]);
      setJpgState("copied");
      scheduleJpgStateReset();
    } catch {
      setJpgState("failed");
      scheduleJpgStateReset(1800);
    }
  };

  const schedulePdfStateReset = (delay = 1400) => {
    window.setTimeout(() => setPdfState("idle"), delay);
  };

  const downloadPreviewAsPdf = async () => {
    const node = orderPreviewRef.current;
    if (!node || !viewOrder) return;
    try {
      setPdfState("saving");
      const canvas = await renderExportNodeToCanvas(node);
      const width = Math.ceil(node.scrollWidth || node.getBoundingClientRect().width);
      const height = Math.ceil(node.scrollHeight || node.getBoundingClientRect().height);
      const imageBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((nextBlob) => {
          if (nextBlob) resolve(nextBlob);
          else reject(new Error("PDF image export failed"));
        }, "image/jpeg", 0.95);
      });
      const imageBytes = new Uint8Array(await imageBlob.arrayBuffer());
      const encoder = new TextEncoder();
      const pdfParts: Uint8Array[] = [];
      const offsets: number[] = [];
      let byteLength = 0;
      const appendText = (text: string) => {
        const bytes = encoder.encode(text);
        pdfParts.push(bytes);
        byteLength += bytes.length;
      };
      const appendBytes = (bytes: Uint8Array) => {
        pdfParts.push(bytes);
        byteLength += bytes.length;
      };
      const addObject = (objectNumber: number, body: string | Uint8Array, header = "", footer = "") => {
        offsets[objectNumber] = byteLength;
        appendText(`${objectNumber} 0 obj\n${header}`);
        if (body instanceof Uint8Array) appendBytes(body);
        else appendText(body);
        appendText(`${footer}\nendobj\n`);
      };

      appendText("%PDF-1.4\n");
      addObject(1, "<< /Type /Catalog /Pages 2 0 R >>");
      addObject(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
      addObject(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
      addObject(
        4,
        imageBytes,
        `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imageBytes.length} >>\nstream\n`,
        "\nendstream",
      );
      const contentStream = `q\n${width} 0 0 ${height} 0 0 cm\n/Im0 Do\nQ`;
      addObject(5, contentStream, `<< /Length ${encoder.encode(contentStream).length} >>\nstream\n`, "\nendstream");
      const xrefOffset = byteLength;
      appendText("xref\n0 6\n0000000000 65535 f \n");
      for (let index = 1; index <= 5; index += 1) {
        appendText(`${String(offsets[index] || 0).padStart(10, "0")} 00000 n \n`);
      }
      appendText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
      const blobParts = pdfParts.map((part) => part.buffer.slice(part.byteOffset, part.byteOffset + part.byteLength) as ArrayBuffer);
      const blob = new Blob(blobParts, { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${viewOrder.order_number || "order-details"}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setPdfState("saved");
      schedulePdfStateReset();
    } catch {
      setPdfState("failed");
      schedulePdfStateReset(1800);
    }
  };

  const moveComposerLine = (dragLineId: string, targetLineId: string) => {
    if (dragLineId === targetLineId) return;
    setComposer((current) => {
      const fromIndex = current.lines.findIndex((line) => line.line_id === dragLineId);
      const toIndex = current.lines.findIndex((line) => line.line_id === targetLineId);
      if (fromIndex < 0 || toIndex < 0) return current;
      const nextLines = [...current.lines];
      const [movedLine] = nextLines.splice(fromIndex, 1);
      nextLines.splice(toIndex, 0, movedLine);
      return {
        ...current,
        lines: nextLines.map((line, index) => ({ ...line, line_number: String(index + 1) })),
      };
    });
  };

  const applySeriesToComposer = (series: PrototypeOrderSeries) => {
    setSelectedOrderSeriesLabel(series.label);
    applyOrderNumberToComposer(series.suggestion);
    setSeriesPickerOpen(false);
  };

  const createSessionSeries = () => {
    const label = seriesForm.label.trim().toUpperCase();
    const startNumber = Number(seriesForm.startNumber.trim());
    if (!label || !Number.isFinite(startNumber) || startNumber <= 0) return;
    const suggestion = formatOrderSeriesSuggestion(label, startNumber);
    setCreatedSeriesLabels((current) => (current.includes(label) ? current : [...current, label]));
    setSelectedOrderSeriesLabel(label);
    applyOrderNumberToComposer(suggestion);
    setSeriesForm({ label: "", startNumber: "" });
    setShowCreateSeriesModal(false);
    setSeriesPickerOpen(false);
  };

  const removeSessionSeries = (label: string) => {
    setCreatedSeriesLabels((current) => current.filter((entry) => entry !== label));
    if (selectedOrderSeriesLabel === label) setSelectedOrderSeriesLabel("");
  };

  const openComposer = (order?: PrototypeOrder) => {
    const nextOrderNumber = order?.order_number || selectedOrderSeries?.suggestion || "";
    const lineItems = order?.order_products_json?.length ? order.order_products_json : [createBlankLine(getDefaultMarkaFromOrderNumber(nextOrderNumber))];
    const nextDefaultMarka = getDefaultMarkaFromOrderNumber(nextOrderNumber);
    const nextComposer = {
      date: order?.order_date || new Date().toISOString().slice(0, 10),
      orderNumber: nextOrderNumber,
      wechatId: textValue(order?.wechat_id),
      paymentBy:
        getOrderPaymentGroups(order || {}).map((group): ComposerPaymentByEntry => ({
          id: textValue(group.payment_agent_id),
          name: getPaymentAgentComposerName(group.payment_agent_id),
          credit: "",
          paymentGroupId: group.payment_group_id,
          existingEvents: group.payment_events.map((event) => ({ ...event })),
          draftEvents: [],
        })) || [],
      lines: lineItems.map((line) => ({ ...line })),
      shipping: textValue(order?.shipping_price),
      discount: textValue(order?.discount ?? "0") || "0",
      notes: textValue(order?.notes),
    };
    setComposer(nextComposer);
    setInitialComposerSnapshot(buildComposerSnapshot(nextComposer));
    setDeletedPaymentEventIds([]);
    setComposerCloseConfirmOpen(false);
    setManuallyEditedMarkaLineIds(
      lineItems
        .map((line, index) => ({ lineId: textValue(line.line_id) || String(index), marka: textValue(line.marka).trim() }))
        .filter(({ marka }) => Boolean(marka) && Boolean(nextDefaultMarka) && !marka.startsWith(nextDefaultMarka))
        .map(({ lineId }) => lineId),
    );
    setSelectedOrder(order || null);
    setErrorMessage("");
    setComposerOpen(true);
  };

  function recalculateLine(line: PrototypeOrderProduct): PrototypeOrderProduct {
    const ctns = Number(line.ctns || 0);
    const pcsPerCtn = Number(line.pcs_per_ctn || 0);
    const rate = Number(line.rate_per_pcs || 0);
    const totalPcs = ctns * pcsPerCtn;
    const lineAmount = totalPcs * rate;
    return {
      ...line,
      total_pcs: String(totalPcs),
      line_amount: String(lineAmount),
    };
  }

  const updateComposerLine = (index: number, changes: Partial<PrototypeOrderProduct>) => {
    setComposer((current) => ({
      ...current,
      lines: current.lines.map((entry, currentIndex) =>
        currentIndex === index ? recalculateLine({ ...entry, ...changes }) : entry,
      ),
    }));
  };

  const copyLastComposerLine = () => {
    setComposer((current) => {
      if (current.lines.length === 0) return current;
      const sourceLine = current.lines[current.lines.length - 1];
      const copiedLine = recalculateLine({
        ...sourceLine,
        line_id: createComposerLineId(current.lines.length),
        line_number: String(current.lines.length + 1),
        product_ref: createLineProductReference(sourceLine),
        loading_allocations: [],
        product_loading_date: null,
        master_loading_date: null,
      });
      return {
        ...current,
        lines: [...current.lines, copiedLine].map((line, index) => ({
          ...line,
          line_number: String(index + 1),
        })),
      };
    });
  };

  const composerTotals = useMemo(() => {
    const lines = composer.lines.map((line, index) => recalculateLine({
      ...line,
      line_number: String(index + 1),
      line_id: line.line_id || `line-${index}`,
    }));
    const subtotal = lines.reduce((sum, line) => sum + Number(line.line_amount || 0), 0);
    const shipping = Number(composer.shipping || 0);
    const discount = Math.max(0, Number(composer.discount || 0));
    const grandTotal = Math.max(0, subtotal + shipping - discount);
    const existingPaidAmount = composer.paymentBy.reduce(
      (sum, entry) => sum + entry.existingEvents.reduce((entrySum, event) => entrySum + Number(event.amount), 0),
      0,
    );
    const draftPaidAmount = composer.paymentBy.reduce(
      (sum, entry) => sum + entry.draftEvents.reduce((entrySum, event) => entrySum + Number(event.amount), 0),
      0,
    );
    const paidAmount = composer.paymentBy.reduce(
      (sum, entry) =>
        sum
        + entry.existingEvents.reduce((entrySum, event) => entrySum + Number(event.amount), 0)
        + entry.draftEvents.reduce((entrySum, event) => entrySum + Number(event.amount), 0),
      0,
    );
    const dueAmount = Math.max(0, grandTotal - paidAmount);
    const totalCtns = lines.reduce((sum, line) => sum + Number(line.ctns || 0), 0);
    const totalPcs = lines.reduce((sum, line) => sum + Number(line.total_pcs || 0), 0);
    const allocatedAmount = paidAmount;
    return {
      lines,
      subtotal,
      shipping,
      discount,
      grandTotal,
      existingPaidAmount,
      draftPaidAmount,
      paidAmount,
      dueAmount,
      totalCtns,
      totalPcs,
      allocatedAmount,
      remainingAllocation: Math.max(0, grandTotal - allocatedAmount),
    };
  }, [composer.discount, composer.lines, composer.paymentBy, composer.shipping]);

  const validateComposer = () => {
    if (!composer.orderNumber.trim()) return "Order number is required.";
    if (composerTotals.lines.length === 0) return "At least one order line is required.";
    if (composerTotals.lines.some((line) => Number(line.ctns || 0) < 0 || Number(line.pcs_per_ctn || 0) < 0 || Number(line.rate_per_pcs || 0) < 0)) {
      return "Line quantities and rates cannot be negative.";
    }
    if (Number(composer.shipping || 0) < 0) return "Shipping cannot be negative.";
    if (Number(composer.discount || 0) < 0) return "Discount cannot be negative.";
    if (composer.paymentBy.some((entry) => entry.draftEvents.some((event) => {
      const amount = Number(event.amount);
      return !Number.isFinite(amount) || amount <= 0;
    }))) {
      return "New payment amounts must be greater than zero.";
    }
    if (composerTotals.paidAmount > composerTotals.grandTotal) {
      return "Order payments cannot exceed the order total.";
    }
    const loadingAllocationError = validateOrderLoadingAllocations(composerTotals.lines);
    if (loadingAllocationError) return loadingAllocationError;
    return "";
  };

  const buildOrderFromComposer = (status: "saved" | "draft"): PrototypeOrder => {
    const now = new Date().toISOString();
    const lines = composerTotals.lines.map((line, index) => ({
      ...line,
      line_id: line.line_id || `line-${Date.now()}-${index}`,
    }));
    const subtotal = composerTotals.subtotal;
    const shipping = composerTotals.shipping;
    const discount = composerTotals.discount;
    const orderNumber = composer.orderNumber.trim() || selectedOrder?.order_number || `ORDER-${Date.now()}`;
    const orderId = selectedOrder?.order_id || `ord-${Date.now()}`;
    const orderSeriesLabel = normalizeOrderSeriesLabel(orderNumber, selectedOrder?.order_prefix);
    const newPaymentEvents = composer.paymentBy.flatMap((entry) =>
      entry.draftEvents.map((event) => ({
        payment_agent_id: entry.id,
        amount: Number(event.amount),
        note: event.note,
        idempotency_key: event.idempotencyKey,
      })),
    );
    return {
      ...(selectedOrder || {}),
      order_id: orderId,
      order_number: orderNumber,
      order_date: composer.date,
      created_at: selectedOrder?.created_at || now,
      updated_at: now,
      saved_at: now,
      status,
      wechat_id: composer.wechatId,
      order_prefix: orderSeriesLabel,
      order_sequence_number: extractOrderSequenceNumber(orderNumber),
      master_loading_date: deriveMasterLoadingDate(lines, selectedOrder?.master_loading_date),
      notes: composer.notes,
      shipping_price: composer.shipping || "0",
      discount: String(discount),
      subtotal: String(subtotal),
      grand_total: String(composerTotals.grandTotal),
      line_count: String(lines.length),
      total_ctns: String(composerTotals.totalCtns),
      total_pcs: String(composerTotals.totalPcs),
      source_path: selectedOrder?.source_path || `local-json/orders/${orderId}`,
      customer_refs_json: Array.from(new Map(lines
        .filter((line) => line.customer_id || line.customer_name)
        .map((line) => [line.customer_id || line.customer_name || "", { customer_id: line.customer_id || "", customer_name: line.customer_name || "" }]))
        .values()),
      product_refs_json: lines.map((line) => line.product_ref || [line.marka, line.detail1, line.detail2, line.detail3, line.product_photo_url].join("|")),
      order_products_json: lines,
      payment_agent_payment_groups_json: selectedOrder ? getOrderPaymentGroups(selectedOrder) : [],
      new_payment_events: newPaymentEvents,
      deleted_payment_events: deletedPaymentEventIds.map((eventId) => ({ payment_event_id: eventId })),
    } as PrototypeOrder & { new_payment_events?: unknown[]; deleted_payment_events?: unknown[] };
  };

  const buildOrderPatch = (currentOrder: PrototypeOrder, nextOrder: PrototypeOrder): Partial<PrototypeOrder> => {
    const changes = EDITABLE_ORDER_PATCH_FIELDS.reduce<Partial<PrototypeOrder>>((patch, field) => {
      if (!isSameSerializedValue(currentOrder[field], nextOrder[field])) {
        (patch as Record<string, unknown>)[field] = nextOrder[field];
      }
      return patch;
    }, {});
    const operationalFields = nextOrder as PrototypeOrder & { new_payment_events?: unknown[]; deleted_payment_events?: unknown[] };
    if (Object.keys(changes).length === 0 && !operationalFields.new_payment_events?.length && !operationalFields.deleted_payment_events?.length) return changes;
    changes.updated_at = nextOrder.updated_at;
    changes.saved_at = nextOrder.saved_at;
    if (operationalFields.new_payment_events?.length) {
      (changes as Record<string, unknown>).new_payment_events = operationalFields.new_payment_events;
    }
    if (operationalFields.deleted_payment_events?.length) {
      (changes as Record<string, unknown>).deleted_payment_events = operationalFields.deleted_payment_events;
    }
    return changes;
  };

  const deleteExistingPaymentEventFromComposer = (agentIndex: number, paymentEventId: string) => {
    if (!paymentEventId) return;
    setDeletedPaymentEventIds((current) => current.includes(paymentEventId) ? current : [...current, paymentEventId]);
    setComposer((current) => ({
      ...current,
      paymentBy: current.paymentBy.map((entry, currentIndex) =>
        currentIndex === agentIndex
          ? {
              ...entry,
              existingEvents: entry.existingEvents
                .filter((event) => event.payment_event_id !== paymentEventId)
                .map((event, index) => ({ ...event, sequence: index + 1 })),
            }
          : entry,
      ),
    }));
  };

  const persistComposerOrder = async (status: "saved" | "draft") => {
    if (savingOrder) return;
    const validationError = validateComposer();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    setSavingOrder(true);
    setErrorMessage("");
    const nextOrder = buildOrderFromComposer(status);
    try {
      let savedOrder = nextOrder;
      if (selectedOrder) {
        const changes = buildOrderPatch(selectedOrder, nextOrder);
        savedOrder = Object.keys(changes).length > 0
          ? await updateRecord<PrototypeOrder>("/api/orders", selectedOrder.order_id, changes)
          : selectedOrder;
      } else {
        savedOrder = await createRecord<PrototypeOrder>("/api/orders", nextOrder);
      }
      setOrders((current) => {
        const exists = current.some((entry) => entry.order_id === savedOrder.order_id);
        return exists
          ? current.map((entry) => entry.order_id === savedOrder.order_id ? savedOrder : entry)
          : [savedOrder, ...current];
      });
      syncLoadedOrderCache(savedOrder);
      setSelectedOrder(savedOrder);
      const nextSavedComposer = {
        date: savedOrder.order_date || composer.date,
        orderNumber: savedOrder.order_number || composer.orderNumber,
        wechatId: textValue(savedOrder.wechat_id),
        paymentBy:
          getOrderPaymentGroups(savedOrder).map((group): ComposerPaymentByEntry => ({
            id: textValue(group.payment_agent_id),
            name: getPaymentAgentComposerName(group.payment_agent_id),
            credit: "",
            paymentGroupId: group.payment_group_id,
            existingEvents: group.payment_events.map((event) => ({ ...event })),
            draftEvents: [],
        })) || [],
        lines: savedOrder.order_products_json?.map((line) => ({ ...line })) || [],
        shipping: textValue(savedOrder.shipping_price),
        discount: textValue(savedOrder.discount ?? "0") || "0",
        notes: textValue(savedOrder.notes),
      };
      setComposer(nextSavedComposer);
      setInitialComposerSnapshot(buildComposerSnapshot(nextSavedComposer));
      setDeletedPaymentEventIds([]);
      closeComposerImmediately();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save order.");
    } finally {
      setSavingOrder(false);
    }
  };

  const deletePersistedOrder = async (order: PrototypeOrder) => {
    try {
      await deleteRecord("/api/orders", order.order_id);
      setOrders((current) => current.filter((entry) => entry.order_id !== order.order_id));
      removeLoadedOrderFromCache(order);
      if (selectedOrder?.order_id === order.order_id) setSelectedOrder(null);
      if (viewOrder?.order_id === order.order_id) setViewOrder(null);
      setPendingDeleteOrder(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete order.");
    }
  };

  const requestDeletePersistedOrder = (order: PrototypeOrder) => {
    setPendingDeleteOrder(order);
  };

  if (loadingMessage) {
    return (
      <PageShell title="Order Booking">
        <MainLoadingCircle />
      </PageShell>
    );
  }

  return (
    <PageShell title="Order Booking">
      <div className="flex w-full flex-col gap-4 p-4">
        {errorMessage ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">{errorMessage}</div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2 rounded-[20px] border border-border bg-bg-card px-4 py-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
          <div className="min-w-[280px] flex-1">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search order no., payment agent, WeChat, marka, details, customer, amounts, status, dates..."
              leadingIcon={<Search size={15} />}
            />
          </div>
          <div className="relative z-40" ref={filterRef}>
            <Button
              variant="secondary"
              onClick={() => {
                setFilterOpen((current) => !current);
                setPaymentPickerOpen(false);
              }}
            >
              <Filter size={14} />
              Filter
            </Button>
            {filterOpen ? (
              <div className="absolute left-0 top-full z-50 mt-2 w-[320px] space-y-3 rounded-xl border border-border bg-bg-card p-3 shadow-card">
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[11px] text-fg-subtle">
                    Status
                    <select className="field-input-sm mt-1 h-8 w-full text-[12px]" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value as OrdersFilterState["status"] }))}>
                      <option value="all">All</option>
                      <option value="draft">Draft</option>
                      <option value="saved">Saved</option>
                      <option value="archived">Archived</option>
                      <option value="packed">Loaded</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </label>
                  <label className="text-[11px] text-fg-subtle">
                    Loading Date
                    <select className="field-input-sm mt-1 h-8 w-full text-[12px]" value={filters.loadingDate} onChange={(event) => setFilters((current) => ({ ...current, loadingDate: event.target.value as OrdersFilterState["loadingDate"] }))}>
                      <option value="all">All</option>
                      <option value="set">Set</option>
                      <option value="unset">Not set</option>
                    </select>
                  </label>
                  <label className="text-[11px] text-fg-subtle">
                    Payment Agent
                    <select className="field-input-sm mt-1 h-8 w-full text-[12px]" value={filters.paymentAgent} onChange={(event) => setFilters((current) => ({ ...current, paymentAgent: event.target.value as OrdersFilterState["paymentAgent"] }))}>
                      <option value="all">All</option>
                      <option value="set">Set</option>
                      <option value="unset">Not set</option>
                    </select>
                  </label>
                  <label className="text-[11px] text-fg-subtle">
                    Order Number
                    <Input className="mt-1 h-8 text-[12px]" value={filters.orderNumber} onChange={(event) => setFilters((current) => ({ ...current, orderNumber: event.target.value }))} placeholder="e.g. SS-53" />
                  </label>
                  <label className="text-[11px] text-fg-subtle">
                    Date From
                    <Input className="mt-1 h-8 text-[12px]" type="date" value={filters.dateFrom} onChange={(event) => setFilters((current) => ({ ...current, dateFrom: event.target.value }))} />
                  </label>
                  <label className="text-[11px] text-fg-subtle">
                    Date To
                    <Input className="mt-1 h-8 text-[12px]" type="date" value={filters.dateTo} onChange={(event) => setFilters((current) => ({ ...current, dateTo: event.target.value }))} />
                  </label>
                </div>
                <label className="block text-[11px] text-fg-subtle">
                  Customer
                  <Input className="mt-1 h-8 text-[12px]" value={filters.customer} onChange={(event) => setFilters((current) => ({ ...current, customer: event.target.value }))} placeholder="Search customer" />
                </label>
                <label className="block text-[11px] text-fg-subtle">
                  Marka / Product
                  <Input className="mt-1 h-8 text-[12px]" value={filters.marka} onChange={(event) => setFilters((current) => ({ ...current, marka: event.target.value }))} placeholder="Search marka or details" />
                </label>
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setFilters(initialFilters)}>
                    Clear
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
          <Button
            variant="primary"
            onClick={() => {
              setFilterOpen(false);
              setPaymentPickerOpen(false);
              setCustomerPickerLineId(null);
              openComposer();
            }}
          >
            Add Order
          </Button>
          <Button variant={mode === "drafts" ? "primary" : "secondary"} onClick={() => setMode((current) => (current === "drafts" ? "history" : "drafts"))}>
            Draft ({orders.filter((order) => order.status === "draft").length})
          </Button>
          <button
            type="button"
            onClick={() => setThemeIconDark((current) => !current)}
            className="ml-auto grid h-9 w-9 place-items-center rounded-full border border-border bg-bg-card transition-colors hover:border-fg-subtle"
            aria-label="Toggle theme preview icon"
          >
            {themeIconDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>

        <section className="card rounded-[20px] px-4 py-3 shadow-[0_12px_28px_rgba(15,23,42,0.04)]">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`inline-flex h-9 items-center rounded-full border px-4 text-[13px] font-semibold transition-colors ${
                  category === item
                    ? "border-brand bg-brand text-brand-fg"
                    : "border-border bg-bg-card text-fg hover:bg-bg-subtle"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {!composerOpen ? (
        <section className="card overflow-visible">
          <div className="overflow-x-auto overflow-y-visible">
            <div className="w-full min-w-[1400px] px-0.5 py-1">
              <div
                className="sticky top-0 z-30 grid items-center border-b border-border bg-bg-card/95 text-[12.5px] font-semibold uppercase tracking-[0.01em] text-fg-muted shadow-[0_1px_0_rgba(15,23,42,0.06)] backdrop-blur"
                style={{ gridTemplateColumns: orderGridTemplate }}
              >
                <div className="px-1 py-1.5 text-center">Order Number</div>
                <div className="px-1 py-1.5 text-left">WeChat ID</div>
                <div className="px-1 py-1.5 text-center">Product Photo</div>
                <div className="px-1 py-1.5 text-center">Marka</div>
                <div className="px-1 py-1.5 text-center">CTNS</div>
                <div className="px-1 py-1.5 text-center leading-[1.05]"><div>PCS/</div><div>CTN</div></div>
                <div className="px-1 py-1.5 text-center">Total Pieces</div>
                <div className="px-1 py-1.5 text-center">Price/Pc</div>
                <div className="px-1 py-1.5 text-center">Main Total Amount</div>
                <div className="px-1 py-1.5 text-center">Customer</div>
                <div className="px-1 py-1.5 text-center">Loading Date</div>
                <div className="px-1 py-1.5 text-center">Paid By</div>
                <div className="px-1 py-1.5 text-center">Actions</div>
              </div>

              <div className="space-y-2 pt-2">
                {visibleOrders.map((order) => {
                  const lines = order.order_products_json || [];
                  const selectedLineIndex = Math.min(Math.max(orderLineIndexes[order.order_id] || 0, 0), Math.max(lines.length - 1, 0));
                  const currentLine = lines[selectedLineIndex] || getFirstLine(order);
                  const hasMultipleProducts = lines.length > 1;
                  const productsExpanded = expandedProductOrderId === order.order_id && hasMultipleProducts;
                  const inlineLoadingDateDraftKey = getInlineLoadingDateDraftKey(order, selectedLineIndex, currentLine);
                  const savedLoadingDate = getEffectiveLoadingDate(currentLine, order.master_loading_date);
                  const hasInlineLoadingDateDraft = inlineLoadingDateDraftKey in inlineLoadingDateDrafts;
                  const inlineLoadingDateValue = hasInlineLoadingDateDraft ? inlineLoadingDateDrafts[inlineLoadingDateDraftKey] : savedLoadingDate;
                  const inlineLoadingDateSaving = Boolean(savingInlineLoadingDates[inlineLoadingDateDraftKey]);
                  const hasLoadingDate = orderHasSetLoadingDate(order);
                  const loadingState = getOrderLoadingState(order);
                  const paidBy =
                    getOrderPaymentGroups(order)
                      .map((entry) => getPaymentAgentDisplayName(entry))
                      .filter(Boolean)
                      .join(", ") || "Not Paid";
                  return (
                    <div key={order.order_id} className="overflow-visible rounded-lg border border-border/70 bg-bg-card">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => openComposer(order)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            openComposer(order);
                          }
                        }}
                        className={`grid w-full items-center border-b border-border text-left transition-colors last:border-b-0 hover:bg-bg-subtle/35 ${
                          loadingState === "full"
                            ? "bg-emerald-50/85 dark:bg-emerald-500/12"
                            : loadingState === "partial"
                              ? "bg-amber-50/90 dark:bg-amber-500/12"
                              : ""
                        }`}
                        style={{ gridTemplateColumns: orderGridTemplate }}
                      >
                        <div
                          className="min-w-0 px-1 py-1.5 text-center"
                          onClick={(event) => {
                            event.stopPropagation();
                          }}
                          onContextMenu={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            setOrderContextMenu({ order, x: event.clientX, y: event.clientY });
                          }}
                        >
                          <button
                            type="button"
                            disabled={!hasMultipleProducts}
                            onClick={(event) => {
                              event.stopPropagation();
                              if (!hasMultipleProducts) return;
                              setExpandedProductOrderId((current) => (current === order.order_id ? null : order.order_id));
                            }}
                            className={`text-[20px] font-bold leading-tight transition-colors ${
                              hasMultipleProducts
                                ? "cursor-pointer text-sky-700 hover:text-sky-800 hover:underline"
                                : "cursor-default text-fg"
                            }`}
                            title={hasMultipleProducts ? "Show product lines" : undefined}
                          >
                            {order.order_number}
                          </button>
                          {hasMultipleProducts ? (
                            <div className="mt-1 text-[12px] font-semibold text-sky-600">
                              {productsExpanded ? "Hide products" : `${lines.length} products`}
                            </div>
                          ) : null}
                        </div>
                        <div className={`min-w-0 px-1 py-1.5 text-center text-[16px] font-semibold leading-tight ${order.wechat_id ? "text-fg" : "text-[var(--danger)]"}`}>
                          {order.wechat_id || "Not Set"}
                        </div>
                        <div className="min-w-0 px-0.5 py-1.5">
                          <div className="mx-auto grid h-[74px] w-[74px] place-items-center overflow-hidden rounded-lg border border-border bg-bg-subtle">
                            {textValue(currentLine?.product_photo_url) ? (
                              <img src={getOptimizedPrototypeImageUrl(currentLine?.product_photo_url, 160)} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                            ) : (
                              <span className="text-[10px] text-fg-subtle">-</span>
                            )}
                          </div>
                        </div>
                        <div className="min-w-0 px-1 py-1.5 text-center">
                          <div className="text-[14px] font-semibold leading-tight text-fg">{currentLine?.marka || "-"}</div>
                          <div className="mt-1 text-[12px] leading-tight text-fg-subtle">{[currentLine?.detail1, currentLine?.detail2, currentLine?.detail3].filter(Boolean).join(" | ") || "-"}</div>
                          {lines.length > 1 ? (
                            <div className="mt-2 flex items-center justify-center gap-2" onClick={(event) => event.stopPropagation()}>
                              <button
                                type="button"
                                aria-label="Show previous product line"
                                disabled={selectedLineIndex === 0}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setVisibleOrderLineIndex(order.order_id, selectedLineIndex - 1);
                                }}
                                className="grid h-6 w-6 place-items-center rounded-md border border-border bg-bg-card text-fg transition-colors hover:bg-bg-subtle disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ChevronLeft size={12} />
                              </button>
                              <span className="min-w-[34px] text-center text-[12px] font-semibold tabular-nums text-fg-subtle">
                                {selectedLineIndex + 1}/{lines.length}
                              </span>
                              <button
                                type="button"
                                aria-label="Show next product line"
                                disabled={selectedLineIndex >= lines.length - 1}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setVisibleOrderLineIndex(order.order_id, selectedLineIndex + 1);
                                }}
                                className="grid h-6 w-6 place-items-center rounded-md border border-border bg-bg-card text-fg transition-colors hover:bg-bg-subtle disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ChevronRight size={12} />
                              </button>
                            </div>
                          ) : null}
                        </div>
                        <div className="px-1 py-1.5 text-center text-[16px] font-semibold">{currentLine?.ctns || "0"}</div>
                        <div className="px-1 py-1.5 text-center text-[16px] font-semibold">{currentLine?.pcs_per_ctn || "0"}</div>
                        <div className="px-1 py-1.5 text-center text-[16px] font-semibold">{currentLine?.total_pcs || "0"}</div>
                        <div className="px-1 py-1.5 text-center text-[16px] font-semibold">{currentLine?.rate_per_pcs || "0"}</div>
                        <div className="group relative px-1 py-1.5 text-center">
                          <div className="text-[17px] font-bold text-emerald-700">{formatMoney(order.grand_total || 0)}</div>
                          {Number(order.due_amount || 0) > 0 ? (
                            <div className="text-[17px] font-bold text-rose-600">{formatMoney(order.due_amount || 0)}</div>
                          ) : null}
                                  <OrderAmountHoverSummary order={order} paymentAgentNameById={paymentAgentNameById} />
                        </div>
                        <div className={`px-1 py-1.5 text-center text-[15.5px] font-semibold ${currentLine?.customer_name ? "text-fg" : "text-[var(--danger)]"}`}>
                          {currentLine?.customer_name || "Not Set"}
                        </div>
                        <LoadingDateHoverSummary
                          order={order}
                          className="px-1 py-1.5 text-center"
                          onClick={(event) => {
                            event.stopPropagation();
                          }}
                          onContextMenu={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            openLineLoadingDateModal(order);
                          }}
                        >
                          {currentLine ? (
                            <div className="mb-1 truncate text-[12.5px] font-medium text-fg-subtle">
                              {hasInlineLoadingDateDraft
                                ? `Unsaved: ${inlineLoadingDateValue || "Not Set"}`
                                : getLineLoadingDateSummary(currentLine, order.master_loading_date, selectedLineIndex) || "Not Set"}
                            </div>
                          ) : null}
                          <div className="flex flex-col items-center gap-1.5">
                            <LoadingDateControl
                              compact
                              value={inlineLoadingDateValue}
                              displayLabel="Set date"
                              disabled={inlineLoadingDateSaving}
                              onChange={(next) => {
                                setInlineLoadingDateDrafts((current) => ({
                                  ...current,
                                  [inlineLoadingDateDraftKey]: next || "",
                                }));
                              }}
                              buttonClassName={`${
                                inlineLoadingDateValue
                                  ? "border-emerald-300 bg-emerald-100/80 text-emerald-700"
                                  : "border-border bg-white text-fg-subtle"
                              }`}
                              portalWidth={260}
                            />
                            {hasInlineLoadingDateDraft ? (
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  type="button"
                                  disabled={inlineLoadingDateSaving}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    void saveInlineLoadingDateDraft(order, selectedLineIndex, inlineLoadingDateDraftKey);
                                  }}
                                  className="rounded-full bg-slate-950 px-2.5 py-0.5 text-[12px] font-semibold text-white disabled:opacity-60"
                                >
                                  {inlineLoadingDateSaving ? "Saving" : "Save"}
                                </button>
                                <button
                                  type="button"
                                  disabled={inlineLoadingDateSaving}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    cancelInlineLoadingDateDraft(inlineLoadingDateDraftKey);
                                  }}
                                  className="rounded-full border border-border bg-bg-card px-2.5 py-0.5 text-[12px] font-semibold text-fg-subtle disabled:opacity-60"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </LoadingDateHoverSummary>
                        <div className={`px-1 py-1.5 text-center text-[15.5px] font-semibold leading-tight ${paidBy === "Not Paid" ? "text-[var(--danger)]" : "text-fg"}`}>
                          {paidBy}
                        </div>
                        <div className="flex justify-center gap-0.5 whitespace-nowrap px-1 py-1.5">
                          <button
                            type="button"
                            title="View"
                            aria-label="View"
                            className="grid h-[28px] w-[28px] place-items-center rounded-md text-fg transition-colors hover:bg-bg-subtle"
                            onClick={(event) => {
                              event.stopPropagation();
                              setViewOrder(order);
                            }}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            title="Edit"
                            aria-label="Edit"
                            className="grid h-[28px] w-[28px] place-items-center rounded-md text-fg transition-colors hover:bg-bg-subtle"
                            onClick={(event) => {
                              event.stopPropagation();
                              openComposer(order);
                            }}
                          >
                            <SquarePen size={14} />
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            aria-label="Delete"
                            className="grid h-[28px] w-[28px] place-items-center rounded-md text-[var(--danger)] transition-colors hover:bg-[var(--danger)]/10"
                            onClick={(event) => {
                              event.stopPropagation();
                              requestDeletePersistedOrder(order);
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      {hasMultipleProducts ? (
                        <div
                          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                            productsExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          }`}
                          onClick={(event) => event.stopPropagation()}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <div className="border-t border-border/70 bg-sky-50/45 px-2 py-2 dark:bg-sky-500/10">
                              <div className="mb-2 flex items-center justify-between px-2">
                                <div className="text-[12px] font-bold uppercase tracking-[0.12em] text-sky-700">Products in {order.order_number}</div>
                                <button
                                  type="button"
                                  onClick={() => setExpandedProductOrderId(null)}
                                  className="rounded-full border border-sky-200 bg-bg-card px-3 py-1 text-[12px] font-semibold text-sky-700 hover:bg-sky-50"
                                >
                                  Close
                                </button>
                              </div>
                              <div className="space-y-1.5">
                                {lines.map((line, productIndex) => {
                                  const productLoadingDate = getLineLoadingDateSummary(line, order.master_loading_date, productIndex) || "Not Set";
                                  const productImageUrl = textValue(line.product_photo_url);
                                  return (
                                    <div
                                      key={getLineKey(line, productIndex)}
                                      className="grid items-center rounded-xl border border-sky-100 bg-bg-card py-2 text-left shadow-[0_8px_24px_rgba(15,23,42,0.05)]"
                                      style={{ gridTemplateColumns: orderGridTemplate }}
                                    >
                                      <div className="px-1 text-center text-[14px] font-bold text-sky-700">Product {productIndex + 1}</div>
                                      <div className="px-1 text-center text-[14px] font-semibold text-fg">{order.wechat_id || "Not Set"}</div>
                                      <div className="px-0.5">
                                        <button
                                          type="button"
                                          disabled={!productImageUrl}
                                          onClick={() => productImageUrl && setPreviewImage({ src: productImageUrl, alt: textValue(line.marka) || "Product image" })}
                                          className="mx-auto grid h-[64px] w-[64px] place-items-center overflow-hidden rounded-lg border border-border bg-bg-subtle disabled:cursor-default"
                                        >
                                          {productImageUrl ? (
                                            <img src={getOptimizedPrototypeImageUrl(productImageUrl, 140)} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                                          ) : (
                                            <span className="text-[10px] text-fg-subtle">-</span>
                                          )}
                                        </button>
                                      </div>
                                      <div className="min-w-0 px-1 text-center">
                                        <div className="text-[14px] font-semibold leading-tight text-fg">{line.marka || "-"}</div>
                                        <div className="mt-1 text-[12px] leading-tight text-fg-subtle">{[line.detail1, line.detail2, line.detail3].filter(Boolean).join(" | ") || "-"}</div>
                                      </div>
                                      <div className="px-1 text-center text-[15px] font-semibold">{line.ctns || "0"}</div>
                                      <div className="px-1 text-center text-[15px] font-semibold">{line.pcs_per_ctn || "0"}</div>
                                      <div className="px-1 text-center text-[15px] font-semibold">{line.total_pcs || "0"}</div>
                                      <div className="px-1 text-center text-[15px] font-semibold">{line.rate_per_pcs || "0"}</div>
                                      <div className="px-1 text-center text-[16px] font-bold text-emerald-700">{Number(line.line_amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div>
                                      <div className={`px-1 text-center text-[14px] font-semibold ${line.customer_name ? "text-fg" : "text-[var(--danger)]"}`}>{line.customer_name || "Not Set"}</div>
                                      <div className="px-1 text-center text-[13px] font-semibold text-fg-subtle">{productLoadingDate}</div>
                                      <div className={`px-1 text-center text-[14px] font-semibold leading-tight ${paidBy === "Not Paid" ? "text-[var(--danger)]" : "text-fg"}`}>{paidBy}</div>
                                      <div className="px-1 text-center text-[12px] text-fg-subtle">-</div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })}

                {visibleOrders.length === 0 ? (
                  <div className="rounded-[18px] border border-dashed border-border bg-bg-subtle/20 px-6 py-14 text-center text-fg-subtle">
                    No orders match the current filters.
                  </div>
                ) : null}

              </div>
            </div>
          </div>
        </section>
        ) : null}
      </div>

      {orderContextMenu ? (
        <div
          className="fixed z-[120] min-w-[150px] overflow-hidden rounded-xl border border-border bg-bg-card p-1 shadow-card"
          style={{ top: orderContextMenu.y, left: orderContextMenu.x }}
          onMouseDown={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-fg transition-colors hover:bg-bg-subtle"
            onClick={() => openLineLoadingDateModal(orderContextMenu.order)}
          >
            Set Loading Date
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-fg transition-colors hover:bg-bg-subtle"
            onClick={() => copyOrderForPaste(orderContextMenu.order)}
          >
            <Copy size={14} />
            Copy Order
          </button>
        </div>
      ) : null}

      {lineLoadingDateModal ? (
        <div
          className="fixed inset-0 z-[125] overflow-auto bg-black/50 p-4"
          onClick={() => !lineLoadingDateModal.saving && setLineLoadingDateModal(null)}
        >
          <div
            className="mx-auto w-full max-w-7xl rounded-[24px] border border-border bg-bg-card shadow-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border-b border-border px-5 py-4">
              <div className="text-[20px] font-semibold text-fg">Set Loading Date</div>
              <div className="mt-1 text-[13px] text-fg-subtle">{lineLoadingDateModal.order.order_number || "Order"}</div>
            </div>

            <div className="px-5 py-4">
              <table className="w-full table-fixed border-collapse text-[13px]">
                <thead className="text-[11px] uppercase tracking-[0.04em] text-fg-subtle">
                  <tr className="border-b border-border">
                    <th className="w-[78px] px-2 py-2 text-left">Image</th>
                    <th className="w-[220px] px-2 py-2 text-left">Product</th>
                    <th className="w-[82px] px-2 py-2 text-center">Total CTNS</th>
                    <th className="px-2 py-2 text-left">Allocations</th>
                    <th className="w-[92px] px-2 py-2 text-center">Allocated</th>
                    <th className="w-[98px] px-2 py-2 text-center">Remaining</th>
                  </tr>
                </thead>
                <tbody>
                  {(lineLoadingDateModal.order.order_products_json || []).map((line, index) => {
                    const lineKey = getLineKey(line, index);
                    const allocations = lineLoadingDateModal.allocationsByLine[lineKey] || [];
                    const imageUrl = textValue(line.product_photo_url || line.dimension_photo_url);
                    const totalCtns = getLineCtns(line);
                    const allocatedCtns = getDatedDraftAllocatedCtns(allocations);
                    const remainingCtns = Math.max(0, Number((totalCtns - allocatedCtns).toFixed(6)));
                    const datedAllocations = allocations.filter((allocation) => isValidLoadingDate(allocation.loading_date));
                    const rowSummary = getLineLoadingDateSummary(
                      buildLineWithLoadingAllocations(line, datedAllocations, index),
                      lineLoadingDateModal.order.master_loading_date,
                      index,
                    ) || "Not Set";
                    const overAllocated = allocatedCtns > totalCtns;
                    return (
                      <tr key={lineKey} className="border-b border-border/70 last:border-b-0">
                        <td className="px-3 py-2.5">
                          <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl border border-border bg-bg-subtle">
                            {imageUrl ? (
                              <img src={getOptimizedPrototypeImageUrl(imageUrl, 120)} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                            ) : (
                              <span className="text-[10px] text-fg-subtle">-</span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="space-y-1.5">
                            <div className="font-semibold text-fg">{line.marka || "-"}</div>
                            <div className="text-[12px] text-fg-subtle">{[line.detail1, line.detail2, line.detail3].filter(Boolean).join(" | ") || "-"}</div>
                            <div className="text-[12px] text-fg-subtle">Current: {rowSummary}</div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-center font-semibold tabular-nums">{line.ctns || "0"}</td>
                        <td className="px-3 py-2.5">
                          <div className="space-y-2">
                            {allocations.map((allocation) => (
                              <div key={allocation.loading_id} className="grid grid-cols-[minmax(76px,0.7fr)_minmax(130px,0.9fr)_minmax(120px,1.1fr)_32px] items-center gap-2 rounded-xl border border-border/70 bg-bg-subtle/20 px-3 py-2">
                                <Input
                                  value={allocation.ctns}
                                  onChange={(event) => updateLineLoadingAllocationField(lineKey, allocation.loading_id, "ctns", event.target.value)}
                                  placeholder="CTNs"
                                  className="h-10 text-[13px] tabular-nums"
                                />
                                <LoadingDateControl
                                  value={allocation.loading_date}
                                  onChange={(next) => updateLineLoadingAllocationField(lineKey, allocation.loading_id, "loading_date", next || "")}
                                  displayLabel="Set date"
                                  buttonClassName={`h-10 w-full justify-between rounded-xl px-3 text-[13px] ${allocation.loading_date && !isValidLoadingDate(allocation.loading_date) ? "border-rose-300" : ""}`}
                                  portalWidth={260}
                                />
                                <Input
                                  value={allocation.note}
                                  onChange={(event) => updateLineLoadingAllocationField(lineKey, allocation.loading_id, "note", event.target.value)}
                                  placeholder="Optional note"
                                  className="h-10 text-[13px]"
                                />
                                <button
                                  type="button"
                                  disabled={allocations.length <= 1}
                                  onClick={() => removeLineLoadingAllocation(lineKey, allocation.loading_id)}
                                  className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-500 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-fg-subtle/50 disabled:hover:bg-transparent"
                                  aria-label="Remove loading allocation"
                                  title={allocations.length <= 1 ? "Keep one allocation row open" : "Remove loading allocation"}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              disabled={remainingCtns <= 0}
                              onClick={() => updateLineLoadingAllocations(lineKey, (current) => [
                                ...current,
                                {
                                  loading_id: createLoadingAllocationId(line, index),
                                  ctns: remainingCtns > 0 ? String(remainingCtns) : "",
                                  loading_date: "",
                                  note: "",
                                },
                              ])}
                              className="inline-flex h-9 items-center justify-center rounded-xl border border-dashed border-amber-300 bg-amber-50 px-3 text-[13px] font-semibold text-amber-700 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:border-border disabled:bg-bg-subtle/30 disabled:text-fg-subtle"
                            >
                              + Add loading date from remaining {remainingCtns.toLocaleString("en-IN", { maximumFractionDigits: 2 })} CTNS
                            </button>
                          </div>
                        </td>
                        <td className={`px-3 py-2.5 text-center font-semibold tabular-nums ${overAllocated ? "text-rose-600" : "text-fg"}`}>
                          {allocatedCtns.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                        </td>
                        <td className={`px-3 py-2.5 text-center font-semibold tabular-nums ${remainingCtns > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                          {remainingCtns.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {lineLoadingDateModal.error ? (
              <div className="border-t border-border px-5 py-3 text-[13px] font-medium text-rose-600">
                {lineLoadingDateModal.error}
              </div>
            ) : null}

            <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
              <Button type="button" variant="secondary" onClick={() => setLineLoadingDateModal(null)} disabled={lineLoadingDateModal.saving}>
                Cancel
              </Button>
              <Button type="button" variant="primary" onClick={saveLineLoadingDateModal} disabled={lineLoadingDateModal.saving}>
                {lineLoadingDateModal.saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {viewOrder ? (
        <div className="fixed inset-0 z-[130] overflow-auto bg-black/45 p-4" onClick={() => setViewOrder(null)}>
          <div
            className="mx-auto mt-4 w-fit max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-border bg-bg-card shadow-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
              <div className="flex items-center gap-3" data-export-hidden="true">
                <h3 className="text-[18px] font-semibold">Order Details</h3>
                <Button type="button" size="sm" variant="secondary" className="gap-1" onClick={() => { void downloadPreviewAsPdf(); }} disabled={pdfState === "saving"}>
                  <Download size={14} />
                  {pdfState === "saving" ? "Downloading..." : pdfState === "saved" ? "Downloaded" : pdfState === "failed" ? "PDF failed" : "Download PDF"}
                </Button>
              </div>
              <div className="flex items-center gap-2" data-export-hidden="true">
                <Button type="button" size="sm" variant="secondary" onClick={() => { void copyPreviewAsJpg(); }} disabled={jpgState === "copying"}>
                  {jpgState === "copying" ? "Copying..." : jpgState === "copied" ? "Copied Image" : jpgState === "failed" ? "Copy failed" : "Copy as JPG"}
                </Button>
                <button
                  type="button"
                  onClick={() => setViewOrder(null)}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-bg-card transition-colors hover:bg-bg-subtle"
                  aria-label="Close order details"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="max-w-[calc(100vw-32px)] overflow-x-auto p-3">
              <div ref={orderPreviewRef} className="inline-block w-fit min-w-0 max-w-full space-y-2.5 align-top bg-bg-card">
                <div className="rounded-xl border-2 border-border bg-bg">
                  <div className="grid w-fit grid-cols-[max-content_max-content] items-center gap-6 p-2.5">
                    <div className="text-[22px] font-bold tabular-nums leading-tight text-fg">{viewOrder!.order_number || "-"}</div>
                    <div className="whitespace-nowrap text-left text-[22px] font-bold leading-tight text-fg">WECHAT : {viewOrder!.wechat_id || "Not Set"}</div>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border-2 border-border">
                  <div className="inline-block w-fit">
                  <table className="inline-table w-max min-w-0 table-auto border-collapse bg-bg-card text-[12px]">
                    <thead>
                      <tr className="bg-slate-950 text-white">
                        <th className="w-[1%] border-r border-white/20 px-2 py-2 text-center text-[14px] font-bold uppercase tracking-wide">产品图</th>
                        <th className="w-[1%] border-r border-white/20 px-2 py-2.5 text-center text-[14px] font-bold uppercase tracking-wide">Marka</th>
                        <th className="w-[1%] border-r border-white/20 px-2 py-2.5 text-center text-[14px] font-bold uppercase tracking-wide">Details</th>
                        <th className="w-[1%] border-r border-white/20 px-1.5 py-2 text-center text-[14px] font-bold uppercase tracking-wide">
                          <div>箱数</div>
                          <div className="text-[11px] font-bold">CTN</div>
                        </th>
                        <th className="w-[1%] border-r border-white/20 px-1.5 py-2 text-center text-[14px] font-bold uppercase tracking-wide">
                          <div>件/箱</div>
                          <div className="text-[11px] font-bold">PCS/CTN</div>
                        </th>
                        <th className="w-[1%] border-r border-white/20 px-1.5 py-2 text-center text-[14px] font-bold uppercase tracking-wide">Total<br /><span className="text-[11px] font-bold">Pieces</span></th>
                        <th className="w-[1%] border-r border-white/20 px-1.5 py-2 text-center text-[13px] font-bold uppercase tracking-wide">
                          <div>单价</div>
                          <div className="text-[11px] font-bold">Price/PC</div>
                        </th>
                        <th className="w-[1%] border-r border-white/20 px-1.5 py-2 text-center text-[13px] font-bold uppercase tracking-wide">
                          <div>金额</div>
                          <div className="text-[11px] font-bold">Amount</div>
                        </th>
                        <th className="w-[1%] px-1.5 py-2 text-center text-[15px] font-bold uppercase tracking-wide" data-export-hidden="true">Copy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(viewOrder!.order_products_json || []).map((line, index) => {
                        const imageUrl = textValue(line.product_photo_url || line.dimension_photo_url);
                        const detailParts = [line.detail1, line.detail2, line.detail3].map((part) => textValue(part).trim()).filter(Boolean);
                        return (
                          <tr key={getLineKey(line, index)} className="border-b border-border last:border-b-0">
                            <td className="min-h-[112px] min-w-[112px] max-w-[264px] border-r border-border px-2 py-2 text-center align-middle">
                              <button
                                type="button"
                                className="mx-auto grid min-h-[112px] min-w-[112px] place-items-center overflow-hidden rounded-lg border border-border bg-bg-subtle"
                                onClick={() => imageUrl && setPreviewImage({ src: imageUrl, alt: textValue(line.marka) || "Product image" })}
                              >
                                {imageUrl ? (
                                  <img
                                    src={getOptimizedPrototypeImageUrl(imageUrl, 520)}
                                    alt=""
                                    className="max-h-[220px] max-w-[240px] object-contain"
                                    loading="lazy"
                                    decoding="async"
                                    crossOrigin="anonymous"
                                  />
                                ) : (
                                  <span className="text-[10px] font-semibold text-fg-subtle">-</span>
                                )}
                              </button>
                            </td>
                            <td className="whitespace-nowrap border-r border-border px-2.5 py-1.5 text-center align-middle text-[18px] font-bold leading-tight text-fg">{line.marka || "-"}</td>
                            <td className="whitespace-nowrap border-r border-border px-2.5 py-1.5 text-center align-middle text-[18px] font-bold leading-tight text-fg">
                              {detailParts.length > 0 ? detailParts.map((detail) => <div key={detail}>{detail}</div>) : <span>-</span>}
                            </td>
                            <td className="border-r border-border px-1.5 py-1.5 text-center align-middle text-[18px] font-bold leading-tight tabular-nums text-fg">{line.ctns || "0"}</td>
                            <td className="border-r border-border px-1.5 py-1.5 text-center align-middle text-[18px] font-bold leading-tight tabular-nums text-fg">{line.pcs_per_ctn || "0"}</td>
                            <td className="border-r border-border px-1.5 py-1.5 text-center align-middle text-[18px] font-bold leading-tight tabular-nums text-fg">{line.total_pcs || "0"}</td>
                            <td className="border-r border-border px-1.5 py-1.5 text-center align-middle text-[18px] font-bold leading-tight tabular-nums text-fg">{line.rate_per_pcs || "0"}</td>
                            <td className="border-r border-border px-1.5 py-1.5 text-center align-middle text-[18px] font-bold leading-tight tabular-nums text-emerald-700">{Number(line.line_amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                            <td className="px-1.5 py-1.5 text-center align-middle" data-export-hidden="true">
                              <Button type="button" size="sm" variant="secondary" className="gap-1 px-2 py-1 text-[10px] font-semibold" onClick={() => copyPreviewLine(viewOrder!, line, index)}>
                                <Copy size={10} />
                                Copy
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      {Number(viewOrder!.shipping_price || 0) > 0 ? (
                        <tr className="border-t border-border">
                          <td colSpan={7} className="px-2 py-3 text-right">
                            <span className="px-2 py-1 text-[15px] font-bold uppercase text-fg">Shipping</span>
                          </td>
                          <td className="px-2 py-3 text-center">
                            <span className="px-3 py-1 text-[18px] font-bold tabular-nums text-rose-600">{Number(viewOrder!.shipping_price || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                          </td>
                          <td />
                        </tr>
                      ) : null}
                      {Number(viewOrder!.discount || 0) > 0 ? (
                        <tr className="border-t border-border">
                          <td colSpan={7} className="px-2 py-3 text-right">
                            <span className="px-2 py-1 text-[15px] font-bold uppercase text-fg">Discount</span>
                          </td>
                          <td className="px-2 py-3 text-center">
                            <span className="px-3 py-1 text-[18px] font-bold tabular-nums text-emerald-600">{Number(viewOrder!.discount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                          </td>
                          <td />
                        </tr>
                      ) : null}
                      <tr className="border-t border-border bg-bg-subtle/30">
                        <td colSpan={7} className="px-2 py-3 text-right">
                          <span className="px-2 py-1 text-[16px] font-bold uppercase text-fg">Amount</span>
                        </td>
                        <td className="px-2 py-3 text-center">
                          <span className="inline-flex min-w-[92px] justify-center rounded-lg bg-slate-950 px-3 py-1 text-[18px] font-bold tabular-nums text-white">
                            {Number(viewOrder!.grand_total || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                          </span>
                        </td>
                        <td className="px-2 py-1 text-center" data-export-hidden="true">
                          <Button type="button" size="sm" variant="secondary" className="px-2 py-1 text-[11px] font-semibold" onClick={() => copyAllPreviewLines(viewOrder!)}>
                            <Copy size={13} />
                            Copy All
                          </Button>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {previewImage ? (
        <div className="fixed inset-0 z-[140] grid place-items-center bg-black/80 p-4" onClick={() => setPreviewImage(null)}>
          <div className="relative max-h-[92vh] max-w-[92vw]" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-slate-900 shadow-card"
              onClick={() => setPreviewImage(null)}
              aria-label="Close image preview"
            >
              <X size={18} />
            </button>
            <img src={getOptimizedPrototypeImageUrl(previewImage.src, 1200)} alt={previewImage.alt} className="max-h-[92vh] max-w-[92vw] rounded-2xl object-contain shadow-[0_30px_90px_rgba(0,0,0,0.45)]" />
          </div>
        </div>
      ) : null}

      {composerOpen ? (
        <div className="fixed inset-0 z-50 bg-black/50 p-2 backdrop-blur-[2px] md:p-4" onClick={requestComposerClose}>
          <div
            className="mx-auto flex h-[92vh] w-full max-w-[1520px] flex-col overflow-hidden rounded-[24px] border border-border bg-bg-card shadow-[0_30px_90px_rgba(15,23,42,0.24)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="grid gap-3 border-b border-border px-5 py-4 xl:grid-cols-[minmax(620px,2fr)_132px_minmax(290px,0.9fr)_minmax(200px,0.75fr)_92px_52px] xl:items-start">
              <div className="relative min-w-0" ref={paymentPickerRef}>
                <div className="mb-1 text-[14px] font-semibold text-fg-muted">Payment By</div>
                <div className="flex max-w-full flex-wrap gap-2 pb-2">
                  {composer.paymentBy.map((entry, index) => {
                    const creditDisplay = getAgentCreditDisplay(currentCreditByAgentId.get(entry.id) ?? entry.credit ?? 0);
                    return (
                    <div key={`${entry.id}-${index}`} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-border bg-bg-card px-3 text-[15px]">
                      <span className="max-w-[150px] truncate font-semibold">{entry.name || "Payment Agent"}</span>
                      <span className={`text-[13.5px] font-bold ${creditDisplay.className}`}>
                        {creditDisplay.label}: {creditDisplay.amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                      </span>
                      <button
                        type="button"
                        onClick={() => setComposer((current) => ({ ...current, paymentBy: current.paymentBy.filter((_, currentIndex) => currentIndex !== index) }))}
                        className="grid h-5 w-5 place-items-center rounded-full text-fg-subtle hover:bg-bg-subtle"
                        aria-label="Remove visual payment agent"
                      >
                        <X size={12} />
                      </button>
                    </div>
                    );
                  })}
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentPickerOpen((current) => !current);
                        setCustomerPickerLineId(null);
                        setFilterOpen(false);
                      }}
                      className="inline-flex h-10 shrink-0 items-center rounded-xl border border-border bg-bg-card px-4 text-[14px] font-medium"
                    >
                      + Add
                    </button>
                    {paymentPickerOpen ? (
                      <div className="absolute left-0 top-full z-[90] mt-2 w-72 rounded-xl border border-border bg-bg-card p-2 shadow-card">
                        <Input
                          value={paymentQuery}
                          onChange={(event) => setPaymentQuery(event.target.value)}
                          placeholder="Search payment agent"
                          className="h-8 text-[12px]"
                        />
                        <div className="mt-2 max-h-56 overflow-auto">
                          {paymentSuggestions.length === 0 ? (
                            <div className="px-2 py-2 text-[12px] text-fg-subtle">No matching payment agent</div>
                          ) : (
                            paymentSuggestions.map((agent) => {
                              const creditDisplay = getAgentCreditDisplay(currentCreditByAgentId.get(agent.agent_id) || 0);
                              return (
                              <button
                                key={agent.agent_id}
                                type="button"
                                onMouseDown={(event) => {
                                  event.preventDefault();
                                  const defaultAmount =
                                    composerTotals.remainingAllocation > 0
                                      ? String(composerTotals.remainingAllocation)
                                      : composer.paymentBy.length === 0 && composerTotals.grandTotal > 0
                                      ? String(composerTotals.grandTotal)
                                      : "";
                                  setComposer((current) => {
                                    if (current.paymentBy.some((entry) => entry.id === agent.agent_id)) return current;
                                    return {
                                      ...current,
                                      paymentBy: [
                                        ...current.paymentBy,
                                        {
                                          id: agent.agent_id,
                                          name: agent.agent_name,
                                          credit: "",
                                          existingEvents: [],
                                          draftEvents: defaultAmount ? [createPaymentDraft(defaultAmount)] : [],
                                        },
                                      ],
                                    };
                                  });
                                  setPaymentQuery("");
                                  setPaymentPickerOpen(false);
                                }}
                                className="block w-full rounded-lg px-2 py-2 text-left text-[12.5px] transition-colors hover:bg-bg-subtle"
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <span className="min-w-0 truncate font-semibold text-fg">{agent.agent_name}</span>
                                  <span className={`shrink-0 text-[12px] font-bold tabular-nums ${creditDisplay.className}`}>
                                    {creditDisplay.amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                                  </span>
                                </div>
                                <div className={`mt-0.5 text-[11px] ${creditDisplay.className}`}>{creditDisplay.label}</div>
                              </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
              <label className="flex flex-col gap-1 text-[14px] text-fg-muted">
                <span className="font-semibold">Date</span>
                <LoadingDateControl
                  value={composer.date}
                  onChange={(next) => setComposer((current) => ({ ...current, date: next || "" }))}
                  buttonClassName="h-10 w-full justify-between rounded-xl px-3 text-[15px]"
                  portalWidth={292}
                />
              </label>
              <label className="flex flex-col gap-1 text-[14px] text-fg-muted">
                <span className="font-semibold">Order Number</span>
                <div className="relative" ref={seriesPickerRef}>
                  <Input
                    value={composer.orderNumber}
                    onFocus={() => setSeriesPickerOpen(true)}
                    onChange={(event) => {
                      const nextOrderNumber = event.target.value;
                      applyOrderNumberToComposer(nextOrderNumber);
                      setSeriesPickerOpen(true);
                    }}
                    className="pr-9"
                    placeholder={selectedOrderSeries?.suggestion || "Select series"}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSeriesPickerOpen((current) => !current);
                      setPaymentPickerOpen(false);
                      setHeaderWechatOpen(false);
                    }}
                    className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-fg-subtle hover:bg-bg-subtle hover:text-fg"
                    aria-label="Toggle order number suggestions"
                  >
                    <ChevronDown size={14} className={seriesPickerOpen ? "rotate-180 transition-transform" : "transition-transform"} />
                  </button>
                  {seriesPickerOpen ? (
                    <div className="absolute left-0 top-full z-[90] mt-1.5 max-h-64 w-full overflow-auto rounded-xl border border-border bg-bg-card p-1.5 shadow-[0_18px_48px_rgba(15,23,42,0.22)]">
                      <button
                        type="button"
                        onMouseDown={(event) => {
                          event.preventDefault();
                          setShowCreateSeriesModal(true);
                        }}
                        className="mb-1 block w-full rounded-lg border border-dashed border-border px-3 py-2 text-left text-[12px] font-semibold text-fg transition-colors hover:bg-bg-subtle"
                      >
                        + Create Series
                      </button>
                      {orderSeries.map((series) => (
                        <div
                          key={series.id}
                          className={`group flex items-center gap-2 rounded-lg transition-colors hover:bg-bg-subtle ${
                            selectedOrderSeries?.id === series.id ? "bg-bg-subtle" : ""
                          }`}
                        >
                          <button
                            type="button"
                            onMouseDown={(event) => {
                              event.preventDefault();
                              applySeriesToComposer(series);
                            }}
                            className="block min-w-0 flex-1 px-3 py-2 text-left"
                          >
                            <div className="truncate text-[13px] font-semibold text-fg">{series.suggestion}</div>
                            <div className="mt-0.5 text-[11px] text-fg-subtle">
                              Series {series.label}{createdSeriesLabels.includes(series.label) && !categories.includes(series.label) ? " | session" : ""}
                            </div>
                          </button>
                          {createdSeriesLabels.includes(series.label) && !categories.includes(series.label) ? (
                            <button
                              type="button"
                              onMouseDown={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                removeSessionSeries(series.label);
                              }}
                              className="mr-2 grid h-7 w-7 place-items-center rounded-lg text-rose-500 opacity-80 transition-colors hover:bg-rose-50"
                              aria-label={`Remove series ${series.label}`}
                              title="Remove session series"
                            >
                              <Trash2 size={13} />
                            </button>
                          ) : null}
                        </div>
                      ))}
                      {orderSeries.length === 0 ? (
                        <div className="px-3 py-2 text-[12px] text-fg-subtle">No saved series yet. Create one to start numbering.</div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </label>
              <label className="flex flex-col gap-1 text-[14px] text-fg-muted">
                <span className="font-semibold">WeChat ID</span>
                <div className="relative" ref={headerWechatRef}>
                  <Input
                    value={composer.wechatId}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    onFocus={() => setHeaderWechatOpen(true)}
                    onChange={(event) => {
                      setComposer((current) => ({ ...current, wechatId: event.target.value }));
                      setHeaderWechatOpen(true);
                    }}
                  />
                  {headerWechatOpen && wechatSuggestions.length > 0 ? (
                    <div className="absolute left-0 top-full z-[90] mt-1.5 max-h-44 w-full overflow-auto rounded-xl border border-border bg-bg-card shadow-[0_18px_48px_rgba(15,23,42,0.22)]">
                      {wechatSuggestions.map((wechatId) => (
                        <button
                          key={wechatId}
                          type="button"
                          onMouseDown={(event) => {
                            event.preventDefault();
                            setComposer((current) => ({ ...current, wechatId }));
                            setHeaderWechatOpen(false);
                          }}
                          className="block w-full px-3 py-2 text-left text-[14px] hover:bg-bg-subtle"
                        >
                          {wechatId}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </label>
              <button
                type="button"
                onClick={pasteCopiedOrderIntoComposer}
                disabled={!copiedOrderPayload}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-bg-card px-4 text-[13px] font-semibold text-fg transition-colors hover:bg-bg-subtle disabled:cursor-not-allowed disabled:opacity-45 xl:mt-5"
              >
                Paste
              </button>
              <button type="button" onClick={requestComposerClose} className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-bg-card xl:mt-5" aria-label="Close order composer">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-auto px-5 py-4">
              <div className="min-w-[1340px]">
                <div
                  className="grid items-center gap-2 border-b border-border px-2 pb-3 text-[12px] font-bold uppercase tracking-[0.06em] text-fg-subtle"
                  style={{ gridTemplateColumns: lineGridTemplate }}
                >
                  <div className="text-center">Move</div>
                  <div className="text-center">Pic + Dim</div>
                  <div className="text-center">Product</div>
                  <div>Marka</div>
                  <div>Detail 1</div>
                  <div>Detail 2</div>
                  <div>Detail 3</div>
                  <div className="text-center">CTNS</div>
                  <div className="text-center">PCS / CTN</div>
                  <div className="text-center">Total PCS</div>
                  <div className="text-center">Rate / PCS</div>
                  <div className="text-center">Total Amount</div>
                  <div className="text-center">Customer</div>
                  <div className="text-center">Action</div>
                </div>

                {composer.lines.map((line, index) => {
                  const lineId = textValue(line.line_id) || String(index);
                  const dimensionActive = activeImageTarget?.lineId === lineId && activeImageTarget.field === "dimension_photo_url";
                  const productActive = activeImageTarget?.lineId === lineId && activeImageTarget.field === "product_photo_url";
                  const customerPickerOpenForLine = customerPickerLineId === lineId;
                  return (
                  <div
                    key={lineId}
                    onDragOver={(event) => event.preventDefault()}
                    onDragEnter={(event) => {
                      event.preventDefault();
                      if (draggingLineId) moveComposerLine(draggingLineId, lineId);
                    }}
                    className={`relative grid items-center gap-2 border-b border-border/70 px-2 py-3 transition-all duration-200 ease-out ${
                      customerPickerOpenForLine ? "z-[95]" : "z-0"
                    } ${
                      draggingLineId === lineId ? "scale-[0.99] bg-bg-subtle/60 opacity-70 shadow-inner" : ""
                    }`}
                    style={{ gridTemplateColumns: lineGridTemplate }}
                  >
                    <button
                      type="button"
                      draggable
                      onDragStart={(event) => {
                        setDraggingLineId(lineId);
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", lineId);
                      }}
                      onDragEnd={() => setDraggingLineId(null)}
                      className="inline-flex h-8 w-7 cursor-grab items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-bg-subtle hover:text-fg active:cursor-grabbing"
                      aria-label="Drag visual order line"
                    >
                      <GripVertical size={15} />
                    </button>
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          if (textValue(line.dimension_photo_url)) {
                            setPreviewImage({ src: textValue(line.dimension_photo_url), alt: `${textValue(line.marka) || "Order line"} dimension image` });
                            return;
                          }
                          activateOrBrowseLineImage(lineId, "dimension_photo_url");
                        }}
                        className={`relative grid h-16 w-16 cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed bg-bg-card text-[10px] text-fg-subtle transition-all hover:border-brand hover:bg-bg-subtle/50 ${
                          dimensionActive ? "border-brand ring-2 ring-brand/15" : "border-border"
                        }`}
                      >
                        {textValue(line.dimension_photo_url) ? (
                          <>
                            <img src={getOptimizedPrototypeImageUrl(line.dimension_photo_url, 140)} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                clearLineImage(lineId, "dimension_photo_url");
                              }}
                              className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white/95 text-rose-600 shadow-sm transition-colors hover:bg-white"
                              aria-label="Remove dimension image"
                            >
                              <Trash2 size={11} />
                            </button>
                          </>
                        ) : (
                          <div className="flex flex-col items-center gap-1 px-1 text-center">
                            <Upload size={14} />
                            <span>{dimensionActive ? "Paste now" : "Upload"}</span>
                          </div>
                        )}
                      </button>
                      <input
                        id={getLineImageInputId(lineId, "dimension_photo_url")}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => {
                          void updateLineImage(lineId, "dimension_photo_url", event.target.files?.[0]);
                          event.currentTarget.value = "";
                        }}
                      />
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          if (textValue(line.product_photo_url)) {
                            setPreviewImage({ src: textValue(line.product_photo_url), alt: `${textValue(line.marka) || "Order line"} product image` });
                            return;
                          }
                          activateOrBrowseLineImage(lineId, "product_photo_url");
                        }}
                        className={`relative grid h-16 w-16 cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed bg-bg-card text-[10px] text-fg-subtle transition-all hover:border-brand hover:bg-bg-subtle/50 ${
                          productActive ? "border-brand ring-2 ring-brand/15" : "border-border"
                        }`}
                      >
                        {textValue(line.product_photo_url) ? (
                          <>
                            <img src={getOptimizedPrototypeImageUrl(line.product_photo_url, 140)} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                clearLineImage(lineId, "product_photo_url");
                              }}
                              className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white/95 text-rose-600 shadow-sm transition-colors hover:bg-white"
                              aria-label="Remove product image"
                            >
                              <Trash2 size={11} />
                            </button>
                          </>
                        ) : (
                          <div className="flex flex-col items-center gap-1 px-1 text-center">
                            <Upload size={14} />
                            <span>{productActive ? "Paste now" : "Upload"}</span>
                          </div>
                        )}
                      </button>
                      <input
                        id={getLineImageInputId(lineId, "product_photo_url")}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => {
                          void updateLineImage(lineId, "product_photo_url", event.target.files?.[0]);
                          event.currentTarget.value = "";
                        }}
                      />
                    </div>
                    <Input
                      compact
                      value={line.marka || ""}
                      className="text-[15px]"
                      onChange={(event) => {
                        setManuallyEditedMarkaLineIds((current) => current.includes(lineId) ? current : [...current, lineId]);
                        updateComposerLine(index, { marka: event.target.value });
                      }}
                    />
                    <Input compact className="text-[15px]" placeholder="Detail 1" value={line.detail1 || ""} onChange={(event) => updateComposerLine(index, { detail1: event.target.value })} />
                    <Input compact className="text-[15px]" placeholder="Detail 2" value={line.detail2 || ""} onChange={(event) => updateComposerLine(index, { detail2: event.target.value })} />
                    <Input compact className="text-[15px]" placeholder="Detail 3" value={line.detail3 || ""} onChange={(event) => updateComposerLine(index, { detail3: event.target.value })} />
                    <Input compact className="text-[15px] font-medium" value={line.ctns || ""} onChange={(event) => updateComposerLine(index, { ctns: event.target.value })} />
                    <Input compact className="text-[15px] font-medium" value={line.pcs_per_ctn || ""} onChange={(event) => updateComposerLine(index, { pcs_per_ctn: event.target.value })} />
                    <div className="rounded-lg bg-emerald-500/10 px-2 py-1.5 text-center text-[15px] font-semibold text-[var(--success)] tabular-nums">{line.total_pcs || "0"}</div>
                    <Input compact className="text-[15px] font-medium" value={line.rate_per_pcs || ""} onChange={(event) => updateComposerLine(index, { rate_per_pcs: event.target.value })} />
                    <div className="rounded-lg bg-bg-subtle/70 px-2 py-1.5 text-center text-[15px] font-semibold tabular-nums">{Number(line.line_amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div>
                    <div className="relative z-40" data-order-customer-picker>
                        <Input
                          compact
                          value={line.customer_name || ""}
                          className="text-[15px]"
                        onFocus={() => {
                          setCustomerPickerLineId(textValue(line.line_id) || String(index));
                          setCustomerQuery(textValue(line.customer_name));
                          setPaymentPickerOpen(false);
                          setFilterOpen(false);
                        }}
                        onChange={(event) => {
                          const nextValue = event.target.value;
                          setCustomerPickerLineId(textValue(line.line_id) || String(index));
                          setCustomerQuery(nextValue);
                          setComposer((current) => ({ ...current, lines: current.lines.map((entry, currentIndex) => currentIndex === index ? { ...entry, customer_id: "", customer_name: nextValue } : entry) }));
                        }}
                      />
                      {customerPickerOpenForLine ? (
                        <div className="absolute left-0 top-full z-[120] mt-1 w-72 rounded-xl border border-border bg-white p-2 shadow-[0_18px_48px_rgba(15,23,42,0.24)] dark:bg-slate-950">
                          <Input
                            value={customerQuery}
                            onChange={(event) => setCustomerQuery(event.target.value)}
                            placeholder="Search customer"
                            className="h-8 text-[14px]"
                          />
                          <div className="mt-2 max-h-56 overflow-auto">
                            {filteredCustomerSuggestions.length === 0 ? (
                              <div className="space-y-2 px-2 py-2">
                                <div className="text-[14px] text-fg-subtle">No matching customer.</div>
                                {(customerQuery.trim() || textValue(line.customer_name).trim()) ? (
                                  <button
                                    type="button"
                                    onMouseDown={(event) => {
                                      event.preventDefault();
                                      void createCustomerFromComposerLine(index);
                                    }}
                                    className="w-full rounded-lg border border-dashed border-emerald-300 bg-emerald-50 px-3 py-2 text-left text-[14px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                                  >
                                    + Create &ldquo;{customerQuery.trim() || textValue(line.customer_name).trim()}&rdquo;
                                  </button>
                                ) : null}
                              </div>
                            ) : (
                              filteredCustomerSuggestions.map((customer) => (
                              <button
                                key={customer.customer_id}
                                type="button"
                                onMouseDown={(event) => {
                                  event.preventDefault();
                                  setComposer((current) => ({
                                    ...current,
                                    lines: current.lines.map((entry, currentIndex) =>
                                      currentIndex === index
                                        ? { ...entry, customer_id: customer.customer_id, customer_name: customer.customer_name }
                                        : entry,
                                    ),
                                  }));
                                  setCustomerQuery("");
                                  setCustomerPickerLineId(null);
                                }}
                                className="block w-full rounded-lg px-2 py-2 text-left text-[14px] transition-colors hover:bg-bg-subtle"
                              >
                                <div className="font-semibold text-fg">{customer.customer_name}</div>
                              </button>
                              ))
                            )}
                          </div>
                        </div>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setManuallyEditedMarkaLineIds((current) => current.filter((entry) => entry !== lineId));
                        setComposer((current) => ({
                          ...current,
                          lines: current.lines.length > 1
                            ? current.lines.filter((_, currentIndex) => currentIndex !== index)
                            : [createBlankLine(getDefaultMarkaFromOrderNumber(current.orderNumber))],
                        }));
                      }}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-500 transition-colors hover:bg-rose-50"
                      aria-label="Remove visual line"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  );
                })}

                <div className="py-4 text-center">
                  <div className="inline-flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={copyLastComposerLine}
                      disabled={composer.lines.length === 0}
                      className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[15px] font-medium text-fg-muted transition-colors hover:bg-bg-subtle/40 hover:text-fg disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Copy size={15} />
                      Copy Line
                    </button>
                    <button
                      type="button"
                      onClick={() => setComposer((current) => ({
                        ...current,
                        lines: [
                          ...current.lines,
                          { ...createBlankLine(getDefaultMarkaFromOrderNumber(current.orderNumber)), line_number: String(current.lines.length + 1), line_id: createComposerLineId(current.lines.length) },
                        ],
                      }))}
                      className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[15px] font-medium text-fg-muted transition-colors hover:bg-bg-subtle/40 hover:text-fg"
                    >
                      <Plus size={15} />
                      Add New Line
                    </button>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-bg-subtle" />

                <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(420px,0.95fr)]">
                  <section className="rounded-[18px] border border-border px-4 py-4">
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Payment Agent Breakdown</div>
                      <span className="rounded-full border border-border px-3 py-1 text-[13px]">Total: {composerTotals.grandTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                      <span className="rounded-full border border-border px-3 py-1 text-[13px]">Paid: {composerTotals.paidAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                      <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[13px] text-amber-700">Order Due: {composerTotals.dueAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                      <span className="rounded-full border border-border px-3 py-1 text-[13px]">Remaining Allocation: {composerTotals.remainingAllocation.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-b border-border/70 pb-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">
                      <div>Agent</div>
                      <div className="w-[86px] text-right">Action</div>
                    </div>
                    <div className="divide-y divide-border/70">
                      {composer.paymentBy.length === 0 ? (
                        <div className="py-5 text-[14px] text-fg-subtle">
                          No payment agent selected. Use the Payment By + Add button above to add one.
                        </div>
                      ) : null}
                      {composer.paymentBy.map((entry, agentIndex) => {
                        const creditDisplay = getAgentCreditDisplay(currentCreditByAgentId.get(entry.id) ?? entry.credit ?? 0);
                        return (
                        <div key={`${entry.id}-${agentIndex}`} className="flex items-center justify-between gap-4 py-2">
                          <div className="min-w-0 flex items-center gap-3">
                            <div className="truncate text-[18px] font-semibold text-fg">{entry.name || "Payment Agent"}</div>
                            <div className={`shrink-0 text-[14px] font-medium ${creditDisplay.className}`}>
                              {creditDisplay.label}: {creditDisplay.amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center justify-end gap-2">
                            <div className="flex max-w-[470px] flex-wrap items-center justify-end gap-2">
                              {entry.existingEvents.map((event) => (
                                <div key={event.payment_event_id} className="flex shrink-0 items-center gap-1.5">
                                  <span className="text-[14px] text-fg-subtle">Payment #{event.sequence}</span>
                                  <div className="flex h-8 w-[92px] items-center rounded-lg border border-border bg-bg-subtle px-3 text-[14px] font-semibold tabular-nums">
                                    {Number(event.amount).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => deleteExistingPaymentEventFromComposer(agentIndex, event.payment_event_id)}
                                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border text-rose-500 transition-colors hover:bg-rose-50"
                                    aria-label={`Delete payment ${event.sequence}`}
                                    title={`Delete Payment #${event.sequence}`}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              ))}
                              {entry.draftEvents.map((draftEvent, eventIndex) => (
                                <div key={draftEvent.idempotencyKey} className="flex shrink-0 items-center gap-1.5">
                                  <span className="text-[14px] text-fg-subtle">New #{entry.existingEvents.length + eventIndex + 1}</span>
                                  <Input
                                    compact
                                    value={draftEvent.amount}
                                    className="w-[92px] text-[14px]"
                                    onChange={(event) => setComposer((current) => ({
                                      ...current,
                                      paymentBy: current.paymentBy.map((paymentEntry, currentIndex) =>
                                        currentIndex === agentIndex
                                          ? {
                                              ...paymentEntry,
                                              draftEvents: paymentEntry.draftEvents.map((entryEvent, currentEventIndex) =>
                                                currentEventIndex === eventIndex ? { ...entryEvent, amount: event.target.value } : entryEvent,
                                              ),
                                            }
                                          : paymentEntry,
                                        ),
                                    }))}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setComposer((current) => ({
                                      ...current,
                                      paymentBy: current.paymentBy.map((paymentEntry, currentIndex) =>
                                        currentIndex === agentIndex
                                          ? {
                                              ...paymentEntry,
                                              draftEvents: paymentEntry.draftEvents.filter((_, currentEventIndex) => currentEventIndex !== eventIndex),
                                            }
                                          : paymentEntry,
                                      ),
                                    }))}
                                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border text-rose-500 transition-colors hover:bg-rose-50"
                                    aria-label="Remove visual payment event"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              ))}
                            </div>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setComposer((current) => ({
                                ...current,
                                paymentBy: current.paymentBy.map((paymentEntry, currentIndex) =>
                                  currentIndex === agentIndex ? { ...paymentEntry, draftEvents: [...paymentEntry.draftEvents, createPaymentDraft()] } : paymentEntry,
                                ),
                              }))}
                            >
                              + Add
                            </Button>
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </section>

                  <section className="rounded-[18px] border border-border px-4 py-4">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Settlement Summary</div>
                    <div className="mt-4 grid grid-cols-7 gap-x-5 gap-y-4 text-[12px]">
                      <div><div className="text-fg-subtle">Subtotal</div><div className="mt-1 text-[16px] font-semibold text-fg">{composerTotals.subtotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div></div>
                      <div><div className="text-fg-subtle">Paid</div><div className="mt-1 text-[16px] font-semibold text-emerald-600">{composerTotals.paidAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div></div>
                      <div><div className="text-fg-subtle">Order Due</div><div className="mt-1 text-[16px] font-semibold text-amber-600">{composerTotals.dueAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div></div>
                      <div>
                        <div className="text-fg-subtle">Shipping</div>
                        <Input
                          compact
                          value={composer.shipping}
                          onChange={(event) => setComposer((current) => ({ ...current, shipping: event.target.value }))}
                          className="mt-1 h-8 w-full min-w-[84px] text-[13px] font-semibold text-amber-600"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <div className="text-fg-subtle">Discount</div>
                        <Input
                          compact
                          value={composer.discount}
                          onChange={(event) => setComposer((current) => ({ ...current, discount: event.target.value }))}
                          className="mt-1 h-8 w-full min-w-[84px] text-[13px] font-semibold text-emerald-600"
                          placeholder="0"
                        />
                      </div>
                      <div><div className="text-fg-subtle">Grand Total</div><div className="mt-1 text-[16px] font-semibold text-fg">{composerTotals.grandTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div></div>
                      <div><div className="text-fg-subtle">CTNs / PCS</div><div className="mt-1 text-[16px] font-semibold text-fg">{composerTotals.totalCtns} / {composerTotals.totalPcs}</div></div>
                    </div>
                  </section>
                </div>

                <div className="mt-4 border-t border-border pt-4">
                  <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-end">
                    <label className="space-y-1">
                      <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Notes</span>
                      <textarea
                        value={composer.notes}
                        onChange={(event) => setComposer((current) => ({ ...current, notes: event.target.value }))}
                        placeholder="Add order notes for internal use"
                        className="field-input min-h-[94px] w-full resize-none rounded-[18px]"
                      />
                    </label>
                    <div className="flex flex-wrap justify-end gap-3">
                      <Button variant="secondary" onClick={requestComposerClose}>Cancel</Button>
                      <Button variant="secondary" onClick={() => { void persistComposerOrder("draft"); }} disabled={savingOrder}>Save as Draft</Button>
                      <Button variant="primary" onClick={() => { void persistComposerOrder("saved"); }} disabled={savingOrder}>{savingOrder ? "Saving..." : selectedOrder ? "Save Changes" : "Save Order"}</Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {composerCloseConfirmOpen ? (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-black/45 p-4" onClick={() => setComposerCloseConfirmOpen(false)}>
          <div className="w-full max-w-md rounded-[24px] border border-border bg-bg-card p-5 shadow-[0_30px_90px_rgba(15,23,42,0.24)]" onClick={(event) => event.stopPropagation()}>
            <div className="space-y-1 border-b border-border pb-4">
              <div className="text-[22px] font-semibold text-fg">Unsaved Order Changes</div>
              <div className="text-[13px] text-fg-subtle">You have unsaved changes in this order. Save them before closing, or discard them and exit.</div>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setComposerCloseConfirmOpen(false)}>
                Cancel
              </Button>
              <Button type="button" variant="secondary" onClick={closeComposerImmediately}>
                Discard Changes
              </Button>
              <Button type="button" variant="primary" onClick={() => { void persistComposerOrder("saved"); }} disabled={savingOrder}>
                {savingOrder ? "Saving..." : selectedOrder ? "Save Changes" : "Save Order"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {showCreateSeriesModal ? (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-black/45 p-4" onClick={() => setShowCreateSeriesModal(false)}>
          <div className="w-full max-w-md rounded-[24px] border border-border bg-bg-card p-5 shadow-[0_30px_90px_rgba(15,23,42,0.24)]" onClick={(event) => event.stopPropagation()}>
            <div className="space-y-1 border-b border-border pb-4">
              <div className="text-[22px] font-semibold text-fg">Add New Series</div>
              <div className="text-[13px] text-fg-subtle">Create a category-number series for this order. It becomes permanent after an order is saved with it.</div>
            </div>
            <div className="mt-4 grid gap-4">
              <label className="flex flex-col gap-1 text-sm text-fg-muted">
                <span className="font-semibold">Series Label</span>
                <Input
                  value={seriesForm.label}
                  onChange={(event) => setSeriesForm((current) => ({ ...current, label: event.target.value }))}
                  placeholder="SS"
                  autoFocus
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-fg-muted">
                <span className="font-semibold">Starting Number</span>
                <Input
                  value={seriesForm.startNumber}
                  onChange={(event) => setSeriesForm((current) => ({ ...current, startNumber: event.target.value.replace(/[^\d]/g, "") }))}
                  placeholder="1"
                  inputMode="numeric"
                />
              </label>
              <div className="rounded-xl border border-border bg-bg-subtle px-3 py-2">
                <div className="text-[11px] uppercase tracking-wide text-fg-subtle">Preview</div>
                <div className="mt-1 text-base font-semibold text-fg">
                  {seriesForm.label.trim() && seriesForm.startNumber.trim()
                    ? `${seriesForm.label.trim().toUpperCase()}-${seriesForm.startNumber.trim()}`
                    : "-"}
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
              <Button type="button" variant="secondary" onClick={() => setShowCreateSeriesModal(false)}>
                Cancel
              </Button>
              <Button type="button" variant="primary" onClick={createSessionSeries}>
                Create Series
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {pendingDeleteOrder ? (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-black/45 p-4" onClick={() => setPendingDeleteOrder(null)}>
          <div className="w-full max-w-md rounded-[24px] border border-border bg-bg-card p-5 shadow-[0_30px_90px_rgba(15,23,42,0.24)]" onClick={(event) => event.stopPropagation()}>
            <div className="space-y-1 border-b border-border pb-4">
              <div className="text-[22px] font-semibold text-fg">Move Order to Recycle Bin</div>
              <div className="text-[13px] text-fg-subtle">Order <span className="font-semibold text-fg">{pendingDeleteOrder.order_number}</span> will be removed from active orders and moved into Recycle Bin.</div>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setPendingDeleteOrder(null)}>
                Cancel
              </Button>
              <Button type="button" variant="primary" className="bg-rose-600 hover:bg-rose-700" onClick={() => { void deletePersistedOrder(pendingDeleteOrder); }}>
                Move to Recycle Bin
              </Button>
            </div>
          </div>
        </div>
      ) : null}

    </PageShell>
  );
}
