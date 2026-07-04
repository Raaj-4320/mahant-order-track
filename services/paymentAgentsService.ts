import { isFirebaseConfigured } from "@/lib/firebase/client";
import type { PaymentAgentsService } from "@/services/contracts";
import { paymentAgentsMockService } from "@/services/mock/paymentAgentsMockService";
import { paymentAgentsDataSourceSelection } from "@/lib/runtimeConfig";
import { savePaymentAgentCanonical } from "@/services/paymentAgents/savePaymentAgentCanonical";

export function getPaymentAgentsService(): PaymentAgentsService {
  const selection = paymentAgentsDataSourceSelection();
  const baseService: PaymentAgentsService =
    selection.source !== "firebase" || !isFirebaseConfigured()
      ? paymentAgentsMockService
      : {
          async listPaymentAgents() {
            const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService");
            return paymentAgentsFirebaseService.listPaymentAgents();
          },
          async getPaymentAgentById(id) { const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService"); return paymentAgentsFirebaseService.getPaymentAgentById(id); },
          async upsertPaymentAgent(agent) { const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService"); return paymentAgentsFirebaseService.upsertPaymentAgent(agent); },
          async repairPaymentAgentsFromSavedOrders() {
            const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService");
            if (!paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders) {
              throw new Error("Payment-agent repair is not enabled for this data source.");
            }
            return paymentAgentsFirebaseService.repairPaymentAgentsFromSavedOrders();
          },
          async recordPaymentToAgent(agentId, payment) { const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService"); return paymentAgentsFirebaseService.recordPaymentToAgent(agentId, payment); },
          async deletePaymentAgentLedgerEntry(entryId) {
            const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService");
            if (!paymentAgentsFirebaseService.deletePaymentAgentLedgerEntry) throw new Error("Ledger delete flow is not enabled for this data source.");
            return paymentAgentsFirebaseService.deletePaymentAgentLedgerEntry(entryId);
          },
          async listPaymentAgentLedger(agentId) { const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService"); return paymentAgentsFirebaseService.listPaymentAgentLedger(agentId); },
          async recalculatePaymentAgentsFromOrders(orders) { const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService"); return paymentAgentsFirebaseService.recalculatePaymentAgentsFromOrders(orders); },
          async deletePaymentAgent(id) { const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService"); return paymentAgentsFirebaseService.deletePaymentAgent?.(id); },
          async applyOrderSettlement(order) { const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService"); return paymentAgentsFirebaseService.applyOrderSettlement?.(order); },
          async reverseOrderSettlement(order) { const { paymentAgentsFirebaseService } = await import("@/services/firebase/paymentAgentsFirebaseService"); return paymentAgentsFirebaseService.reverseOrderSettlement?.(order); },
        };

  return {
    async listPaymentAgents() { return baseService.listPaymentAgents(); },
    async getPaymentAgentById(id) { return baseService.getPaymentAgentById(id); },
    async upsertPaymentAgent(agent) {
      return savePaymentAgentCanonical("upsertPaymentAgent", agent, {
        perform: (payload) => baseService.upsertPaymentAgent(payload),
      });
    },
    async repairPaymentAgentsFromSavedOrders() {
      return savePaymentAgentCanonical("repairPaymentAgentsFromSavedOrders", null, {
        perform: () => {
          if (!baseService.repairPaymentAgentsFromSavedOrders) {
            throw new Error("Payment-agent repair is not enabled for this data source.");
          }
          return baseService.repairPaymentAgentsFromSavedOrders();
        },
      });
    },
    async recordPaymentToAgent(agentId, payment) {
      return savePaymentAgentCanonical("recordPaymentToAgent", { agentId, payment }, {
        perform: ({ agentId: nextAgentId, payment: nextPayment }) => baseService.recordPaymentToAgent(nextAgentId, nextPayment),
      });
    },
    async deletePaymentAgentLedgerEntry(entryId) {
      return savePaymentAgentCanonical("deletePaymentAgentLedgerEntry", entryId, {
        perform: (payload) => {
          if (!baseService.deletePaymentAgentLedgerEntry) throw new Error("Ledger delete flow is not enabled for this data source.");
          return baseService.deletePaymentAgentLedgerEntry(payload);
        },
      });
    },
    async listPaymentAgentLedger(agentId) { return baseService.listPaymentAgentLedger(agentId); },
    async recalculatePaymentAgentsFromOrders(orders) {
      return savePaymentAgentCanonical("recalculatePaymentAgentsFromOrders", orders, {
        perform: (payload) => baseService.recalculatePaymentAgentsFromOrders(payload),
      });
    },
    async deletePaymentAgent(id) {
      return savePaymentAgentCanonical("deletePaymentAgent", id, {
        perform: (payload) => {
          if (!baseService.deletePaymentAgent) throw new Error("Payment agent delete flow is not enabled for this data source.");
          return baseService.deletePaymentAgent(payload);
        },
      });
    },
    async applyOrderSettlement(order) {
      return savePaymentAgentCanonical("applyOrderSettlement", order, {
        perform: (payload) => {
          if (!baseService.applyOrderSettlement) return Promise.resolve();
          return baseService.applyOrderSettlement(payload);
        },
      });
    },
    async reverseOrderSettlement(order) {
      return savePaymentAgentCanonical("reverseOrderSettlement", order, {
        perform: (payload) => {
          if (!baseService.reverseOrderSettlement) return Promise.resolve();
          return baseService.reverseOrderSettlement(payload);
        },
      });
    },
  };
}
