"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Eye, Search, Trash2, X } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MainLoadingCircle } from "@/components/ui/MainLoadingCircle";
import { type PrototypeCustomer, type PrototypeOrder, type PrototypeOrderPaymentGroup, type PrototypePaymentAgent } from "./liveData";
import { deleteRecord, loadRecords } from "./localApi";

const textValue = (value: unknown) => (value == null ? "" : String(value));
const escapeHtml = (value: unknown) =>
  textValue(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
const firstWechatId = (value: PrototypeCustomer["wechat_ids"]) =>
  Array.isArray(value) ? value[0] || "" : textValue(value).split(" | ")[0] || "";
const getOrderPaymentGroups = (order: PrototypeOrder) => {
  const groups = order.payment_agent_payment_groups_json as unknown;
  if (Array.isArray(groups)) return groups;
  if (typeof groups !== "string" || !groups.trim()) return [];
  try {
    const parsed = JSON.parse(groups);
    return Array.isArray(parsed) ? parsed as PrototypeOrderPaymentGroup[] : [];
  } catch {
    return [];
  }
};
const getOrderPaymentAgentLabel = (order: PrototypeOrder, paymentAgentNameById: Map<string, string>) =>
  getOrderPaymentGroups(order)
    .map((group) => {
      const agentId = textValue(group.payment_agent_id).trim();
      return paymentAgentNameById.get(agentId) || agentId;
    })
    .filter(Boolean)
    .join(", ") || "Not Paid";

export function PrototypeCustomersPage() {
  const [customers, setCustomers] = useState<PrototypeCustomer[]>([]);
  const [orders, setOrders] = useState<PrototypeOrder[]>([]);
  const [paymentAgents, setPaymentAgents] = useState<PrototypePaymentAgent[]>([]);
  const [query, setQuery] = useState("");
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(null);
  const [customerLedgerOpen, setCustomerLedgerOpen] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadRecords<PrototypeCustomer>("/api/customers"),
      loadRecords<PrototypeOrder>("/api/orders"),
      loadRecords<PrototypePaymentAgent>("/api/payment-agents"),
    ])
      .then(([nextCustomers, nextOrders, nextPaymentAgents]) => {
        if (cancelled) return;
        setCustomers(nextCustomers);
        setOrders(nextOrders);
        setPaymentAgents(nextPaymentAgents);
        setLoadingMessage("");
        setErrorMessage("");
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadingMessage("");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load customer data.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const summaries = useMemo(() => {
    const paymentAgentNameById = new Map(
      paymentAgents.map((agent) => [textValue(agent.agent_id).trim(), textValue(agent.agent_name).trim() || textValue(agent.agent_id).trim()]),
    );
    return customers.map((customer) => {
      const ledgerRows = orders.flatMap((order) =>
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
            paidBy: getOrderPaymentAgentLabel(order, paymentAgentNameById),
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
        lastWechatId: firstWechatId(customer.wechat_ids) || "—",
        lastOrderImage: textValue(lastRow?.productImage),
      };
    });
  }, [customers, orders, paymentAgents]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return summaries.filter((row) => {
      if (!normalizedQuery) return true;
      return [row.customer.customer_name, row.customer.customer_id, row.customer.wechat_ids, row.lastOrderNumber, row.lastPaidBy].join(" ").toLowerCase().includes(normalizedQuery);
    });
  }, [query, summaries]);

  const activeSummary = summaries.find((row) => row.customer.customer_id === activeCustomerId) || null;

  useEffect(() => {
    if (!customerLedgerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCustomerLedgerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [customerLedgerOpen]);

  const removeCustomer = async (customerId: string) => {
    try {
      await deleteRecord("/api/customers", customerId);
      setCustomers((current) => current.filter((customer) => customer.customer_id !== customerId));
      if (activeCustomerId === customerId) {
        setActiveCustomerId(null);
        setCustomerLedgerOpen(false);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete customer.");
    }
  };

  const downloadCustomerLedger = (summary: NonNullable<typeof activeSummary>) => {
    const uniqueProducts = new Set(summary.ledgerRows.map((row) => [row.marka, row.details].join("|"))).size;
    const totalCtns = summary.ledgerRows.reduce((sum, row) => sum + Number(row.totalCtns || 0), 0);
    const totalPieces = summary.ledgerRows.reduce((sum, row) => sum + Number(row.totalPieces || 0), 0);
    const rowsHtml = summary.ledgerRows.map((row) => `
      <tr>
        <td>${row.productImage ? `<img src="${escapeHtml(row.productImage)}" alt="" />` : "-"}</td>
        <td>${escapeHtml(row.orderNumber)}</td>
        <td>${escapeHtml(row.orderDate || "-")}</td>
        <td>${escapeHtml(row.marka)}</td>
        <td>${escapeHtml(row.details)}</td>
        <td class="num">${Number(row.totalCtns || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
        <td class="num">${Number(row.pcsPerCtn || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
        <td class="num">${Number(row.totalPieces || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
        <td>${escapeHtml(row.loadingDate || "-")}</td>
      </tr>
    `).join("");
    const reportHtml = `<!doctype html>
      <html>
        <head>
          <title>${escapeHtml(summary.customer.customer_name)} Customer Ledger</title>
          <style>
            * { box-sizing: border-box; }
            body { margin: 0; padding: 28px; color: #0f172a; font-family: Arial, sans-serif; }
            h1 { margin: 0; font-size: 28px; }
            .muted { color: #64748b; }
            .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 22px 0; }
            .kpi { border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; }
            .kpi span { display: block; color: #64748b; font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
            .kpi strong { display: block; margin-top: 8px; font-size: 22px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th { background: #020617; color: white; padding: 10px 8px; text-align: left; text-transform: uppercase; font-size: 10px; letter-spacing: .08em; }
            td { border: 1px solid #e2e8f0; padding: 8px; vertical-align: middle; }
            td img { width: 72px; height: 72px; object-fit: contain; border: 1px solid #e2e8f0; border-radius: 10px; }
            .num { text-align: right; font-variant-numeric: tabular-nums; }
            @media print { body { padding: 16px; } .kpis { grid-template-columns: repeat(4, 1fr); } }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(summary.customer.customer_name || "Customer Ledger")}</h1>
          <div class="muted">Customer product/order transaction report</div>
          <section class="kpis">
            <div class="kpi"><span>Total Orders</span><strong>${summary.totalOrders.toLocaleString("en-IN")}</strong></div>
            <div class="kpi"><span>Product Lines</span><strong>${summary.ledgerRows.length.toLocaleString("en-IN")}</strong></div>
            <div class="kpi"><span>Unique Products</span><strong>${uniqueProducts.toLocaleString("en-IN")}</strong></div>
            <div class="kpi"><span>Total CTNS / PCS</span><strong>${totalCtns.toLocaleString("en-IN", { maximumFractionDigits: 2 })} / ${totalPieces.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong></div>
          </section>
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Order Number</th>
                <th>Date</th>
                <th>Marka</th>
                <th>Details</th>
                <th>CTNS</th>
                <th>PCS/CTN</th>
                <th>Total Pieces</th>
                <th>Loading Date</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || `<tr><td colspan="9">No transactions found.</td></tr>`}</tbody>
          </table>
          <script>
            window.addEventListener("load", () => {
              setTimeout(() => {
                window.focus();
                window.print();
              }, 250);
            });
          </script>
        </body>
      </html>`;
    const reportUrl = URL.createObjectURL(new Blob([reportHtml], { type: "text/html" }));
    const reportWindow = window.open(reportUrl, "_blank", "width=1200,height=800");
    if (!reportWindow) {
      URL.revokeObjectURL(reportUrl);
      setErrorMessage("Unable to open download window. Please allow popups for this site.");
      return;
    }
    window.setTimeout(() => URL.revokeObjectURL(reportUrl), 60000);
  };

  if (loadingMessage) {
    return (
      <PageShell title="Customers">
        <MainLoadingCircle />
      </PageShell>
    );
  }

  return (
    <PageShell title="Customers">
      <div className="mx-auto flex w-full max-w-[1460px] flex-col gap-4 px-5 py-5 xl:px-6">
        {errorMessage ? <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">{errorMessage}</div> : null}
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
                        {row.lastOrderImage ? <img src={textValue(row.lastOrderImage)} alt="" className="h-full w-full object-cover" /> : <span className="text-[10px] text-fg-subtle">—</span>}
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
                        <button type="button" onClick={() => { setActiveCustomerId(row.customer.customer_id); setCustomerLedgerOpen(true); }} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Eye size={14} /></button>
                        <button type="button" onClick={() => { void removeCustomer(row.customer.customer_id); }} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-500"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {activeSummary && customerLedgerOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" onClick={() => setCustomerLedgerOpen(false)}>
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
                <button
                  type="button"
                  onClick={() => downloadCustomerLedger(activeSummary)}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-border"
                  title="Download customer ledger"
                  aria-label="Download customer ledger"
                >
                  <Download size={14} />
                </button>
                <button type="button" onClick={() => setCustomerLedgerOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg border border-border"><X size={14} /></button>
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
                      <td className="px-2 py-2.5"><div className="mx-auto grid h-20 w-20 place-items-center overflow-hidden rounded-lg border border-border bg-bg-subtle">{row.productImage ? <img src={textValue(row.productImage)} alt="" className="h-full w-full object-contain" /> : <span className="text-[10px]">—</span>}</div></td>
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
