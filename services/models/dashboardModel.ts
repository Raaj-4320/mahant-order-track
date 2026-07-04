import type { Customer, Order, PaymentAgent } from "@/lib/types";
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
  return {
    stats: getDashboardStats(dashboardOrders),
    rows: getDashboardRows(dashboardOrders, [], customers, paymentAgents),
    includedStatuses: getDashboardIncludedStatuses(),
  };
}
