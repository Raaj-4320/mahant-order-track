"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  LayoutList,
  Search,
  X,
} from "lucide-react";
import {
  type Dispatch,
  type MouseEvent,
  type ReactNode,
  type SetStateAction,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MainLoadingCircle } from "@/components/ui/MainLoadingCircle";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import {
  getAllocatedLineAmount,
  getAllocatedLinePcs,
  getLineAllocationSlices,
  getLineAmount,
  getLineCtns,
  getLineDetailsText,
  getLineTotalPcs,
  getOrderSeriesLabel,
  textValue,
} from "@/lib/order-utils";
import {
  calculateOrderGrandTotal,
  calculateOrderPaidAmount,
  calculateOrderPaymentSummary,
  calculatePaymentGroupTotal,
} from "@/lib/payment-domain";
import { loadRecords } from "./localApi";
import {
  type PrototypeCustomer,
  type PrototypeOrder,
  type PrototypeOrderPaymentGroup,
  type PrototypePaymentAgent,
  type PrototypePaymentAgentPayment,
  type PrototypeProduct,
} from "./liveData";

type DashboardTab = "loading-list" | "analytics" | "calendar";
type LoadingStatus = "fully_loaded" | "partially_loaded" | "not_loaded";
type DatePreset = "all_time" | "today" | "this_week" | "last_7_days" | "this_month" | "last_30_days" | "custom";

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
  lineId: string;
  sourceLineId: string;
  orderNumber: string;
  orderDate: string;
  imageUrl: string;
  marka: string;
  details: string;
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

type DashboardFilters = {
  datePreset: DatePreset;
  dateFrom: string;
  dateTo: string;
  orderSeries: string;
  customer: string;
  product: string;
  paymentAgent: string;
  orderStatus: string;
  loadingStatus: "all" | LoadingStatus;
};

type ProductOption = {
  value: string;
  label: string;
};

type FlattenedAllocationRow = {
  orderId: string;
  orderNumber: string;
  orderDate: string;
  orderStatus: string;
  orderSeries: string;
  lineId: string;
  loadingId: string;
  loadingDate: string;
  loadingDateLabel: string;
  isRemaining: boolean;
  note: string;
  customerName: string;
  customerId: string;
  productRef: string;
  productTitle: string;
  productDetails: string;
  imageUrl: string;
  paymentAgentIds: string[];
  paymentAgentNames: string[];
  ctns: number;
  pcs: number;
  amount: number;
};

type OrderSummary = {
  order: PrototypeOrder;
  orderId: string;
  orderNumber: string;
  orderDate: string;
  orderStatus: string;
  orderStatusLabel: string;
  series: string;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  totalCtns: number;
  totalPcs: number;
  loadedCtns: number;
  unallocatedCtns: number;
  customerKeys: string[];
  customerNames: string[];
  productRefs: string[];
  paymentAgentIds: string[];
  paymentAgentNames: string[];
  loadingStatus: LoadingStatus;
  firstImageUrl: string;
};

type AgentMetric = {
  agentId: string;
  agentName: string;
  ordersCount: number;
  totalOrderValue: number;
  totalAdvance: number;
  totalCreditUsed: number;
  availableCredit: number;
  duePending: number;
  utilizationPercent: number;
};

type ChartDatum = {
  key: string;
  label: string;
  value: number;
  secondaryValue?: number;
};

type SeriesInsight = {
  key: string;
  label: string;
  orderValue: number;
  orderCount: number;
  ctns: number;
  averageOrderValue: number;
  paidPercentage: number;
};

type CustomerConcentrationDatum = {
  key: string;
  label: string;
  value: number;
  cumulativePercent: number;
};

type ExposureDatum = {
  key: string;
  label: string;
  availableCredit: number;
  duePending: number;
  bubbleSize: number;
  ordersCount: number;
  advancePayments: number;
  creditUsed: number;
  risk: "Healthy" | "Monitor" | "High Exposure";
};

type ProductDemandDatum = {
  key: string;
  label: string;
  subtitle: string;
  ctns: number;
  value: number;
  orderCount: number;
};

type WeeklyPerformanceDatum = {
  key: string;
  label: string;
  value: number;
  orderCount: number;
  ctns: number;
  paid: number;
  due: number;
};

type CalendarDaySummary = {
  dateKey: string;
  dateLabel: string;
  ordersCount: number;
  linesCount: number;
  totalCtns: number;
  totalPcs: number;
  totalValue: number;
  rows: FlattenedAllocationRow[];
};

const DASHBOARD_UPPERCASE_LABEL = "text-[12.5px] font-semibold uppercase tracking-[0.04em] text-fg-subtle";
const DASHBOARD_DIVIDER_CELL = "border-l border-border px-2";
const DASHBOARD_METRIC_VALUE = "text-[16px] font-semibold tabular-nums leading-none text-fg";
const DASHBOARD_SWITCH_BUTTON =
  "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border bg-bg-card text-fg-subtle transition-colors hover:bg-bg-subtle hover:text-fg";

const summaryGridLayout = {
  template:
    "42px minmax(138px,0.9fr) minmax(180px,1.1fr) minmax(190px,1.1fr) 90px 90px 130px minmax(170px,1fr) 84px minmax(170px,1fr) 128px",
  minWidth: "1380px",
};

const loadingStatusOptions = [
  { value: "all", label: "All loading" },
  { value: "fully_loaded", label: "Fully loaded" },
  { value: "partially_loaded", label: "Partially loaded" },
  { value: "not_loaded", label: "Not loaded" },
] as const;

const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const todayKey = new Date().toISOString().slice(0, 10);
const datePresetOptions: Array<{ value: DatePreset; label: string }> = [
  { value: "all_time", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "this_week", label: "This Week" },
  { value: "last_7_days", label: "Last 7 Days" },
  { value: "this_month", label: "This Month" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "custom", label: "Custom Range" },
];

const getOptimizedPrototypeImageUrl = (rawUrl?: unknown, size = 160) => {
  const url = textValue(rawUrl);
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/[^/]*(?:c_|w_|h_|q_|f_)/.test(url)) return url;
  return url.replace("/upload/", `/upload/c_fill,w_${size},h_${size},q_auto:eco,f_auto/`);
};

