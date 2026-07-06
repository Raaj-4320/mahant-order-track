import type { Order, PaymentAgent } from "@/lib/types";
import { orderTotal } from "@/lib/types";
import type { OrderNumberSeriesService, PaymentAgentsService } from "@/services/contracts";
import { areBusinessValuesEqual } from "@/lib/firebase/noopWrite";
import { isPaymentAgentActive } from "@/lib/orderDisplay";
import { executeOrderSettlementChange } from "@/services/orders/orderSettlementExecution";
import {
  runOrderCustomerLedgerSync,
  runOrderLifecycleSync,
  runOrderPaymentAgentSettlement,
  runOrderProductSync,
  runOrderSeriesSync,
  type OrderSaveSideEffectResult,
} from "@/services/orders/orderSaveSideEffects";

type SaveOrderCanonicalDeps = {
  isFirebaseOrdersMode: boolean;
  upsertFirebaseOrder: (order: Order) => Promise<Order>;
  upsertLocalOrder: (order: Order) => Promise<Order> | Order;
  existingOrders: Order[];
  recalculateFromOrders: (orders: Order[]) => Promise<unknown>;
  reconcilePaymentAgents?: () => Promise<unknown>;
};

type SaveOrderCanonicalOptions = {
  reconcilePaymentAgents?: boolean;
};

type SaveOrderCanonicalAction = "upsertOrder" | "autosaveDraft" | "archiveOrder" | "deleteOrder";

type SaveOrderCanonicalActionDeps<TPayload, TResult> = {
  perform: (payload: TPayload) => Promise<TResult> | TResult;
};

type OrderSaveSideEffectPlanInput = {
  currentOrder: Order | null | undefined;
  nextOrder: Order | null | undefined;
  isFirebaseOrdersMode: boolean;
  hasSavedPaymentAgentLink: boolean;
  hadPreviousPaymentAgentLink: boolean;
};

type SaveAuditLike = {
  mark: (step: string, metadata?: Record<string, unknown>) => void;
};

export type OrderSaveSideEffectPlan = {
  shouldRunSideEffects: boolean;
  runSeriesSync: boolean;
  runProductSync: boolean;
  runPaymentAgentSettlement: boolean;
  runCustomerLedger: boolean;
  runLifecycleSync: boolean;
};

export type RunOrderSaveSideEffectsContext = {
  saveAudit: SaveAuditLike;
  plan: OrderSaveSideEffectPlan;
  orderNumberSeriesService: OrderNumberSeriesService;
  paymentAgentsService: PaymentAgentsService;
  savedOrder: Order;
  mergedOrders: Order[];
  result: OrderSaveSideEffectResult;
  editingOrderId: string | null;
  removedLineIds: string[];
  editingOrder: Order | null | undefined;
  knownCustomerIdsBeforeSave: Set<string>;
  knownPaymentAgentIdsBeforeSave: Set<string>;
  isFirebaseOrdersMode: boolean;
  persistSettlementSnapshot: (order: Order) => Promise<Order>;
};

export type FullSaveOrderContext = {
  saveAudit: SaveAuditLike;
  currentOrder: Order | null | undefined;
  upsertFirebaseOrder: (order: Order) => Promise<Order>;
  upsertLocalOrder: (order: Order) => Promise<Order> | Order;
  activeOrders: Order[];
  orderNumberSeriesService: OrderNumberSeriesService;
  paymentAgentsService: PaymentAgentsService;
  editingOrderId: string | null;
  removedLineIds: string[];
  knownCustomerIdsBeforeSave: Set<string>;
  knownPaymentAgentIdsBeforeSave: Set<string>;
  isFirebaseOrdersMode: boolean;
  selectedPaymentAgentId?: string | null;
  onPersisted?: (savedOrder: Order) => Promise<void> | void;
  persistSettlementSnapshot: (order: Order) => Promise<Order>;
  paymentAgents: PaymentAgent[];
};

export type FullSaveOrderPayload = {
  action: "fullSave";
  order: Order;
  context: FullSaveOrderContext;
};

export type FullSaveOrderResult = {
  savedOrder: Order;
  mergedOrders: Order[];
  result: OrderSaveSideEffectResult;
  orderSaveExecution: ReturnType<typeof getOrderSaveExecutionPlan>;
  sideEffectPlan: OrderSaveSideEffectPlan;
};

type DraftSaveOrderContext = {
  upsertFirebaseOrder: (order: Order) => Promise<Order>;
  upsertLocalOrder: (order: Order) => Promise<Order> | Order;
  isFirebaseOrdersMode: boolean;
  paymentAgents: PaymentAgent[];
};

