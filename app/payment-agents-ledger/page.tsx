"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Download, Search, Wallet, X } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatAmount, formatDate } from "@/lib/data";
import {
  computePaymentAgentsLedger,
  type PaymentAgentLedgerAgentModel,
  type PaymentAgentLedgerRow,
} from "./paymentAgentsLedgerMath";
import {
  readPaymentAgentsLedgerSnapshot,
  type PaymentAgentsLedgerSnapshot,
} from "./paymentAgentsLedgerData";
import {
  applyPaymentAgentsLedgerRepair,
  buildPaymentAgentsLedgerParityReport,
  type ApplyLedgerParityRepairResult,
} from "./paymentAgentsLedgerReconciliation";

type SortKey = "name-asc" | "orders-desc" | "credit-desc" | "due-desc";

type CreditTimelineRow = PaymentAgentLedgerRow & {
  balanceAfterEntry: number;
};

const STATUS_STYLES: Record<string, string> = {
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  inactive: "border-slate-200 bg-slate-100 text-slate-600",
};

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: "credit-desc", label: "Sort: Available Credit" },
  { value: "due-desc", label: "Sort: Due / Pending" },
  { value: "orders-desc", label: "Sort: Orders" },
  { value: "name-asc", label: "Sort: Agent Name" },
];

const asSearchText = (...parts: Array<string | number | undefined>) =>
  parts
    .map((part) => String(part ?? "").trim().toLowerCase())
    .filter(Boolean)
    .join(" ");

const formatRowDate = (value?: string) => {
  if (!value) return "-";
  try {
    return formatDate(value);
  } catch {
    return value;
  }
};

const getRowTimestamp = (row: Pick<PaymentAgentLedgerRow, "paymentDate" | "createdAt">) =>
  row.paymentDate || row.createdAt || "";

const getCreditDelta = (row: PaymentAgentLedgerRow) => {
  if (row.type === "opening_credit") {
    return row.creditCreated || row.amount || 0;
  }
  if (row.type === "agent_payment") {
    return (row.creditCreated || 0) + (row.dueReduced || 0);
  }
  if (row.type === "order_settlement") {
    return (row.newCreditCreated || 0) - (row.creditUsed || 0) - (row.remainingPayable || 0);
  }
  return 0;
};

const getTransactionLabel = (row: PaymentAgentLedgerRow) => {
  switch (row.type) {
    case "opening_credit":
      return "Opening Credit";
    case "agent_payment":
      return row.creditCreated ? "Advance Payment" : "Due Payment";
    case "order_settlement":
      return row.creditUsed ? "Order Credit Use" : "Order Settlement";
    default:
      return row.type.replaceAll("_", " ");
  }
};

const clampPercent = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

const buildCreditTimeline = (rows: PaymentAgentLedgerRow[]): CreditTimelineRow[] => {
  const sorted = [...rows].sort((left, right) => getRowTimestamp(left).localeCompare(getRowTimestamp(right)));
  let runningBalance = 0;
  return sorted.map((row) => {
    runningBalance += getCreditDelta(row);
    return {
      ...row,
      balanceAfterEntry: runningBalance,
    };
  });
};

const formatBalanceLabel = (value: number) => {
  if (value > 0) return `${formatAmount(value)} Credit`;
  if (value < 0) return `${formatAmount(Math.abs(value))} Due`;
  return `${formatAmount(0)} Settled`;
};

const getAdvancePaymentRows = (rows: PaymentAgentLedgerRow[]) =>
  [...rows]
    .filter((row) => row.type === "opening_credit" || (row.type === "agent_payment" && (row.creditCreated || 0) > 0))
    .sort((left, right) => getRowTimestamp(right).localeCompare(getRowTimestamp(left)));

const getSortValue = (entry: PaymentAgentLedgerAgentModel, sortKey: SortKey) => {
  switch (sortKey) {
    case "orders-desc":
      return entry.kpis.totalOrders;
    case "credit-desc":
      return entry.kpis.availableCredit;
    case "due-desc":
      return entry.kpis.duePending;
    case "name-asc":
    default:
      return entry.agent.name.toLowerCase();
  }
};

const createCsv = (rows: string[][]) =>
  rows
    .map((row) => row.map((cell) => `"${cell.replaceAll("\"", "\"\"")}"`).join(","))
    .join("\n");

