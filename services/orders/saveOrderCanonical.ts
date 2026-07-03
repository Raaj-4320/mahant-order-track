import type { Order } from "@/lib/types";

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

const mergeOrder = (orders: Order[], nextOrder: Order) =>
  orders.some((entry) => entry.id === nextOrder.id)
    ? orders.map((entry) => (entry.id === nextOrder.id ? nextOrder : entry))
    : [nextOrder, ...orders];

export async function saveOrderCanonical(
  order: Order,
  deps: SaveOrderCanonicalDeps,
  options: SaveOrderCanonicalOptions = {},
): Promise<Order> {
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