type DraftSaveOrderPayload = {
  action: "draftSave";
  order: Order;
  context: DraftSaveOrderContext;
};

type DraftSaveOrderResult = {
  savedOrder: Order;
};

type PaymentEventDetailSaveOrderContext = {
  currentOrder: Order | null | undefined;
  upsertFirebaseOrder: (order: Order) => Promise<Order>;
  upsertLocalOrder: (order: Order) => Promise<Order> | Order;
  paymentAgentsService: Pick<PaymentAgentsService, "applyOrderSettlement" | "reverseOrderSettlement" | "listPaymentAgentLedger">;
  persistSettlementSnapshot: (order: Order) => Promise<Order>;
  recalculateFromOrders: (orders: Order[]) => Promise<unknown>;
  activeOrders: Order[];
  isFirebaseOrdersMode: boolean;
  paymentAgents: PaymentAgent[];
};

type PaymentEventDetailSaveOrderPayload = {
  action: "paymentEventDetailSave";
  order: Order;
  context: PaymentEventDetailSaveOrderContext;
};

type PaymentEventDetailSaveOrderResult = {
  savedOrder: Order;
};

type OutsideFieldSaveOrderContext = {
  persistOrder: (order: Order) => Promise<Order>;
  persistSettlementSnapshot: (order: Order) => Promise<Order>;
  runBackgroundSync: (previousOrder: Order, savedOrder: Order) => Promise<void>;
  isFirebaseOrdersMode: boolean;
  paymentAgents: PaymentAgent[];
};

type OutsideFieldSaveOrderPayload = {
  action: "outsideFieldSave";
  field: string;
  previousOrder: Order;
  order: Order;
  context: OutsideFieldSaveOrderContext;
};

type OutsideFieldSaveOrderResult = {
  savedOrder: Order;
  backgroundSync: Promise<void> | null;
};

type RowSaveOrderContext = {
  currentOrder: Order;
  upsertFirebaseOrder: (order: Order) => Promise<Order>;
  upsertLocalOrder: (order: Order) => Promise<Order> | Order;
  paymentAgentsService: Pick<PaymentAgentsService, "applyOrderSettlement" | "reverseOrderSettlement" | "listPaymentAgentLedger">;
  persistSettlementSnapshot: (order: Order) => Promise<Order>;
  recalculateFromOrders: (orders: Order[]) => Promise<unknown>;
  existingOrders: Order[];
  isFirebaseOrdersMode: boolean;
  paymentAgents: PaymentAgent[];
};

type RowSaveOrderPayload = {
  action: "rowSave" | "dashboardRowSave";
  order: Order;
  context: RowSaveOrderContext;
};

type RowSaveOrderResult = {
  savedOrder: Order;
};

const ORDER_NOOP_VOLATILE_FIELDS = new Set([
  "updatedAt",
  "savedAt",
  "lastEditedAt",
  "draftAutosavedAt",
]);

const warnedPaymentAgentIntegrityKeys = new Set<string>();

const mergeOrder = (orders: Order[], nextOrder: Order) =>
  orders.some((entry) => entry.id === nextOrder.id)
    ? orders.map((entry) => (entry.id === nextOrder.id ? nextOrder : entry))
    : [nextOrder, ...orders];

const trimValue = (value?: string | null) => (value || "").trim();

export const clearOrderPaymentAgentOwnershipCluster = (order: Order): Order => ({
  ...order,
  paymentAgentId: "",
  paymentBy: "",
  paymentByName: "",
  paymentAgentName: "",
  paymentAgentSnapshot: undefined,
  paymentAgentSplits: [],
  paymentAgentPaymentEvents: [],
  paymentAgentSettlementSnapshot: undefined,
});

const warnPaymentAgentIntegrity = (key: string, message: string, meta: Record<string, unknown>) => {
  if (process.env.NODE_ENV === "production") return;
  if (warnedPaymentAgentIntegrityKeys.has(key)) return;
  warnedPaymentAgentIntegrityKeys.add(key);
  console.warn(`[PaymentAgent Integrity] ${message}`, meta);
};

const stripSettlementVolatileFields = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(stripSettlementVolatileFields);
  }
  if (!value || typeof value !== "object") {
    return value;
  }

  const result: Record<string, unknown> = {};
  for (const [key, entryValue] of Object.entries(value as Record<string, unknown>)) {
    if (key === "createdAt" || key === "updatedAt" || key === "savedAt" || key === "lastEditedAt" || key === "draftAutosavedAt") {
      continue;
    }
    result[key] = stripSettlementVolatileFields(entryValue);
  }
  return result;
};

