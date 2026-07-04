import type { CustomerModel } from "@/services/models/customerModel";

export type CustomerLedgerModel = {
  customerId: string;
  customerName: string;
  totalOrders: number;
  totalPurchaseAmount: number;
  rows: CustomerModel["ledgerRows"];
};

export function getCustomerLedgerModel(model: CustomerModel): CustomerLedgerModel {
  return {
    customerId: model.customer.id,
    customerName: model.customer.displayName || model.customer.name || "Customer Ledger",
    totalOrders: model.totalOrders,
    totalPurchaseAmount: model.totalPurchaseAmount,
    rows: model.ledgerRows,
  };
}
