import type { Customer, Order, PaymentAgent } from "@/lib/types";
import { getOrderModels } from "@/services/models/orderModel";
import { getDashboardIncludedStatuses, getDashboardRows, getDashboardStats, isDashboardOrder } from "@/services/selectors";

export type DashboardModel = {
  stats: ReturnType<typeof getDashboardStats>;
  rows: ReturnType<typeof getDashboardRows>;
  includedStatuses: ReturnType<typeof getDashboardIncludedStatuses>;
};

export function getDashboardModel(
  orders: Order[],
  customers: Customer[],
  paymentAgents: PaymentAgent[],
): DashboardModel {
  const dashboardOrders = orders.filter(isDashboardOrder);
  const dashboardOrderModels = getOrderModels(dashboardOrders, {
    paymentAgents,
    orders: dashboardOrders,
    ledgerEntries: [],
    customers,
  });
  const baseStats = getDashboardStats(dashboardOrders);
  return {
    stats: {
      ...baseStats,
      pendingPayments: dashboardOrderModels.filter((model) => model.remainingPayable > 0).length,
    },
    rows: getDashboardRows(dashboardOrders, [], customers, paymentAgents),
    includedStatuses: getDashboardIncludedStatuses(),
  };
}