type PaymentAgentReferenceIntegrityStatus = "preserved" | "cleared_removed" | "cleared_invalid";

type PaymentAgentReferenceIntegrityResult = {
  order: Order;
  status: PaymentAgentReferenceIntegrityStatus;
  invalidReferences: Array<{ source: string; id: string; state: "missing" | "inactive" }>;
};

const hasPaymentAgentClusterData = (order: Order) =>
  Boolean(
    trimValue(order.paymentAgentId)
    || trimValue(order.paymentBy)
    || trimValue(order.paymentByName)
    || trimValue(order.paymentAgentName)
    || trimValue(order.paymentAgentSnapshot?.id)
    || trimValue(order.paymentAgentSnapshot?.name)
    || order.paymentAgentSettlementSnapshot
    || (Array.isArray(order.paymentAgentSplits) && order.paymentAgentSplits.length > 0)
    || (Array.isArray(order.paymentAgentPaymentEvents) && order.paymentAgentPaymentEvents.length > 0),
  );

const hasOrderSettlementLink = (order: Order | null | undefined) => {
  if (!order) return false;
  const normalizedOrder = normalizeOrderPaymentAgentOwnership(order);
  return Boolean(
    trimValue(normalizedOrder.paymentAgentId)
    || trimValue(normalizedOrder.paymentBy)
    || (normalizedOrder.paymentAgentSplits?.length ?? 0) > 0
    || (normalizedOrder.paymentAgentPaymentEvents?.length ?? 0) > 0,
  );
};

const collectExplicitPaymentAgentReferences = (order: Order, paymentAgents: PaymentAgent[]) => {
  const knownAgentIds = new Set(paymentAgents.map((agent) => trimValue(agent.id)).filter(Boolean));
  const references: Array<{ source: string; id: string }> = [];
  const pushRef = (source: string, value?: string | null, includeUnknown = true) => {
    const id = trimValue(value);
    if (!id) return;
    if (!includeUnknown && !knownAgentIds.has(id)) return;
    references.push({ source, id });
  };

  pushRef("order.paymentAgentId", order.paymentAgentId);
  pushRef("order.paymentAgentSnapshot.id", order.paymentAgentSnapshot?.id);
  pushRef("order.paymentBy", order.paymentBy, false);

  (order.paymentAgentSplits ?? []).forEach((split, index) => {
    pushRef(`order.paymentAgentSplits[${index}].paymentAgentId`, split.paymentAgentId);
    pushRef(`order.paymentAgentSplits[${index}].paymentAgentSnapshot.id`, split.paymentAgentSnapshot?.id);
    pushRef(`order.paymentAgentSplits[${index}].paymentBy`, split.paymentBy, false);
  });

  (order.paymentAgentPaymentEvents ?? []).forEach((event, index) => {
    pushRef(`order.paymentAgentPaymentEvents[${index}].paymentAgentId`, event.paymentAgentId);
    pushRef(`order.paymentAgentPaymentEvents[${index}].paymentAgentSnapshot.id`, event.paymentAgentSnapshot?.id);
    pushRef(`order.paymentAgentPaymentEvents[${index}].paymentBy`, event.paymentBy, false);
  });

  return Array.from(new Map(references.map((entry) => [`${entry.source}:${entry.id}`, entry])).values());
};

const hasPaymentAgentSplitIdentity = (split: NonNullable<Order["paymentAgentSplits"]>[number] | null | undefined) =>
  Boolean(
    split
    && (
      trimValue(split.paymentAgentId)
      || trimValue(split.paymentBy)
      || trimValue(split.paymentAgentName)
      || trimValue(split.paymentAgentSnapshot?.id)
      || trimValue(split.paymentAgentSnapshot?.name)
    ),
  );

const hasPaymentAgentEventIdentity = (event: NonNullable<Order["paymentAgentPaymentEvents"]>[number] | null | undefined) =>
  Boolean(
    event
    && (
      trimValue(event.paymentAgentId)
      || trimValue(event.paymentBy)
      || trimValue(event.paymentAgentName)
      || trimValue(event.paymentAgentSnapshot?.id)
      || trimValue(event.paymentAgentSnapshot?.name)
    ),
  );

const isOrderLike = (value: unknown): value is Order =>
  Boolean(
    value
    && typeof value === "object"
    && typeof (value as { id?: unknown }).id === "string"
    && Array.isArray((value as { lines?: unknown }).lines),
  );

const stripOrderSettlementSnapshots = (order: Order): Order => ({
  ...order,
  paymentAgentSettlementSnapshot: undefined,
  paymentAgentSplits: Array.isArray(order.paymentAgentSplits)
    ? order.paymentAgentSplits.map((split) => ({
        ...split,
        settlementSnapshot: undefined,
      }))
    : order.paymentAgentSplits,
});

