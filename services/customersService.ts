import type { CustomersService } from "@/services/contracts";
import { customersMockService } from "@/services/mock/customersMockService";
import { isFirebaseConfigured } from "@/lib/firebase/client";
import { customersDataSourceSelection } from "@/lib/runtimeConfig";
import { saveCustomerCanonical } from "@/services/customers/saveCustomerCanonical";

let cachedCustomersService: CustomersService | null = null;
let cachedCustomersSource: "mock" | "firebase" | null = null;

export function getCustomersService(): CustomersService {
  const selection = customersDataSourceSelection();
  if (cachedCustomersService && cachedCustomersSource === selection.source) return cachedCustomersService;

  const baseService: CustomersService =
    selection.source !== "firebase" || !selection.hasFirebaseConfig
      ? customersMockService
      : (() => {
          if (!isFirebaseConfigured()) throw new Error("Firebase mode selected for customers but Firebase is not configured.");
          const firebaseCustomersService: CustomersService = {
            async listCustomers() { const { customersFirebaseService } = await import("@/services/firebase/customersFirebaseService"); return customersFirebaseService.listCustomers(); },
            async getCustomerById(id) { const { customersFirebaseService } = await import("@/services/firebase/customersFirebaseService"); return customersFirebaseService.getCustomerById(id); },
            async upsertCustomer(customer) { const { customersFirebaseService } = await import("@/services/firebase/customersFirebaseService"); return customersFirebaseService.upsertCustomer!(customer); },
            async recordPaymentToCustomer(customerId, input) { const { customersFirebaseService } = await import("@/services/firebase/customersFirebaseService"); return customersFirebaseService.recordPaymentToCustomer!(customerId, input); },
            async deleteCustomer(id) { const { customersFirebaseService } = await import("@/services/firebase/customersFirebaseService"); return customersFirebaseService.deleteCustomer?.(id); },
          };
          return firebaseCustomersService;
        })();

  cachedCustomersService = {
    async listCustomers() { return baseService.listCustomers(); },
    async getCustomerById(id) { return baseService.getCustomerById(id); },
    async upsertCustomer(customer) {
      return saveCustomerCanonical("upsertCustomer", customer, {
        perform: (payload) => {
          if (!baseService.upsertCustomer) throw new Error("Customer save is not enabled for this data source.");
          return baseService.upsertCustomer(payload);
        },
      });
    },
    async recordPaymentToCustomer(customerId, input) {
      return saveCustomerCanonical("recordPaymentToCustomer", { customerId, input }, {
        perform: ({ customerId: nextCustomerId, input: nextInput }) => {
          if (!baseService.recordPaymentToCustomer) throw new Error("Customer payment flow is not enabled for this data source.");
          return baseService.recordPaymentToCustomer(nextCustomerId, nextInput);
        },
      });
    },
    async deleteCustomer(id) {
      return saveCustomerCanonical("deleteCustomer", id, {
        perform: (payload) => {
          if (!baseService.deleteCustomer) throw new Error("Customer delete flow is not enabled for this data source.");
          return baseService.deleteCustomer(payload);
        },
      });
    },
  };
  cachedCustomersSource = selection.source;
  return cachedCustomersService;
}
