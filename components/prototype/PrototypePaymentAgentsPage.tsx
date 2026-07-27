"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Eye, HandCoins, Plus, Search, SquarePen, Trash2, Wrench, X } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { prototypeOrders, prototypePaymentAgents, type PrototypePaymentAgent } from "./staticData";

type LedgerRow = {
  id: string;
  date: string;
  orderNumber: string;
  customer: string;
  type: string;
  amount: number;
  availableAfter: number;
  allocatedAmount: number;
  paidAmount: number;
  note: string;
};

type AgentView = {
  agent: PrototypePaymentAgent;
  rows: LedgerRow[];
  ordersCount: number;
  opening: number;
  totalUsed: number;
  creditBalance: number;
  duePending: number;
  usageRatio: number;
  healthLabel: "Healthy" | "Medium" | "Low Credit" | "No Advance";
  healthClassName: string;
};

const money = (value: number | string | undefined) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const dateLabel = (value: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB");
};

const getAllocationAgentId = (allocation: { payment_agent_id?: string; payment_by?: string }) =>
  allocation.payment_agent_id || allocation.payment_by || "";

const isAdvanceLedgerRow = (row: Pick<LedgerRow, "type">) => {
  const type = row.type.toLowerCase();
  return type.includes("opening") || type.includes("manual") || type.includes("payment history import");
};

const isCreditUsedLedgerRow = (row: Pick<LedgerRow, "type">) => {
  const type = row.type.toLowerCase();
  return type.includes("credit used") || type.includes("settlement snapshot credit used");
};

const isCreditReturnedLedgerRow = (row: Pick<LedgerRow, "type">) => {
  const type = row.type.toLowerCase();
  return type.includes("credit returned") || type.includes("reversal");
};

const calculateLedgerMetrics = (rows: LedgerRow[]) => {
  const advancePayments = rows.filter(isAdvanceLedgerRow).reduce((sum, row) => sum + row.amount, 0);
  const creditUsed = rows.filter(isCreditUsedLedgerRow).reduce((sum, row) => sum + row.amount, 0);
  const creditReturned = rows.filter(isCreditReturnedLedgerRow).reduce((sum, row) => sum + row.amount, 0);
  const duePending = rows.reduce((sum, row) => sum + Math.max(0, row.allocatedAmount - row.paidAmount), 0);
  const ordersCount = new Set(rows.map((row) => row.orderNumber).filter((orderNumber) => orderNumber && orderNumber !== "-")).size;
  return {
    advancePayments,
    creditUsed: Math.max(0, creditUsed - creditReturned),
    creditReturned,
    creditBalance: Math.max(0, advancePayments - creditUsed + creditReturned),
    duePending,
    ordersCount,
  };
};

const buildAgentView = (agent: PrototypePaymentAgent): AgentView => {
  const paymentRows: LedgerRow[] = (agent.payments_json || []).map((payment, index) => ({
    id: `${agent.agent_id}-payment-${index}`,
    date: payment.event_date || "",
    orderNumber: payment.order_number || "-",
    customer: "-",
    type: payment.event_type || payment.event_source || "Payment",
    amount: Number(payment.amount || 0),
    availableAfter: Number(payment.running_balance_after_entry || payment.amount || 0),
    allocatedAmount: 0,
    paidAmount: 0,
    note: payment.note || "",
  }));

  const orderRows: LedgerRow[] = prototypeOrders.flatMap((order) =>
    (order.payment_agent_allocations_json || [])
      .filter((allocation) => getAllocationAgentId(allocation) === agent.agent_id)
      .map((allocation, index) => ({
        id: `${order.order_id}-${allocation.allocation_id || index}`,
        date: order.order_date || order.created_at || "",
        orderNumber: order.order_number || "-",
        customer: order.order_products_json?.[0]?.customer_name || "Not Set",
        type: Number(allocation.credit_used || 0) > 0 ? "Credit Used For Order" : "Order Payment",
        amount: Number(allocation.credit_used || allocation.assigned_amount || allocation.paid_now || 0),
        availableAfter: Number(allocation.resulting_credit_balance || 0),
        allocatedAmount: Number(allocation.assigned_amount || allocation.payable_after_credit || allocation.credit_used || allocation.paid_now || 0),
        paidAmount: Number(allocation.paid_now || 0),
        note: allocation.note || allocation.settlement_status || "",
      })),
  );

  const rows = [...paymentRows, ...orderRows].sort((left, right) =>
    `${right.date} ${right.id}`.localeCompare(`${left.date} ${left.id}`),
  );
  const ledgerMetrics = calculateLedgerMetrics(rows);
  const opening = ledgerMetrics.advancePayments;
  const totalUsed = ledgerMetrics.creditUsed;
  const creditBalance = ledgerMetrics.creditBalance;
  const duePending = ledgerMetrics.duePending;
  const usageRatio = opening > 0 ? Math.min(100, Math.round((totalUsed / opening) * 100)) : 0;
  const healthLabel = opening <= 0 ? "No Advance" : creditBalance <= 0 ? "Low Credit" : usageRatio >= 70 ? "Medium" : "Healthy";
  const healthClassName =
    healthLabel === "Low Credit"
      ? "border-rose-200 bg-rose-50 text-rose-700"
      : healthLabel === "Medium"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : healthLabel === "No Advance"
          ? "border-slate-200 bg-slate-50 text-slate-600"
          : "border-emerald-200 bg-emerald-50 text-emerald-700";

  return {
    agent,
    rows,
    ordersCount: ledgerMetrics.ordersCount,
    opening,
    totalUsed,
    creditBalance,
    duePending,
    usageRatio,
    healthLabel,
    healthClassName,
  };
};