const normalizeSettlementComparison = (order: Order | null | undefined) => {
  if (!order) {
    return {
      paymentAgentId: "",
      paymentBy: "",
      paymentAgentSplits: [],
      paymentAgentPaymentEvents: [],
      paymentAgentSettlementSnapshot: null,
      orderTotal: 0,
    };
  }

  const paymentAgentSplits = Array.isArray(order.paymentAgentSplits)
    ? order.paymentAgentSplits.filter(hasPaymentAgentSplitIdentity)
    : [];
  const paymentAgentPaymentEvents = Array.isArray(order.paymentAgentPaymentEvents)
    ? order.paymentAgentPaymentEvents.filter(hasPaymentAgentEventIdentity)
    : [];

  return {
    paymentAgentId: trimValue(order.paymentAgentId),
    paymentBy: trimValue(order.paymentBy),
    paymentAgentSplits: stripSettlementVolatileFields(paymentAgentSplits.map((split) => ({
      ...split,
      settlementSnapshot: undefined,
    }))),
    paymentAgentPaymentEvents: stripSettlementVolatileFields(paymentAgentPaymentEvents),
    orderTotal: orderTotal(order),
  };
};

export function shouldRunOrderSettlement(previousOrder: Order | null | undefined, nextOrder: Order | null | undefined): boolean {
  if (!nextOrder && !previousOrder) return false;
  return JSON.stringify(normalizeSettlementComparison(previousOrder)) !== JSON.stringify(normalizeSettlementComparison(nextOrder));
}

const isRowSaveOrderPayload = (value: unknown): value is RowSaveOrderPayload =>
  Boolean(
    value
    && typeof value === "object"
    && (((value as { action?: unknown }).action === "rowSave") || ((value as { action?: unknown }).action === "dashboardRowSave"))
    && isOrderLike((value as { order?: unknown }).order)
    && (value as { context?: unknown }).context
    && typeof (value as { context?: { upsertFirebaseOrder?: unknown } }).context?.upsertFirebaseOrder === "function",
  );

const isDraftSaveOrderPayload = (value: unknown): value is DraftSaveOrderPayload =>
  Boolean(
    value
    && typeof value === "object"
    && (value as { action?: unknown }).action === "draftSave"
    && isOrderLike((value as { order?: unknown }).order)
    && (value as { context?: unknown }).context
    && typeof (value as { context?: { upsertFirebaseOrder?: unknown } }).context?.upsertFirebaseOrder === "function",
  );

const isPaymentEventDetailSaveOrderPayload = (value: unknown): value is PaymentEventDetailSaveOrderPayload =>
  Boolean(
    value
    && typeof value === "object"
    && (value as { action?: unknown }).action === "paymentEventDetailSave"
    && isOrderLike((value as { order?: unknown }).order)
    && (value as { context?: unknown }).context
    && typeof (value as { context?: { upsertFirebaseOrder?: unknown } }).context?.upsertFirebaseOrder === "function",
  );

const isOutsideFieldSaveOrderPayload = (value: unknown): value is OutsideFieldSaveOrderPayload =>
  Boolean(
    value
    && typeof value === "object"
    && (value as { action?: unknown }).action === "outsideFieldSave"
    && typeof (value as { field?: unknown }).field === "string"
    && isOrderLike((value as { previousOrder?: unknown }).previousOrder)
    && isOrderLike((value as { order?: unknown }).order)
    && (value as { context?: unknown }).context
    && typeof (value as { context?: { persistOrder?: unknown } }).context?.persistOrder === "function"
    && typeof (value as { context?: { runBackgroundSync?: unknown } }).context?.runBackgroundSync === "function",
  );

export function normalizeOrderPaymentAgentOwnership(order: Order): Order {
  const paymentAgentSplits = Array.isArray(order.paymentAgentSplits)
    ? order.paymentAgentSplits.filter(hasPaymentAgentSplitIdentity)
    : [];
  const paymentAgentPaymentEvents = Array.isArray(order.paymentAgentPaymentEvents)
    ? order.paymentAgentPaymentEvents.filter(hasPaymentAgentEventIdentity)
    : [];
  const hasLinkedIdentity = Boolean(
    trimValue(order.paymentAgentId)
    || trimValue(order.paymentBy),
  );
  const hasPaymentAgentLink = hasLinkedIdentity || paymentAgentSplits.length > 0 || paymentAgentPaymentEvents.length > 0;

  if (!hasPaymentAgentLink) {
    return clearOrderPaymentAgentOwnershipCluster(order);
  }

  return {
    ...order,
    paymentAgentSplits,
    paymentAgentPaymentEvents,
  };
}

