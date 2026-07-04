import { formatRate, formatWholeMoney } from "@/lib/numbers";
import { joinLineDetails } from "@/lib/orderLineDetails";
import { getOrderPaymentAgentDisplay } from "@/lib/orderDisplay";
import { lineTotalPcs, type Customer, type Order, type PaymentAgent } from "@/lib/types";
import { getOrderCustomerReceivableAmount } from "@/services/settlement/customerReceivableLedger";

const isActiveCustomer = (customer: Customer) => customer.status !== "inactive" && customer.lifecycle?.status !== "deleted";
const getLineImage = (line: Order["lines"][number]) => {
  const candidate = line as Order["lines"][number] & { productImage?: string; image?: string };
  return candidate.productPhotoUrl || candidate.productImage || candidate.image || candidate.photoUrl || "";
};
const getOrderTimelineValue = (order: Order) => order.date || order.createdAt || order.updatedAt || "";
const sameCustomer = (line: Order["lines"][number], customer: Customer) => line.customerId === customer.id;
const sortLedgerRowsNewestFirst = (rows: CustomerLedgerRowModel[]) =>
  [...rows].sort((left, right) => {
    const dateDiff = (right.orderDate || "").localeCompare(left.orderDate || "");
    if (dateDiff !== 0) return dateDiff;
    const orderNumberDiff = (right.orderNumber || "").localeCompare(left.orderNumber || "", undefined, { numeric: true, sensitivity: "base" });
    if (orderNumberDiff !== 0) return orderNumberDiff;
    return (right.lineId || "").localeCompare(left.lineId || "");
  });

export type CustomerLedgerRowModel = {
  customerId: string;
  orderId: string;
  lineId: string;
  orderNumber: string;
  orderDate: string;
  loadingDate: string;
  status: string;
  paidBy: string;
  wechatId: string;
  productName: string;
  productImage: string;
  marka: string;
  details: string;
  totalCtns: number;
  pcsPerCtn: number;
  totalPieces: number;
  pricePerPiece: number;
  totalAmount: number;
};

export type CustomerModel = {
  customer: Customer;
  ledgerRows: CustomerLedgerRowModel[];
  totalOrders: number;
  totalPurchaseAmount: number;
  lastOrderNumber: string;
  lastOrderDate: string;
  lastOrderMarka: string;
  lastOrderAmount: number;
  lastPaidBy: string;
  lastWechatId: string;
  lastOrderImage: string;
  searchIndex: string;
};

export function getCustomerModel(
  customer: Customer,
  orders: Order[],
  paymentAgents: PaymentAgent[],
): CustomerModel {
  const ledgerRows = sortLedgerRowsNewestFirst(
    orders.flatMap((order) =>
      order.lines
        .filter((line) => sameCustomer(line, customer))
        .map((line) => {
          const totalPieces = lineTotalPcs(line);
          const totalAmount = getOrderCustomerReceivableAmount(order, line);
          return {
            customerId: customer.id,
            orderId: order.id,
            lineId: line.id,
            orderNumber: order.number || order.orderNumber || "—",
            orderDate: getOrderTimelineValue(order),
            loadingDate: order.loadingDate || "",
            status: order.status || "—",
            paidBy: getOrderPaymentAgentDisplay(order, paymentAgents).value,
            wechatId: order.wechatId?.trim() || "—",
            productName: line.productSnapshot?.name || "",
            productImage: getLineImage(line),
            marka: line.marka?.trim() || "—",
            details: joinLineDetails(line).trim() || "—",
            totalCtns: Number(line.totalCtns) || 0,
            pcsPerCtn: Number(line.pcsPerCtn) || 0,
            totalPieces,
            pricePerPiece: Number(line.rmbPerPcs) || 0,
            totalAmount,
          } satisfies CustomerLedgerRowModel;
        }),
    ),
  );

  const totalOrders = new Set(ledgerRows.map((row) => row.orderId)).size;
  const totalPurchaseAmount = ledgerRows.reduce((sum, row) => sum + row.totalAmount, 0);
  const latestLine = ledgerRows[0] || null;
  const searchIndex = [
    customer.displayName || customer.name || "",
    customer.name || "",
    customer.customerCode || "",
    customer.wechatId || "",
    customer.phone || "",
    customer.email || "",
    formatWholeMoney(totalPurchaseAmount),
    String(totalOrders),
    ...ledgerRows.flatMap((row) => [
      row.orderNumber,
      row.wechatId,
      row.productName,
      row.marka,
      row.details,
      row.paidBy,
      row.orderDate,
      row.loadingDate,
      row.status,
      formatWholeMoney(row.totalAmount),
      formatRate(row.pricePerPiece),
      String(row.totalCtns),
      String(row.pcsPerCtn),
      String(row.totalPieces),
    ]),
  ]
    .join(" ")
    .toLowerCase();

  return {
    customer,
    ledgerRows,
    totalOrders,
    totalPurchaseAmount,
    lastOrderNumber: latestLine?.orderNumber || "—",
    lastOrderDate: latestLine?.orderDate || "",
    lastOrderMarka: latestLine?.marka || "—",
    lastOrderAmount: latestLine?.totalAmount || 0,
    lastPaidBy: latestLine?.paidBy || "—",
    lastWechatId: latestLine?.wechatId || customer.wechatId || "—",
    lastOrderImage: latestLine?.productImage || "",
    searchIndex,
  };
}

export function getCustomerModels(
  customers: Customer[],
  orders: Order[],
  paymentAgents: PaymentAgent[],
): CustomerModel[] {
  return customers
    .filter(isActiveCustomer)
    .map((customer) => getCustomerModel(customer, orders, paymentAgents));
}