export function PrototypePaymentAgentsPage() {
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<"due" | "name" | "credit">("due");
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const agentViews = useMemo(() => prototypePaymentAgents.map(buildAgentView), []);
  const filteredAgents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const rows = agentViews.filter(({ agent, rows }) => {
      if (!normalizedQuery) return true;
      return [
        agent.agent_name,
        agent.agent_code,
        agent.wechat_id,
        agent.phone,
        agent.notes,
        ...rows.flatMap((row) => [row.orderNumber, row.customer, row.type, row.note]),
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });

    return [...rows].sort((left, right) => {
      if (sortMode === "name") return left.agent.agent_name.localeCompare(right.agent.agent_name);
      if (sortMode === "credit") return right.creditBalance - left.creditBalance;
      const dueDiff = right.duePending - left.duePending;
      if (dueDiff !== 0) return dueDiff;
      return left.creditBalance - right.creditBalance;
    });
  }, [agentViews, query, sortMode]);

  const activeView = agentViews.find(({ agent }) => agent.agent_id === activeAgentId) || null;
  const totals = useMemo(
    () => ({
      agents: filteredAgents.length,
      orders: filteredAgents.reduce((sum, row) => sum + row.ordersCount, 0),
      credit: filteredAgents.reduce((sum, row) => sum + row.creditBalance, 0),
      due: filteredAgents.reduce((sum, row) => sum + row.duePending, 0),
    }),
    [filteredAgents],
  );

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 1800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!activeView) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveAgentId(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeView]);

  return (
    <PageShell title="Payment Agents">
      <div className="mx-auto flex w-full max-w-[1520px] flex-col gap-4 px-5 py-5 xl:px-6">
        <section className="rounded-[24px] border border-border bg-bg-card p-4 shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[26px] font-semibold tracking-tight text-fg">Payment Agents</h1>
                <span className="rounded-full border border-sky-300 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-sky-700">
                  Static Prototype
                </span>
              </div>
              <p className="mt-1 text-[13px] text-fg-subtle">Local read-only payment-agent roster, credit activity, and ledger preview.</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 xl:min-w-[560px]">
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search agent, WeChat, order no., customer, notes..."
                leadingIcon={<Search size={15} />}
                containerClassName="sm:col-span-2"
              />
              <select
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value as "due" | "name" | "credit")}
                className="field-input h-10 text-[13px]"
              >
                <option value="due">Sort: Due first, then credit left</option>
                <option value="credit">Sort: Highest credit first</option>
                <option value="name">Sort: Agent name</option>
              </select>
              <Button variant="primary" onClick={() => setNotice("Add Payment Agent is visual-only in the static prototype.")}>
                <Plus size={14} />
                Add Payment Agent
              </Button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Agents", totals.agents],
              ["Related Orders", totals.orders],
              ["Available Credit", money(totals.credit)],
              ["Due / Pending", money(totals.due)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-border bg-bg-subtle/50 px-4 py-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-fg-subtle">{label}</div>
                <div className="mt-2 text-[24px] font-semibold tabular-nums text-fg">{value}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setNotice("Showing live-order style rows from static prototype data.")}>Live Orders</Button>
            <Button variant="secondary" size="sm" onClick={() => setNotice("Export is visual-only in the static prototype.")}>
              <Download size={14} />
              Export
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setNotice("Repair is visual-only in the static prototype.")}>
              <Wrench size={14} />
              Repair Payment Agent Data
            </Button>
            {notice ? <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[12px] font-medium text-amber-800">{notice}</span> : null}
          </div>
        </section>

        <section className="overflow-hidden rounded-[24px] border border-border bg-bg-card shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
          <div className="grid grid-cols-[minmax(260px,1.2fr)_0.5fr_0.7fr_0.7fr_150px] border-b border-border bg-bg-card/95 px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.04em] text-fg-subtle">
            <div>Agent</div>
            <div className="text-center">Orders</div>
            <div className="text-center">Available Credit</div>
            <div className="text-center">Due / Pending</div>
            <div className="text-center">Actions</div>
          </div>

          {filteredAgents.length === 0 ? (
            <div className="px-4 py-12 text-center text-fg-subtle">No payment agent matches the current search.</div>
          ) : null}

          {filteredAgents.map((view) => (
            <div key={view.agent.agent_id} className="grid grid-cols-[minmax(260px,1.2fr)_0.5fr_0.7fr_0.7fr_150px] items-center border-b border-border px-4 py-4 last:border-b-0 transition-colors hover:bg-bg-subtle/35">
              <div>
                <div className="text-[15px] font-semibold text-fg">{view.agent.agent_name}</div>
                <div className="mt-1 text-[12.5px] text-fg-subtle">{view.agent.wechat_id || "No WeChat ID"}</div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-fg-subtle">
                  <span>Used {view.usageRatio}% | Available {Math.max(0, 100 - view.usageRatio)}%</span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${view.healthClassName}`}>{view.healthLabel}</span>
                </div>
              </div>
              <div className="text-center text-[22px] font-semibold tabular-nums text-fg">{view.ordersCount}</div>
              <div className="text-center text-[22px] font-semibold tabular-nums text-emerald-700">{money(view.creditBalance)}</div>
              <div className="text-center text-[22px] font-semibold tabular-nums text-rose-600">{money(view.duePending)}</div>
              <div className="flex justify-center gap-2">
                <button type="button" onClick={() => setActiveAgentId(view.agent.agent_id)} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-bg-card transition-colors hover:bg-bg-subtle" title="Open ledger">
                  <HandCoins size={15} />
                </button>
                <button type="button" onClick={() => setActiveAgentId(view.agent.agent_id)} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-bg-card transition-colors hover:bg-bg-subtle" title="View">
                  <Eye size={15} />
                </button>
                <button type="button" onClick={() => setNotice("Edit is visual-only in the static prototype.")} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-bg-card transition-colors hover:bg-bg-subtle" title="Edit">
                  <SquarePen size={15} />
                </button>
                <button type="button" onClick={() => setNotice("Delete is visual-only in the static prototype.")} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-bg-card text-rose-500 transition-colors hover:bg-rose-50" title="Delete">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>

      {activeView ? (
        <div className="fixed inset-0 z-50 overflow-auto bg-black/45 p-4" onClick={() => setActiveAgentId(null)}>
          <div
            className="mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-[1420px] flex-col overflow-hidden rounded-[28px] border border-border bg-bg-card shadow-[0_30px_90px_rgba(15,23,42,0.24)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
              <div>
                <div className="text-[26px] font-semibold leading-tight text-fg">{activeView.agent.agent_name}</div>
                <div className="mt-1 text-sm text-fg-subtle">{activeView.agent.agent_code || "No Agent Code"} | {activeView.agent.wechat_id || "No WeChat ID"} | {activeView.agent.agent_id}</div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => setNotice("Export / Print is visual-only in the static prototype.")}>
                  <Download size={14} />
                  Export / Print
                </Button>
                <button type="button" onClick={() => setActiveAgentId(null)} className="grid h-11 w-11 place-items-center rounded-2xl border border-border bg-bg-card transition-colors hover:bg-bg-subtle">
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="grid gap-3 border-b border-border px-6 py-4 sm:grid-cols-2 xl:grid-cols-5">
              {[
                { label: "Advance Payments", value: activeView.opening, tone: "text-sky-700", bg: "bg-sky-50" },
                { label: "Net Credit Used", value: activeView.totalUsed, tone: "text-fg", bg: "bg-bg-card" },
                { label: "Available Credit", value: activeView.creditBalance, tone: "text-emerald-700", bg: "bg-emerald-50" },
                { label: "Due / Pending", value: activeView.duePending, tone: "text-rose-700", bg: "bg-rose-50" },
                { label: "Total Orders", value: activeView.ordersCount, tone: "text-sky-700", bg: "bg-sky-50", count: true },
              ].map((card) => (
                <div key={card.label} className={`rounded-[18px] border border-border px-4 py-4 ${card.bg}`}>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{card.label}</div>
                  <div className={`mt-3 text-[28px] font-semibold tabular-nums ${card.tone}`}>{card.count ? card.value : money(card.value)}</div>
                </div>
              ))}
            </div>

            <div className="grid flex-1 overflow-hidden xl:grid-cols-[minmax(0,1.45fr)_minmax(380px,0.9fr)]">
              <section className="min-h-0 border-b border-border xl:border-b-0 xl:border-r">
                <div className="flex items-center justify-between border-b border-border px-6 py-4">
                  <div>
                    <div className="text-[18px] font-semibold text-fg">Credit Activity</div>
                    <div className="mt-1 text-sm text-fg-subtle">Chronological ledger from local static prototype data.</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Total</div>
                    <div className="text-[24px] font-semibold tabular-nums text-fg">{money(activeView.rows.reduce((sum, row) => sum + row.amount, 0))}</div>
                  </div>
                </div>
                <div className="max-h-[52vh] overflow-auto">
                  <table className="w-full table-fixed text-sm">
                    <thead className="sticky top-0 z-10 bg-bg-card shadow-[0_1px_0_rgba(15,23,42,0.08)]">
                      <tr className="text-[11px] uppercase tracking-[0.04em] text-fg-subtle">
                        <th className="w-[12%] px-4 py-3 text-left">Date</th>
                        <th className="w-[12%] px-4 py-3 text-left">Order No</th>
                        <th className="w-[18%] px-4 py-3 text-left">Customer</th>
                        <th className="w-[20%] px-4 py-3 text-left">Type</th>
                        <th className="w-[14%] px-4 py-3 text-right">Amount</th>
                        <th className="w-[18%] px-4 py-3 text-right">Available Credit After Entry</th>
                        <th className="w-[6%] px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeView.rows.map((row) => (
                        <tr key={row.id} className="border-t border-border/80">
                          <td className="px-4 py-3">{dateLabel(row.date)}</td>
                          <td className="px-4 py-3 font-medium">{row.orderNumber}</td>
                          <td className="px-4 py-3 leading-tight">{row.customer}</td>
                          <td className="px-4 py-3 leading-tight">{row.type}</td>
                          <td className="px-4 py-3 text-right font-semibold tabular-nums">{money(row.amount)}</td>
                          <td className="px-4 py-3 text-right font-semibold tabular-nums text-emerald-700">{money(row.availableAfter)}</td>
                          <td className="px-4 py-3 text-right text-fg-subtle">-</td>
                        </tr>
                      ))}
                      {activeView.rows.length === 0 ? (
                        <tr><td colSpan={7} className="px-4 py-16 text-center text-fg-subtle">No ledger rows available for this payment agent.</td></tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="min-h-0">
                <div className="border-b border-border px-6 py-4">
                  <div className="text-[18px] font-semibold text-fg">Advance Payments</div>
                  <div className="mt-1 text-sm text-fg-subtle">Opening balance and manual payments added for this payment agent.</div>
                </div>
                <div className="max-h-[52vh] overflow-y-auto overflow-x-hidden">
                  <table className="w-full table-fixed text-sm">
                    <thead className="sticky top-0 z-10 bg-bg-card shadow-[0_1px_0_rgba(15,23,42,0.08)]">
                      <tr className="text-[11px] uppercase tracking-[0.04em] text-fg-subtle">
                        <th className="w-[28%] px-4 py-3 text-left">Date</th>
                        <th className="w-[24%] px-4 py-3 text-left">Amount</th>
                        <th className="w-[34%] px-4 py-3 text-left">Method</th>
                        <th className="w-[14%] px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(activeView.agent.payments_json || []).map((payment, index) => (
                        <tr key={`${payment.event_date}-${index}`} className="border-t border-border/80">
                          <td className="px-4 py-3">{dateLabel(payment.event_date || "")}</td>
                          <td className="px-4 py-3 font-semibold tabular-nums">{money(payment.amount)}</td>
                          <td className="px-4 py-3 leading-tight">{payment.event_type || payment.event_source || "-"}</td>
                          <td className="px-4 py-3 text-right text-fg-subtle">-</td>
                        </tr>
                      ))}
                      {(activeView.agent.payments_json || []).length === 0 ? (
                        <tr><td colSpan={4} className="px-4 py-16 text-center text-fg-subtle">No payments recorded yet.</td></tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}