export function enforceOrderPaymentAgentReferenceIntegrity(
  order: Order,
  paymentAgents: PaymentAgent[] | undefined,
): PaymentAgentReferenceIntegrityResult {
  const normalizedOrder = normalizeOrderPaymentAgentOwnership(order);

  if (!hasPaymentAgentClusterData(normalizedOrder)) {
    return {
      order: clearOrderPaymentAgentOwnershipCluster(normalizedOrder),
      status: "cleared_removed",
      invalidReferences: [],
    };
  }

  const explicitReferences = collectExplicitPaymentAgentReferences(normalizedOrder, paymentAgents ?? []);
  if (explicitReferences.length === 0) {
    warnPaymentAgentIntegrity(
      `name-only:${normalizedOrder.id || normalizedOrder.orderNumber || normalizedOrder.number || "unknown-order"}`,
      "Payment-agent reference cluster had no active explicit id owner and was cleared during canonical save.",
      {
        orderId: normalizedOrder.id,
        orderNumber: normalizedOrder.orderNumber || normalizedOrder.number || "",
      },
    );
    return {
      order: clearOrderPaymentAgentOwnershipCluster(normalizedOrder),
      status: "cleared_invalid",
      invalidReferences: [],
    };
  }

  const paymentAgentsById = new Map((paymentAgents ?? []).map((agent) => [trimValue(agent.id), agent]));
  const invalidReferences = explicitReferences.reduce<Array<{ source: string; id: string; state: "missing" | "inactive" }>>((acc, reference) => {
    const agent = paymentAgentsById.get(reference.id) ?? null;
    if (!agent) {
      acc.push({ source: reference.source, id: reference.id, state: "missing" });
      return acc;
    }
    if (!isPaymentAgentActive(agent)) {
      acc.push({ source: reference.source, id: reference.id, state: "inactive" });
    }
    return acc;
  }, []);

  if (invalidReferences.length > 0) {
    const orderRef = normalizedOrder.id || normalizedOrder.orderNumber || normalizedOrder.number || "unknown-order";
    warnPaymentAgentIntegrity(
      `invalid:${orderRef}:${invalidReferences.map((entry) => `${entry.source}:${entry.id}:${entry.state}`).join("|")}`,
      "Payment-agent reference cluster contained missing or inactive ids and was cleared during canonical save.",
      {
        orderId: normalizedOrder.id,
        orderNumber: normalizedOrder.orderNumber || normalizedOrder.number || "",
        invalidReferences,
      },
    );
    return {
      order: clearOrderPaymentAgentOwnershipCluster(normalizedOrder),
      status: "cleared_invalid",
      invalidReferences,
    };
  }

  return {
    order: normalizedOrder,
    status: "preserved",
    invalidReferences: [],
  };
}

export function isOrderBusinessNoop(currentOrder: Order | null | undefined, nextOrder: Order | null | undefined): boolean {
  if (!currentOrder || !nextOrder) return false;
  return areBusinessValuesEqual(currentOrder, nextOrder, ORDER_NOOP_VOLATILE_FIELDS);
}

export function getOrderSaveExecutionPlan(currentOrder: Order | null | undefined, nextOrder: Order | null | undefined) {
  const isNoop = isOrderBusinessNoop(currentOrder, nextOrder);
  return {
    isNoop,
    shouldRunSideEffects: !isNoop,
  };
}

export function getOrderSaveSideEffectPlan(input: OrderSaveSideEffectPlanInput) {
  const execution = getOrderSaveExecutionPlan(input.currentOrder, input.nextOrder);
  const shouldRunSideEffects = execution.shouldRunSideEffects;
  return {
    shouldRunSideEffects,
    runSeriesSync: shouldRunSideEffects,
    runProductSync: shouldRunSideEffects,
    runPaymentAgentSettlement: shouldRunSideEffects
      && input.isFirebaseOrdersMode
      && shouldRunOrderSettlement(input.currentOrder, input.nextOrder)
      && (input.hasSavedPaymentAgentLink || input.hadPreviousPaymentAgentLink),
    runCustomerLedger: shouldRunSideEffects,
    runLifecycleSync: shouldRunSideEffects && input.isFirebaseOrdersMode,
  } satisfies OrderSaveSideEffectPlan;
}

