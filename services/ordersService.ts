import { isFirebaseConfigured } from "@/lib/firebase/client";
import { ordersDataSourceSelection } from "@/lib/runtimeConfig";
import type { OrdersService } from "@/services/contracts";
import { ordersMockService } from "@/services/mock/ordersMockService";
import { saveOrderCanonical } from "@/services/orders/saveOrderCanonical";

export function getOrdersService(): OrdersService {
  const selection = ordersDataSourceSelection();
  const useMock = selection.source !== "firebase" || !selection.hasFirebaseConfig;
  if (!useMock && !isFirebaseConfigured()) throw new Error("Firebase mode selected for orders but Firebase is not configured.");

  const baseService: OrdersService = useMock
    ? ordersMockService
    : {
        async listOrders() { const { ordersFirebaseService } = await import("@/services/firebase/ordersFirebaseService"); return ordersFirebaseService.listOrders(); },
        async getOrderById(id) { const { ordersFirebaseService } = await import("@/services/firebase/ordersFirebaseService"); return ordersFirebaseService.getOrderById(id); },
        async upsertOrder(order) { const { ordersFirebaseService } = await import("@/services/firebase/ordersFirebaseService"); return ordersFirebaseService.upsertOrder(order); },
        async archiveOrder(id) { const { ordersFirebaseService } = await import("@/services/firebase/ordersFirebaseService"); return ordersFirebaseService.archiveOrder(id); },
        async listDraftOrders() { const { ordersFirebaseService } = await import("@/services/firebase/ordersFirebaseService"); return ordersFirebaseService.listDraftOrders?.() ?? []; },
        async autosaveDraft(order) { const { ordersFirebaseService } = await import("@/services/firebase/ordersFirebaseService"); return ordersFirebaseService.autosaveDraft?.(order) ?? order; },
        async deleteOrder(id) { const { ordersFirebaseService } = await import("@/services/firebase/ordersFirebaseService"); return ordersFirebaseService.archiveOrder(id); },
        async peekNextOrderNumber() { const { ordersFirebaseService } = await import("@/services/firebase/ordersFirebaseService"); return ordersFirebaseService.peekNextOrderNumber!(); },
        async allocateNextOrderNumber() { const { ordersFirebaseService } = await import("@/services/firebase/ordersFirebaseService"); return ordersFirebaseService.allocateNextOrderNumber!(); },
      };

  return {
    async listOrders() { return baseService.listOrders(); },
    async getOrderById(id) { return baseService.getOrderById(id); },
    async upsertOrder(order) {
      return saveOrderCanonical("upsertOrder", order, {
        perform: (payload) => baseService.upsertOrder(payload),
      });
    },
    async archiveOrder(id) {
      return saveOrderCanonical("archiveOrder", id, {
        perform: (payload) => baseService.archiveOrder(payload),
      });
    },
    async deleteOrder(id) {
      return saveOrderCanonical("deleteOrder", id, {
        perform: (payload) => (baseService.deleteOrder ? baseService.deleteOrder(payload) : baseService.archiveOrder(payload)),
      });
    },
    async listDraftOrders() { return baseService.listDraftOrders?.() ?? []; },
    async autosaveDraft(order) {
      return saveOrderCanonical("autosaveDraft", order, {
        perform: (payload) => (baseService.autosaveDraft ? baseService.autosaveDraft(payload) : baseService.upsertOrder({ ...payload, status: "draft" })),
      });
    },
    async peekNextOrderNumber() { return baseService.peekNextOrderNumber!(); },
    async allocateNextOrderNumber() { return baseService.allocateNextOrderNumber!(); },
  };
}