const formatAmount = (value: number) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const formatWhole = (value: number) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const formatMonthLabel = (value: string) => {
  if (!value) return "-";
  const parsed = new Date(`${value}-01T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
};

const formatDateLabel = (value?: string) => {
  const normalized = textValue(value).trim();
  if (!normalized) return "Not Set";
  const parsed = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return normalized;
  return parsed.toLocaleDateString("en-GB");
};

const formatReadableDate = (value?: string) => {
  const normalized = textValue(value).trim();
  if (!normalized) return "";
  const parsed = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return normalized;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

const formatShortDate = (value?: string) => {
  const normalized = textValue(value).trim();
  if (!normalized) return "";
  const parsed = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return normalized;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

const toDateKey = (date: Date) => {
  const offset = date.getTimezoneOffset();
  const normalized = new Date(date.getTime() - offset * 60000);
  return normalized.toISOString().slice(0, 10);
};

const startOfWeek = (date: Date) => {
  const next = new Date(date);
  const day = (next.getDay() + 6) % 7;
  next.setHours(0, 0, 0, 0);
  next.setDate(next.getDate() - day);
  return next;
};

const endOfWeek = (date: Date) => {
  const next = startOfWeek(date);
  next.setDate(next.getDate() + 6);
  return next;
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const monthStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);

const monthEnd = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);

const getPresetRange = (preset: DatePreset, maxOrderDate: string) => {
  const today = new Date();
  const latestDataDate = textValue(maxOrderDate).trim() ? new Date(`${maxOrderDate}T00:00:00`) : today;
  const anchor = Number.isNaN(latestDataDate.getTime()) ? today : latestDataDate;
  if (preset === "all_time") return { dateFrom: "", dateTo: "" };
  if (preset === "today") {
    const key = toDateKey(today);
    return { dateFrom: key, dateTo: key };
  }
  if (preset === "this_week") {
    return { dateFrom: toDateKey(startOfWeek(today)), dateTo: toDateKey(endOfWeek(today)) };
  }
  if (preset === "last_7_days") {
    return { dateFrom: toDateKey(addDays(anchor, -6)), dateTo: toDateKey(anchor) };
  }
  if (preset === "this_month") {
    return { dateFrom: toDateKey(monthStart(today)), dateTo: toDateKey(monthEnd(today)) };
  }
  if (preset === "last_30_days") {
    return { dateFrom: toDateKey(addDays(anchor, -29)), dateTo: toDateKey(anchor) };
  }
  return { dateFrom: "", dateTo: "" };
};

const describeDateRange = (filters: Pick<DashboardFilters, "datePreset" | "dateFrom" | "dateTo">, fallbackRange: { min: string; max: string }) => {
  const { dateFrom, dateTo } = filters;
  if (!dateFrom && !dateTo) return fallbackRange.min && fallbackRange.max ? `Showing: ${formatReadableDate(fallbackRange.min)} - ${formatReadableDate(fallbackRange.max)}` : "Showing: All Time";
  if (dateFrom && dateTo) return `Showing: ${formatReadableDate(dateFrom)} - ${formatReadableDate(dateTo)}`;
  if (dateFrom) return `Showing from ${formatReadableDate(dateFrom)}`;
  return `Showing until ${formatReadableDate(dateTo)}`;
};

const formatWeekRangeLabel = (dateKey: string) => {
  const start = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(start.getTime())) return dateKey;
  const end = endOfWeek(start);
  return `${formatShortDate(toDateKey(start))}-${formatShortDate(toDateKey(end))}`;
};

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

const normalizeStatusLabel = (value: unknown) => {
  const status = textValue(value).trim();
  if (!status) return "Unknown";
  return status
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (match) => match.toUpperCase());
};

const parseNumber = (value: unknown) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
};

const getProductDisplayTitle = (product: Pick<PrototypeProduct, "marka"> | null | undefined) =>
  textValue(product?.marka).trim() || "Unnamed Product";

const getProductDetailsLabel = (
  source: Pick<PrototypeProduct, "detail1" | "detail2" | "detail3"> | null | undefined,
) =>
  [source?.detail1, source?.detail2, source?.detail3].map((item) => textValue(item).trim()).filter(Boolean).join(" / ")
  || "No detail notes";

const getProductImageUrl = (
  source:
    | Pick<PrototypeProduct, "product_photo_url" | "dimension_photo_url">
    | { product_photo_url?: unknown; dimension_photo_url?: unknown }
    | null
    | undefined,
) => textValue(source?.product_photo_url || source?.dimension_photo_url).trim();

const getFirstImage = (order: PrototypeOrder) => {
  const line = (order.order_products_json || []).find((entry) => entry.product_photo_url || entry.dimension_photo_url);
  return textValue(line?.product_photo_url || line?.dimension_photo_url);
};

const parseJsonArray = (value: string) => {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getOrderPaymentGroups = (order: Partial<Pick<PrototypeOrder, "payment_agent_payment_groups_json">>): PrototypeOrderPaymentGroup[] => {
  const groups = order.payment_agent_payment_groups_json as unknown;
  const parsedGroups = Array.isArray(groups)
    ? groups
    : typeof groups === "string" && groups.trim()
      ? parseJsonArray(groups)
      : [];
  if (!Array.isArray(parsedGroups)) return [];
  return parsedGroups.map((group) => {
    const source = group as { payment_group_id?: string; payment_agent_id?: string; payment_events?: unknown; events?: unknown };
    const rawEvents = source.payment_events ?? source.events ?? [];
    const paymentEvents = Array.isArray(rawEvents)
      ? rawEvents
      : typeof rawEvents === "string" && rawEvents.trim()
        ? parseJsonArray(rawEvents)
        : [];
    return {
      ...source,
      schema_version: 1,
      payment_group_id: textValue(source.payment_group_id),
      payment_agent_id: textValue(source.payment_agent_id),
      payment_events: Array.isArray(paymentEvents) ? paymentEvents : [],
    };
  });
};

const getPaymentAgentNames = (
  order: PrototypeOrder,
  agentNameMap: Map<string, string>,
) => {
  const names = getOrderPaymentGroups(order)
    .map((entry) => {
      const agentId = textValue(entry.payment_agent_id).trim();
      return agentNameMap.get(agentId) || agentId;
    })
    .filter(Boolean);
  return Array.from(new Set(names));
};

const getOrderCustomerNames = (order: PrototypeOrder, customerNameMap: Map<string, string>) =>
  Array.from(
    new Set(
      (order.order_products_json || [])
        .map((line) => textValue(line.customer_name).trim() || customerNameMap.get(textValue(line.customer_id).trim()) || "")
        .filter(Boolean),
    ),
  );

const getLineCustomerName = (
  line: { customer_name?: unknown; customer_id?: unknown },
  customerNameMap: Map<string, string>,
) => textValue(line.customer_name).trim() || customerNameMap.get(textValue(line.customer_id).trim()) || "Not Set";

const getLineProductIdentity = (
  line: {
    product_ref?: unknown;
    marka?: unknown;
    detail1?: unknown;
    detail2?: unknown;
    detail3?: unknown;
    product_photo_url?: unknown;
    dimension_photo_url?: unknown;
  },
  productMap: Map<string, PrototypeProduct>,
) => {
  const productRef = textValue(line.product_ref).trim();
  const product = productMap.get(productRef);
  return {
    productRef,
    productTitle: textValue(line.marka).trim() || getProductDisplayTitle(product),
    productDetails:
      [line.detail1, line.detail2, line.detail3].map((entry) => textValue(entry).trim()).filter(Boolean).join(" / ")
      || getProductDetailsLabel(product),
    imageUrl: textValue(line.product_photo_url || line.dimension_photo_url).trim() || getProductImageUrl(product),
  };
};

const getOrderGrandTotal = (order: PrototypeOrder) => calculateOrderGrandTotal(order);
const getOrderPaidAmount = (order: PrototypeOrder) => calculateOrderPaidAmount(getOrderPaymentGroups(order));
const getOrderDueAmount = (order: PrototypeOrder) => calculateOrderPaymentSummary(order).dueAmount;

const getOrderTotalCtns = (order: PrototypeOrder) => {
  const explicit = parseNumber(order.total_ctns);
  if (explicit > 0 || textValue(order.total_ctns).trim()) return explicit;
  return (order.order_products_json || []).reduce((sum, line) => sum + getLineCtns(line), 0);
};

const getOrderTotalPcs = (order: PrototypeOrder) => {
  const explicit = parseNumber(order.total_pcs);
  if (explicit > 0 || textValue(order.total_pcs).trim()) return explicit;
  return (order.order_products_json || []).reduce((sum, line) => sum + getLineTotalPcs(line), 0);
};

const getOrderLoadingStatus = (order: PrototypeOrder) => {
  const totals = (order.order_products_json || []).reduce(
    (sum, line, index) => {
      const slices = getLineAllocationSlices(line, index);
      return {
        total: sum.total + getLineCtns(line),
        allocated: sum.allocated + slices.filter((slice) => !slice.isRemaining).reduce((value, slice) => value + slice.ctns, 0),
        remaining: sum.remaining + slices.filter((slice) => slice.isRemaining).reduce((value, slice) => value + slice.ctns, 0),
      };
    },
    { total: 0, allocated: 0, remaining: 0 },
  );
  if (totals.allocated <= 0) return "not_loaded" as const;
  if (totals.remaining <= 0 && totals.allocated >= totals.total) return "fully_loaded" as const;
  return "partially_loaded" as const;
};

const cycleIndex = (
  setter: Dispatch<SetStateAction<Record<string, number>>>,
  key: string,
  total: number,
  delta: number,
) => {
  if (total <= 1) return;
  setter((prev) => {
    const nextIndex = ((prev[key] ?? 0) + delta + total) % total;
    return { ...prev, [key]: nextIndex };
  });
};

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
      <div
        className={cn(
          "inline-flex max-w-full items-center gap-1 rounded-full border border-transparent",
          className,
        )}
        style={{ width }}
      >
        {safeItems.length > 1 ? (
          <button
            type="button"
            className={DASHBOARD_SWITCH_BUTTON}
            onClick={(event) => handleClick(event, onPrevious)}
            aria-label="Show previous item"
          >
            <ChevronLeft size={12} />
          </button>
        ) : null}
        <div className="min-w-0 truncate px-1" title={safeItems.join(", ")}>
          {renderItem ? renderItem(currentItem) : currentItem}
        </div>
        {safeItems.length > 1 ? (
          <button
            type="button"
            className={DASHBOARD_SWITCH_BUTTON}
            onClick={(event) => handleClick(event, onNext)}
            aria-label="Show next item"
          >
            <ChevronRight size={12} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

function buildDashboardGroups(
  orders: PrototypeOrder[],
  query: string,
  customerNameMap: Map<string, string>,
  productMap: Map<string, PrototypeProduct>,
  agentNameMap: Map<string, string>,
): DashboardLoadingGroupUI[] {
  const normalizedQuery = query.trim().toLowerCase();
  const groups = new Map<string, DashboardLoadingGroupUI>();

  orders.forEach((order) => {
    const lines = order.order_products_json || [];
    lines.forEach((line, index) => {
      const lineId = textValue(line.line_id) || `${order.order_id}-line-${index}`;
      const customerName = getLineCustomerName(line, customerNameMap);
      const product = getLineProductIdentity(line, productMap);
      const paymentAgentNames = getPaymentAgentNames(order, agentNameMap);
      getLineAllocationSlices(line, index).forEach((slice) => {
        const loadingDate = slice.loading_date || "Not Set";
        const searchable = [
          loadingDate,
          order.order_number,
          textValue(order.wechat_id),
          paymentAgentNames.join(", "),
          product.productTitle,
          product.productDetails,
          customerName,
          slice.note,
        ]
          .join(" ")
          .toLowerCase();

        if (normalizedQuery && !searchable.includes(normalizedQuery)) return;

        const group: DashboardLoadingGroupUI = groups.get(loadingDate) || {
          key: loadingDate,
          loadingDateLabel: loadingDate === "Not Set" ? "Not Set" : formatDateLabel(loadingDate),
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

        const allocatedAmount = getAllocatedLineAmount(line, slice.ctns);
        const allocatedPcs = getAllocatedLinePcs(line, slice.ctns);
        group.orderNumbers.push(order.order_number);
        group.orderLinks.push({ orderId: order.order_id, orderNumber: order.order_number });
        group.customerNames.push(customerName);
        group.paymentAgents.push(...paymentAgentNames);
        group.totalCtns += slice.ctns;
        group.orders.push({
          groupKey: loadingDate,
          orderId: order.order_id,
          lineId: `${lineId}-${slice.loading_id}`,
          sourceLineId: lineId,
          orderNumber: order.order_number,
          orderDate: textValue(order.order_date).trim(),
          imageUrl: product.imageUrl || getFirstImage(order),
          marka: product.productTitle,
          details: product.productDetails,
          customer: customerName,
          paymentAgent: paymentAgentNames.join(", ") || "Not Paid",
          totalCtns: slice.ctns,
          amountLabel: formatAmount(allocatedAmount),
        });
        group.pdfRows.push({
          orderId: order.order_id,
          lineId: `${lineId}-${slice.loading_id}`,
          orderNumber: order.order_number,
          imageUrl: product.imageUrl,
          marka: product.productTitle,
          ctns: slice.ctns,
          pcsPerCtn: Number(line.pcs_per_ctn || 0),
          totalPcs: allocatedPcs,
          customer: customerName,
          customerRate: "",
        });
        groups.set(loadingDate, group);
      });
    });
  });

  return Array.from(groups.values())
    .map((group) => ({
      ...group,
      orderNumbers: Array.from(new Set(group.orderNumbers)),
      orderLinks: Array.from(new Map(group.orderLinks.map((entry) => [entry.orderId, entry])).values()),
      customerNames: Array.from(new Set(group.customerNames.filter((value) => value && value !== "-"))),
      paymentAgents: Array.from(new Set(group.paymentAgents.filter(Boolean))),
      productsCount: new Set(group.orders.map((row) => row.sourceLineId)).size,
      ordersCount: new Set(group.orders.map((row) => row.orderId)).size,
      totalAmountLabel: formatAmount(
        group.orders.reduce((sum, orderRow) => sum + Number(orderRow.amountLabel.replace(/,/g, "")), 0),
      ),
    }))
    .sort((left, right) => {
      if (left.key === "Not Set") return 1;
      if (right.key === "Not Set") return -1;
      return right.key.localeCompare(left.key);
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
                  {includeCustomerRate ? (
                    <th className="border-b border-border px-3 py-2.5 text-left">Customer Rate</th>
                  ) : null}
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
                            setDraftRows((prev) =>
                              prev.map((entry, entryIndex) =>
                                entryIndex === index ? { ...entry, customerRate: event.target.value } : entry,
                              ),
                            )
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

function DashboardTabButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors",
        active
          ? "border-[var(--brand)] bg-[var(--brand)]/8 text-[var(--brand)]"
          : "border-border bg-bg-card text-fg-subtle hover:bg-bg-subtle hover:text-fg",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function KpiCard({
  label,
  value,
  accent = "slate",
}: {
  label: string;
  value: string;
  accent?: "slate" | "blue" | "green" | "amber" | "rose";
}) {
  const accentClass =
    accent === "green"
      ? "border-emerald-100 bg-emerald-50/60"
      : accent === "blue"
      ? "border-sky-100 bg-sky-50/60"
      : accent === "amber"
      ? "border-amber-100 bg-amber-50/60"
      : accent === "rose"
      ? "border-rose-100 bg-rose-50/60"
      : "border-border bg-bg-card";

  return (
    <div className={cn("rounded-[22px] border p-4 shadow-[0_1px_0_rgba(15,23,42,0.02)]", accentClass)}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-subtle">{label}</div>
      <div className="mt-3 text-[28px] font-semibold leading-none tabular-nums text-fg">{value}</div>
    </div>
  );
}

function AnalyticsCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card min-w-0 overflow-hidden p-4">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="text-[18px] font-semibold text-fg">{title}</div>
          {subtitle ? <div className="mt-1 text-[12px] text-fg-subtle">{subtitle}</div> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function RankedBars({
  data,
  colorClass,
  valueFormatter,
  onSelect,
  activeKey,
}: {
  data: ChartDatum[];
  colorClass: string;
  valueFormatter: (value: number) => string;
  onSelect?: (key: string) => void;
  activeKey?: string;
}) {
  const maxValue = Math.max(...data.map((item) => item.value), 0);
  return (
    <div className="space-y-3">
      {data.length > 0 ? (
        data.map((item, index) => {
          const width = maxValue > 0 ? `${(item.value / maxValue) * 100}%` : "0%";
          const active = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelect?.(item.key)}
              className={cn(
                "w-full text-left",
                onSelect ? "cursor-pointer rounded-xl p-1 transition-colors hover:bg-bg-subtle/70" : "cursor-default",
                active ? "bg-bg-subtle/80" : "",
              )}
            >
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <div className="min-w-0 truncate font-medium text-fg">
                  {index + 1}. {item.label}
                </div>
                <div className="shrink-0 font-semibold tabular-nums text-fg">{valueFormatter(item.value)}</div>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-bg-subtle">
                <div className={cn("h-full rounded-full", colorClass)} style={{ width }} />
              </div>
            </button>
          );
        })
      ) : (
        <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-[13px] text-fg-subtle">
          No data in the current filter range.
        </div>
      )}
    </div>
  );
}

function LineAreaChart({
  data,
  valueFormatter,
}: {
  data: ChartDatum[];
  valueFormatter: (value: number) => string;
}) {
  if (!data.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-[13px] text-fg-subtle">
        No data in the current filter range.
      </div>
    );
  }
  const width = 640;
  const height = 220;
  const paddingX = 18;
  const paddingTop = 20;
  const paddingBottom = 28;
  const innerWidth = width - paddingX * 2;
  const innerHeight = height - paddingTop - paddingBottom;
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const points = data.map((item, index) => {
    const x = paddingX + (data.length === 1 ? innerWidth / 2 : (index / (data.length - 1)) * innerWidth);
    const y = paddingTop + innerHeight - (item.value / maxValue) * innerHeight;
    return `${x},${y}`;
  });
  const areaPath = `${points.length ? `M ${points[0]}` : ""} ${points
    .slice(1)
    .map((point) => `L ${point}`)
    .join(" ")} L ${paddingX + innerWidth},${paddingTop + innerHeight} L ${paddingX},${paddingTop + innerHeight} Z`;

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[220px] w-full">
        <defs>
          <linearGradient id="dashboard-line-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(37,99,235,0.22)" />
            <stop offset="100%" stopColor="rgba(37,99,235,0.02)" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((step) => (
          <line
            key={step}
            x1={paddingX}
            y1={paddingTop + innerHeight - innerHeight * step}
            x2={paddingX + innerWidth}
            y2={paddingTop + innerHeight - innerHeight * step}
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="1"
          />
        ))}
        <path d={areaPath} fill="url(#dashboard-line-fill)" />
        <polyline fill="none" stroke="#2563eb" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={points.join(" ")} />
        {data.map((item, index) => {
          const [x, y] = points[index].split(",").map(Number);
          return (
            <g key={item.key}>
              <circle cx={x} cy={y} r="4.5" fill="#fff" stroke="#2563eb" strokeWidth="2" />
              <title>{`${item.label}: ${valueFormatter(item.value)}`}</title>
            </g>
          );
        })}
      </svg>
      <div className="grid grid-cols-2 gap-2 text-[12px] text-fg-subtle sm:grid-cols-4 xl:grid-cols-6">
        {data.map((item) => (
          <div key={item.key} className="rounded-xl border border-border bg-bg-subtle/40 px-3 py-2">
            <div className="truncate">{item.label}</div>
            <div className="mt-1 font-semibold tabular-nums text-fg">{valueFormatter(item.value)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DonutChart({
  data,
  valueFormatter,
  onSelect,
  activeKey,
}: {
  data: Array<ChartDatum & { color: string }>;
  valueFormatter: (value: number) => string;
  onSelect?: (key: string) => void;
  activeKey?: string;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-center">
      <div className="relative mx-auto h-[170px] w-[170px] shrink-0">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="18" />
          {data.map((item) => {
            const portion = total > 0 ? item.value / total : 0;
            const strokeDasharray = `${portion * circumference} ${circumference}`;
            const strokeDashoffset = -cumulative * circumference;
            cumulative += portion;
            return (
              <circle
                key={item.key}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth="18"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Total</div>
          <div className="mt-1 text-[22px] font-semibold tabular-nums text-fg">{valueFormatter(total)}</div>
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        {data.map((item) => {
          const active = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelect?.(item.key)}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                onSelect ? "hover:bg-bg-subtle/70" : "",
                active ? "border-fg bg-bg-subtle/80" : "border-border bg-bg-card",
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="truncate text-[13px] font-medium text-fg">{item.label}</span>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[13px] font-semibold tabular-nums text-fg">{valueFormatter(item.value)}</div>
                <div className="text-[11px] text-fg-subtle">{total > 0 ? `${((item.value / total) * 100).toFixed(1)}%` : "0%"}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WeeklyBusinessChart({
  data,
}: {
  data: WeeklyPerformanceDatum[];
}) {
  if (!data.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-[13px] text-fg-subtle">
        No weekly business data in the current filter range.
      </div>
    );
  }
  const width = 760;
  const height = 280;
  const paddingLeft = 24;
  const paddingRight = 18;
  const paddingTop = 18;
  const paddingBottom = 42;
  const innerWidth = width - paddingLeft - paddingRight;
  const innerHeight = height - paddingTop - paddingBottom;
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const maxOrders = Math.max(...data.map((item) => item.orderCount), 1);
  const barWidth = innerWidth / Math.max(data.length, 1) - 10;
  const linePoints = data.map((item, index) => {
    const x = paddingLeft + index * (innerWidth / Math.max(data.length, 1)) + Math.max(barWidth, 10) / 2 + 5;
    const y = paddingTop + innerHeight - (item.orderCount / maxOrders) * innerHeight;
    return `${x},${y}`;
  });
  const strongestWeek = data.reduce((best, item) => (item.value > best.value ? item : best), data[0]);
  const weakestWeek = data.reduce((best, item) => (item.value < best.value ? item : best), data[0]);
  const latestWeek = data[data.length - 1];
  const previousWeek = data[data.length - 2];
  const delta = previousWeek ? latestWeek.value - previousWeek.value : 0;
  const deltaLabel = previousWeek
    ? `${delta >= 0 ? "+" : ""}${formatAmount(delta)} vs previous week`
    : "First available week in range";

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-[18px] border border-border bg-bg-subtle/35 px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Latest Week Change</div>
          <div className="mt-2 text-[18px] font-semibold tabular-nums text-fg">{deltaLabel}</div>
        </div>
        <div className="rounded-[18px] border border-border bg-bg-subtle/35 px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Strongest Week</div>
          <div className="mt-2 text-[18px] font-semibold tabular-nums text-fg">
            {strongestWeek.label} · {formatAmount(strongestWeek.value)}
          </div>
        </div>
        <div className="rounded-[18px] border border-border bg-bg-subtle/35 px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Weakest Week</div>
          <div className="mt-2 text-[18px] font-semibold tabular-nums text-fg">
            {weakestWeek.label} · {formatAmount(weakestWeek.value)}
          </div>
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[280px] w-full">
        {[0.25, 0.5, 0.75, 1].map((step) => (
          <line
            key={step}
            x1={paddingLeft}
            y1={paddingTop + innerHeight - innerHeight * step}
            x2={paddingLeft + innerWidth}
            y2={paddingTop + innerHeight - innerHeight * step}
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="1"
          />
        ))}
        {data.map((item, index) => {
          const slotX = paddingLeft + index * (innerWidth / Math.max(data.length, 1));
          const x = slotX + 5;
          const heightValue = (item.value / maxValue) * innerHeight;
          const y = paddingTop + innerHeight - heightValue;
          return (
            <g key={item.key}>
              <rect x={x} y={y} width={Math.max(barWidth, 10)} height={Math.max(heightValue, 2)} rx="8" fill="#2563eb" opacity="0.9" />
              <title>{`${item.label}
Order value: ${formatAmount(item.value)}
Order count: ${formatWhole(item.orderCount)}
CTNs: ${formatWhole(item.ctns)}
Paid: ${formatAmount(item.paid)}
Due: ${formatAmount(item.due)}`}</title>
            </g>
          );
        })}
        <polyline fill="none" stroke="#0f766e" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={linePoints.join(" ")} />
        {data.map((item, index) => {
          const [x, y] = linePoints[index].split(",").map(Number);
          return <circle key={item.key} cx={x} cy={y} r="4" fill="#fff" stroke="#0f766e" strokeWidth="2" />;
        })}
        {data.map((item, index) => {
          const slotX = paddingLeft + index * (innerWidth / Math.max(data.length, 1));
          const x = slotX + Math.max(barWidth, 10) / 2 + 5;
          return (
            <text key={item.key} x={x} y={height - 16} textAnchor="middle" className="fill-[color:var(--fg-subtle)] text-[10px]">
              {item.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function DailyActivityChart({
  data,
}: {
  data: ChartDatum[];
}) {
  if (!data.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-[13px] text-fg-subtle">
        No daily activity in the current filter range.
      </div>
    );
  }
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const topKey = data.reduce((best, item) => (item.value > best.value ? item : best), data[0]).key;
  return (
    <div className="space-y-3">
      <div className="flex h-[240px] items-end gap-2 rounded-[20px] border border-border bg-bg-subtle/25 px-3 py-4">
        {data.map((item) => {
          const height = `${(item.value / maxValue) * 100}%`;
          const isTop = item.key === topKey;
          return (
            <div key={item.key} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <div className="text-[10px] font-semibold tabular-nums text-fg-subtle">{formatWhole(item.value)}</div>
              <div
                className={cn("w-full rounded-t-[10px]", isTop ? "bg-[var(--brand)]" : "bg-slate-300")}
                style={{ height: `max(${height}, 8px)` }}
                title={`${item.label}: ${formatWhole(item.value)} orders`}
              />
              <div className={cn("text-[10px]", isTop ? "font-semibold text-fg" : "text-fg-subtle")}>{item.label}</div>
            </div>
          );
        })}
      </div>
      <div className="text-[12px] text-fg-subtle">
        Highest-volume day: <span className="font-semibold text-fg">{data.find((item) => item.key === topKey)?.label}</span>
      </div>
    </div>
  );
}

function SeriesPerformanceMatrix({
  rows,
  activeKey,
  onSelect,
}: {
  rows: SeriesInsight[];
  activeKey?: string;
  onSelect: (key: string) => void;
}) {
  return rows.length ? (
    <div className="overflow-hidden rounded-[18px] border border-border">
      <table className="w-full table-fixed text-[13px]">
        <thead className="bg-bg-subtle/60 text-[11px] uppercase tracking-[0.16em] text-fg-subtle">
          <tr>
            <th className="px-3 py-2 text-left">Series</th>
            <th className="px-3 py-2 text-right">Value</th>
            <th className="px-3 py-2 text-right">Orders</th>
            <th className="px-3 py-2 text-right">CTNs</th>
            <th className="px-3 py-2 text-right">Avg Order</th>
            <th className="px-3 py-2 text-right">Paid %</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              onClick={() => onSelect(row.key)}
              className={cn(
                "cursor-pointer border-t border-border/70 transition-colors hover:bg-bg-subtle/70",
                activeKey === row.key ? "bg-bg-subtle/80" : "",
              )}
              title={`Series ${row.label}: ${formatWhole(row.orderCount)} orders, ${formatWhole(row.ctns)} CTNs`}
            >
              <td className="px-3 py-2.5 font-medium text-fg">{row.label}</td>
              <td className="px-3 py-2.5 text-right font-medium tabular-nums text-fg">{formatAmount(row.orderValue)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums text-fg">{formatWhole(row.orderCount)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums text-fg">{formatWhole(row.ctns)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums text-fg">{formatAmount(row.averageOrderValue)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums text-fg">{row.paidPercentage.toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-[13px] text-fg-subtle">
      No order-series data in the current filter range.
    </div>
  );
}

function ParetoChart({
  data,
  topCustomer,
  topFiveShare,
  activeCustomers,
  onSelect,
  activeKey,
}: {
  data: CustomerConcentrationDatum[];
  topCustomer: string;
  topFiveShare: number;
  activeCustomers: number;
  onSelect: (key: string) => void;
  activeKey?: string;
}) {
  if (!data.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-[13px] text-fg-subtle">
        No customer concentration data in the current filter range.
      </div>
    );
  }
  const width = 760;
  const height = 300;
  const paddingLeft = 28;
  const paddingRight = 20;
  const paddingTop = 18;
  const paddingBottom = 42;
  const innerWidth = width - paddingLeft - paddingRight;
  const innerHeight = height - paddingTop - paddingBottom;
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const barWidth = innerWidth / Math.max(data.length, 1) - 10;
  const linePoints = data.map((item, index) => {
    const x = paddingLeft + index * (innerWidth / Math.max(data.length, 1)) + Math.max(barWidth, 12) / 2 + 5;
    const y = paddingTop + innerHeight - (item.cumulativePercent / 100) * innerHeight;
    return `${x},${y}`;
  });
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-[18px] border border-border bg-bg-subtle/35 px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Top Customer</div>
          <div className="mt-2 text-[17px] font-semibold text-fg">{topCustomer}</div>
        </div>
        <div className="rounded-[18px] border border-border bg-bg-subtle/35 px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Top 5 Share</div>
          <div className="mt-2 text-[17px] font-semibold tabular-nums text-fg">{topFiveShare.toFixed(1)}%</div>
        </div>
        <div className="rounded-[18px] border border-border bg-bg-subtle/35 px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Active Customers</div>
          <div className="mt-2 text-[17px] font-semibold tabular-nums text-fg">{formatWhole(activeCustomers)}</div>
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[300px] w-full">
        {[0.25, 0.5, 0.75, 1].map((step) => (
          <line
            key={step}
            x1={paddingLeft}
            y1={paddingTop + innerHeight - innerHeight * step}
            x2={paddingLeft + innerWidth}
            y2={paddingTop + innerHeight - innerHeight * step}
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="1"
          />
        ))}
        {data.map((item, index) => {
          const slotX = paddingLeft + index * (innerWidth / Math.max(data.length, 1));
          const x = slotX + 5;
          const barHeight = (item.value / maxValue) * innerHeight;
          const y = paddingTop + innerHeight - barHeight;
          return (
            <g key={item.key}>
              <rect
                x={x}
                y={y}
                width={Math.max(barWidth, 12)}
                height={Math.max(barHeight, 2)}
                rx="8"
                fill={activeKey === item.key ? "#0f766e" : "#2563eb"}
                onClick={() => onSelect(item.key)}
                style={{ cursor: "pointer" }}
              />
              <title>{`${item.label}
Order value: ${formatAmount(item.value)}
Cumulative share: ${item.cumulativePercent.toFixed(1)}%`}</title>
            </g>
          );
        })}
        <polyline fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={linePoints.join(" ")} />
        {data.map((item, index) => {
          const [x, y] = linePoints[index].split(",").map(Number);
          return <circle key={item.key} cx={x} cy={y} r="4" fill="#fff" stroke="#f59e0b" strokeWidth="2" />;
        })}
      </svg>
      {topFiveShare >= 70 ? (
        <div className="rounded-[16px] border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
          Concentration warning: a small customer group is contributing most of the current order value.
        </div>
      ) : null}
    </div>
  );
}

function BubbleMatrix({
  rows,
  xLabel,
  yLabel,
  activeKey,
  onSelect,
  valueFormatter,
  yFormatter,
}: {
  rows: Array<{
    key: string;
    label: string;
    x: number;
    y: number;
    size: number;
    color: string;
    subtitle?: string;
    title: string;
  }>;
  xLabel: string;
  yLabel: string;
  activeKey?: string;
  onSelect?: (key: string) => void;
  valueFormatter: (value: number) => string;
  yFormatter?: (value: number) => string;
}) {
  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-[13px] text-fg-subtle">
        No data in the current filter range.
      </div>
    );
  }
  const width = 760;
  const height = 320;
  const padding = 36;
  const maxX = Math.max(...rows.map((row) => row.x), 1);
  const maxY = Math.max(...rows.map((row) => row.y), 1);
  const maxSize = Math.max(...rows.map((row) => row.size), 1);

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[320px] w-full">
        {[0.25, 0.5, 0.75, 1].map((step) => (
          <g key={step}>
            <line
              x1={padding}
              y1={height - padding - (height - padding * 2) * step}
              x2={width - padding}
              y2={height - padding - (height - padding * 2) * step}
              stroke="rgba(148,163,184,0.18)"
              strokeWidth="1"
            />
            <line
              x1={padding + (width - padding * 2) * step}
              y1={padding}
              x2={padding + (width - padding * 2) * step}
              y2={height - padding}
              stroke="rgba(148,163,184,0.18)"
              strokeWidth="1"
            />
          </g>
        ))}
        {rows.map((row) => {
          const x = padding + (row.x / maxX) * (width - padding * 2);
          const y = height - padding - (row.y / maxY) * (height - padding * 2);
          const r = 8 + (row.size / maxSize) * 24;
          return (
            <g key={row.key}>
              <circle
                cx={x}
                cy={y}
                r={r}
                fill={row.color}
                fillOpacity={activeKey === row.key ? 0.95 : 0.72}
                stroke={activeKey === row.key ? "#0f172a" : "#ffffff"}
                strokeWidth={activeKey === row.key ? 2.4 : 1.2}
                style={{ cursor: onSelect ? "pointer" : "default" }}
                onClick={() => onSelect?.(row.key)}
              />
              <title>{row.title}</title>
            </g>
          );
        })}
        <text x={width / 2} y={height - 8} textAnchor="middle" className="fill-[color:var(--fg-subtle)] text-[11px]">
          {xLabel}
        </text>
        <text x={12} y={height / 2} textAnchor="middle" transform={`rotate(-90 12 ${height / 2})`} className="fill-[color:var(--fg-subtle)] text-[11px]">
          {yLabel}
        </text>
      </svg>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {rows.slice(0, 6).map((row) => (
          <button
            key={row.key}
            type="button"
            onClick={() => onSelect?.(row.key)}
            className={cn(
              "rounded-[16px] border px-3 py-2.5 text-left transition-colors",
              activeKey === row.key ? "border-fg bg-bg-subtle/80" : "border-border bg-bg-card hover:bg-bg-subtle/60",
            )}
          >
            <div className="truncate text-[13px] font-semibold text-fg">{row.label}</div>
            {row.subtitle ? <div className="mt-1 truncate text-[12px] text-fg-subtle">{row.subtitle}</div> : null}
            <div className="mt-2 text-[12px] text-fg">
              {xLabel}: {valueFormatter(row.x)} · {yLabel}: {(yFormatter || valueFormatter)(row.y)}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function WeeklyLoadingVolume({
  data,
}: {
  data: Array<{ key: string; label: string; loaded: number; unallocated: number }>;
}) {
  if (!data.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-[13px] text-fg-subtle">
        No weekly loading data in the current filter range.
      </div>
    );
  }
  const maxValue = Math.max(...data.map((item) => item.loaded + item.unallocated), 1);
  const avgLoaded = data.reduce((sum, item) => sum + item.loaded, 0) / data.length;
  const busiest = data.reduce((best, item) => (item.loaded > best.loaded ? item : best), data[0]);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[18px] border border-border bg-bg-subtle/35 px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Average Weekly Loaded CTNs</div>
          <div className="mt-2 text-[18px] font-semibold tabular-nums text-fg">{formatWhole(avgLoaded)}</div>
        </div>
        <div className="rounded-[18px] border border-border bg-bg-subtle/35 px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Busiest Loading Week</div>
          <div className="mt-2 text-[18px] font-semibold tabular-nums text-fg">{busiest.label} · {formatWhole(busiest.loaded)}</div>
        </div>
      </div>
      <div className="space-y-3">
        {data.map((item) => {
          const total = item.loaded + item.unallocated;
          const width = `${(total / maxValue) * 100}%`;
          const loadedWidth = total > 0 ? `${(item.loaded / total) * 100}%` : "0%";
          return (
            <div key={item.key}>
              <div className="mb-1 flex items-center justify-between gap-3 text-[13px]">
                <div className="font-medium text-fg">{item.label}</div>
                <div className="tabular-nums text-fg">
                  Loaded {formatWhole(item.loaded)} · Unallocated {formatWhole(item.unallocated)}
                </div>
              </div>
              <div className="h-3 rounded-full bg-bg-subtle" style={{ width }}>
                <div className="flex h-full overflow-hidden rounded-full">
                  <div className="bg-sky-500" style={{ width: loadedWidth }} />
                  <div className="bg-amber-400" style={{ width: `calc(100% - ${loadedWidth})` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CompactOrderTable({
  rows,
}: {
  rows: Array<{
    id: string;
    orderNumber: string;
    date: string;
    customer: string;
    series: string;
    amount: number;
    due: number;
  }>;
}) {
  return rows.length ? (
    <div className="overflow-hidden rounded-[18px] border border-border">
      <table className="w-full table-fixed text-[13px]">
        <thead className="bg-bg-subtle/60 text-[11px] uppercase tracking-[0.16em] text-fg-subtle">
          <tr>
            <th className="px-3 py-2 text-left">Order</th>
            <th className="px-3 py-2 text-left">Date</th>
            <th className="px-3 py-2 text-left">Customer</th>
            <th className="px-3 py-2 text-left">Series</th>
            <th className="px-3 py-2 text-right">Amount</th>
            <th className="px-3 py-2 text-right">Due</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-border/70">
              <td className="px-3 py-2.5 font-medium text-fg">{row.orderNumber}</td>
              <td className="px-3 py-2.5 text-fg">{formatDateLabel(row.date)}</td>
              <td className="truncate px-3 py-2.5 text-fg">{row.customer}</td>
              <td className="truncate px-3 py-2.5 text-fg">{row.series}</td>
              <td className="px-3 py-2.5 text-right font-medium tabular-nums text-fg">{formatAmount(row.amount)}</td>
              <td className="px-3 py-2.5 text-right font-medium tabular-nums text-fg">{formatAmount(row.due)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-[13px] text-fg-subtle">
      No orders in the current filter range.
    </div>
  );
}

function DayDetailModal({
  day,
  search,
  onSearchChange,
  onClose,
}: {
  day: CalendarDaySummary | null;
  search: string;
  onSearchChange: (value: string) => void;
  onClose: () => void;
}) {
  const deferredSearch = useDeferredValue(search);
  const rows = useMemo(() => {
    if (!day) return [];
    const normalized = deferredSearch.trim().toLowerCase();
    return day.rows.filter((row) => {
      if (!normalized) return true;
      return [
        row.orderNumber,
        row.customerName,
        row.productTitle,
        row.productDetails,
        row.paymentAgentNames.join(" "),
        row.note,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [day, deferredSearch]);

  if (!day) return null;

  return (
    <div className="fixed inset-0 z-[90] bg-black/45 p-4" onClick={onClose}>
      <div
        className="mx-auto flex h-full max-h-[860px] w-full max-w-[1120px] flex-col overflow-hidden rounded-[28px] border border-border bg-bg-card shadow-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <div className="text-[24px] font-semibold text-fg">{day.dateLabel}</div>
            <div className="mt-1 text-[13px] text-fg-subtle">
              {day.ordersCount} orders, {day.linesCount} lines, {formatWhole(day.totalCtns)} CTNs, {formatWhole(day.totalPcs)} PCS, {formatAmount(day.totalValue)}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-fg-subtle transition-colors hover:bg-bg-subtle hover:text-fg"
            aria-label="Close calendar detail"
          >
            <X size={18} />
          </button>
        </div>

        <div className="border-b border-border px-6 py-4">
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search orders, customer, product, payment agent, notes..."
            leadingIcon={<Search size={14} />}
          />
        </div>

        <div className="flex-1 overflow-auto px-6 py-4">
          <div className="space-y-3">
            {rows.length ? (
              rows.map((row) => (
                <div key={row.loadingId} className="rounded-[22px] border border-border p-4">
                  <div className="grid gap-4 lg:grid-cols-[88px_minmax(0,1fr)_220px]">
                    <div className="flex h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-[18px] border border-border bg-bg-subtle">
                      {row.imageUrl ? (
                        <img
                          src={getOptimizedPrototypeImageUrl(row.imageUrl, 176)}
                          alt={row.productTitle}
                          className="h-full w-full object-contain"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <span className="text-[11px] text-fg-subtle">No image</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/orders?edit=${row.orderId}`} className="text-[16px] font-semibold text-brand hover:underline">
                          {row.orderNumber}
                        </Link>
                        <span className="rounded-full border border-border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">
                          {row.orderSeries}
                        </span>
                      </div>
                      <div className="mt-2 text-[15px] font-semibold text-fg">{row.productTitle}</div>
                      <div className="mt-1 text-[13px] text-fg">{row.productDetails}</div>
                      <div className="mt-3 grid gap-2 text-[13px] text-fg sm:grid-cols-2">
                        <div>Customer: {row.customerName}</div>
                        <div>Payment Agent: {row.paymentAgentNames.join(", ") || "Not Paid"}</div>
                        <div>Status: {normalizeStatusLabel(row.orderStatus)}</div>
                        <div>Loading Note: {row.note || "None"}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 rounded-[18px] border border-border bg-bg-subtle/35 p-3 text-[12px]">
                      <div>
                        <div className="uppercase tracking-[0.16em] text-fg-subtle">Allocated CTNs</div>
                        <div className="mt-1 text-[18px] font-semibold tabular-nums text-fg">{formatWhole(row.ctns)}</div>
                      </div>
                      <div>
                        <div className="uppercase tracking-[0.16em] text-fg-subtle">Allocated PCS</div>
                        <div className="mt-1 text-[18px] font-semibold tabular-nums text-fg">{formatWhole(row.pcs)}</div>
                      </div>
                      <div>
                        <div className="uppercase tracking-[0.16em] text-fg-subtle">Value</div>
                        <div className="mt-1 text-[18px] font-semibold tabular-nums text-fg">{formatAmount(row.amount)}</div>
                      </div>
                      <div>
                        <div className="uppercase tracking-[0.16em] text-fg-subtle">Date</div>
                        <div className="mt-1 text-[18px] font-semibold tabular-nums text-fg">{row.loadingDateLabel}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-[13px] text-fg-subtle">
                No loading rows match this search.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PrototypeDashboardPage() {
  const [orders, setOrders] = useState<PrototypeOrder[]>([]);
  const [customers, setCustomers] = useState<PrototypeCustomer[]>([]);
  const [products, setProducts] = useState<PrototypeProduct[]>([]);
  const [paymentAgents, setPaymentAgents] = useState<PrototypePaymentAgent[]>([]);
  const [paymentAgentPayments, setPaymentAgentPayments] = useState<PrototypePaymentAgentPayment[]>([]);
  const [activeTab, setActiveTab] = useState<DashboardTab>("loading-list");
  const [listQuery, setListQuery] = useState("");
  const [filters, setFilters] = useState<DashboardFilters>({
    datePreset: "all_time",
    dateFrom: "",
    dateTo: "",
    orderSeries: "all",
    customer: "all",
    product: "all",
    paymentAgent: "all",
    orderStatus: "all",
    loadingStatus: "all",
  });
  const [draftFilters, setDraftFilters] = useState<DashboardFilters>({
    datePreset: "all_time",
    dateFrom: "",
    dateTo: "",
    orderSeries: "all",
    customer: "all",
    product: "all",
    paymentAgent: "all",
    orderStatus: "all",
    loadingStatus: "all",
  });
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [groupNotes, setGroupNotes] = useState<Record<string, string>>({});
  const [summaryIndexes, setSummaryIndexes] = useState<Record<string, number>>({});
  const [detailIndexes, setDetailIndexes] = useState<Record<string, number>>({});
  const [reviewGroup, setReviewGroup] = useState<DashboardLoadingGroupUI | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);
  const [calendarDetailQuery, setCalendarDetailQuery] = useState("");
  const [loadingMessage, setLoadingMessage] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const deferredListQuery = useDeferredValue(listQuery);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadRecords<PrototypeOrder>("/api/orders"),
      loadRecords<PrototypeCustomer>("/api/customers"),
      loadRecords<PrototypeProduct>("/api/products"),
      loadRecords<PrototypePaymentAgent>("/api/payment-agents"),
      loadRecords<PrototypePaymentAgentPayment>("/api/payment-agent-payments"),
    ])
      .then(([nextOrders, nextCustomers, nextProducts, nextPaymentAgents, nextPaymentAgentPayments]) => {
        if (cancelled) return;
        setOrders(nextOrders);
        setCustomers(nextCustomers);
        setProducts(nextProducts);
        setPaymentAgents(nextPaymentAgents);
        setPaymentAgentPayments(nextPaymentAgentPayments);
        setLoadingMessage("");
        setErrorMessage("");
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadingMessage("");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load dashboard data.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const customerNameMap = useMemo(
    () =>
      new Map(
        customers.map((customer) => [textValue(customer.customer_id).trim(), textValue(customer.customer_name).trim() || "Unnamed Customer"]),
      ),
    [customers],
  );

  const productMap = useMemo(
    () => new Map(products.map((product) => [textValue(product.product_ref).trim(), product])),
    [products],
  );

  const agentNameMap = useMemo(
    () =>
      new Map(
        paymentAgents.map((agent) => [textValue(agent.agent_id).trim(), textValue(agent.agent_name).trim() || "Unnamed Agent"]),
      ),
    [paymentAgents],
  );

  const paymentRecordsByAgent = useMemo(() => {
    const map = new Map<string, PrototypePaymentAgentPayment[]>();
    paymentAgentPayments.forEach((payment) => {
      const agentId = textValue(payment.agent_id).trim();
      if (!agentId) return;
      const rows = map.get(agentId) || [];
      rows.push(payment);
      map.set(agentId, rows);
    });
    return map;
  }, [paymentAgentPayments]);

  const productOptions = useMemo<ProductOption[]>(
    () =>
      products
        .map((product) => ({
          value: textValue(product.product_ref).trim(),
          label: `${getProductDisplayTitle(product)}${getProductDetailsLabel(product) !== "No detail notes" ? ` · ${getProductDetailsLabel(product)}` : ""}`,
        }))
        .filter((entry) => entry.value)
        .sort((left, right) => left.label.localeCompare(right.label, undefined, { sensitivity: "base", numeric: true })),
    [products],
  );

  const orderSummaries = useMemo<OrderSummary[]>(
    () =>
      orders.map((order) => {
        const loadedCtns = (order.order_products_json || []).reduce((sum, line, index) => {
          const slices = getLineAllocationSlices(line, index);
          return sum + slices.filter((slice) => !slice.isRemaining).reduce((value, slice) => value + slice.ctns, 0);
        }, 0);
        const unallocatedCtns = (order.order_products_json || []).reduce((sum, line, index) => {
          const slices = getLineAllocationSlices(line, index);
          return sum + slices.filter((slice) => slice.isRemaining).reduce((value, slice) => value + slice.ctns, 0);
        }, 0);
        const customerNames = getOrderCustomerNames(order, customerNameMap);
        const customerKeys = Array.from(
          new Set(
            (order.order_products_json || [])
              .map((line) => textValue(line.customer_id).trim() || textValue(line.customer_name).trim())
              .filter(Boolean),
          ),
        );
        const productRefs = Array.from(
          new Set((order.order_products_json || []).map((line) => textValue(line.product_ref).trim()).filter(Boolean)),
        );
        const paymentAgentIds = Array.from(
          new Set(getOrderPaymentGroups(order).map((group) => textValue(group.payment_agent_id).trim()).filter(Boolean)),
        );
        const paymentAgentNames = getPaymentAgentNames(order, agentNameMap);

        return {
          order,
          orderId: textValue(order.order_id).trim(),
          orderNumber: textValue(order.order_number).trim() || "Untitled Order",
          orderDate: textValue(order.order_date).trim(),
          orderStatus: textValue(order.status).trim(),
          orderStatusLabel: normalizeStatusLabel(order.status),
          series: getOrderSeriesLabel(order) || "Unseriesed",
          grandTotal: getOrderGrandTotal(order),
          paidAmount: getOrderPaidAmount(order),
          dueAmount: getOrderDueAmount(order),
          totalCtns: getOrderTotalCtns(order),
          totalPcs: getOrderTotalPcs(order),
          loadedCtns,
          unallocatedCtns,
          customerKeys,
          customerNames,
          productRefs,
          paymentAgentIds,
          paymentAgentNames,
          loadingStatus: getOrderLoadingStatus(order),
          firstImageUrl: getFirstImage(order),
        };
      }),
    [agentNameMap, customerNameMap, orders],
  );

  const baseFilterOptions = useMemo(() => {
    const series = Array.from(new Set(orderSummaries.map((order) => order.series))).sort((left, right) =>
      left.localeCompare(right, undefined, { sensitivity: "base", numeric: true }),
    );
    const customersList = Array.from(
      new Map(
        orderSummaries
          .flatMap((order) =>
            order.customerNames.map((name, index) => ({
              value: order.customerKeys[index] || name,
              label: name,
            })),
          )
          .filter((entry) => entry.value && entry.label)
          .map((entry) => [entry.value, entry]),
      ).values(),
    ).sort((left, right) => left.label.localeCompare(right.label, undefined, { sensitivity: "base", numeric: true }));
    const agentsList = Array.from(
      new Map(
        paymentAgents
          .map((agent) => ({
            value: textValue(agent.agent_id).trim(),
            label: textValue(agent.agent_name).trim() || "Unnamed Agent",
          }))
          .filter((entry) => entry.value)
          .map((entry) => [entry.value, entry]),
      ).values(),
    ).sort((left, right) => left.label.localeCompare(right.label, undefined, { sensitivity: "base", numeric: true }));
    const statuses = Array.from(new Set(orderSummaries.map((order) => order.orderStatusLabel))).sort((left, right) =>
      left.localeCompare(right, undefined, { sensitivity: "base", numeric: true }),
    );
    return { series, customersList, agentsList, statuses };
  }, [orderSummaries, paymentAgents]);

  const orderDateBounds = useMemo(() => {
    const dates = orderSummaries.map((order) => order.orderDate).filter(Boolean).sort((left, right) => left.localeCompare(right));
    return {
      min: dates[0] || "",
      max: dates[dates.length - 1] || "",
    };
  }, [orderSummaries]);

  useEffect(() => {
    setDraftFilters(filters);
  }, [filters]);

  const filteredSummaries = useMemo(
    () =>
      orderSummaries.filter((summary) => {
        if (filters.dateFrom && summary.orderDate && summary.orderDate < filters.dateFrom) return false;
        if (filters.dateTo && summary.orderDate && summary.orderDate > filters.dateTo) return false;
        if (filters.orderSeries !== "all" && summary.series !== filters.orderSeries) return false;
        if (
          filters.customer !== "all"
          && !summary.customerKeys.includes(filters.customer)
          && !summary.customerNames.includes(filters.customer)
        ) {
          return false;
        }
        if (filters.product !== "all" && !summary.productRefs.includes(filters.product)) return false;
        if (filters.paymentAgent !== "all" && !summary.paymentAgentIds.includes(filters.paymentAgent)) return false;
        if (filters.orderStatus !== "all" && summary.orderStatusLabel !== filters.orderStatus) return false;
        if (filters.loadingStatus !== "all" && summary.loadingStatus !== filters.loadingStatus) return false;
        return true;
      }),
    [filters, orderSummaries],
  );

  const filteredOrders = useMemo(
    () =>
      filteredSummaries
        .map((summary) => summary.order)
        .sort((left, right) => textValue(right.order_date).localeCompare(textValue(left.order_date))),
    [filteredSummaries],
  );

  const allocationRows = useMemo<FlattenedAllocationRow[]>(() => {
    return filteredOrders.flatMap((order) => {
      const series = getOrderSeriesLabel(order) || "Unseriesed";
      const paymentAgentIds = Array.from(
        new Set(getOrderPaymentGroups(order).map((group) => textValue(group.payment_agent_id).trim()).filter(Boolean)),
      );
      const paymentAgentNames = getPaymentAgentNames(order, agentNameMap);

      return (order.order_products_json || []).flatMap((line, index) => {
        const lineId = textValue(line.line_id).trim() || `${textValue(order.order_id).trim()}-line-${index + 1}`;
        const customerId = textValue(line.customer_id).trim();
        const customerName = getLineCustomerName(line, customerNameMap);
        const product = getLineProductIdentity(line, productMap);
        return getLineAllocationSlices(line, index).map((slice) => ({
          orderId: textValue(order.order_id).trim(),
          orderNumber: textValue(order.order_number).trim() || "Untitled Order",
          orderDate: textValue(order.order_date).trim(),
          orderStatus: textValue(order.status).trim(),
          orderSeries: series,
          lineId,
          loadingId: slice.loading_id,
          loadingDate: slice.loading_date,
          loadingDateLabel: slice.loading_date ? formatDateLabel(slice.loading_date) : "Not Set",
          isRemaining: slice.isRemaining,
          note: textValue(slice.note).trim(),
          customerName,
          customerId,
          productRef: product.productRef,
          productTitle: product.productTitle,
          productDetails: product.productDetails,
          imageUrl: product.imageUrl,
          paymentAgentIds,
          paymentAgentNames,
          ctns: slice.ctns,
          pcs: getAllocatedLinePcs(line, slice.ctns),
          amount: getAllocatedLineAmount(line, slice.ctns),
        }));
      });
    });
  }, [agentNameMap, customerNameMap, filteredOrders, productMap]);

  const loadingGroups = useMemo(
    () => buildDashboardGroups(filteredOrders, deferredListQuery, customerNameMap, productMap, agentNameMap),
    [agentNameMap, customerNameMap, deferredListQuery, filteredOrders, productMap],
  );

  const datedAllocationRows = useMemo(
    () => allocationRows.filter((row) => !row.isRemaining && !!row.loadingDate),
    [allocationRows],
  );

  const agentMetrics = useMemo<AgentMetric[]>(() => {
    const visibleAgentIds = new Set<string>();
    filteredSummaries.forEach((summary) => {
      summary.paymentAgentIds.forEach((id) => visibleAgentIds.add(id));
    });
    if (filters.paymentAgent !== "all") visibleAgentIds.add(filters.paymentAgent);

    return Array.from(new Set([...paymentAgents.map((agent) => textValue(agent.agent_id).trim()), ...visibleAgentIds]))
      .filter(Boolean)
      .map((agentId) => {
        const agentName = agentNameMap.get(agentId) || "Unnamed Agent";
        const orderGroups = filteredOrders.flatMap((order) =>
          getOrderPaymentGroups(order)
            .filter((group) => group.payment_agent_id === agentId)
            .map((group) => ({ order, group })),
        );
        const payments = (paymentRecordsByAgent.get(agentId) || []).filter((payment) => {
          if (filters.dateFrom && textValue(payment.event_date).trim() && textValue(payment.event_date).trim() < filters.dateFrom) return false;
          if (filters.dateTo && textValue(payment.event_date).trim() && textValue(payment.event_date).trim() > filters.dateTo) return false;
          return true;
        });
        const totalAdvance = payments.reduce((sum, payment) => sum + parseNumber(payment.amount), 0);
        const totalCreditUsed = orderGroups.reduce(
          (sum, { group }) => sum + calculatePaymentGroupTotal(group),
          0,
        );
        const totalOrderValue = orderGroups.reduce((sum, { order }) => sum + getOrderGrandTotal(order), 0);
        const availableCredit = Math.max(totalAdvance - totalCreditUsed, 0);
        const duePending = Math.max(totalCreditUsed - totalAdvance, 0);
        const ordersCount = new Set(orderGroups.map(({ order }) => textValue(order.order_id).trim())).size;

        return {
          agentId,
          agentName,
          ordersCount,
          totalOrderValue,
          totalAdvance,
          totalCreditUsed,
          availableCredit,
          duePending,
          utilizationPercent: totalAdvance > 0 ? Math.min(100, (totalCreditUsed / totalAdvance) * 100) : 0,
        };
      })
      .filter((metric) =>
        filters.paymentAgent !== "all"
          ? metric.agentId === filters.paymentAgent
          : metric.ordersCount > 0 || metric.totalAdvance > 0 || metric.totalCreditUsed > 0 || metric.availableCredit > 0 || metric.duePending > 0,
      )
      .sort((left, right) => right.duePending - left.duePending || right.availableCredit - left.availableCredit);
  }, [agentNameMap, filteredOrders, filteredSummaries, filters.dateFrom, filters.dateTo, filters.paymentAgent, paymentAgents, paymentRecordsByAgent]);

  const analyticsModel = useMemo(() => {
    const kpis = {
      totalOrders: filteredSummaries.length,
      totalOrderValue: filteredSummaries.reduce((sum, order) => sum + order.grandTotal, 0),
      paidAmount: filteredSummaries.reduce((sum, order) => sum + order.paidAmount, 0),
      dueAmount: filteredSummaries.reduce((sum, order) => sum + order.dueAmount, 0),
      totalCtns: filteredSummaries.reduce((sum, order) => sum + order.totalCtns, 0),
      totalPcs: filteredSummaries.reduce((sum, order) => sum + order.totalPcs, 0),
      loadedCtns: allocationRows.filter((row) => !row.isRemaining).reduce((sum, row) => sum + row.ctns, 0),
      unallocatedCtns: allocationRows.filter((row) => row.isRemaining).reduce((sum, row) => sum + row.ctns, 0),
      activeCustomers: new Set(filteredSummaries.flatMap((order) => order.customerNames)).size,
      activeProducts: new Set(filteredSummaries.flatMap((order) => order.productRefs)).size,
      paymentAgentCreditAvailable: agentMetrics.reduce((sum, metric) => sum + metric.availableCredit, 0),
      paymentAgentDuePending: agentMetrics.reduce((sum, metric) => sum + metric.duePending, 0),
    };

    const loadingStatusSplit = [
      {
        key: "fully_loaded",
        label: "Fully loaded",
        value: filteredSummaries.filter((order) => order.loadingStatus === "fully_loaded").length,
        color: "#16a34a",
      },
      {
        key: "partially_loaded",
        label: "Partially loaded",
        value: filteredSummaries.filter((order) => order.loadingStatus === "partially_loaded").length,
        color: "#f59e0b",
      },
      {
        key: "not_loaded",
        label: "Not loaded",
        value: filteredSummaries.filter((order) => order.loadingStatus === "not_loaded").length,
        color: "#64748b",
      },
    ];

    const orderStatusSplit = Array.from(
      filteredSummaries.reduce((map, order) => {
        map.set(order.orderStatusLabel, (map.get(order.orderStatusLabel) || 0) + 1);
        return map;
      }, new Map<string, number>()),
    )
      .sort((left, right) => right[1] - left[1])
      .map(([key, value], index) => ({
        key,
        label: key,
        value,
        color: ["#0f766e", "#2563eb", "#7c3aed", "#f59e0b", "#64748b", "#e11d48"][index % 6],
      }));

    const weekMap = new Map<string, WeeklyPerformanceDatum>();
    filteredSummaries.forEach((order) => {
      if (!order.orderDate) return;
      const weekStart = toDateKey(startOfWeek(new Date(`${order.orderDate}T00:00:00`)));
      const current = weekMap.get(weekStart) || {
        key: weekStart,
        label: formatWeekRangeLabel(weekStart),
        value: 0,
        orderCount: 0,
        ctns: 0,
        paid: 0,
        due: 0,
      };
      current.value += order.grandTotal;
      current.orderCount += 1;
      current.ctns += order.totalCtns;
      current.paid += order.paidAmount;
      current.due += order.dueAmount;
      weekMap.set(weekStart, current);
    });
    const orderedWeekKeys = Array.from(weekMap.keys()).sort((left, right) => left.localeCompare(right));
    const weeklyBusinessPerformance = (() => {
      if (!orderedWeekKeys.length) return [] as WeeklyPerformanceDatum[];
      const endKey = orderedWeekKeys[orderedWeekKeys.length - 1];
      const endDate = new Date(`${endKey}T00:00:00`);
      return Array.from({ length: 10 }, (_, index) => {
        const weekDate = addDays(endDate, (index - 9) * 7);
        const weekKey = toDateKey(startOfWeek(weekDate));
        return weekMap.get(weekKey) || {
          key: weekKey,
          label: formatWeekRangeLabel(weekKey),
          value: 0,
          orderCount: 0,
          ctns: 0,
          paid: 0,
          due: 0,
        };
      });
    })();

    const dailyOrderActivity = Array.from(
      filteredSummaries.reduce((map, order) => {
        if (!order.orderDate) return map;
        map.set(order.orderDate, (map.get(order.orderDate) || 0) + 1);
        return map;
      }, new Map<string, number>()),
    )
      .sort(([left], [right]) => left.localeCompare(right))
      .slice(-14)
      .map(([key, value]) => ({ key, label: formatShortDate(key), value }));

    const seriesPerformance = Array.from(
      filteredSummaries.reduce((map, order) => {
        const current = map.get(order.series) || {
          key: order.series,
          label: order.series,
          orderValue: 0,
          orderCount: 0,
          ctns: 0,
          averageOrderValue: 0,
          paidPercentage: 0,
          paidAmount: 0,
        };
        current.orderValue += order.grandTotal;
        current.orderCount += 1;
        current.ctns += order.totalCtns;
        current.paidAmount += order.paidAmount;
        map.set(order.series, current);
        return map;
      }, new Map<string, SeriesInsight & { paidAmount: number }>()),
    )
      .map(([, value]) => ({
        key: value.key,
        label: value.label,
        orderValue: value.orderValue,
        orderCount: value.orderCount,
        ctns: value.ctns,
        averageOrderValue: value.orderCount > 0 ? value.orderValue / value.orderCount : 0,
        paidPercentage: value.orderValue > 0 ? (value.paidAmount / value.orderValue) * 100 : 0,
      }))
      .sort((left, right) => right.orderValue - left.orderValue)
      .slice(0, 8);

    const customerTotals = Array.from(
      filteredSummaries.reduce((map, order) => {
        order.customerNames.forEach((customerName) => {
          map.set(customerName, (map.get(customerName) || 0) + order.grandTotal);
        });
        return map;
      }, new Map<string, number>()),
    ).sort((left, right) => right[1] - left[1]);
    const customerTotalValue = customerTotals.reduce((sum, [, value]) => sum + value, 0);
    let runningCustomerValue = 0;
    const customerConcentration = customerTotals.slice(0, 8).map(([key, value]) => {
      runningCustomerValue += value;
      return {
        key,
        label: key,
        value,
        cumulativePercent: customerTotalValue > 0 ? (runningCustomerValue / customerTotalValue) * 100 : 0,
      };
    });

    const paymentAgentExposure = agentMetrics
      .map<ExposureDatum>((metric) => ({
        key: metric.agentId,
        label: metric.agentName,
        availableCredit: metric.availableCredit,
        duePending: metric.duePending,
        bubbleSize: Math.max(metric.totalOrderValue, metric.ordersCount),
        ordersCount: metric.ordersCount,
        advancePayments: metric.totalAdvance,
        creditUsed: metric.totalCreditUsed,
        risk: metric.duePending > metric.availableCredit || metric.duePending > 0.35 * Math.max(metric.totalAdvance, 1)
          ? "High Exposure"
          : metric.duePending > 0 || metric.availableCredit < 0.25 * Math.max(metric.totalAdvance, 1)
          ? "Monitor"
          : "Healthy",
      }))
      .sort((left, right) => right.bubbleSize - left.bubbleSize)
      .slice(0, 10);

    const productDemandMatrix = Array.from(
      allocationRows.reduce((map, row) => {
        const current = map.get(row.productRef) || {
          key: row.productRef,
          label: row.productTitle,
          subtitle: row.productDetails,
          ctns: 0,
          value: 0,
          orderIds: new Set<string>(),
        };
        current.ctns += row.ctns;
        current.value += row.amount;
        current.orderIds.add(row.orderId);
        map.set(row.productRef, current);
        return map;
      }, new Map<string, { key: string; label: string; subtitle: string; ctns: number; value: number; orderIds: Set<string> }>()),
    )
      .map(([, value]) => ({
        key: value.key,
        label: value.label,
        subtitle: value.subtitle,
        ctns: value.ctns,
        value: value.value,
        orderCount: value.orderIds.size,
      }))
      .sort((left, right) => right.value - left.value)
      .slice(0, 12);

    const loadingWeekMap = new Map<string, { key: string; label: string; loaded: number; unallocated: number }>();
    datedAllocationRows.forEach((row) => {
      const weekKey = toDateKey(startOfWeek(new Date(`${row.loadingDate}T00:00:00`)));
      const current = loadingWeekMap.get(weekKey) || { key: weekKey, label: formatWeekRangeLabel(weekKey), loaded: 0, unallocated: 0 };
      current.loaded += row.ctns;
      loadingWeekMap.set(weekKey, current);
    });
    allocationRows.filter((row) => row.isRemaining).forEach((row) => {
      if (!row.orderDate) return;
      const weekKey = toDateKey(startOfWeek(new Date(`${row.orderDate}T00:00:00`)));
      const current = loadingWeekMap.get(weekKey) || { key: weekKey, label: formatWeekRangeLabel(weekKey), loaded: 0, unallocated: 0 };
      current.unallocated += row.ctns;
      loadingWeekMap.set(weekKey, current);
    });
    const weeklyLoadingVolume = Array.from(loadingWeekMap.values())
      .sort((left, right) => left.key.localeCompare(right.key))
      .slice(-8);

    const recentOrders = filteredSummaries
      .slice()
      .sort((left, right) => right.orderDate.localeCompare(left.orderDate))
      .slice(0, 6)
      .map((order) => ({
        id: order.orderId,
        orderNumber: order.orderNumber,
        date: order.orderDate,
        customer: order.customerNames[0] || "Not Set",
        series: order.series,
        amount: order.grandTotal,
        due: order.dueAmount,
      }));

    return {
      kpis,
      loadingStatusSplit,
      orderStatusSplit,
      weeklyBusinessPerformance,
      dailyOrderActivity,
      seriesPerformance,
      customerConcentration,
      paymentAgentExposure,
      productDemandMatrix,
      weeklyLoadingVolume,
      recentOrders,
      customerConcentrationSummary: {
        topCustomer: customerConcentration[0]?.label || "No active customer",
        topFiveShare:
          customerTotalValue > 0
            ? (customerTotals.slice(0, 5).reduce((sum, [, value]) => sum + value, 0) / customerTotalValue) * 100
            : 0,
        activeCustomers: new Set(filteredSummaries.flatMap((order) => order.customerNames)).size,
      },
    };
  }, [agentMetrics, allocationRows, datedAllocationRows, filteredSummaries]);

  const calendarDaysByDate = useMemo(() => {
    return datedAllocationRows.reduce((map, row) => {
      const entry = map.get(row.loadingDate) || {
        dateKey: row.loadingDate,
        dateLabel: formatDateLabel(row.loadingDate),
        ordersCount: 0,
        linesCount: 0,
        totalCtns: 0,
        totalPcs: 0,
        totalValue: 0,
        rows: [] as FlattenedAllocationRow[],
      };
      entry.rows.push(row);
      entry.totalCtns += row.ctns;
      entry.totalPcs += row.pcs;
      entry.totalValue += row.amount;
      entry.ordersCount = new Set(entry.rows.map((allocation) => allocation.orderId)).size;
      entry.linesCount = new Set(entry.rows.map((allocation) => `${allocation.orderId}:${allocation.lineId}:${allocation.loadingId}`)).size;
      map.set(row.loadingDate, entry);
      return map;
    }, new Map<string, CalendarDaySummary>());
  }, [datedAllocationRows]);

  const calendarGrid = useMemo(() => {
    const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const gridStart = new Date(monthStart);
    const startOffset = (monthStart.getDay() + 6) % 7;
    gridStart.setDate(monthStart.getDate() - startOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);
      const dateKey = date.toISOString().slice(0, 10);
      const summary = calendarDaysByDate.get(dateKey) || null;
      const inMonth = date.getMonth() === calendarMonth.getMonth();
      return {
        date,
        dateKey,
        summary,
        inMonth,
        isToday: dateKey === todayKey,
      };
    });
  }, [calendarDaysByDate, calendarMonth]);

  const selectedCalendarDay = useMemo(
    () => (selectedCalendarDate ? calendarDaysByDate.get(selectedCalendarDate) || null : null),
    [calendarDaysByDate, selectedCalendarDate],
  );

  const defaultFilters = useMemo<DashboardFilters>(
    () => ({
      datePreset: "all_time",
      dateFrom: "",
      dateTo: "",
      orderSeries: "all",
      customer: "all",
      product: "all",
      paymentAgent: "all",
      orderStatus: "all",
      loadingStatus: "all",
    }),
    [],
  );

  const applyFilters = () => {
    const next = draftFilters.datePreset === "custom"
      ? draftFilters
      : {
          ...draftFilters,
          ...getPresetRange(draftFilters.datePreset, orderDateBounds.max),
        };
    setFilters(next);
    setMoreFiltersOpen(false);
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    setDraftFilters(defaultFilters);
    setMoreFiltersOpen(false);
  };

  const updateDraftFilter = <K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) =>
    setDraftFilters((current) => {
      const next = { ...current, [key]: value };
      if (key === "datePreset" && value !== "custom") {
        const range = getPresetRange(value as DatePreset, orderDateBounds.max);
        return { ...next, ...range };
      }
      return next;
    });

  const updateFilter = <K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setDraftFilters((current) => ({ ...current, [key]: value }));
  };

  const setFiltersDirectly = (updater: (current: DashboardFilters) => DashboardFilters) => {
    setFilters((current) => {
      const next = updater(current);
      setDraftFilters(next);
      return next;
    });
  };

  const advancedFilterCount = [
    draftFilters.product !== "all",
    draftFilters.paymentAgent !== "all",
    draftFilters.orderStatus !== "all",
    draftFilters.loadingStatus !== "all",
  ].filter(Boolean).length;

  const activeFilterChips = [
    filters.orderSeries !== "all" ? { key: "orderSeries", label: `Series: ${filters.orderSeries}` } : null,
    filters.customer !== "all"
      ? {
          key: "customer",
          label: `Customer: ${baseFilterOptions.customersList.find((entry) => entry.value === filters.customer)?.label || filters.customer}`,
        }
      : null,
    filters.product !== "all"
      ? {
          key: "product",
          label: `Product: ${productOptions.find((entry) => entry.value === filters.product)?.label.split(" · ")[0] || "Selected Product"}`,
        }
      : null,
    filters.paymentAgent !== "all"
      ? {
          key: "paymentAgent",
          label: `Payment Agent: ${baseFilterOptions.agentsList.find((entry) => entry.value === filters.paymentAgent)?.label || filters.paymentAgent}`,
        }
      : null,
    filters.orderStatus !== "all" ? { key: "orderStatus", label: `Status: ${filters.orderStatus}` } : null,
    filters.loadingStatus !== "all"
      ? { key: "loadingStatus", label: `Loading: ${loadingStatusOptions.find((entry) => entry.value === filters.loadingStatus)?.label || filters.loadingStatus}` }
      : null,
  ].filter(Boolean) as Array<{ key: keyof DashboardFilters; label: string }>;

  if (loadingMessage) {
    return (
      <PageShell title="Dashboard">
        <MainLoadingCircle />
      </PageShell>
    );
  }

  return (
    <PageShell title="Dashboard">
      <div className="space-y-4 p-6">
        {errorMessage ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">
            {errorMessage}
          </div>
        ) : null}

        <div className="card space-y-4 p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div>
              <div className="text-[30px] font-semibold leading-tight text-fg">Business Performance Dashboard</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <DashboardTabButton
                active={activeTab === "loading-list"}
                icon={<LayoutList size={15} />}
                label="Loading List"
                onClick={() => setActiveTab("loading-list")}
              />
              <DashboardTabButton
                active={activeTab === "analytics"}
                icon={<BarChart3 size={15} />}
                label="Analytics"
                onClick={() => setActiveTab("analytics")}
              />
              <DashboardTabButton
                active={activeTab === "calendar"}
                icon={<CalendarDays size={15} />}
                label="Loading Calendar"
                onClick={() => setActiveTab("calendar")}
              />
            </div>
          </div>

          <div className="rounded-[24px] border border-border bg-bg-subtle/25 p-4">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
              <div className="space-y-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-subtle">Date Range</div>
                  <div className="mt-1 text-[16px] font-medium text-fg">
                    {describeDateRange(filters, orderDateBounds)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {datePresetOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => updateDraftFilter("datePreset", option.value)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors",
                        draftFilters.datePreset === option.value
                          ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                          : "border-border bg-bg-card text-fg-subtle hover:bg-bg-subtle hover:text-fg",
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {draftFilters.datePreset === "custom" ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      type="date"
                      value={draftFilters.dateFrom}
                      onChange={(event) => updateDraftFilter("dateFrom", event.target.value)}
                      className="min-w-0"
                    />
                    <Input
                      type="date"
                      value={draftFilters.dateTo}
                      onChange={(event) => updateDraftFilter("dateTo", event.target.value)}
                      className="min-w-0"
                    />
                  </div>
                ) : null}
              </div>

              <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:w-[620px] xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <Select
                  value={draftFilters.orderSeries}
                  onChange={(event) => updateDraftFilter("orderSeries", event.target.value)}
                  options={[{ value: "all", label: "All Order Series" }, ...baseFilterOptions.series.map((value) => ({ value, label: value }))]}
                  compact
                />
                <Select
                  value={draftFilters.customer}
                  onChange={(event) => updateDraftFilter("customer", event.target.value)}
                  options={[{ value: "all", label: "All Customers" }, ...baseFilterOptions.customersList]}
                  compact
                />
                <div className="relative">
                  <Button variant="secondary" size="sm" onClick={() => setMoreFiltersOpen((current) => !current)} className="w-full justify-center">
                    <Filter size={14} />
                    More Filters
                    {advancedFilterCount > 0 ? (
                      <span className="rounded-full bg-[var(--brand)] px-1.5 py-0.5 text-[11px] font-semibold text-white">{advancedFilterCount}</span>
                    ) : null}
                  </Button>
                  {moreFiltersOpen ? (
                    <div className="absolute right-0 z-20 mt-2 w-[320px] rounded-[20px] border border-border bg-bg-card p-4 shadow-card">
                      <div className="mb-3 text-[13px] font-semibold text-fg">More Filters</div>
                      <div className="space-y-3">
                        <Select
                          value={draftFilters.product}
                          onChange={(event) => updateDraftFilter("product", event.target.value)}
                          options={[{ value: "all", label: "All Products" }, ...productOptions]}
                          compact
                        />
                        <Select
                          value={draftFilters.paymentAgent}
                          onChange={(event) => updateDraftFilter("paymentAgent", event.target.value)}
                          options={[{ value: "all", label: "All Payment Agents" }, ...baseFilterOptions.agentsList]}
                          compact
                        />
                        <Select
                          value={draftFilters.orderStatus}
                          onChange={(event) => updateDraftFilter("orderStatus", event.target.value)}
                          options={[
                            { value: "all", label: "All Order Status" },
                            ...baseFilterOptions.statuses.map((value) => ({ value, label: value })),
                          ]}
                          compact
                        />
                        <Select
                          value={draftFilters.loadingStatus}
                          onChange={(event) => updateDraftFilter("loadingStatus", event.target.value as DashboardFilters["loadingStatus"])}
                          options={loadingStatusOptions.map((entry) => ({ value: entry.value, label: entry.label }))}
                          compact
                        />
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setFiltersDirectly((current) => ({ ...current, [chip.key]: defaultFilters[chip.key] }))}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-card px-3 py-1.5 text-[12px] font-medium text-fg"
                >
                  {chip.label}
                  <X size={12} className="text-fg-subtle" />
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-[12px] text-fg-subtle">
                {advancedFilterCount > 0 ? `${advancedFilterCount} advanced filter${advancedFilterCount === 1 ? "" : "s"} selected` : "Use filters to refine the dashboard"}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Clear All
                </Button>
                <Button variant="primary" size="sm" onClick={applyFilters}>
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        </div>

        {activeTab === "loading-list" ? (
          <div className="space-y-4">
            <div className="card grid grid-cols-[minmax(280px,1fr)_auto] items-center gap-4 p-4 max-[720px]:grid-cols-1">
              <div className="min-w-0">
                <Input
                  value={listQuery}
                  onChange={(event) => setListQuery(event.target.value)}
                  placeholder="Search loading date groups, order no., marka, product, customer..."
                  leadingIcon={<Search size={14} />}
                />
              </div>
              <div className="justify-self-end whitespace-nowrap pr-1 text-[12px] text-fg-subtle max-[720px]:justify-self-start">
                {loadingGroups.length} loading date group{loadingGroups.length === 1 ? "" : "s"}
              </div>
            </div>

            {loadingGroups.length > 0 ? (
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

                  {loadingGroups.map((group) => {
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
                              <div className={DASHBOARD_METRIC_VALUE}>{formatWhole(group.totalCtns)}</div>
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
                                  <th className="px-3 py-2 text-left">Order</th>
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
                                  const rowScope = `${orderRow.groupKey}:${orderRow.orderId}:${orderRow.lineId}`;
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
                                        <div className="text-[12.5px] text-fg-subtle">{formatDateLabel(orderRow.orderDate)}</div>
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
                                        <div className="mt-1 truncate text-[12px] text-fg-subtle">{orderRow.details}</div>
                                      </td>
                                      <td className="px-3 py-2.5">
                                        {renderSwitcher({
                                          items: customerItems,
                                          activeIndex: customerIndex,
                                          onPrevious: () => cycleIndex(setDetailIndexes, customerKey, customerItems.length, -1),
                                          onNext: () => cycleIndex(setDetailIndexes, customerKey, customerItems.length, 1),
                                          className: "text-[15px] leading-tight text-fg",
                                        })}
                                      </td>
                                      <td className="px-3 py-2.5">
                                        {renderSwitcher({
                                          items: paymentAgentItems,
                                          activeIndex: paymentAgentIndex,
                                          onPrevious: () => cycleIndex(setDetailIndexes, paymentAgentKey, paymentAgentItems.length, -1),
                                          onNext: () => cycleIndex(setDetailIndexes, paymentAgentKey, paymentAgentItems.length, 1),
                                          className: "text-[15px] leading-tight text-fg",
                                        })}
                                      </td>
                                      <td className="px-3 py-2.5 text-center text-[14px] tabular-nums text-fg">{formatWhole(orderRow.totalCtns)}</td>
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
            ) : (
              <div className="card px-4 py-8 text-center text-fg-subtle">No dashboard rows match this search.</div>
            )}
          </div>
        ) : null}

        {activeTab === "analytics" ? (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-6">
              <KpiCard label="Total Orders" value={formatWhole(analyticsModel.kpis.totalOrders)} />
              <KpiCard label="Total Order Value" value={formatAmount(analyticsModel.kpis.totalOrderValue)} accent="blue" />
              <KpiCard label="Paid Amount" value={formatAmount(analyticsModel.kpis.paidAmount)} accent="green" />
              <KpiCard label="Due Amount" value={formatAmount(analyticsModel.kpis.dueAmount)} accent="rose" />
              <KpiCard label="Total CTNs" value={formatWhole(analyticsModel.kpis.totalCtns)} accent="amber" />
              <KpiCard label="Total PCS" value={formatWhole(analyticsModel.kpis.totalPcs)} />
              <KpiCard label="Loaded CTNs" value={formatWhole(analyticsModel.kpis.loadedCtns)} accent="green" />
              <KpiCard label="Unallocated CTNs" value={formatWhole(analyticsModel.kpis.unallocatedCtns)} accent="amber" />
              <KpiCard label="Active Customers" value={formatWhole(analyticsModel.kpis.activeCustomers)} />
              <KpiCard label="Active Products" value={formatWhole(analyticsModel.kpis.activeProducts)} />
              <KpiCard label="Agent Credit Available" value={formatAmount(analyticsModel.kpis.paymentAgentCreditAvailable)} accent="green" />
              <KpiCard label="Agent Due / Pending" value={formatAmount(analyticsModel.kpis.paymentAgentDuePending)} accent="rose" />
            </div>

            <div className="grid gap-4 xl:grid-cols-[1fr_1fr_1.2fr]">
              <AnalyticsCard title="Loading Status" subtitle="Fully, partially, and not loaded order status derived from line allocations.">
                <DonutChart
                  data={analyticsModel.loadingStatusSplit}
                  valueFormatter={formatWhole}
                  onSelect={(value) => updateFilter("loadingStatus", value as DashboardFilters["loadingStatus"])}
                  activeKey={filters.loadingStatus !== "all" ? filters.loadingStatus : undefined}
                />
              </AnalyticsCard>

              <AnalyticsCard
                title="Order Status"
                subtitle="Saved order states from the active filtered order set."
                action={
                  filters.orderStatus !== "all" ? (
                    <button type="button" onClick={() => updateFilter("orderStatus", "all")} className="text-[12px] font-medium text-brand">
                      Clear
                    </button>
                  ) : null
                }
              >
                <DonutChart
                  data={analyticsModel.orderStatusSplit}
                  valueFormatter={formatWhole}
                  onSelect={(value) => updateFilter("orderStatus", value)}
                  activeKey={filters.orderStatus !== "all" ? filters.orderStatus : undefined}
                />
              </AnalyticsCard>

              <AnalyticsCard title="Daily Order Activity" subtitle="Most recent active days in the filtered order set.">
                <DailyActivityChart data={analyticsModel.dailyOrderActivity} />
              </AnalyticsCard>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
              <AnalyticsCard title="Weekly Business Performance" subtitle="Weekly order value as bars and order count as a line across the latest available calendar weeks.">
                <WeeklyBusinessChart data={analyticsModel.weeklyBusinessPerformance} />
              </AnalyticsCard>
              <AnalyticsCard title="Paid vs Due" subtitle="Payment exposure across the current filter scope.">
                <DonutChart
                  data={[
                    { key: "paid", label: "Paid", value: analyticsModel.kpis.paidAmount, color: "#0284c7" },
                    { key: "due", label: "Due", value: analyticsModel.kpis.dueAmount, color: "#e11d48" },
                  ]}
                  valueFormatter={formatAmount}
                />
              </AnalyticsCard>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <AnalyticsCard
                title="Order Series Performance"
                subtitle="Cross-filter the dashboard by clicking a series row."
                action={
                  filters.orderSeries !== "all" ? (
                    <button type="button" onClick={() => updateFilter("orderSeries", "all")} className="text-[12px] font-medium text-brand">
                      Clear
                    </button>
                  ) : null
                }
              >
                <SeriesPerformanceMatrix
                  rows={analyticsModel.seriesPerformance}
                  onSelect={(value) => updateFilter("orderSeries", value)}
                  activeKey={filters.orderSeries !== "all" ? filters.orderSeries : undefined}
                />
              </AnalyticsCard>

              <AnalyticsCard
                title="Customer Concentration"
                subtitle="Pareto view of customer contribution to current order value."
                action={
                  filters.customer !== "all" ? (
                    <button type="button" onClick={() => updateFilter("customer", "all")} className="text-[12px] font-medium text-brand">
                      Clear
                    </button>
                  ) : null
                }
              >
                <ParetoChart
                  data={analyticsModel.customerConcentration}
                  topCustomer={analyticsModel.customerConcentrationSummary.topCustomer}
                  topFiveShare={analyticsModel.customerConcentrationSummary.topFiveShare}
                  activeCustomers={analyticsModel.customerConcentrationSummary.activeCustomers}
                  onSelect={(value) => updateFilter("customer", value)}
                  activeKey={filters.customer !== "all" ? filters.customer : undefined}
                />
              </AnalyticsCard>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
              <AnalyticsCard
                title="Payment Agent Exposure"
                subtitle="Available credit, due exposure, and workload shown together as a risk matrix."
                action={
                  filters.paymentAgent !== "all" ? (
                    <button type="button" onClick={() => updateFilter("paymentAgent", "all")} className="text-[12px] font-medium text-brand">
                      Clear
                    </button>
                  ) : null
                }
              >
                <BubbleMatrix
                  rows={analyticsModel.paymentAgentExposure.map((row) => ({
                    key: row.key,
                    label: row.label,
                    x: row.availableCredit,
                    y: row.duePending,
                    size: row.bubbleSize,
                    color: row.risk === "High Exposure" ? "#dc2626" : row.risk === "Monitor" ? "#f59e0b" : "#16a34a",
                    title: `${row.label}
Advance payments: ${formatAmount(row.advancePayments)}
Order payments: ${formatAmount(row.creditUsed)}
Available credit: ${formatAmount(row.availableCredit)}
Due / pending: ${formatAmount(row.duePending)}
Orders: ${formatWhole(row.ordersCount)}
Risk: ${row.risk}`,
                  }))}
                  xLabel="Available Credit"
                  yLabel="Due / Pending"
                  onSelect={(value) => updateFilter("paymentAgent", value)}
                  activeKey={filters.paymentAgent !== "all" ? filters.paymentAgent : undefined}
                  valueFormatter={formatAmount}
                  yFormatter={formatAmount}
                />
              </AnalyticsCard>

              <AnalyticsCard
                title="Weekly Loading Volume"
                subtitle="Loaded CTNs use loading allocations as canonical. Unallocated CTNs are shown separately."
                action={
                  <div className="flex items-center gap-3 text-[12px] text-fg-subtle">
                    <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-sky-500" />Loaded</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" />Unallocated</span>
                  </div>
                }
              >
                <WeeklyLoadingVolume data={analyticsModel.weeklyLoadingVolume} />
              </AnalyticsCard>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.2fr_0.9fr]">
              <AnalyticsCard
                title="Product Demand Matrix"
                subtitle="Volume, value, and order count together to reveal high- and low-demand products."
                action={
                  filters.product !== "all" ? (
                    <button type="button" onClick={() => updateFilter("product", "all")} className="text-[12px] font-medium text-brand">
                      Clear
                    </button>
                  ) : null
                }
              >
                <BubbleMatrix
                  rows={analyticsModel.productDemandMatrix.map((row) => ({
                    key: row.key,
                    label: row.label,
                    subtitle: row.subtitle,
                    x: row.ctns,
                    y: row.value,
                    size: row.orderCount,
                    color: "#2563eb",
                    title: `${row.label}
${row.subtitle}
Ordered CTNs: ${formatWhole(row.ctns)}
Order value: ${formatAmount(row.value)}
Orders: ${formatWhole(row.orderCount)}`,
                  }))}
                  xLabel="Ordered CTNs"
                  yLabel="Order Value"
                  onSelect={(value) => updateFilter("product", value)}
                  activeKey={filters.product !== "all" ? filters.product : undefined}
                  valueFormatter={formatWhole}
                  yFormatter={formatAmount}
                />
              </AnalyticsCard>

              <AnalyticsCard title="Recent Orders" subtitle="Latest saved orders in the filtered dataset.">
                <CompactOrderTable rows={analyticsModel.recentOrders} />
              </AnalyticsCard>
            </div>
          </div>
        ) : null}

        {activeTab === "calendar" ? (
          <div className="space-y-4">
            <div className="card p-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="text-[22px] font-semibold text-fg">
                    {calendarMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                  </div>
                  <div className="mt-1 text-[13px] text-fg-subtle">
                    Dates show only real loading allocations. Unallocated remainder stays out of dated cells and remains in the loading list as Not Set.
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}
                  >
                    <ChevronLeft size={14} />
                    Previous
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setCalendarMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
                    Today
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}
                  >
                    Next
                    <ChevronRight size={14} />
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-3">
              {weekdayLabels.map((label) => (
                <div key={label} className="px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-subtle">
                  {label}
                </div>
              ))}
              {calendarGrid.map((day) => {
                const volumeRatio =
                  analyticsModel.kpis.loadedCtns > 0 && day.summary ? day.summary.totalCtns / Math.max(analyticsModel.kpis.loadedCtns, 1) : 0;
                const intensityClass =
                  volumeRatio > 0.18
                    ? "border-sky-200 bg-sky-50"
                    : volumeRatio > 0.08
                    ? "border-emerald-200 bg-emerald-50"
                    : day.summary
                    ? "border-amber-200 bg-amber-50/70"
                    : "border-border bg-bg-card";
                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    onClick={() => day.summary && setSelectedCalendarDate(day.dateKey)}
                    className={cn(
                      "min-h-[152px] rounded-[22px] border p-3 text-left transition-colors",
                      intensityClass,
                      day.summary ? "hover:border-fg hover:bg-bg-subtle/70" : "",
                      !day.inMonth ? "opacity-55" : "",
                      day.isToday ? "ring-2 ring-[var(--brand)]/30" : "",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className={cn("text-[13px] font-semibold", day.isToday ? "text-[var(--brand)]" : "text-fg")}>
                        {day.date.getDate()}
                      </div>
                      {day.summary ? (
                        <span className="rounded-full border border-border bg-bg-card/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">
                          {day.summary.ordersCount} orders
                        </span>
                      ) : null}
                    </div>
                    {day.summary ? (
                      <div className="mt-4 space-y-2 text-[12px] text-fg">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="rounded-xl bg-white/70 px-2.5 py-2">
                            <div className="text-[10px] uppercase tracking-[0.14em] text-fg-subtle">Lines</div>
                            <div className="mt-1 font-semibold tabular-nums">{formatWhole(day.summary.linesCount)}</div>
                          </div>
                          <div className="rounded-xl bg-white/70 px-2.5 py-2">
                            <div className="text-[10px] uppercase tracking-[0.14em] text-fg-subtle">CTNs</div>
                            <div className="mt-1 font-semibold tabular-nums">{formatWhole(day.summary.totalCtns)}</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="rounded-xl bg-white/70 px-2.5 py-2">
                            <div className="text-[10px] uppercase tracking-[0.14em] text-fg-subtle">PCS</div>
                            <div className="mt-1 font-semibold tabular-nums">{formatWhole(day.summary.totalPcs)}</div>
                          </div>
                          <div className="rounded-xl bg-white/70 px-2.5 py-2">
                            <div className="text-[10px] uppercase tracking-[0.14em] text-fg-subtle">Value</div>
                            <div className="mt-1 font-semibold tabular-nums">{formatAmount(day.summary.totalValue)}</div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-6 text-[12px] text-fg-subtle">No dated loading activity</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <LoadingDatePdfReviewModal
        open={!!reviewGroup}
        loadingDateLabel={reviewGroup?.loadingDateLabel || ""}
        orderNumbers={reviewGroup?.orderNumbers || []}
        rows={reviewGroup?.pdfRows || []}
        onClose={() => setReviewGroup(null)}
      />

      <DayDetailModal
        day={selectedCalendarDay}
        search={calendarDetailQuery}
        onSearchChange={setCalendarDetailQuery}
        onClose={() => {
          setSelectedCalendarDate(null);
          setCalendarDetailQuery("");
        }}
      />
    </PageShell>
  );
}