export async function runOrderSaveSideEffects(context: RunOrderSaveSideEffectsContext): Promise<Order> {
  const {
    saveAudit,
    plan,
    orderNumberSeriesService,
    paymentAgentsService,
    mergedOrders,
    result,
    editingOrderId,
    removedLineIds,
    editingOrder,
    knownCustomerIdsBeforeSave,
    knownPaymentAgentIdsBeforeSave,
    isFirebaseOrdersMode,
  } = context;
  let { savedOrder } = context;
  const syncTasks: Promise<unknown>[] = [];

  if (plan.runSeriesSync) syncTasks.push(runOrderSeriesSync({
    saveAudit,
    orderNumberSeriesService,
    savedOrder,
    mergedOrders,
    result,
  }));

  if (plan.runProductSync) syncTasks.push(runOrderProductSync({
    saveAudit,
    savedOrder,
    editingOrderId,
    removedLineIds,
    result,
  }));

  if (plan.runPaymentAgentSettlement) syncTasks.push(runOrderPaymentAgentSettlement({
    saveAudit,
    paymentAgentsService,
    savedOrder,
    editingOrder,
    result,
    isFirebaseOrdersMode,
    persistSettlementSnapshot: context.persistSettlementSnapshot,
  }).then((nextSavedOrder) => {
    savedOrder = nextSavedOrder;
  }));

  if (plan.runCustomerLedger) syncTasks.push(runOrderCustomerLedgerSync({
    saveAudit,
    savedOrder,
    result,
  }));

  if (plan.runLifecycleSync) syncTasks.push((async () => {
    savedOrder = await runOrderLifecycleSync({
      saveAudit,
      savedOrder,
      result,
      knownCustomerIdsBeforeSave,
      knownPaymentAgentIdsBeforeSave,
    });
  })());

  await Promise.allSettled(syncTasks);
  return savedOrder;
}

const isFullSaveOrderPayload = (value: unknown): value is FullSaveOrderPayload =>
  Boolean(
    value
    && typeof value === "object"
    && (value as { action?: unknown }).action === "fullSave"
    && isOrderLike((value as { order?: unknown }).order)
    && (value as { context?: unknown }).context
    && typeof (value as { context?: { upsertFirebaseOrder?: unknown } }).context?.upsertFirebaseOrder === "function",
  );

