import { getOrderPaymentAgentDisplay } from "@/lib/orderDisplay";
import { joinLineDetails } from "@/lib/orderLineDetails";
import type { Customer, Order, PaymentAgent, Product } from "@/lib/types";
import { getLineCustomerDisplay } from "@/services/customers/customerResolution";
import { getProductStats } from "@/services/selectors";

export type ProductScreenRowModel = {
  product: Product & {
    totalQtyPcs: number;
    totalAmount: number;
    catalogValue: number;
    isLowStock: boolean;
  };
  details: string;
  paymentAgentName: string;
  wechatId: string;
  customerName: string;
  totalCtn: number;
  qtyPerCtn: number;
  totalQty: number;
  ratePerPcs: number;
  amount: number;
  searchText: string;
};

export type ProductPageModel = {
  rows: ProductScreenRowModel[];
  categories: string[];
  counts: {
    total: number;
    active: number;
    inactive: number;
    activeCatalogValue: number;
  };
};

export function getProductModel(
  products: Product[],
  orders: Order[],
  paymentAgents: PaymentAgent[],
  customers: Customer[],
): ProductPageModel {
  const rows = getProductStats(products, orders).map((entry) => ({
    ...entry.product,
    totalQtyPcs: entry.totalQtyPcs,
    totalAmount: entry.totalAmount,
    catalogValue: entry.catalogValue,
    isLowStock: entry.isLowStock,
  }));

  const tableRows = rows.map((product) => {
    const sourceOrderIds = new Set(
      [product.sourceOrderId, ...(product.sourceOrderIds ?? [])].filter((value): value is string => Boolean(value)),
    );
    const sourceLineKeys = new Set(
      [product.sourceLineId ? `${product.sourceOrderId || ""}:${product.sourceLineId}` : "", ...(product.sourceLineIds ?? [])].filter(Boolean),
    );
    const sourceLineIds = new Set(
      [product.sourceLineId, ...(product.sourceLineIds ?? []).map((value) => value.split(":").pop() || "")].filter(
        (value): value is string => Boolean(value),
      ),
    );
    const generatedFallbackId = product.sourceOrderId && product.sourceLineId ? `order-line-${product.sourceOrderId}-${product.sourceLineId}` : "";
    const productKeys = new Set(
      [product.id, product.productCode, product.sku, product.catalogKey, generatedFallbackId].filter((value): value is string => Boolean(value)),
    );

    const matchesLine = (orderId: string, line: (typeof orders)[number]["lines"][number]) => {
      const lineKey = `${orderId}:${line.id}`;
      const snapshotId = line.productSnapshot?.id?.trim();
      const snapshotCode = line.productSnapshot?.code?.trim();
      const detailName = joinLineDetails(line).trim();

      return (
        sourceLineKeys.has(lineKey) ||
        sourceLineIds.has(line.id) ||
        productKeys.has(line.productId) ||
        (snapshotId ? productKeys.has(snapshotId) : false) ||
        (snapshotCode ? productKeys.has(snapshotCode) : false) ||
        (Boolean(product.marka.trim()) && Boolean(line.marka.trim()) && product.marka.trim() === line.marka.trim() && detailName === product.name.trim())
      );
    };

    const matchedOrder =
      orders.find((order) => sourceOrderIds.has(order.id) && order.lines.some((line) => matchesLine(order.id, line))) ||
      orders.find((order) => order.lines.some((line) => matchesLine(order.id, line))) ||
      (product.sourceOrderId ? orders.find((order) => order.id === product.sourceOrderId) : undefined);
    const matchedLine = matchedOrder?.lines.find((line) => matchesLine(matchedOrder.id, line));

    const paymentAgentName = matchedOrder ? getOrderPaymentAgentDisplay(matchedOrder, paymentAgents).value : "—";
    const customerName = matchedLine ? getLineCustomerDisplay(matchedLine, customers) : "—";
    const totalCtn = Number(matchedLine?.totalCtns) || 0;
    const qtyPerCtn = Number(matchedLine?.pcsPerCtn) || 0;
    const totalQty = totalCtn * qtyPerCtn;
    const ratePerPcs = Number(matchedLine?.rmbPerPcs) || product.sellingPrice || product.defaultRmbPerPcs || 0;
    const amount = matchedLine ? totalQty * ratePerPcs : product.totalAmount ?? 0;
    const details = joinLineDetails(matchedLine || {}) || product.name;

    return {
      product,
      details,
      paymentAgentName,
      wechatId: matchedOrder?.wechatId?.trim() || "—",
      customerName,
      totalCtn,
      qtyPerCtn,
      totalQty,
      ratePerPcs,
      amount,
      searchText: [
        product.name,
        product.sku,
        product.productCode,
        product.marka,
        product.category,
        details,
        paymentAgentName,
        matchedOrder?.wechatId?.trim() || "—",
        customerName,
        amount,
        totalQty,
        ratePerPcs,
      ].join(" ").toLowerCase(),
    } satisfies ProductScreenRowModel;
  });

  const activeRows = rows.filter((row) => row.status === "active");
  const inactiveRows = rows.filter((row) => row.status === "inactive");

  return {
    rows: tableRows,
    categories: Array.from(new Set(rows.map((row) => row.category))),
    counts: {
      total: rows.length,
      active: activeRows.length,
      inactive: inactiveRows.length,
      activeCatalogValue: activeRows.reduce((sum, row) => sum + (row.catalogValue ?? 0), 0),
    },
  };
}
