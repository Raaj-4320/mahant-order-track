"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Copy, Download, Eye, Filter, GripVertical, List, Moon, Plus, Search, SquarePen, Sun, Trash2, Upload, X } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LoadingDateControl } from "@/components/orders/LoadingDateControl";
import { attachPaymentAgentPayments, type PrototypeCustomer, type PrototypeLoadingAllocation, type PrototypeOrder, type PrototypeOrderProduct, type PrototypePaymentAgent, type PrototypePaymentAgentPayment } from "./staticData";
import { createRecord, deleteRecord, loadRecords, updateRecord, uploadImage } from "./localApi";
import {
  buildLineWithLoadingAllocations,
  deriveMasterLoadingDate,
  extractOrderSequenceNumber,
  formatOrderSeriesSuggestion,
  getCanonicalLoadingAllocations,
  getDefaultMarkaFromSeries,
  getEffectiveLoadingDate,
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

const getOptimizedPrototypeImageUrl = (rawUrl?: unknown, size = 160) => {
  const url = textValue(rawUrl);
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/[^/]*(?:c_|w_|h_|q_|f_)/.test(url)) return url;
  return url.replace("/upload/", `/upload/c_fill,w_${size},h_${size},q_auto:eco,f_auto/`);
};

const formatMoney = (value: unknown) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const getSavedOrderSubtotal = (order: PrototypeOrder) => {
  const explicit = Number(order.subtotal || 0);
  if (explicit > 0 || textValue(order.subtotal).trim()) return explicit;
  return (order.order_products_json || []).reduce((sum, line) => sum + Number(line.line_amount || 0), 0);
};

const getSavedOrderShipping = (order: PrototypeOrder) => Number(order.shipping_price || 0);
const getSavedOrderDiscount = (order: PrototypeOrder) => Math.max(0, Number(order.discount || 0));
const getSavedOrderGrandTotal = (order: PrototypeOrder) => {
  const explicit = Number(order.grand_total || 0);
  if (explicit > 0 || textValue(order.grand_total).trim()) return explicit;
  return Math.max(0, getSavedOrderSubtotal(order) + getSavedOrderShipping(order) - getSavedOrderDiscount(order));
};
const getSavedOrderPaidAmount = (order: PrototypeOrder) => Number(order.paid_amount || 0);
const getSavedOrderDueAmount = (order: PrototypeOrder) => {
  const explicit = Number(order.due_amount || 0);
  if (explicit > 0 || textValue(order.due_amount).trim()) return explicit;
  return Math.max(0, getSavedOrderGrandTotal(order) - getSavedOrderPaidAmount(order));
};

const getOrderPaymentBreakdown = (order: PrototypeOrder, paymentAgentNameById?: Map<string, string>) => {
  const paidByAgent = new Map<string, number>();
  (order.payment_agent_allocations_json || []).forEach((allocation) => {
    const agentId = textValue(allocation.payment_agent_id || allocation.payment_by).trim();
    const agentName =
      textValue(allocation.payment_agent_name).trim()
      || paymentAgentNameById?.get(agentId)
      || "";
    const amount =
      Number(allocation.assigned_amount || 0)
      || Number(allocation.paid_now || 0)
      || (Array.isArray(allocation.events)
        ? allocation.events.reduce((sum, event) => sum + Number(event.amount || 0), 0)
        : 0);
    if (amount <= 0 || !agentName) return;
    paidByAgent.set(agentName, (paidByAgent.get(agentName) || 0) + amount);
  });
  return Array.from(paidByAgent.entries()).map(([name, amount]) => ({ name, amount }));
};