export async function saveOrderCanonical<TPayload, TResult>(
  action: SaveOrderCanonicalAction,
  payload: TPayload,
  deps: SaveOrderCanonicalActionDeps<TPayload, TResult>,
): Promise<TResult>;
export async function saveOrderCanonical(payload: FullSaveOrderPayload): Promise<FullSaveOrderResult>;
export async function saveOrderCanonical(payload: DraftSaveOrderPayload): Promise<DraftSaveOrderResult>;
export async function saveOrderCanonical(payload: PaymentEventDetailSaveOrderPayload): Promise<PaymentEventDetailSaveOrderResult>;
export async function saveOrderCanonical(payload: OutsideFieldSaveOrderPayload): Promise<OutsideFieldSaveOrderResult>;
export async function saveOrderCanonical(payload: RowSaveOrderPayload): Promise<RowSaveOrderResult>;
export async function saveOrderCanonical(
  order: Order,
  deps: SaveOrderCanonicalDeps,
  options?: SaveOrderCanonicalOptions,
): Promise<Order>;
export async function saveOrderCanonical(
  orderOrAction: Order | SaveOrderCanonicalAction | FullSaveOrderPayload | DraftSaveOrderPayload | PaymentEventDetailSaveOrderPayload | OutsideFieldSaveOrderPayload | RowSaveOrderPayload,
  depsOrPayload?: SaveOrderCanonicalDeps | unknown,
  optionsOrDeps: SaveOrderCanonicalOptions | SaveOrderCanonicalActionDeps<unknown, unknown> = {},
): Promise<unknown> {
  if (isDraftSaveOrderPayload(orderOrAction)) {
    const payload = orderOrAction;
    const { upsertFirebaseOrder, upsertLocalOrder, isFirebaseOrdersMode, paymentAgents } = payload.context;
    const nextOrder = stripOrderSettlementSnapshots(enforceOrderPaymentAgentReferenceIntegrity(payload.order, paymentAgents).order);

    if (isFirebaseOrdersMode) {
      const savedOrder = await upsertFirebaseOrder({
        ...nextOrder,
        draftAutosavedAt: new Date().toISOString(),
      } as Order);
      return { savedOrder };
    }

    const savedOrder = await Promise.resolve(upsertLocalOrder(nextOrder));
    return { savedOrder };
  }

  if (isPaymentEventDetailSaveOrderPayload(orderOrAction)) {
    const payload = orderOrAction;
    const {
      currentOrder,
      upsertFirebaseOrder,
      upsertLocalOrder,
      paymentAgentsService,
      recalculateFromOrders,
      activeOrders,
      isFirebaseOrdersMode,
      persistSettlementSnapshot,
      paymentAgents,
    } = payload.context;
    const validatedCurrentOrder = currentOrder ? enforceOrderPaymentAgentReferenceIntegrity(currentOrder, paymentAgents).order : currentOrder;
    const nextOrder = enforceOrderPaymentAgentReferenceIntegrity(payload.order, paymentAgents).order;
    const shouldOwnSnapshots = shouldRunOrderSettlement(validatedCurrentOrder, nextOrder);
    const orderToPersist = shouldOwnSnapshots ? stripOrderSettlementSnapshots(nextOrder) : nextOrder;

    if (isFirebaseOrdersMode) {
      let savedOrder = await upsertFirebaseOrder(orderToPersist);
      const shouldExecuteSettlement =
        shouldRunOrderSettlement(validatedCurrentOrder, savedOrder)
        && (hasOrderSettlementLink(savedOrder) || hasOrderSettlementLink(validatedCurrentOrder));
      if (shouldExecuteSettlement) {
        const settlement = await executeOrderSettlementChange(validatedCurrentOrder, savedOrder, {
          isFirebaseOrdersMode,
          paymentAgentsService,
          persistSettlementSnapshot,
          policy: "paymentAgentLink",
        });
        savedOrder = settlement.order;
      }
      return { savedOrder };
    }

    const savedOrder = await Promise.resolve(upsertLocalOrder(orderToPersist));
    await recalculateFromOrders(activeOrders.filter((entry) => entry.id !== orderToPersist.id).concat(savedOrder));
    return { savedOrder };
  }

  if (isOutsideFieldSaveOrderPayload(orderOrAction)) {
    const payload = orderOrAction;
    const {
      persistOrder,
      persistSettlementSnapshot,
      runBackgroundSync,
      isFirebaseOrdersMode,
      paymentAgents,
    } = payload.context;
    const validatedPreviousOrder = enforceOrderPaymentAgentReferenceIntegrity(payload.previousOrder, paymentAgents).order;
    const validatedNextOrder = enforceOrderPaymentAgentReferenceIntegrity(payload.order, paymentAgents).order;
    const orderToPersist = shouldRunOrderSettlement(validatedPreviousOrder, validatedNextOrder)
      ? stripOrderSettlementSnapshots(validatedNextOrder)
      : validatedNextOrder;
    const savedOrder = await persistOrder(orderToPersist);
    const backgroundSync = isFirebaseOrdersMode
      ? runBackgroundSync(validatedPreviousOrder, savedOrder)
      : null;
    return {
      savedOrder,
      backgroundSync,
    };
  }

  if (isRowSaveOrderPayload(orderOrAction)) {
    const payload = orderOrAction;
    const {
      currentOrder,
      upsertFirebaseOrder,
      upsertLocalOrder,
      paymentAgentsService,
      recalculateFromOrders,
      existingOrders,
      isFirebaseOrdersMode,
      persistSettlementSnapshot,
      paymentAgents,
    } = payload.context;
    const validatedCurrentOrder = enforceOrderPaymentAgentReferenceIntegrity(currentOrder, paymentAgents).order;
    const nextOrder = enforceOrderPaymentAgentReferenceIntegrity(payload.order, paymentAgents).order;
    const shouldOwnSnapshots = shouldRunOrderSettlement(validatedCurrentOrder, nextOrder);
    const orderToPersist = shouldOwnSnapshots ? stripOrderSettlementSnapshots(nextOrder) : nextOrder;

    if (isFirebaseOrdersMode) {
      let savedOrder = await upsertFirebaseOrder(orderToPersist);
      const shouldExecuteSettlement =
        shouldRunOrderSettlement(validatedCurrentOrder, savedOrder)
        && (hasOrderSettlementLink(savedOrder) || hasOrderSettlementLink(validatedCurrentOrder));
      if (shouldExecuteSettlement) {
        const settlement = await executeOrderSettlementChange(validatedCurrentOrder, savedOrder, {
          isFirebaseOrdersMode,
          paymentAgentsService,
          persistSettlementSnapshot,
          policy: "creditEligibility",
        });
        savedOrder = settlement.order;
      }
      return { savedOrder };
    }

    const savedOrder = await Promise.resolve(upsertLocalOrder(orderToPersist));
    await recalculateFromOrders(existingOrders.filter((x) => x.id !== savedOrder.id).concat(savedOrder));
    return { savedOrder };
  }

  if (isFullSaveOrderPayload(orderOrAction)) {
    const payload = orderOrAction;
    let savedOrder = enforceOrderPaymentAgentReferenceIntegrity(payload.order, payload.context.paymentAgents).order;
    const {
      saveAudit,
      currentOrder,
      upsertFirebaseOrder,
      upsertLocalOrder,
      activeOrders,
      orderNumberSeriesService,
      paymentAgentsService,
      editingOrderId,
      removedLineIds,
      knownCustomerIdsBeforeSave,
      knownPaymentAgentIdsBeforeSave,
      isFirebaseOrdersMode,
      selectedPaymentAgentId,
      onPersisted,
      persistSettlementSnapshot,
    } = payload.context;
    const validatedCurrentOrder = currentOrder ? enforceOrderPaymentAgentReferenceIntegrity(currentOrder, payload.context.paymentAgents).order : currentOrder;
    const shouldOwnSnapshots = shouldRunOrderSettlement(validatedCurrentOrder, savedOrder);
    const orderToPersist = shouldOwnSnapshots ? stripOrderSettlementSnapshots(savedOrder) : savedOrder;

    saveAudit.mark("orderWrite:start", { firebase: isFirebaseOrdersMode });
    if (isFirebaseOrdersMode) {
      savedOrder = await upsertFirebaseOrder(orderToPersist as any);
    } else {
      savedOrder = await Promise.resolve(upsertLocalOrder(orderToPersist));
    }
    saveAudit.mark("orderWrite:end");
    await onPersisted?.(savedOrder);

    const mergedOrders = activeOrders.some((o) => o.id === savedOrder.id)
      ? activeOrders.map((o) => (o.id === savedOrder.id ? savedOrder : o))
      : [savedOrder, ...activeOrders];
    const result: OrderSaveSideEffectResult = {
      mode: editingOrderId ? "edit" : "create",
      orderSaved: true,
      productsSynced: false,
      productSyncFailures: [],
      paymentSettlementApplied: !isFirebaseOrdersMode && Boolean(selectedPaymentAgentId),
      paymentSettlementReversed: false,
      customerReceivablesApplied: false,
      customerReceivablesReversed: false,
      generatedProductsArchived: editingOrderId ? false : true,
      blocked: false,
      warnings: [],
      errors: [],
    };
    const orderSaveExecution = getOrderSaveExecutionPlan(validatedCurrentOrder, savedOrder);
    const sideEffectPlan = getOrderSaveSideEffectPlan({
      currentOrder: validatedCurrentOrder,
      nextOrder: savedOrder,
      isFirebaseOrdersMode,
      hasSavedPaymentAgentLink: hasOrderSettlementLink(savedOrder),
      hadPreviousPaymentAgentLink: hasOrderSettlementLink(validatedCurrentOrder),
    });

    if (orderSaveExecution.shouldRunSideEffects) {
      saveAudit.mark("backgroundSync:start");
      savedOrder = await runOrderSaveSideEffects({
        saveAudit,
        plan: sideEffectPlan,
        orderNumberSeriesService,
        paymentAgentsService,
        savedOrder,
        mergedOrders,
        result,
        editingOrderId,
        removedLineIds,
        editingOrder: validatedCurrentOrder,
        knownCustomerIdsBeforeSave,
        knownPaymentAgentIdsBeforeSave,
        isFirebaseOrdersMode,
        persistSettlementSnapshot: payload.context.persistSettlementSnapshot,
      });
    }

    return {
      savedOrder,
      mergedOrders,
      result,
      orderSaveExecution,
      sideEffectPlan,
    };
  }

  if (typeof orderOrAction === "string") {
    const normalizedPayload =
      (orderOrAction === "upsertOrder" || orderOrAction === "autosaveDraft") && isOrderLike(depsOrPayload)
        ? normalizeOrderPaymentAgentOwnership(depsOrPayload)
        : depsOrPayload;
    return Promise.resolve(
      (optionsOrDeps as SaveOrderCanonicalActionDeps<unknown, unknown>).perform(normalizedPayload),
    );
  }

  const order = normalizeOrderPaymentAgentOwnership(orderOrAction);
  const deps = depsOrPayload as SaveOrderCanonicalDeps;
  const options = optionsOrDeps as SaveOrderCanonicalOptions;
  const reconcilePaymentAgents = options.reconcilePaymentAgents ?? order.status !== "draft";

  if (deps.isFirebaseOrdersMode) {
    const saved = await deps.upsertFirebaseOrder(order);
    if (reconcilePaymentAgents) {
      await deps.reconcilePaymentAgents?.();
    }
    return saved;
  }

  const saved = await Promise.resolve(deps.upsertLocalOrder(order));
  await deps.recalculateFromOrders(mergeOrder(deps.existingOrders, saved));
  return saved;
}
