import type { Order, OrderNumberSeries } from "@/lib/types";
import type { OrderNumberSeriesService, PaymentAgentsService } from "@/services/contracts";
import { logDataFlow, logError } from "@/lib/logger";
import { measurePerfAsync } from "@/lib/perfDebug";
import { archiveProductsForRemovedOrderLines, syncOrderLinesToProducts } from "@/services/productCatalogSync";
import { customerLedgerService } from "@/services/customerLedgerService";
import { orderLifecycleService } from "@/services/orderLifecycleService";

type SaveAuditLike = {
  mark: (step: string, metadata?: Record<string, unknown>) => void;
};

export type OrderSaveSideEffectResult = {
  mode: "create" | "edit" | "archive" | "draft";
  orderSaved: boolean;
  productsSynced: boolean;
  productSyncFailures: { lineId: string; reason: string; errorCode?: string; errorMessage?: string }[];
  paymentSettlementApplied: boolean;
  paymentSettlementReversed: boolean;
  customerReceivablesApplied: boolean;
  customerReceivablesReversed: boolean;
  generatedProductsArchived: boolean;
  blocked: boolean;
  warnings: string[];
  errors: string[];
};

export async function runOrderSeriesSync(params: {
  saveAudit: SaveAuditLike;
  orderNumberSeriesService: OrderNumberSeriesService;
  savedOrder: Order;
  mergedOrders: Order[];
  result: OrderSaveSideEffectResult;
}) {
  const { saveAudit, orderNumberSeriesService, savedOrder, mergedOrders, result } = params;
  saveAudit.mark("seriesUpdate:start");
  try {
    await orderNumberSeriesService.syncOrderNumberSeriesFromOrder(savedOrder, mergedOrders);
    logDataFlow("Orders", JSON.stringify({ event: "order_side_effect_step_completed", orderId: savedOrder.id, mode: result.mode, step: "sync_order_series", success: true }, null, 2));
  } catch (error) {
    result.warnings.push(`Order series sync failed: ${error instanceof Error ? error.message : String(error)}`);
    logError("order_series_sync_failure", { orderId: savedOrder.id, orderNumber: savedOrder.number, error: error instanceof Error ? error.message : String(error) });
  } finally {
    saveAudit.mark("seriesUpdate:end");
  }
}

export async function runOrderProductSync(params: {
  saveAudit: SaveAuditLike;
  savedOrder: Order;
  editingOrderId: string | null;
  removedLineIds: string[];
  result: OrderSaveSideEffectResult;
}) {
  const { savedOrder, editingOrderId, removedLineIds, result } = params;
  if (editingOrderId && removedLineIds.length) {
    try {
      await archiveProductsForRemovedOrderLines(editingOrderId, removedLineIds);
      result.generatedProductsArchived = true;
      logDataFlow("Orders", JSON.stringify({ event: "order_side_effect_step_completed", orderId: savedOrder.id, mode: result.mode, step: "archive_removed_line_products", success: true }, null, 2));
    } catch (e) {
      result.generatedProductsArchived = false;
      result.warnings.push("Removed-line product archive failed.");
      logError("order_side_effect_step_failed", { orderId: savedOrder.id, mode: result.mode, step: "archive_removed_line_products", error: e instanceof Error ? e.message : String(e) });
    }
  }

  try {
    const sync = await measurePerfAsync("sync", "orders.syncOrderLinesToProducts", { orderId: savedOrder.id }, () => syncOrderLinesToProducts(savedOrder));
    result.productsSynced = sync.failed === 0;
    result.productSyncFailures = sync.failures.map((f) => ({ lineId: f.lineId, reason: f.reason, errorCode: f.errorCode, errorMessage: f.errorMessage }));
    if (!result.productsSynced) result.warnings.push(`Product sync failed for ${sync.failed} line(s).`);
    logDataFlow("Orders", JSON.stringify({ event: "order_side_effect_step_completed", orderId: savedOrder.id, mode: result.mode, step: "sync_products", success: result.productsSynced, productSyncFailures: result.productSyncFailures }, null, 2));
  } catch (e) {
    result.productsSynced = false;
    result.warnings.push("Product sync failed.");
    logError("order_side_effect_step_failed", { orderId: savedOrder.id, mode: result.mode, step: "sync_products", error: e instanceof Error ? e.message : String(e) });
  }
}