function OrderAmountHoverSummary({
  order,
  paymentAgentNameById,
}: {
  order: PrototypeOrder;
  paymentAgentNameById: Map<string, string>;
}) {
  const subtotal = getSavedOrderSubtotal(order);
  const shipping = getSavedOrderShipping(order);
  const discount = getSavedOrderDiscount(order);
  const finalAmount = getSavedOrderGrandTotal(order);
  const paidAmount = getSavedOrderPaidAmount(order);
  const dueAmount = getSavedOrderDueAmount(order);
  const paymentBreakdown = getOrderPaymentBreakdown(order, paymentAgentNameById);

  return (
    <div className="pointer-events-none absolute left-1/2 top-full z-20 mt-2 hidden w-[300px] -translate-x-1/2 rounded-[18px] border border-border bg-bg-card p-3 text-left shadow-card group-hover:block group-focus-within:block">
      <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-fg-subtle">Order Amount Summary</div>
      <div className="mt-3 space-y-2 text-[13px] text-fg">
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
        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-subtle">Paid Breakdown</div>
        <div className="mt-2 space-y-2 text-[13px] text-fg">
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
const LAST_SELECTED_ORDER_SERIES_KEY = "prototype-orders:lastSelectedSeries";
const CREATED_ORDER_SERIES_KEY = "prototype-orders:createdSeries";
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
  "payment_agent_allocations_json",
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
  events: string[];
};

type PrototypeOrderAllocationItem = NonNullable<PrototypeOrder["payment_agent_allocations_json"]>[number];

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
  const [loadingMessage, setLoadingMessage] = useState("Loading live order data...");
  const [errorMessage, setErrorMessage] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"history" | "drafts" | "payment-check">("history");
  const [category, setCategory] = useState("All");
  const [themeIconDark, setThemeIconDark] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerCloseConfirmOpen, setComposerCloseConfirmOpen] = useState(false);
  const [orderPickerOpen, setOrderPickerOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [paymentPickerOpen, setPaymentPickerOpen] = useState(false);
  const [paymentQuery, setPaymentQuery] = useState("");
  const [headerWechatOpen, setHeaderWechatOpen] = useState(false);
  const [seriesPickerOpen, setSeriesPickerOpen] = useState(false);
  const [showCreateSeriesModal, setShowCreateSeriesModal] = useState(false);
  const [seriesForm, setSeriesForm] = useState({ label: "", startNumber: "" });
  const [createdSeriesLabels, setCreatedSeriesLabels] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const parsed = JSON.parse(window.localStorage.getItem(CREATED_ORDER_SERIES_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === "string") : [];
    } catch {
      return [];
    }
  });
  const [selectedOrderSeriesLabel, setSelectedOrderSeriesLabel] = useState(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(LAST_SELECTED_ORDER_SERIES_KEY) || "";
  });
  const [customerPickerLineId, setCustomerPickerLineId] = useState<string | null>(null);
  const [selectedPickerOrderId, setSelectedPickerOrderId] = useState("");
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
  const [orderContextMenu, setOrderContextMenu] = useState<{ order: PrototypeOrder; x: number; y: number } | null>(null);
  const [lineLoadingDateModal, setLineLoadingDateModal] = useState<LineLoadingDateModalState | null>(null);
  const orderPickerRef = useRef<HTMLDivElement | null>(null);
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
  const deferredWechatId = useDeferredValue(composer.wechatId);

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
      events: [...entry.events],
    })),
    lines: value.lines.map((line, index) => ({
      ...line,
      line_number: textValue(line.line_number || index + 1),
      line_id: textValue(line.line_id || `line-${index}`),
    })),
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadRecords<PrototypeOrder>("/api/orders"),
      loadRecords<PrototypeCustomer>("/api/customers"),
      loadRecords<PrototypePaymentAgent>("/api/payment-agents"),
      loadRecords<PrototypePaymentAgentPayment>("/api/payment-agent-payments"),
    ])
      .then(([nextOrders, nextCustomers, nextPaymentAgents, nextPaymentAgentPayments]) => {
        if (cancelled) return;
        setOrders(nextOrders);
        setCustomers(nextCustomers);
        setPaymentAgents(attachPaymentAgentPayments(nextPaymentAgents, nextPaymentAgentPayments));
        setLoadingMessage("");
        setErrorMessage("");
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadingMessage("");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load live order data.");
      });
    return () => {
      cancelled = true;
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
      if (orderPickerOpen) {
        setOrderPickerOpen(false);
        return;
      }
      if (composerOpen) requestComposerClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [composerCloseConfirmOpen, composerOpen, customerPickerLineId, filterOpen, headerWechatOpen, orderPickerOpen, paymentPickerOpen, previewImage, seriesPickerOpen, viewOrder]);

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (orderPickerRef.current && !orderPickerRef.current.contains(target)) setOrderPickerOpen(false);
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
    const discovered = Array.from(
      new Set(
        orders
          .map((order) => getOrderSeriesLabel(order))
          .filter(Boolean),
      ),
    );
    return ["All", ...discovered];
  }, [orders]);

  const orderSeries = useMemo<PrototypeOrderSeries[]>(() => {
    const labels = Array.from(new Set([...categories.filter((item) => item !== "All"), ...createdSeriesLabels].filter(Boolean)));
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
    if (typeof window === "undefined" || !selectedOrderSeriesLabel) return;
    window.localStorage.setItem(LAST_SELECTED_ORDER_SERIES_KEY, selectedOrderSeriesLabel);
  }, [selectedOrderSeriesLabel]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(CREATED_ORDER_SERIES_KEY, JSON.stringify(createdSeriesLabels));
  }, [createdSeriesLabels]);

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

  const getPaymentAgentDisplayName = (allocation: PrototypeOrderAllocationItem) => {
    const agentId = textValue(allocation.payment_agent_id || allocation.payment_by).trim();
    const storedName = textValue(allocation.payment_agent_name).trim();
    if (storedName && storedName !== agentId) return storedName;
    return paymentAgentNameById.get(agentId) || storedName || "Not Paid";
  };

  const getPaymentAgentComposerName = (agentId: unknown, fallbackName?: unknown) => {
    const normalizedAgentId = textValue(agentId).trim();
    const normalizedFallbackName = textValue(fallbackName).trim();
    return paymentAgentNameById.get(normalizedAgentId) || normalizedFallbackName || "Payment Agent";
  };

  const currentCreditByAgentId = useMemo(() => {
    const isAdvancePayment = (type: string) => {
      const normalizedType = type.toLowerCase();
      return normalizedType.includes("opening") || normalizedType.includes("manual") || normalizedType.includes("payment history import");
    };
    const isCreditReturned = (type: string) => {
      const normalizedType = type.toLowerCase();
      return normalizedType.includes("credit returned") || normalizedType.includes("reversal");
    };
    const credits = new Map<string, number>();

    paymentAgents.forEach((agent) => {
      const advancePayments = (agent.payments_json || []).reduce((sum, payment) => {
        const type = textValue(payment.event_type || payment.event_source || payment.payment_record_type);
        return isAdvancePayment(type) ? sum + Number(payment.amount || 0) : sum;
      }, 0);
      credits.set(agent.agent_id, advancePayments);
    });

    orders.forEach((order) => {
      (order.payment_agent_allocations_json || []).forEach((allocation) => {
        const agentId = textValue(allocation.payment_agent_id || allocation.payment_by).trim();
        if (!agentId) return;
        const currentCredit = credits.get(agentId) || 0;
        const allocationType = textValue(allocation.source || allocation.settlement_status || allocation.note);
        const creditUsed = Number(allocation.credit_used || 0);
        const creditReturned = isCreditReturned(allocationType) ? Number(allocation.assigned_amount || allocation.paid_now || creditUsed || 0) : 0;
        credits.set(agentId, Math.max(0, currentCredit - creditUsed + creditReturned));
      });
    });

    return credits;
  }, [orders, paymentAgents]);

  const visibleOrders = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const status = (order.status || "saved").toLowerCase();
      if (mode === "drafts" && status !== "draft") return false;
      if (mode === "history" && status === "draft") return false;
      if (mode === "payment-check" && !order.payment_agent_allocations_json?.length) return false;
      if (filters.status !== "all" && status !== filters.status) return false;
      const lines = order.order_products_json || [];
      const hasLoadingDate = lines.some((line, index) => Boolean(getLineLoadingDateSummary(line, order.master_loading_date, index)));
      if (filters.loadingDate === "set" && !hasLoadingDate) return false;
      if (filters.loadingDate === "unset" && hasLoadingDate) return false;
      const hasPaymentAgent = Boolean(order.payment_agent_allocations_json?.length);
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
      if (category !== "All") {
        if (getOrderSeriesLabel(order) !== category) return false;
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
        ...(order.payment_agent_allocations_json || [])
          .map((entry) => getPaymentAgentDisplayName(entry))
          .filter(Boolean),
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [category, deferredQuery, filters, mode, orders, paymentAgentNameById]);

  const selectedPickerOrder = useMemo(
    () => orders.find((order) => order.order_id === selectedPickerOrderId) || visibleOrders[0] || null,
    [orders, selectedPickerOrderId, visibleOrders],
  );

  const customerSuggestions = useMemo(
    () =>
      Array.from(new Map(customers.map((customer) => [customer.customer_id, customer])).values())
        .filter((customer) => customer.customer_name)
        .sort((left, right) => left.customer_name.localeCompare(right.customer_name, undefined, { sensitivity: "base", numeric: true })),
    [customers],
  );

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

  const orderPickerItems = useMemo(() => {
    const uniqueOrders = new Map<string, PrototypeOrder>();
    orders.forEach((order) => {
      if (!uniqueOrders.has(order.order_id)) uniqueOrders.set(order.order_id, order);
    });
    return Array.from(uniqueOrders.values());
  }, [orders]);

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
    });
    setOrders((current) => current.map((entry) => entry.order_id === savedOrder.order_id ? savedOrder : entry));
    setSelectedOrder((current) => current?.order_id === savedOrder.order_id ? savedOrder : current);
    setViewOrder((current) => current?.order_id === savedOrder.order_id ? savedOrder : current);
    return savedOrder;
  };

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
        normalizeAllocationDrafts(line, index),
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

  const addLineLoadingAllocation = (line: PrototypeOrderProduct, lineIndex: number) => {
    const lineKey = getLineKey(line, lineIndex);
    updateLineLoadingAllocations(lineKey, (allocations) => [
      ...allocations,
      {
        loading_id: createLoadingAllocationId(line, lineIndex),
        ctns: "",
        loading_date: "",
        note: "",
      },
    ]);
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

  const saveLineLoadingDateModal = async () => {
    if (!lineLoadingDateModal || lineLoadingDateModal.saving) return;
    const { order, allocationsByLine } = lineLoadingDateModal;
    setLineLoadingDateModal((current) => current ? { ...current, saving: true } : current);
    const nextLines = (order.order_products_json || []).map((line, index) =>
      buildLineWithLoadingAllocations(line, allocationsByLine[getLineKey(line, index)] || [], index),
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

  const createLocalSeries = () => {
    const label = seriesForm.label.trim().toUpperCase();
    const startNumber = seriesForm.startNumber.trim();
    if (!label || !startNumber) return;
    const suggestion = formatOrderSeriesSuggestion(label, Number(startNumber));
    setCreatedSeriesLabels((current) => (current.includes(label) ? current : [...current, label]));
    setSelectedOrderSeriesLabel(label);
    applyOrderNumberToComposer(suggestion);
    setSeriesForm({ label: "", startNumber: "" });
    setShowCreateSeriesModal(false);
    setSeriesPickerOpen(false);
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
        order?.payment_agent_allocations_json?.map((allocation): ComposerPaymentByEntry => ({
          id: textValue(allocation.payment_agent_id || allocation.payment_by || allocation.allocation_id),
          name: getPaymentAgentComposerName(
            allocation.payment_agent_id || allocation.payment_by || allocation.allocation_id,
            allocation.payment_agent_name,
          ),
          credit: textValue(allocation.resulting_credit_balance || allocation.existing_credit || "0"),
          events: [textValue(allocation.assigned_amount || allocation.paid_now)],
        })) || [],
      lines: lineItems.map((line) => ({ ...line })),
      shipping: textValue(order?.shipping_price),
      discount: textValue(order?.discount ?? "0") || "0",
      notes: textValue(order?.notes),
    };
    setComposer(nextComposer);
    setInitialComposerSnapshot(buildComposerSnapshot(nextComposer));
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

  const composerHasUnsavedChanges = composerOpen && buildComposerSnapshot(composer) !== initialComposerSnapshot;

  const closeComposerImmediately = () => {
    setComposerCloseConfirmOpen(false);
    setComposerOpen(false);
    setSelectedOrder(null);
    setActiveImageTarget(null);
    setCustomerPickerLineId(null);
    setPaymentPickerOpen(false);
    setSeriesPickerOpen(false);
    setHeaderWechatOpen(false);
  };

  const requestComposerClose = () => {
    if (!composerOpen) return;
    if (!composerHasUnsavedChanges) {
      closeComposerImmediately();
      return;
    }
    setComposerCloseConfirmOpen(true);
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
    const paidAmount = composer.paymentBy.reduce(
      (sum, entry) => sum + entry.events.reduce((entrySum, amount) => entrySum + Number(amount || 0), 0),
      0,
    );
    const dueAmount = Math.max(0, grandTotal - paidAmount);
    const totalCtns = lines.reduce((sum, line) => sum + Number(line.ctns || 0), 0);
    const totalPcs = lines.reduce((sum, line) => sum + Number(line.total_pcs || 0), 0);
    const allocatedAmount = composer.paymentBy.reduce(
      (sum, entry) => sum + entry.events.reduce((entrySum, amount) => entrySum + Number(amount || 0), 0),
      0,
    );
    return {
      lines,
      subtotal,
      shipping,
      discount,
      grandTotal,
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
    if (composer.paymentBy.some((entry) => entry.events.some((amount) => Number(amount || 0) < 0))) {
      return "Payment allocation amounts cannot be negative.";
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
    const grandTotal = composerTotals.grandTotal;
    const allocations = composer.paymentBy.map((entry, index): PrototypeOrderAllocationItem => {
      const events = entry.events.map((amount, eventIndex) => ({
        event_id: `${selectedOrder?.order_id || "new"}-${entry.id || index}-event-${eventIndex}`,
        payment_agent_id: entry.id,
        payment_agent_name: entry.name,
        payment_by: entry.id,
        amount,
        note: "",
      }));
      const assignedAmount = entry.events.reduce((sum, amount) => sum + Number(amount || 0), 0);
      return {
        allocation_id: selectedOrder?.payment_agent_allocations_json?.[index]?.allocation_id || `${entry.id || "agent"}-${Date.now()}-${index}`,
        source: "split",
        payment_agent_id: entry.id,
        payment_agent_name: entry.name,
        payment_by: entry.id,
        assigned_amount: String(assignedAmount),
        paid_now: String(assignedAmount),
        note: "",
        existing_credit: "",
        credit_used: "",
        new_credit_created: "",
        payable_after_credit: "",
        remaining_payable: String(Math.max(0, grandTotal - assignedAmount)),
        resulting_credit_balance: entry.credit || "0",
        settlement_status: "",
        events,
      };
    });
    const paidAmount = composerTotals.paidAmount;
    const dueAmount = composerTotals.dueAmount;
    const orderNumber = composer.orderNumber.trim() || selectedOrder?.order_number || `ORDER-${Date.now()}`;
    const orderId = selectedOrder?.order_id || `ord-${Date.now()}`;
    const orderSeriesLabel = normalizeOrderSeriesLabel(orderNumber, selectedOrder?.order_prefix);
    return {
      ...(selectedOrder || {}),
      order_id: orderId,
      order_number: orderNumber,
      order_date: composer.date,
      created_at: selectedOrder?.created_at || now,
      updated_at: now,
      saved_at: now,
      status,
      payment_status: dueAmount <= 0 ? "paid" : paidAmount > 0 ? "partial" : "pending",
      wechat_id: composer.wechatId,
      order_prefix: orderSeriesLabel,
      order_sequence_number: extractOrderSequenceNumber(orderNumber),
      master_loading_date: deriveMasterLoadingDate(lines, selectedOrder?.master_loading_date),
      notes: composer.notes,
      shipping_price: composer.shipping || "0",
      discount: String(discount),
      subtotal: String(subtotal),
      grand_total: String(grandTotal),
      paid_amount: String(paidAmount),
      due_amount: String(dueAmount),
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
      payment_agent_allocations_json: allocations,
    };
  };

  const buildOrderPatch = (currentOrder: PrototypeOrder, nextOrder: PrototypeOrder): Partial<PrototypeOrder> => {
    const changes = EDITABLE_ORDER_PATCH_FIELDS.reduce<Partial<PrototypeOrder>>((patch, field) => {
      if (!isSameSerializedValue(currentOrder[field], nextOrder[field])) {
        (patch as Record<string, unknown>)[field] = nextOrder[field];
      }
      return patch;
    }, {});
    if (Object.keys(changes).length === 0) return changes;
    changes.updated_at = nextOrder.updated_at;
    changes.saved_at = nextOrder.saved_at;
    return changes;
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
      setSelectedOrder(savedOrder);
      setSelectedPickerOrderId(savedOrder.order_id);
      const nextSavedComposer = {
        date: savedOrder.order_date || composer.date,
        orderNumber: savedOrder.order_number || composer.orderNumber,
        wechatId: textValue(savedOrder.wechat_id),
        paymentBy:
          savedOrder.payment_agent_allocations_json?.map((allocation): ComposerPaymentByEntry => ({
            id: textValue(allocation.payment_agent_id || allocation.payment_by || allocation.allocation_id),
            name: getPaymentAgentComposerName(
              allocation.payment_agent_id || allocation.payment_by || allocation.allocation_id,
              allocation.payment_agent_name,
            ),
            credit: textValue(allocation.resulting_credit_balance || allocation.existing_credit || "0"),
            events: [textValue(allocation.assigned_amount || allocation.paid_now)],
        })) || [],
        lines: savedOrder.order_products_json?.map((line) => ({ ...line })) || [],
        shipping: textValue(savedOrder.shipping_price),
        discount: textValue(savedOrder.discount ?? "0") || "0",
        notes: textValue(savedOrder.notes),
      };
      setComposer(nextSavedComposer);
      setInitialComposerSnapshot(buildComposerSnapshot(nextSavedComposer));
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

  return (
    <PageShell title="Order Booking">
      <div className="flex w-full flex-col gap-4 p-4">
        {loadingMessage ? (
          <div className="rounded-2xl border border-border bg-bg-card px-4 py-3 text-[13px] text-fg-subtle">{loadingMessage}</div>
        ) : null}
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
          <div className="relative z-40" ref={orderPickerRef}>
            <Button
              variant="secondary"
              onClick={() => {
                setOrderPickerOpen((current) => !current);
                setFilterOpen(false);
                setPaymentPickerOpen(false);
              }}
            >
              <List size={14} />
              Order {selectedPickerOrder?.order_number || "-"}
              <ChevronDown size={14} />
            </Button>
            {orderPickerOpen ? (
              <div className="absolute left-0 top-full z-50 mt-2 max-h-[320px] w-72 overflow-y-auto rounded-xl border border-border bg-bg-card p-1.5 shadow-card">
                {orderPickerItems.map((order) => {
                  const orderSeries = getOrderSeriesLabel(order) || "Uncategorized";
                  return (
                  <button
                    key={order.order_id}
                    type="button"
                    onClick={() => {
                      setSelectedPickerOrderId(order.order_id);
                      setOrderPickerOpen(false);
                    }}
                    className="block w-full rounded-md px-2.5 py-2 text-left text-[12.5px] transition-colors hover:bg-bg-subtle"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[14px] font-semibold">{order.order_number}</span>
                      <span className="text-[11px] text-fg-subtle">{order.order_date || "-"}</span>
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-fg-muted">
                      {orderSeries} | {order.order_products_json?.length || 0} lines | {Number(order.grand_total || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                    </div>
                  </button>
                  );
                })}
              </div>
            ) : null}
          </div>
          <div className="relative z-40" ref={filterRef}>
            <Button
              variant="secondary"
              onClick={() => {
                setFilterOpen((current) => !current);
                setOrderPickerOpen(false);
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
              setOrderPickerOpen(false);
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
          <Button variant={mode === "payment-check" ? "primary" : "secondary"} onClick={() => setMode((current) => (current === "payment-check" ? "history" : "payment-check"))}>
            Cross Verify Payment Agent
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
                  const firstLine = getFirstLine(order);
                  const lines = order.order_products_json || [];
                  const hasLoadingDate = lines.some((line, index) => Boolean(getLineLoadingDateSummary(line, order.master_loading_date, index)));
                  const paidBy =
                    (order.payment_agent_allocations_json || [])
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
                          hasLoadingDate ? "bg-emerald-50/85 dark:bg-emerald-500/12" : ""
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
                          <div className="text-[18px] font-bold leading-tight text-fg">{order.order_number}</div>
                          <div className="mt-1 text-[12px] text-fg-subtle">
                            {order.order_date
                              ? Number.isNaN(new Date(order.order_date).getTime())
                                ? order.order_date
                                : new Date(order.order_date).toLocaleDateString("en-GB")
                              : "Set date"}
                          </div>
                        </div>
                        <div className={`min-w-0 px-1 py-1.5 text-center text-[14.5px] font-semibold leading-tight ${order.wechat_id ? "text-fg" : "text-[var(--danger)]"}`}>
                          {order.wechat_id || "Not Set"}
                        </div>
                        <div className="min-w-0 px-0.5 py-1.5">
                          <div className="mx-auto grid h-[74px] w-[74px] place-items-center overflow-hidden rounded-lg border border-border bg-bg-subtle">
                            {textValue(firstLine?.product_photo_url) ? (
                              <img src={getOptimizedPrototypeImageUrl(firstLine?.product_photo_url, 160)} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                            ) : (
                              <span className="text-[10px] text-fg-subtle">-</span>
                            )}
                          </div>
                        </div>
                        <div className="min-w-0 px-1 py-1.5 text-center">
                          <div className="text-[14px] font-semibold leading-tight text-fg">{firstLine?.marka || "-"}</div>
                          <div className="mt-1 text-[12px] leading-tight text-fg-subtle">{[firstLine?.detail1, firstLine?.detail2, firstLine?.detail3].filter(Boolean).join(" | ") || "-"}</div>
                        </div>
                        <div className="px-1 py-1.5 text-center text-[14px] font-semibold">{firstLine?.ctns || "0"}</div>
                        <div className="px-1 py-1.5 text-center text-[14px] font-semibold">{firstLine?.pcs_per_ctn || "0"}</div>
                        <div className="px-1 py-1.5 text-center text-[14px] font-semibold">{firstLine?.total_pcs || "0"}</div>
                        <div className="px-1 py-1.5 text-center text-[14px] font-semibold">{firstLine?.rate_per_pcs || "0"}</div>
                        <div className="group relative px-1 py-1.5 text-center">
                          <div className="text-[15px] font-bold text-emerald-700">{formatMoney(order.grand_total || 0)}</div>
                          {Number(order.due_amount || 0) > 0 ? (
                            <div className="text-[15px] font-bold text-rose-600">{formatMoney(order.due_amount || 0)}</div>
                          ) : null}
                                  <OrderAmountHoverSummary order={order} paymentAgentNameById={paymentAgentNameById} />
                        </div>
                        <div className={`px-1 py-1.5 text-center text-[13.5px] font-semibold ${firstLine?.customer_name ? "text-fg" : "text-[var(--danger)]"}`}>
                          {firstLine?.customer_name || "Not Set"}
                        </div>
                        <div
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
                          {firstLine ? (
                            <div className="mb-1 truncate text-[11px] font-medium text-fg-subtle">
                              {getLineLoadingDateSummary(firstLine, order.master_loading_date, 0) || "Not Set"}
                            </div>
                          ) : null}
                          <LoadingDateControl
                            compact
                            value={getEffectiveLoadingDate(firstLine, order.master_loading_date)}
                            displayLabel="Set date"
                            onChange={(next) => { void saveInlineLineLoadingDate(order, 0, next || ""); }}
                            buttonClassName={`${
                              getEffectiveLoadingDate(firstLine, order.master_loading_date)
                                ? "border-emerald-300 bg-emerald-100/80 text-emerald-700"
                                : "border-border bg-white text-fg-subtle"
                            }`}
                            portalWidth={260}
                          />
                        </div>
                        <div className={`px-1 py-1.5 text-center text-[13.5px] font-semibold leading-tight ${paidBy === "Not Paid" ? "text-[var(--danger)]" : "text-fg"}`}>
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

                      {lines.length > 1 ? (
                        <div className="border-t border-border bg-bg-subtle/20">
                          {lines.slice(1).map((line, lineOffset) => (
                            <div
                              key={line.line_id}
                              className={`grid items-center border-b border-border/70 text-[13px] text-fg-subtle last:border-b-0 ${
                                getLineLoadingDateSummary(line, order.master_loading_date, lineOffset + 1) ? "bg-emerald-50/65 dark:bg-emerald-500/10" : ""
                              }`}
                              style={{ gridTemplateColumns: orderGridTemplate }}
                            >
                              <div className="px-1 py-1.5 text-center text-fg-muted">↳ {order.order_number}</div>
                              <div className={`px-1 py-1.5 text-center font-medium ${order.wechat_id ? "text-fg" : "text-[var(--danger)]"}`}>{order.wechat_id || "Not Set"}</div>
                              <div className="px-0.5 py-1.5">
                                <div className="mx-auto grid h-[74px] w-[74px] place-items-center overflow-hidden rounded-lg border border-border bg-bg-card">
                                  {textValue(line.product_photo_url) ? <img src={getOptimizedPrototypeImageUrl(line.product_photo_url, 160)} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" /> : <span className="text-[10px]">-</span>}
                                </div>
                              </div>
                              <div className="px-1 py-1.5 text-center">
                                <div className="font-semibold leading-tight text-fg">{line.marka || "-"}</div>
                                <div className="mt-1 text-[12px] leading-tight">{[line.detail1, line.detail2, line.detail3].filter(Boolean).join(" | ") || "-"}</div>
                              </div>
                              <div className="px-1 py-1.5 text-center font-semibold">{line.ctns || "0"}</div>
                              <div className="px-1 py-1.5 text-center font-semibold">{line.pcs_per_ctn || "0"}</div>
                              <div className="px-1 py-1.5 text-center font-semibold">{line.total_pcs || "0"}</div>
                              <div className="px-1 py-1.5 text-center font-semibold">{line.rate_per_pcs || "0"}</div>
                              <div className="px-1 py-1.5 text-center font-semibold text-emerald-700">{Number(line.line_amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div>
                              <div className="px-1 py-1.5 text-center font-medium">{line.customer_name || "Not Set"}</div>
                              <div
                                className="px-1 py-1.5 text-center"
                                onContextMenu={(event) => {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  openLineLoadingDateModal(order);
                                }}
                              >
                                <div className="mb-1 truncate text-[11px] font-medium text-fg-subtle">
                                  {getLineLoadingDateSummary(line, order.master_loading_date, lineOffset + 1) || "Not Set"}
                                </div>
                                <LoadingDateControl
                                  compact
                                  value={getEffectiveLoadingDate(line, order.master_loading_date)}
                                  displayLabel="Set date"
                                  onChange={(next) => { void saveInlineLineLoadingDate(order, lineOffset + 1, next || ""); }}
                                  buttonClassName={`${
                                    getEffectiveLoadingDate(line, order.master_loading_date)
                                      ? "border-emerald-300 bg-emerald-100/80 text-emerald-700"
                                      : "border-border bg-white text-fg-subtle"
                                  }`}
                                  portalWidth={260}
                                />
                              </div>
                              <div className="px-1 py-1.5 text-center font-medium leading-tight">{paidBy}</div>
                              <div />
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}

                {visibleOrders.length === 0 ? (
                  <div className="rounded-[18px] border border-dashed border-border bg-bg-subtle/20 px-6 py-14 text-center text-fg-subtle">
                    No orders match the current prototype filters.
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
            className="mx-auto w-full max-w-6xl rounded-[24px] border border-border bg-bg-card shadow-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border-b border-border px-5 py-4">
              <div className="text-[20px] font-semibold text-fg">Set Loading Date</div>
              <div className="mt-1 text-[13px] text-fg-subtle">{lineLoadingDateModal.order.order_number || "Order"}</div>
            </div>

            <div className="overflow-x-auto px-5 py-4">
              <table className="w-full min-w-[1180px] border-collapse text-[13px]">
                <thead className="text-[11px] uppercase tracking-[0.04em] text-fg-subtle">
                  <tr className="border-b border-border">
                    <th className="px-3 py-2 text-left">Image</th>
                    <th className="px-3 py-2 text-left">Product</th>
                    <th className="px-3 py-2 text-center">Total CTNS</th>
                    <th className="px-3 py-2 text-left">Allocations</th>
                    <th className="px-3 py-2 text-center">Allocated</th>
                    <th className="px-3 py-2 text-center">Remaining</th>
                  </tr>
                </thead>
                <tbody>
                  {(lineLoadingDateModal.order.order_products_json || []).map((line, index) => {
                    const lineKey = getLineKey(line, index);
                    const allocations = lineLoadingDateModal.allocationsByLine[lineKey] || [];
                    const imageUrl = textValue(line.product_photo_url || line.dimension_photo_url);
                    const allocatedCtns = allocations.reduce((sum, allocation) => {
                      const nextValue = Number(allocation.ctns || 0);
                      return sum + (Number.isFinite(nextValue) ? nextValue : 0);
                    }, 0);
                    const totalCtns = getLineCtns(line);
                    const remainingCtns = Math.max(0, Number((totalCtns - allocatedCtns).toFixed(6)));
                    const rowSummary = getLineLoadingDateSummary(
                      buildLineWithLoadingAllocations(line, allocations, index),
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
                            {allocations.length === 0 ? (
                              <div className="rounded-xl border border-dashed border-border px-3 py-3 text-[12px] text-fg-subtle">
                                No allocations yet. Add a loading split for this line.
                              </div>
                            ) : null}
                            {allocations.map((allocation) => (
                              <div key={allocation.loading_id} className="grid grid-cols-[120px_160px_minmax(0,1fr)_32px] items-center gap-2 rounded-xl border border-border/70 bg-bg-subtle/20 px-3 py-2">
                                <Input
                                  value={allocation.ctns}
                                  onChange={(event) => updateLineLoadingAllocationField(lineKey, allocation.loading_id, "ctns", event.target.value)}
                                  placeholder="CTNs"
                                  className="h-10 text-[13px] tabular-nums"
                                />
                                <Input
                                  type="date"
                                  value={allocation.loading_date}
                                  onChange={(event) => updateLineLoadingAllocationField(lineKey, allocation.loading_id, "loading_date", event.target.value)}
                                  className={`h-10 text-[13px] ${allocation.loading_date && !isValidLoadingDate(allocation.loading_date) ? "border-rose-300" : ""}`}
                                />
                                <Input
                                  value={allocation.note}
                                  onChange={(event) => updateLineLoadingAllocationField(lineKey, allocation.loading_id, "note", event.target.value)}
                                  placeholder="Optional note"
                                  className="h-10 text-[13px]"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeLineLoadingAllocation(lineKey, allocation.loading_id)}
                                  className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-500 transition-colors hover:bg-rose-50"
                                  aria-label="Remove loading allocation"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                            <Button type="button" variant="secondary" size="sm" onClick={() => addLineLoadingAllocation(line, index)}>
                              + Add Allocation
                            </Button>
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
              <h3 className="text-[18px] font-semibold">Order Details</h3>
              <div className="flex items-center gap-2" data-export-hidden="true">
                <Button type="button" size="sm" variant="secondary" className="gap-1" onClick={() => { void downloadPreviewAsPdf(); }} disabled={pdfState === "saving"}>
                  <Download size={14} />
                  {pdfState === "saving" ? "Downloading..." : pdfState === "saved" ? "Downloaded" : pdfState === "failed" ? "PDF failed" : "Download PDF"}
                </Button>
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
                <div className="mb-1 text-[13px] font-semibold text-fg-muted">Payment By</div>
                <div className="flex max-w-full flex-wrap gap-2 pb-2">
                  {composer.paymentBy.map((entry, index) => (
                    <div key={`${entry.id}-${index}`} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-border bg-bg-card px-3 text-[14px]">
                      <span className="max-w-[150px] truncate font-semibold">{entry.name || "Payment Agent"}</span>
                      <span className="text-[12.5px] font-bold text-emerald-600">
                        {Number(currentCreditByAgentId.get(entry.id) ?? entry.credit ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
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
                  ))}
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentPickerOpen((current) => !current);
                        setCustomerPickerLineId(null);
                        setOrderPickerOpen(false);
                        setFilterOpen(false);
                      }}
                      className="inline-flex h-10 shrink-0 items-center rounded-xl border border-border bg-bg-card px-4 text-[13px] font-medium"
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
                            paymentSuggestions.map((agent) => (
                              <button
                                key={agent.agent_id}
                                type="button"
                                onMouseDown={(event) => {
                                  event.preventDefault();
                                  const defaultAmount =
                                    composer.paymentBy.length === 0 && composerTotals.grandTotal > 0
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
                                          events: [defaultAmount],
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
                                  <span className="shrink-0 text-[12px] font-bold tabular-nums text-emerald-600">
                                    {Number(currentCreditByAgentId.get(agent.agent_id) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-[11px] text-fg-subtle">Available credit</div>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
              <label className="flex flex-col gap-1 text-[13px] text-fg-muted">
                <span className="font-semibold">Date</span>
                <Input type="date" value={composer.date} onChange={(event) => setComposer((current) => ({ ...current, date: event.target.value }))} />
              </label>
              <label className="flex flex-col gap-1 text-[13px] text-fg-muted">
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
                        <button
                          key={series.id}
                          type="button"
                          onMouseDown={(event) => {
                            event.preventDefault();
                            applySeriesToComposer(series);
                          }}
                          className={`block w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-bg-subtle ${
                            selectedOrderSeries?.id === series.id ? "bg-bg-subtle" : ""
                          }`}
                        >
                          <div className="text-[13px] font-semibold text-fg">{series.suggestion}</div>
                          <div className="mt-0.5 text-[11px] text-fg-subtle">Series {series.label}</div>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </label>
              <label className="flex flex-col gap-1 text-[13px] text-fg-muted">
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
                          className="block w-full px-3 py-2 text-left text-[12px] hover:bg-bg-subtle"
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
                  return (
                  <div
                    key={lineId}
                    onDragOver={(event) => event.preventDefault()}
                    onDragEnter={(event) => {
                      event.preventDefault();
                      if (draggingLineId) moveComposerLine(draggingLineId, lineId);
                    }}
                    className={`grid items-center gap-2 border-b border-border/70 px-2 py-3 transition-all duration-200 ease-out ${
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
                      onChange={(event) => {
                        setManuallyEditedMarkaLineIds((current) => current.includes(lineId) ? current : [...current, lineId]);
                        updateComposerLine(index, { marka: event.target.value });
                      }}
                    />
                    <Input compact placeholder="Detail 1" value={line.detail1 || ""} onChange={(event) => updateComposerLine(index, { detail1: event.target.value })} />
                    <Input compact placeholder="Detail 2" value={line.detail2 || ""} onChange={(event) => updateComposerLine(index, { detail2: event.target.value })} />
                    <Input compact placeholder="Detail 3" value={line.detail3 || ""} onChange={(event) => updateComposerLine(index, { detail3: event.target.value })} />
                    <Input compact value={line.ctns || ""} onChange={(event) => updateComposerLine(index, { ctns: event.target.value })} />
                    <Input compact value={line.pcs_per_ctn || ""} onChange={(event) => updateComposerLine(index, { pcs_per_ctn: event.target.value })} />
                    <div className="rounded-lg bg-emerald-500/10 px-2 py-1.5 text-center text-[12.5px] font-semibold text-[var(--success)] tabular-nums">{line.total_pcs || "0"}</div>
                    <Input compact value={line.rate_per_pcs || ""} onChange={(event) => updateComposerLine(index, { rate_per_pcs: event.target.value })} />
                    <div className="rounded-lg bg-bg-subtle/70 px-2 py-1.5 text-center text-[13.5px] font-semibold tabular-nums">{Number(line.line_amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div>
                    <div className="relative z-40" data-order-customer-picker>
                      <Input
                        compact
                        value={line.customer_name || ""}
                        onFocus={() => {
                          setCustomerPickerLineId(textValue(line.line_id) || String(index));
                          setPaymentPickerOpen(false);
                          setOrderPickerOpen(false);
                          setFilterOpen(false);
                        }}
                        onChange={(event) => {
                          const nextValue = event.target.value;
                          setCustomerPickerLineId(textValue(line.line_id) || String(index));
                          setComposer((current) => ({ ...current, lines: current.lines.map((entry, currentIndex) => currentIndex === index ? { ...entry, customer_id: "", customer_name: nextValue } : entry) }));
                        }}
                      />
                      {customerPickerLineId === (textValue(line.line_id) || String(index)) ? (
                        <div className="absolute left-0 top-full z-[80] mt-1 max-h-52 w-64 overflow-auto rounded-xl border border-border bg-bg-card p-1.5 shadow-card">
                          {customerSuggestions
                            .filter((customer) => {
                              const normalizedCustomerQuery = textValue(line.customer_name).trim().toLowerCase();
                              return !normalizedCustomerQuery || customer.customer_name.toLowerCase().includes(normalizedCustomerQuery);
                            })
                            .slice(0, 8)
                            .map((customer) => (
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
                                  setCustomerPickerLineId(null);
                                }}
                                className="block w-full rounded-lg px-2 py-2 text-left text-[12.5px] transition-colors hover:bg-bg-subtle"
                              >
                                <div className="font-semibold text-fg">{customer.customer_name}</div>
                              </button>
                            ))}
                          {customerSuggestions.filter((customer) => {
                            const normalizedCustomerQuery = textValue(line.customer_name).trim().toLowerCase();
                            return !normalizedCustomerQuery || customer.customer_name.toLowerCase().includes(normalizedCustomerQuery);
                          }).length === 0 ? (
                            <div className="px-2 py-2 text-[12px] text-fg-subtle">No matching customer</div>
                          ) : null}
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
                      className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-medium text-fg-muted transition-colors hover:bg-bg-subtle/40 hover:text-fg disabled:cursor-not-allowed disabled:opacity-45"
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
                      className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-medium text-fg-muted transition-colors hover:bg-bg-subtle/40 hover:text-fg"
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
                      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Payment Agent Breakdown</div>
                      <span className="rounded-full border border-border px-3 py-1 text-[12px]">Total: {composerTotals.grandTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                      <span className="rounded-full border border-border px-3 py-1 text-[12px]">Paid: {composerTotals.paidAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                      <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[12px] text-amber-700">Order Due: {composerTotals.dueAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                      <span className="rounded-full border border-border px-3 py-1 text-[12px]">Remaining Allocation: {composerTotals.remainingAllocation.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-b border-border/70 pb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">
                      <div>Agent</div>
                      <div className="w-[86px] text-right">Action</div>
                    </div>
                    <div className="divide-y divide-border/70">
                      {composer.paymentBy.length === 0 ? (
                        <div className="py-5 text-[13px] text-fg-subtle">
                          No payment agent selected. Use the Payment By + Add button above to add one.
                        </div>
                      ) : null}
                      {composer.paymentBy.map((entry, agentIndex) => (
                        <div key={`${entry.id}-${agentIndex}`} className="flex items-center justify-between gap-4 py-2">
                          <div className="min-w-0 flex items-center gap-3">
                            <div className="truncate text-[16px] font-semibold text-fg">{entry.name || "Payment Agent"}</div>
                            <div className="shrink-0 text-[13px] font-medium text-fg-subtle">
                              Credit left: {Number(currentCreditByAgentId.get(entry.id) ?? entry.credit ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center justify-end gap-2">
                            <div className="flex max-w-[470px] flex-wrap items-center justify-end gap-2">
                              {entry.events.map((amount, eventIndex) => (
                                <div key={`${entry.id}-${agentIndex}-${eventIndex}`} className="flex shrink-0 items-center gap-1.5">
                                  <span className="text-[13px] text-fg-subtle">#{eventIndex + 1}</span>
                                  <Input
                                    compact
                                    value={amount}
                                    className="w-[84px]"
                                    onChange={(event) => setComposer((current) => ({
                                      ...current,
                                      paymentBy: current.paymentBy.map((paymentEntry, currentIndex) =>
                                        currentIndex === agentIndex
                                          ? {
                                              ...paymentEntry,
                                              events: paymentEntry.events.map((entryAmount, currentEventIndex) =>
                                                currentEventIndex === eventIndex ? event.target.value : entryAmount,
                                              ),
                                            }
                                          : paymentEntry,
                                        ),
                                    }))}
                                  />
                                  <span className="min-w-[86px] text-right text-[11px] font-medium text-fg-subtle">
                                    Left: {Math.max(0, Number(currentCreditByAgentId.get(entry.id) ?? entry.credit ?? 0) - Number(amount || 0)).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setComposer((current) => ({
                                      ...current,
                                      paymentBy: current.paymentBy.map((paymentEntry, currentIndex) =>
                                        currentIndex === agentIndex
                                          ? {
                                              ...paymentEntry,
                                              events: paymentEntry.events.length > 1
                                                ? paymentEntry.events.filter((_, currentEventIndex) => currentEventIndex !== eventIndex)
                                                : paymentEntry.events,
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
                                  currentIndex === agentIndex ? { ...paymentEntry, events: [...paymentEntry.events, ""] } : paymentEntry,
                                ),
                              }))}
                            >
                              + Add
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-[18px] border border-border px-4 py-4">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Settlement Summary</div>
                    <div className="mt-4 grid grid-cols-7 gap-x-5 gap-y-4 text-[12px]">
                      <div><div className="text-fg-subtle">Subtotal</div><div className="mt-1 text-[16px] font-semibold text-amber-600">{composerTotals.subtotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div></div>
                      <div><div className="text-fg-subtle">Paid</div><div className="mt-1 text-[16px] font-semibold text-sky-600">{composerTotals.paidAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div></div>
                      <div><div className="text-fg-subtle">Order Due</div><div className="mt-1 text-[16px] font-semibold text-amber-600">{composerTotals.dueAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div></div>
                      <div>
                        <div className="text-fg-subtle">Shipping</div>
                        <Input
                          compact
                          value={composer.shipping}
                          onChange={(event) => setComposer((current) => ({ ...current, shipping: event.target.value }))}
                          className="mt-1 h-8 w-full min-w-[84px] text-[13px] font-semibold text-sky-600"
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
                      <div><div className="text-fg-subtle">Grand Total</div><div className="mt-1 text-[16px] font-semibold text-amber-600">{composerTotals.grandTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div></div>
                      <div><div className="text-fg-subtle">CTNs / PCS</div><div className="mt-1 text-[16px] font-semibold">{composerTotals.totalCtns} / {composerTotals.totalPcs}</div></div>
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

      {showCreateSeriesModal ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4" onClick={() => setShowCreateSeriesModal(false)}>
          <div className="card w-full max-w-md space-y-4 p-4" onClick={(event) => event.stopPropagation()}>
            <div className="space-y-1">
              <div className="text-lg font-semibold">Add New Series</div>
              <div className="text-sm text-fg-subtle">Create a local prototype order-number series and switch this order to it.</div>
            </div>
            <label className="flex flex-col gap-1 text-sm text-fg-muted">
              <span>Series Label</span>
              <Input
                value={seriesForm.label}
                onChange={(event) => setSeriesForm((current) => ({ ...current, label: event.target.value }))}
                placeholder="LLL"
                autoFocus
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-fg-muted">
              <span>Starting Number</span>
              <Input
                value={seriesForm.startNumber}
                onChange={(event) => setSeriesForm((current) => ({ ...current, startNumber: event.target.value.replace(/[^\d]/g, "") }))}
                placeholder="501"
                inputMode="numeric"
              />
            </label>
            <div className="rounded-lg border border-border bg-bg-subtle px-3 py-2">
              <div className="text-[11px] uppercase tracking-wide text-fg-subtle">Preview</div>
              <div className="mt-1 text-base font-semibold text-fg">
                {seriesForm.label.trim() && seriesForm.startNumber.trim()
                  ? `${seriesForm.label.trim().toUpperCase()}-${seriesForm.startNumber.trim()}`
                  : "-"}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowCreateSeriesModal(false)}>
                Cancel
              </Button>
              <Button type="button" variant="primary" onClick={createLocalSeries}>
                Create Series
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}