const downloadTextFile = (fileName: string, contents: string) => {
  const blob = new Blob([contents], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

function LedgerModal({
  agentModel,
  onClose,
}: {
  agentModel: PaymentAgentLedgerAgentModel;
  onClose: () => void;
}) {
  const creditTimeline = useMemo(() => buildCreditTimeline(agentModel.contributingRows), [agentModel.contributingRows]);
  const advanceRows = useMemo(() => getAdvancePaymentRows(agentModel.contributingRows), [agentModel.contributingRows]);

  const handleExport = () => {
    const rows = [
      ["Date", "Order No", "Type", "Amount", "Balance After Entry"],
      ...creditTimeline
        .slice()
        .reverse()
        .map((row) => [
          formatRowDate(row.paymentDate || row.createdAt),
          row.sourceOrderNumber || "",
          getTransactionLabel(row),
          String(row.amount),
          String(row.balanceAfterEntry),
        ]),
    ];
    downloadTextFile(
      `${agentModel.agent.name.replaceAll(/\s+/g, "-").toLowerCase()}-credit-activity.csv`,
      createCsv(rows),
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1117]/55 p-3 sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-[1380px] flex-col overflow-hidden rounded-[28px] border border-[#d7dde7] bg-white shadow-[0_28px_90px_rgba(15,23,42,0.22)]">
        <div className="border-b border-[#e8edf4] bg-[linear-gradient(135deg,#ffffff_0%,#f6f9fc_100%)] px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d9e0ea] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#607086]">
                <Wallet size={12} />
                Payment Agent Ledger
              </div>
              <div>
                <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-[#111827]">{agentModel.agent.name}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#667085]">
                  <span>{agentModel.agent.agentCode || "No Agent Code"}</span>
                  <span className="text-[#c0c6d2]">|</span>
                  <span>{agentModel.agent.wechatId || "No WeChat ID"}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 self-start">
              <Button type="button" variant="secondary" size="sm" onClick={handleExport}>
                <Download size={14} />
                Export
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
                Print
              </Button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close ledger"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d9e0ea] bg-white text-[#4b5563] transition hover:bg-[#f3f6fa]"
              >
                <X size={18} />
              </button>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {[
              { label: "Advance Payments", value: agentModel.kpis.manualPayments + agentModel.kpis.openingAdvanceCredit },
              { label: "Net Credit Used", value: agentModel.kpis.creditUsed },
              { label: "Available Credit", value: agentModel.kpis.availableCredit },
              { label: "Due / Pending", value: agentModel.kpis.duePending },
              { label: "Total Orders", value: agentModel.kpis.totalOrders, isCount: true },
            ].map((card) => (
              <div key={card.label} className="rounded-[22px] border border-[#e3e8ef] bg-white px-4 py-4 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7a8798]">{card.label}</div>
                <div className="mt-3 text-[27px] font-semibold tracking-[-0.03em] text-[#0f172a]">
                  {card.isCount ? card.value : formatAmount(card.value)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid flex-1 gap-0 overflow-hidden xl:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.9fr)]">
          <section className="min-h-0 border-b border-[#e8edf4] xl:border-b-0 xl:border-r">
            <div className="flex items-center justify-between border-b border-[#eef2f7] px-5 py-4 sm:px-6">
              <div>
                <h3 className="text-[18px] font-semibold text-[#101828]">Credit Activity</h3>
                <p className="mt-1 text-sm text-[#667085]">Single net balance replayed independently from valid ledger rows.</p>
              </div>
            </div>
            <div className="max-h-[48vh] overflow-auto xl:max-h-full">
              <table className="min-w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#fbfcfe] text-[11px] uppercase tracking-[0.12em] text-[#7a8798]">
                  <tr className="border-b border-[#eef2f7]">
                    <th className="px-5 py-3 text-left">Date</th>
                    <th className="px-5 py-3 text-left">Order No</th>
                    <th className="px-5 py-3 text-left">Type</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-right">Balance After Entry</th>
                  </tr>
                </thead>
                <tbody>
                  {creditTimeline.length > 0 ? (
                    creditTimeline
                      .slice()
                      .reverse()
                      .map((row) => (
                        <tr key={row.id} className="border-b border-[#f0f3f8] hover:bg-[#fafcff]">
                          <td className="px-5 py-3 text-[#111827]">{formatRowDate(row.paymentDate || row.createdAt)}</td>
                          <td className="px-5 py-3 text-[#4b5563]">{row.sourceOrderNumber || "-"}</td>
                          <td className="px-5 py-3">
                            <span className="inline-flex rounded-full border border-[#dfe5ee] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-[#475467]">
                              {getTransactionLabel(row)}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right font-medium tabular-nums text-[#111827]">{formatAmount(row.amount)}</td>
                          <td className={`px-5 py-3 text-right font-semibold tabular-nums ${row.balanceAfterEntry < 0 ? "text-[#b54708]" : "text-[#0f766e]"}`}>
                            {formatBalanceLabel(row.balanceAfterEntry)}
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-sm text-[#667085]">No ledger activity available.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="min-h-0">
            <div className="flex items-center justify-between border-b border-[#eef2f7] px-5 py-4 sm:px-6">
              <div>
                <h3 className="text-[18px] font-semibold text-[#101828]">Advance Payments</h3>
                <p className="mt-1 text-sm text-[#667085]">Opening balances and manual payments independently classified as credit additions.</p>
              </div>
            </div>
            <div className="max-h-[36vh] overflow-auto xl:max-h-full">
              <table className="min-w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#fbfcfe] text-[11px] uppercase tracking-[0.12em] text-[#7a8798]">
                  <tr className="border-b border-[#eef2f7]">
                    <th className="px-5 py-3 text-left">Date</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-left">Method</th>
                    <th className="px-5 py-3 text-left">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {advanceRows.length > 0 ? (
                    advanceRows.map((row) => (
                      <tr key={row.id} className="border-b border-[#f0f3f8] hover:bg-[#fafcff]">
                        <td className="px-5 py-3 text-[#111827]">{formatRowDate(row.paymentDate || row.createdAt)}</td>
                        <td className="px-5 py-3 text-right font-semibold tabular-nums text-[#111827]">
                          {formatAmount(row.type === "opening_credit" ? row.amount : row.creditCreated || row.amount)}
                        </td>
                        <td className="px-5 py-3 text-[#4b5563]">{row.paymentMethod || "-"}</td>
                        <td className="px-5 py-3 text-[#667085]">{row.note || "-"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-sm text-[#667085]">No advance payment rows available.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function PaymentAgentsLedgerPage() {
  const [snapshot, setSnapshot] = useState<PaymentAgentsLedgerSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isRepairing, setIsRepairing] = useState(false);
  const [lastRepairResult, setLastRepairResult] = useState<ApplyLedgerParityRepairResult | null>(null);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("credit-desc");
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    setActionError(null);
    try {
      const next = await readPaymentAgentsLedgerSnapshot();
      setSnapshot(next);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to read Payment Agent ledger data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const parityReport = useMemo(() => {
    if (!snapshot) return null;
    return buildPaymentAgentsLedgerParityReport(snapshot);
  }, [snapshot]);

  const computed = useMemo(() => {
    if (!snapshot || !parityReport) return null;
    return computePaymentAgentsLedger(snapshot, parityReport);
  }, [parityReport, snapshot]);

  const filteredAgents = useMemo(() => {
    if (!computed) return [];
    const normalizedQuery = query.trim().toLowerCase();
    const matched = normalizedQuery
      ? computed.agents.filter(({ agent }) =>
          asSearchText(agent.id, agent.name, agent.agentCode, agent.wechatId, agent.phone, agent.city, agent.country).includes(normalizedQuery),
        )
      : computed.agents;

    return [...matched].sort((left, right) => {
      const leftValue = getSortValue(left, sortKey);
      const rightValue = getSortValue(right, sortKey);
      if (sortKey === "name-asc") {
        return String(leftValue).localeCompare(String(rightValue));
      }
      return Number(rightValue) - Number(leftValue);
    });
  }, [computed, query, sortKey]);

  const selectedAgent = useMemo(
    () => filteredAgents.find((entry) => entry.agent.id === selectedAgentId) ?? computed?.agents.find((entry) => entry.agent.id === selectedAgentId) ?? null,
    [computed?.agents, filteredAgents, selectedAgentId],
  );

  const invariants = useMemo(() => {
    if (!computed) return { allValid: true, timelineConsistent: true };
    const centsEqual = (left: number, right: number) => Math.abs(left - right) <= 0.01;
    const allValid = computed.agents.every((entry) =>
      entry.kpis.availableCredit >= 0
      && entry.kpis.duePending >= 0
      && !(entry.kpis.availableCredit > 0 && entry.kpis.duePending > 0),
    );
    const timelineConsistent = computed.agents.every((entry) => {
      const timeline = buildCreditTimeline(entry.contributingRows);
      const finalTimelineBalance = timeline[timeline.length - 1]?.balanceAfterEntry ?? 0;
      return centsEqual(finalTimelineBalance, entry.kpis.availableCredit - entry.kpis.duePending);
    });
    return { allValid, timelineConsistent };
  }, [computed]);

  const handleApplyRepair = async () => {
    if (!parityReport) return;
    setIsRepairing(true);
    setActionError(null);
    try {
      const result = await applyPaymentAgentsLedgerRepair(parityReport);
      setLastRepairResult(result);
      await load();
    } catch (repairError) {
      setActionError(repairError instanceof Error ? repairError.message : "Unable to apply missing ledger repair.");
    } finally {
      setIsRepairing(false);
    }
  };

  const handleSummaryExport = () => {
    const rows = [
      ["Agent", "WeChat ID", "Status", "Orders", "Available Credit", "Due / Pending", "Advance Payments", "Net Credit Used"],
      ...filteredAgents.map((entry) => [
        entry.agent.name,
        entry.agent.wechatId || "No WeChat ID",
        entry.agent.status,
        String(entry.kpis.totalOrders),
        String(entry.kpis.availableCredit),
        String(entry.kpis.duePending),
        String(entry.kpis.manualPayments + entry.kpis.openingAdvanceCredit),
        String(entry.kpis.creditUsed),
      ]),
    ];
    downloadTextFile("payment-agents-ledger-summary.csv", createCsv(rows));
  };

  return (
    <PageShell title="Payment Agents Ledger Audit">
      <div className="min-h-full bg-[radial-gradient(circle_at_top,#eef4ff_0%,#f7f9fc_36%,#f4f6f9_100%)] px-3 py-4 sm:px-5 sm:py-5 lg:px-6">
        <div className="mx-auto max-w-[1380px] space-y-5">
          <section className="overflow-hidden rounded-[28px] border border-[#d8e0ea] bg-white shadow-[0_18px_55px_rgba(15,23,42,0.08)]">
            <div className="border-b border-[#edf1f6] px-4 py-4 sm:px-5">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#eff4ff] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3554d1]">
                      <Wallet size={12} />
                      Ledger Audit
                    </div>
                    <div className="inline-flex rounded-full border border-[#d5ddea] bg-[#111827] px-4 py-1.5 text-[12px] font-semibold text-white">
                      Payment Agents
                    </div>
                  </div>
                  <h1 className="text-[24px] font-semibold tracking-[-0.03em] text-[#111827]">Payment Agents</h1>
                  <p className="mt-1 text-sm text-[#667085]">
                    Read-only view powered by direct Firebase reads and the new independent ledger calculations.
                  </p>
                </div>
                <div className="flex w-full flex-col gap-3 xl:w-auto xl:flex-row xl:items-center">
                  <div className="w-full xl:min-w-[320px]">
                    <Input
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search payment agents"
                      leadingIcon={<Search size={14} />}
                      className="h-11 rounded-[14px] border-[#dde3ec] bg-[#f9fbfd] px-3"
                    />
                  </div>
                  <div className="flex w-full gap-2 xl:w-auto">
                    <div className="relative min-w-[190px] flex-1 xl:flex-none">
                      <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7c8798]" size={14} />
                      <select
                        value={sortKey}
                        onChange={(event) => setSortKey(event.target.value as SortKey)}
                        className="h-11 w-full appearance-none rounded-[14px] border border-[#dde3ec] bg-[#f9fbfd] pl-9 pr-4 text-sm text-[#111827]"
                      >
                        {sortOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button type="button" variant="secondary" className="h-11 rounded-[14px] border-[#dde3ec] bg-[#f9fbfd]" onClick={handleSummaryExport}>
                      <Download size={14} />
                      Export
                    </Button>
                    <Button type="button" variant="secondary" className="h-11 rounded-[14px] border-[#dde3ec] bg-[#f9fbfd]" onClick={() => void load()}>
                      Check Ledger Parity
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      className="h-11 rounded-[14px] border-[#dde3ec] bg-[#f9fbfd]"
                      disabled={isRepairing || !parityReport || (parityReport.missingSettlementCount === 0 && parityReport.reversedButLiveCount === 0)}
                      onClick={() => void handleApplyRepair()}
                    >
                      {isRepairing ? "Repairing..." : "Apply Missing Ledger Repair"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 border-b border-[#edf1f6] bg-[#f8fafc] px-4 py-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-5">
              {[
                { label: "Agents Shown", value: filteredAgents.length, detail: snapshot ? `${snapshot.agents.length} loaded from Firebase` : "Loading..." },
                { label: "Available Credit", value: formatAmount(filteredAgents.reduce((sum, entry) => sum + entry.kpis.availableCredit, 0)), detail: "Independent ledger balance" },
                { label: "Due / Pending", value: formatAmount(filteredAgents.reduce((sum, entry) => sum + entry.kpis.duePending, 0)), detail: "Open payable after credit replay" },
                { label: "Included Ledger Rows", value: computed?.includedLedgerCount ?? 0, detail: computed ? `${computed.excludedLedgerCount} excluded by reversal rules` : "Waiting for data" },
              ].map((item) => (
                <div key={item.label} className="rounded-[20px] border border-[#e5eaf1] bg-white px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.04)]">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7a8798]">{item.label}</div>
                  <div className="mt-2 text-[24px] font-semibold tracking-[-0.03em] text-[#101828]">{item.value}</div>
                  <div className="mt-1 text-xs text-[#98a2b3]">
                    {item.label === "Included Ledger Rows" && computed
                      ? `${item.detail} | invariants ${invariants.allValid && invariants.timelineConsistent ? "ok" : "check"}`
                      : item.detail}
                  </div>
                </div>
              ))}
            </div>

            {parityReport ? (
              <div className="grid gap-3 border-b border-[#edf1f6] bg-white px-4 py-4 sm:grid-cols-2 lg:grid-cols-5 sm:px-5">
                {[
                  { label: "Live Orders", value: parityReport.liveOrderIds.length, detail: "status saved or empty only" },
                  { label: "Missing Settlements", value: parityReport.missingSettlementCount, detail: "live splits missing canonical settlement rows" },
                  { label: "Reversed But Live", value: parityReport.reversedButLiveCount, detail: "live splits whose canonical row is inactive or reversed" },
                  { label: "Historical Excluded", value: parityReport.historicalNonLiveSettlementCount, detail: "non-live settlement rows excluded from current KPIs" },
                  { label: "Orphan Ledger Agents", value: parityReport.orphanLedgerAgentCount, detail: parityReport.orphanLedgerAgentIds.join(", ") || "No orphan ledger ids" },
                ].map((item) => (
                  <div key={item.label} className="rounded-[20px] border border-[#e5eaf1] bg-[#fafcff] px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.03)]">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7a8798]">{item.label}</div>
                    <div className="mt-2 text-[24px] font-semibold tracking-[-0.03em] text-[#101828]">{item.value}</div>
                    <div className="mt-1 text-xs text-[#98a2b3]">{item.detail}</div>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="px-4 py-4 sm:px-5">
              {error ? <div className="rounded-[18px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
              {actionError ? <div className="mb-4 rounded-[18px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</div> : null}
              {lastRepairResult ? (
                <div className="mb-4 rounded-[18px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {lastRepairResult.missingDetected} missing detected, {lastRepairResult.missingCreated} created, {lastRepairResult.missingSkipped} skipped, {lastRepairResult.missingFailed} failed. {lastRepairResult.reversedDetected} reversed detected, {lastRepairResult.reversedRestored} restored, {lastRepairResult.reversedFailed} failed. Reversal rows deactivated: {lastRepairResult.deactivatedReversalCount}.
                </div>
              ) : null}
              {lastRepairResult && (lastRepairResult.skipped.length > 0 || lastRepairResult.failed.length > 0) ? (
                <div className="mb-4 rounded-[18px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  {lastRepairResult.skipped.length > 0 ? (
                    <div>
                      Skipped:
                      {" "}
                      {lastRepairResult.skipped.map((item) => `${item.agentName} ${item.orderNumber} ${item.splitId}: ${item.reason}`).join(" | ")}
                    </div>
                  ) : null}
                  {lastRepairResult.failed.length > 0 ? (
                    <div>
                      Failed:
                      {" "}
                      {lastRepairResult.failed.map((item) => `${item.agentName} ${item.orderNumber} ${item.splitId}: ${item.reason}`).join(" | ")}
                    </div>
                  ) : null}
                </div>
              ) : null}
              {loading ? <div className="rounded-[18px] border border-[#e4e8ef] bg-[#fafbfd] px-4 py-10 text-center text-sm text-[#667085]">Loading Firebase data...</div> : null}
              {!loading && !error && filteredAgents.length === 0 ? (
                <div className="rounded-[18px] border border-[#e4e8ef] bg-[#fafbfd] px-4 py-10 text-center text-sm text-[#667085]">
                  No payment agents match this search.
                </div>
              ) : null}

              {!loading && !error && filteredAgents.length > 0 ? (
                <div className="overflow-hidden rounded-[22px] border border-[#e3e8ef]">
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-[#f8fafc] text-[11px] uppercase tracking-[0.12em] text-[#7a8798]">
                        <tr className="border-b border-[#edf1f6]">
                          <th className="px-5 py-4 text-left">Agent</th>
                          <th className="px-5 py-4 text-right">Orders</th>
                          <th className="px-5 py-4 text-right">Available Credit</th>
                          <th className="px-5 py-4 text-right">Due / Pending</th>
                          <th className="px-5 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAgents.map((entry) => {
                          const percentageBase = entry.kpis.availableCredit + entry.kpis.creditUsed;
                          const usedPercent = percentageBase > 0 ? clampPercent((entry.kpis.creditUsed / percentageBase) * 100) : 0;
                          const availablePercent = percentageBase > 0 ? clampPercent((entry.kpis.availableCredit / percentageBase) * 100) : 0;
                          const statusClass = STATUS_STYLES[entry.agent.status] ?? "border-slate-200 bg-slate-100 text-slate-600";

                          return (
                            <tr key={entry.agent.id} className="border-b border-[#f0f3f8] last:border-b-0 hover:bg-[#fbfcfe]">
                              <td className="px-5 py-4">
                                <div className="flex items-start gap-4">
                                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#dbeafe_0%,#eef2ff_100%)] text-[15px] font-semibold text-[#1d4ed8]">
                                    {entry.agent.name.slice(0, 2).toUpperCase()}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <div className="text-[15px] font-semibold text-[#111827]">{entry.agent.name}</div>
                                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${statusClass}`}>
                                        {entry.agent.status}
                                      </span>
                                    </div>
                                    <div className="mt-1 text-sm text-[#667085]">{entry.agent.wechatId || "No WeChat ID"}</div>
                                    <div className="mt-3 grid max-w-[340px] gap-2 sm:grid-cols-2">
                                      <div>
                                        <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#98a2b3]">
                                          <span>Used %</span>
                                          <span>{usedPercent}%</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-[#ebeff5]">
                                          <div className="h-2 rounded-full bg-[#f97316]" style={{ width: `${usedPercent}%` }} />
                                        </div>
                                      </div>
                                      <div>
                                        <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#98a2b3]">
                                          <span>Available %</span>
                                          <span>{availablePercent}%</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-[#ebeff5]">
                                          <div className="h-2 rounded-full bg-[#10b981]" style={{ width: `${availablePercent}%` }} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-4 text-right">
                                <div className="text-[20px] font-semibold tracking-[-0.02em] text-[#111827]">{entry.kpis.totalOrders}</div>
                                <div className="mt-1 text-xs text-[#98a2b3]">unique orders</div>
                              </td>
                              <td className="px-5 py-4 text-right">
                                <div className="text-[18px] font-semibold text-[#0f766e]">{formatAmount(entry.kpis.availableCredit)}</div>
                                <div className="mt-1 text-xs text-[#98a2b3]">credit remaining</div>
                              </td>
                              <td className="px-5 py-4 text-right">
                                <div className="text-[18px] font-semibold text-[#b54708]">{formatAmount(entry.kpis.duePending)}</div>
                                <div className="mt-1 text-xs text-[#98a2b3]">pending payable</div>
                              </td>
                              <td className="px-5 py-4 text-right">
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  className="rounded-[12px] border-[#dbe2eb] bg-white"
                                  onClick={() => setSelectedAgentId(entry.agent.id)}
                                >
                                  View Ledger
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </div>

      {selectedAgent ? <LedgerModal agentModel={selectedAgent} onClose={() => setSelectedAgentId(null)} /> : null}
    </PageShell>
  );
}