export async function runOrderPaymentAgentSettlement(params: {
  saveAudit: SaveAuditLike;
  paymentAgentsService: PaymentAgentsService;
  savedOrder: Order;
  editingOrder: Order | null | undefined;
  result: OrderSaveSideEffectResult;
  isFirebaseOrdersMode: boolean;
}) {
  const { saveAudit, paymentAgentsService, savedOrder, editingOrder, result, isFirebaseOrdersMode } = params;
  if (isFirebaseOrdersMode && (savedOrder.paymentAgentId || savedOrder.paymentBy)) {
    saveAudit.mark("paymentAgentLedger:start");
    try {
      await measurePerfAsync("sync", "orders.applyPaymentAgentSettlement", { orderId: savedOrder.id, paymentAgentId: savedOrder.paymentAgentId || savedOrder.paymentBy || "" }, () => paymentAgentsService.applyOrderSettlement?.(savedOrder) ?? Promise.resolve());
      result.paymentSettlementApplied = true;
      logDataFlow("Orders", JSON.stringify({ event: "order_side_effect_step_completed", orderId: savedOrder.id, mode: result.mode, step: "apply_payment_settlement", success: true }, null, 2));
    } catch (e) {
      result.paymentSettlementApplied = false;
      result.warnings.push(`Payment-agent settlement failed: ${e instanceof Error ? e.message : String(e)}`);
      logError("order_side_effect_step_failed", { orderId: savedOrder.id, mode: result.mode, step: "apply_payment_settlement", error: e instanceof Error ? e.message : String(e) });
    } finally {
      saveAudit.mark("paymentAgentLedger:end", { applied: result.paymentSettlementApplied });
    }
  } else if (isFirebaseOrdersMode && editingOrder && (editingOrder.paymentAgentId || editingOrder.paymentBy)) {
    saveAudit.mark("paymentAgentLedger:start");
    try {
      await measurePerfAsync("sync", "orders.reversePaymentAgentSettlement", { orderId: editingOrder.id, paymentAgentId: editingOrder.paymentAgentId || editingOrder.paymentBy || "" }, () => paymentAgentsService.reverseOrderSettlement?.(editingOrder) ?? Promise.resolve());
      result.paymentSettlementReversed = true;
      logDataFlow("Orders", JSON.stringify({ event: "order_side_effect_step_completed", orderId: savedOrder.id, mode: result.mode, step: "reverse_payment_settlement", success: true }, null, 2));
    } catch (e) {
      result.paymentSettlementReversed = false;
      result.warnings.push(`Payment-agent settlement reversal failed: ${e instanceof Error ? e.message : String(e)}`);
      logError("order_side_effect_step_failed", { orderId: savedOrder.id, mode: result.mode, step: "reverse_payment_settlement", error: e instanceof Error ? e.message : String(e) });
    } finally {
      saveAudit.mark("paymentAgentLedger:end", { reversed: result.paymentSettlementReversed });
    }
  }
}

export async function runOrderCustomerLedgerSync(params: {
  saveAudit: SaveAuditLike;
  savedOrder: Order;
  result: OrderSaveSideEffectResult;
}) {
  const { saveAudit, savedOrder, result } = params;
  saveAudit.mark("customerLedger:start");
  try {
    await measurePerfAsync("sync", "orders.applyCustomerReceivables", { orderId: savedOrder.id }, () => customerLedgerService.applyOrderCustomerReceivables(savedOrder as any));
    result.customerReceivablesApplied = true;
    logDataFlow("Orders", JSON.stringify({ event: "order_side_effect_step_completed", orderId: savedOrder.id, mode: result.mode, step: "apply_customer_receivables", success: true }, null, 2));
  } catch (e) {
    result.customerReceivablesApplied = false;
    result.warnings.push(`Customer receivable update failed: ${e instanceof Error ? e.message : String(e)}`);
    logError("order_side_effect_step_failed", { orderId: savedOrder.id, mode: result.mode, step: "apply_customer_receivables", error: e instanceof Error ? e.message : String(e) });
  } finally {
    saveAudit.mark("customerLedger:end", { applied: result.customerReceivablesApplied });
  }
}

export async function runOrderLifecycleSync(params: {
  saveAudit: SaveAuditLike;
  savedOrder: Order;
  result: OrderSaveSideEffectResult;
  knownCustomerIdsBeforeSave: Set<string>;
  knownPaymentAgentIdsBeforeSave: Set<string>;
}): Promise<Order> {
  const { saveAudit, savedOrder, result, knownCustomerIdsBeforeSave, knownPaymentAgentIdsBeforeSave } = params;
  let nextSavedOrder = savedOrder;
  saveAudit.mark("lifecycleSync:start");
  try {
    nextSavedOrder = {
      ...nextSavedOrder,
      ...((await measurePerfAsync("sync", "orders.syncLifecycleMetadata", { orderId: nextSavedOrder.id }, () => orderLifecycleService.syncOrderLifecycleMetadata(nextSavedOrder, {
        knownCustomerIds: knownCustomerIdsBeforeSave,
        knownPaymentAgentIds: knownPaymentAgentIdsBeforeSave,
      }))) || {}),
    };
    logDataFlow("Orders", JSON.stringify({ event: "order_side_effect_step_completed", orderId: nextSavedOrder.id, mode: result.mode, step: "sync_lifecycle_metadata", success: true }, null, 2));
  } catch (e) {
    result.warnings.push(`Lifecycle sync failed: ${e instanceof Error ? e.message : String(e)}`);
    logError("order_side_effect_step_failed", { orderId: nextSavedOrder.id, mode: result.mode, step: "sync_lifecycle_metadata", error: e instanceof Error ? e.message : String(e) });
  } finally {
    saveAudit.mark("lifecycleSync:end");
  }
  return nextSavedOrder;
}
