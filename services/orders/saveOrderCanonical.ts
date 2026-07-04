import type { Order } from "@/lib/types";
import type { OrderNumberSeriesService, PaymentAgentsService } from "@/services/contracts";
import { areBusinessValuesEqual } from "@/lib/firebase/noopWrite";
import { isOrderEligibleForCreditSettlement } from "@/services/settlement/orderCreditEligibility";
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
  upsertFirebaseOrder: (order: Order) => Promise<Order>;
  upsertLocalOrder: (order: Order) => Promise<Order> | Order;
  paymentAgentsService: Pick<PaymentAgentsService, "applyOrderSettlement" | "reverseOrderSettlement">;
  recalculateFromOrders: (orders: Order[]) => Promise<unknown>;
  activeOrders: Order[];
  isFirebaseOrdersMode: boolean;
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
  runBackgroundSync: (previousOrder: Order, savedOrder: Order) => Promise<void>;
  isFirebaseOrdersMode: boolean;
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
  paymentAgentsService: PaymentAgentsService;
  recalculateFromOrders: (orders: Order[]) => Promise<unknown>;
  existingOrders: Order[];
  isFirebaseOrdersMode: boolean;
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

const mergeOrder = (orders: Order[], nextOrder: Order) =>
  orders.some((entry) => entry.id === nextOrder.id)
    ? orders.map((entry) => (entry.id === nextOrder.id ? nextOrder : entry))
    : [nextOrder, ...orders];

const trimValue = (value?: string | null) => (value || "").trim();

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
    return {
      ...order,
      paymentAgentId: "",
      paymentBy: "",
      paymentByName: "",
      paymentAgentName: "",
      paymentAgentSnapshot: undefined,
      paymentAgentSplits: [],
      paymentAgentPaymentEvents: [],
      paymentAgentSettlementSnapshot: undefined,
    };
  }

  return {
    ...order,
    paymentAgentSplits,
    paymentAgentPaymentEvents,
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
    const { upsertFirebaseOrder, upsertLocalOrder, isFirebaseOrdersMode } = payload.context;

    if (isFirebaseOrdersMode) {
      const savedOrder = await upsertFirebaseOrder({
        ...payload.order,
        draftAutosavedAt: new Date().toISOString(),
      } as Order);
      return { savedOrder };
    }

    const savedOrder = await Promise.resolve(upsertLocalOrder(payload.order));
    return { savedOrder };
  }

  if (isPaymentEventDetailSaveOrderPayload(orderOrAction)) {
    const payload = orderOrAction;
    const nextOrder = payload.order;
    const {
      upsertFirebaseOrder,
      upsertLocalOrder,
      paymentAgentsService,
      recalculateFromOrders,
      activeOrders,
      isFirebaseOrdersMode,
    } = payload.context;

    if (isFirebaseOrdersMode) {
      const savedOrder = await upsertFirebaseOrder(nextOrder);
      if (savedOrder.paymentAgentId || savedOrder.paymentBy) await paymentAgentsService.applyOrderSettlement?.(savedOrder);
      else await paymentAgentsService.reverseOrderSettlement?.(savedOrder);
      return { savedOrder };
    }

    const savedOrder = await Promise.resolve(upsertLocalOrder(nextOrder));
    await recalculateFromOrders(activeOrders.filter((entry) => entry.id !== nextOrder.id).concat(savedOrder));
    return { savedOrder };
  }

  if (isOutsideFieldSaveOrderPayload(orderOrAction)) {
    const payload = orderOrAction;
    const {
      persistOrder,
      runBackgroundSync,
      isFirebaseOrdersMode,
    } = payload.context;

    const savedOrder = await persistOrder(payload.order);
    const backgroundSync = isFirebaseOrdersMode
      ? runBackgroundSync(payload.previousOrder, savedOrder)
      : null;
    return {
      savedOrder,
      backgroundSync,
    };
  }

  if (isRowSaveOrderPayload(orderOrAction)) {
    const payload = orderOrAction;
    const nextOrder = normalizeOrderPaymentAgentOwnership(payload.order);
    const {
      currentOrder,
      upsertFirebaseOrder,
      upsertLocalOrder,
      paymentAgentsService,
      recalculateFromOrders,
      existingOrders,
      isFirebaseOrdersMode,
    } = payload.context;

    if (isFirebaseOrdersMode) {
      const savedOrder = await upsertFirebaseOrder(nextOrder);
      if (isOrderEligibleForCreditSettlement(savedOrder)) await paymentAgentsService.applyOrderSettlement?.(savedOrder);
      else await paymentAgentsService.reverseOrderSettlement?.(savedOrder);
      return { savedOrder };
    }

    const savedOrder = await Promise.resolve(upsertLocalOrder(nextOrder));
    await recalculateFromOrders(existingOrders.filter((x) => x.id !== savedOrder.id).concat(savedOrder));
    return { savedOrder };
  }

  if (isFullSaveOrderPayload(orderOrAction)) {
    const payload = orderOrAction;
    let savedOrder = normalizeOrderPaymentAgentOwnership(payload.order);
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
    } = payload.context;

    saveAudit.mark("orderWrite:start", { firebase: isFirebaseOrdersMode });
    if (isFirebaseOrdersMode) {
      savedOrder = await upsertFirebaseOrder(savedOrder as any);
    } else {
      savedOrder = await Promise.resolve(upsertLocalOrder(savedOrder));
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
    const orderSaveExecution = getOrderSaveExecutionPlan(currentOrder, savedOrder);
    const sideEffectPlan = getOrderSaveSideEffectPlan({
      currentOrder,
      nextOrder: savedOrder,
      isFirebaseOrdersMode,
      hasSavedPaymentAgentLink: Boolean(savedOrder.paymentAgentId || savedOrder.paymentBy),
      hadPreviousPaymentAgentLink: Boolean(currentOrder?.paymentAgentId || currentOrder?.paymentBy),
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
        editingOrder: currentOrder,
        knownCustomerIdsBeforeSave,
        knownPaymentAgentIdsBeforeSave,
        isFirebaseOrdersMode,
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
