"use client";

import { useMemo, useState } from "react";
import { Download, Eye, Printer, Search, Trash2, X } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { prototypeCustomers, prototypeOrders } from "./staticData";

export function PrototypeCustomersPage() {
  const [query, setQuery] = useState("");
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(null);

  const summaries = useMemo(() => {
    return prototypeCustomers.map((customer) => {
      const ledgerRows = prototypeOrders.flatMap((order) =>
        (order.order_products_json || [])
          .filter((line) => line.customer_id === customer.customer_id || line.customer_name === customer.customer_name)
          .map((line) => ({
            orderId: order.order_id,
            orderNumber: order.order_number,
            orderDate: order.order_date,
            marka: line.marka || "-",
            details: [line.detail1, line.detail2, line.detail3].filter(Boolean).join(" | ") || "-",
            totalCtns: Number(line.ctns || 0),
            pcsPerCtn: Number(line.pcs_per_ctn || 0),
            totalPieces: Number(line.total_pcs || 0),
            pricePerPiece: Number(line.rate_per_pcs || 0),
            totalAmount: Number(line.line_amount || 0),
            paidBy: order.payment_agent_allocations_json?.[0]?.payment_agent_name || "Not Paid",
            loadingDate: line.product_loading_date || order.master_loading_date || "",
            status: order.status,
            productImage: line.product_photo_url || "",
          })),
      );
      const lastRow = ledgerRows[0] || null;
      return {
        customer,
        ledgerRows,
        totalOrders: new Set(ledgerRows.map((row) => row.orderId)).size,
        totalPurchaseAmount: ledgerRows.reduce((sum, row) => sum + row.totalAmount, 0),
        lastOrderNumber: lastRow?.orderNumber || "—",
        lastOrderMarka: lastRow?.marka || "—",
        lastOrderAmount: lastRow?.totalAmount || 0,
        lastPaidBy: lastRow?.paidBy || "—",
        lastWechatId: customer.wechat_ids?.split(" | ")[0] || "—",
        lastOrderImage: lastRow?.productImage || "",
      };
    });
  }, []);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return summaries.filter((row) => {
      if (!normalizedQuery) return true;
      return [row.customer.customer_name, row.customer.customer_id, row.customer.wechat_ids, row.lastOrderNumber, row.lastPaidBy].join(" ").toLowerCase().includes(normalizedQuery);
    });
  }, [query, summaries]);

  const activeSummary = summaries.find((row) => row.customer.customer_id === activeCustomerId) || null;

  return (
    <PageShell title="Customers">
      <div className="mx-auto flex w-full max-w-[1460px] flex-col gap-4 px-5 py-5 xl:px-6">
        <section className="card rounded-[24px] p-4 shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
          <div className="min-w-[280px]">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customers, orders, WeChat, payment agents..." leadingIcon={<Search size={15} />} />
          </div>
        </section>

        <section className="card overflow-hidden rounded-[24px] shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] text-[13px]">
              <thead className="border-b border-border bg-bg-card/95 text-[12px] font-semibold uppercase tracking-[0.03em] text-fg-subtle">
                <tr>
                  <th className="px-3 py-3 text-left">Customer</th>
                  <th className="px-3 py-3 text-center">Image</th>
                  <th className="px-3 py-3 text-left">Last Order</th>
                  <th className="px-3 py-3 text-left">Last Marka</th>
                  <th className="px-3 py-3 text-right">Last Amount</th>
                  <th className="px-3 py-3 text-center">Total Orders</th>
                  <th className="px-3 py-3 text-right">Total Purchase</th>
                  <th className="px-3 py-3 text-left">Paid By</th>
                  <th className="px-3 py-3 text-left">WeChat ID</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.customer.customer_key} className="border-b border-border transition-colors hover:bg-bg-subtle/30">
                    <td className="px-3 py-3 font-semibold">{row.customer.customer_name || "—"}</td>
                    <td className="px-3 py-3 text-center">
                      <div className="mx-auto grid h-12 w-12 place-items-center overflow-hidden rounded-lg border border-border bg-bg-subtle">
                        {row.lastOrderImage ? <img src={row.lastOrderImage} alt="" className="h-full w-full object-cover" /> : <span className="text-[10px] text-fg-subtle">—</span>}
                      </div>
                    </td>
                    <td className="px-3 py-3 font-semibold">{row.lastOrderNumber}</td>
                    <td className="px-3 py-3">{row.lastOrderMarka}</td>
                    <td className="px-3 py-3 text-right font-semibold">{Number(row.lastOrderAmount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                    <td className="px-3 py-3 text-center font-semibold">{row.totalOrders}</td>
                    <td className="px-3 py-3 text-right font-semibold">{Number(row.totalPurchaseAmount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                    <td className="px-3 py-3">{row.lastPaidBy}</td>
                    <td className="px-3 py-3">{row.lastWechatId}</td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setActiveCustomerId(row.customer.customer_id)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Eye size={14} /></button>
                        <button type="button" className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-500"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {activeSummary ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" onClick={() => setActiveCustomerId(null)}>
          <div className="card flex h-[88vh] w-full max-w-[1180px] flex-col overflow-hidden rounded-[28px]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div>
                <div className="text-[20px] font-semibold">{activeSummary.customer.customer_name || "Customer Ledger"}</div>
                <div className="mt-1 flex flex-wrap gap-4 text-[12px] text-fg-subtle">
                  <span>Total Orders: {activeSummary.totalOrders}</span>
                  <span>Total Purchase: {Number(activeSummary.totalPurchaseAmount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" className="grid h-9 w-9 place-items-center rounded-lg border border-border"><Download size={14} /></button>
                <button type="button" className="grid h-9 w-9 place-items-center rounded-lg border border-border"><Printer size={14} /></button>
                <button type="button" onClick={() => setActiveCustomerId(null)} className="grid h-9 w-9 place-items-center rounded-lg border border-border"><X size={14} /></button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-[1140px] text-[12.5px]">
                <thead className="sticky top-0 z-10 border-b border-border bg-bg-card/95 text-[11px] uppercase tracking-[0.03em] text-fg-subtle">
                  <tr>
                    <th className="px-2 py-2 text-center">Image</th>
                    <th className="px-2 py-2 text-left">Order Number</th>
                    <th className="px-2 py-2 text-left">Date</th>
                    <th className="px-2 py-2 text-left">Marka</th>
                    <th className="px-2 py-2 text-left">Details</th>
                    <th className="px-2 py-2 text-center">CTNS</th>
                    <th className="px-2 py-2 text-center">PCS/CTN</th>
                    <th className="px-2 py-2 text-center">Total Pieces</th>
                    <th className="px-2 py-2 text-right">Price</th>
                    <th className="px-2 py-2 text-right">Total Amount</th>
                    <th className="px-2 py-2 text-left">Paid By</th>
                    <th className="px-2 py-2 text-left">Loading Date</th>
                    <th className="px-2 py-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeSummary.ledgerRows.map((row) => (
                    <tr key={`${row.orderId}-${row.marka}-${row.orderDate}`} className="border-b border-border/70">
                      <td className="px-2 py-2.5"><div className="mx-auto grid h-20 w-20 place-items-center overflow-hidden rounded-lg border border-border bg-bg-subtle">{row.productImage ? <img src={row.productImage} alt="" className="h-full w-full object-contain" /> : <span className="text-[10px]">—</span>}</div></td>
                      <td className="px-2 py-2.5 font-semibold">{row.orderNumber}</td>
                      <td className="px-2 py-2.5">{row.orderDate}</td>
                      <td className="px-2 py-2.5">{row.marka}</td>
                      <td className="px-2 py-2.5">{row.details}</td>
                      <td className="px-2 py-2.5 text-center">{row.totalCtns}</td>
                      <td className="px-2 py-2.5 text-center">{row.pcsPerCtn}</td>
                      <td className="px-2 py-2.5 text-center">{row.totalPieces}</td>
                      <td className="px-2 py-2.5 text-right">{row.pricePerPiece}</td>
                      <td className="px-2 py-2.5 text-right font-semibold">{Number(row.totalAmount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                      <td className="px-2 py-2.5">{row.paidBy}</td>
                      <td className="px-2 py-2.5">{row.loadingDate || "—"}</td>
                      <td className="px-2 py-2.5">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}
