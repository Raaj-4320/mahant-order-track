"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Plus, Search, SquarePen, Trash2, X } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { MainLoadingCircle } from "@/components/ui/MainLoadingCircle";
import { attachPaymentAgentPayments, type PrototypeOrder, type PrototypePaymentAgent, type PrototypePaymentAgentPayment } from "./liveData";
import { createRecord, deleteRecord, loadRecords, updateRecord } from "./localApi";

type LedgerRow = {
  id: string;
  date: string;
  orderNumber: string;
  customer: string;
  type: string;
  section: "order-payment" | "funding";
  amount: number;
  availableAfter: number;
  allocatedAmount: number;
  paidAmount: number;
  note: string;
  thumbnailUrl?: string;
  paymentRecordId?: string;
  paymentRecordType?: string;
  canEdit?: boolean;
  canDelete?: boolean;
};

type AgentView = {
  agent: PrototypePaymentAgent;
  rows: LedgerRow[];
  ordersCount: number;
  ledgerEntries: number;
  opening: number;
  totalUsed: number;
  creditBalance: number;
  duePending: number;
};

type PaymentAgentConfirmState =
  | { type: "delete-agent"; agentId: string; title: string; message: string }
  | { type: "delete-payment"; row: LedgerRow; title: string; message: string };

const money = (value: number | string | undefined) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const textValue = (value: unknown) => (value == null ? "" : String(value));

const getOrderPaymentGroups = (order: PrototypeOrder) => {
  const groups = order.payment_agent_payment_groups_json as unknown;
  if (Array.isArray(groups)) return groups;
  if (typeof groups !== "string" || !groups.trim()) return [];
  try {
    const parsed = JSON.parse(groups);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getGroupPaymentEvents = (group: { payment_events?: unknown; events?: unknown }) => {
  const events = group.payment_events ?? group.events;
  if (Array.isArray(events)) return events;
  if (typeof events !== "string" || !events.trim()) return [];
  try {
    const parsed = JSON.parse(events);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getOrderThumbnailUrl = (order: PrototypeOrder) =>
  (order.order_products_json || [])
    .map((line) => textValue(line.product_photo_url).trim())
    .find(Boolean) || "";

const dateLabel = (value: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB");
};

const isAdvanceLedgerRow = (row: Pick<LedgerRow, "type" | "section">) => {
  return row.section === "funding";
};

const calculateLedgerMetrics = (rows: LedgerRow[], duePending: number, ordersCount: number) => {
  const advancePayments = rows.filter(isAdvanceLedgerRow).reduce((sum, row) => sum + row.amount, 0);
  const orderPayments = rows.filter((row) => row.section === "order-payment").reduce((sum, row) => sum + row.amount, 0);
  const netBalance = advancePayments - orderPayments;
  return {
    advancePayments,
    creditUsed: orderPayments,
    creditReturned: 0,
    creditBalance: Math.max(0, netBalance),
    duePending: Math.max(duePending, Math.max(0, -netBalance)),
    ordersCount,
    ledgerEntries: rows.length,
  };
};

const buildAgentView = (agent: PrototypePaymentAgent, orders: PrototypeOrder[]): AgentView => {
  const activeOrderIds = new Set(orders.map((order) => order.order_id));
  const paymentRows: LedgerRow[] = (agent.payments_json || [])
    .filter((payment) => {
      const paymentOrderId = textValue(payment.order_id).trim();
      return !paymentOrderId || activeOrderIds.has(paymentOrderId);
    })
    .map((payment, index) => ({
      id: textValue(payment.payment_record_id) || `${agent.agent_id}-payment-${index}`,
      date: payment.event_date || "",
      orderNumber: textValue(payment.order_number) || "-",
      customer: "-",
      type: payment.payment_record_type === "opening_balance" ? "Opening Balance" : "Agent Funding",
      section: "funding" as const,
      amount: Number(payment.amount),
      availableAfter: Number(payment.running_balance_after_entry || payment.amount),
      allocatedAmount: 0,
      paidAmount: 0,
      note: payment.note || "",
      paymentRecordId: textValue(payment.payment_record_id),
      paymentRecordType: textValue(payment.payment_record_type),
      canEdit: textValue(payment.payment_record_type) === "manual_payment" || textValue(payment.payment_record_type) === "opening_balance",
      canDelete: textValue(payment.payment_record_type) === "manual_payment",
    }));

  const agentGroups = orders.flatMap((order) =>
    getOrderPaymentGroups(order)
      .filter((group) => group.payment_agent_id === agent.agent_id)
      .map((group) => ({ order, group })),
  );

  const orderRows: LedgerRow[] = agentGroups.flatMap(({ order, group }) => {
    const allocationDate = order.order_date || order.created_at || "";
    const customer = textValue(order.order_products_json?.[0]?.customer_name) || "Not Set";
    const thumbnailUrl = getOrderThumbnailUrl(order);
    const paymentEvents = getGroupPaymentEvents(group);
    const groupTotal = paymentEvents.reduce((sum, event) => sum + Number((event as Record<string, unknown>).amount || 0), 0);

    return paymentEvents.map((event) => ({
      id: textValue((event as Record<string, unknown>).payment_event_id),
      date: allocationDate,
      orderNumber: order.order_number || "-",
      customer,
      type: `Payment #${textValue((event as Record<string, unknown>).sequence) || "?"}`,
      section: "order-payment" as const,
      amount: Number((event as Record<string, unknown>).amount),
      availableAfter: 0,
      allocatedAmount: groupTotal,
      paidAmount: Number((event as Record<string, unknown>).amount),
      note: textValue((event as Record<string, unknown>).note),
      thumbnailUrl,
    }));
  });

  const rows = [...paymentRows, ...orderRows].sort((left, right) =>
    `${right.date} ${right.id}`.localeCompare(`${left.date} ${left.id}`),
  );
  const duePending = 0;
  const ordersCount = new Set(agentGroups.map(({ order }) => order.order_id)).size;
  const ledgerMetrics = calculateLedgerMetrics(rows, duePending, ordersCount);
  const opening = ledgerMetrics.advancePayments;
  const totalUsed = ledgerMetrics.creditUsed;
  const creditBalance = ledgerMetrics.creditBalance;

  return {
    agent,
    rows,
    ordersCount: ledgerMetrics.ordersCount,
    ledgerEntries: ledgerMetrics.ledgerEntries,
    opening,
    totalUsed,
    creditBalance,
    duePending: ledgerMetrics.duePending,
  };
};

export function PrototypePaymentAgentsPage() {
  const [orders, setOrders] = useState<PrototypeOrder[]>([]);
  const [paymentAgents, setPaymentAgents] = useState<PrototypePaymentAgent[]>([]);
  const [paymentAgentPayments, setPaymentAgentPayments] = useState<PrototypePaymentAgentPayment[]>([]);
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<"due" | "name" | "credit">("due");
  const [filterMode, setFilterMode] = useState<"all" | "with_due" | "with_credit">("all");
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [loadingMessage, setLoadingMessage] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [paymentModalAgentId, setPaymentModalAgentId] = useState<string | null>(null);
  const [createAgentOpen, setCreateAgentOpen] = useState(false);
  const [editAgentId, setEditAgentId] = useState<string | null>(null);
  const [editPaymentRecordId, setEditPaymentRecordId] = useState<string | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    amount: "",
    note: "",
  });
  const [editForm, setEditForm] = useState({
    agent_name: "",
    agent_code: "",
    wechat_id: "",
    phone: "",
    notes: "",
  });
  const [createForm, setCreateForm] = useState({
    agent_name: "",
    agent_code: "",
    wechat_id: "",
    phone: "",
    balance: "",
    notes: "",
  });
  const [editPaymentForm, setEditPaymentForm] = useState({
    date: "",
    amount: "",
    eventType: "",
    note: "",
  });
  const [savingPayment, setSavingPayment] = useState(false);
  const [savingCreate, setSavingCreate] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [savingPaymentEdit, setSavingPaymentEdit] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<PaymentAgentConfirmState | null>(null);
  const [deleteAgentNameInput, setDeleteAgentNameInput] = useState("");
  const [confirmBusy, setConfirmBusy] = useState(false);
  const reloadPaymentAgentData = async () => {
    const [nextOrders, nextPaymentAgents, nextPaymentAgentPayments] = await Promise.all([
      loadRecords<PrototypeOrder>("/api/orders"),
      loadRecords<PrototypePaymentAgent>("/api/payment-agents"),
      loadRecords<PrototypePaymentAgentPayment>("/api/payment-agent-payments"),
    ]);
    setOrders(nextOrders);
    setPaymentAgents(attachPaymentAgentPayments(nextPaymentAgents, nextPaymentAgentPayments));
    setPaymentAgentPayments(nextPaymentAgentPayments);
  };

  useEffect(() => {
    let cancelled = false;
    reloadPaymentAgentData()
      .then(() => {
        if (cancelled) return;
        setLoadingMessage("");
        setErrorMessage("");
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadingMessage("");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load payment-agent data.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const agentViews = useMemo(() => paymentAgents.map((agent) => buildAgentView(agent, orders)), [orders, paymentAgents]);
  const paymentModalAgent = agentViews.find(({ agent }) => agent.agent_id === paymentModalAgentId) || null;
  const editAgent = agentViews.find(({ agent }) => agent.agent_id === editAgentId)?.agent || null;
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
    }).filter((view) => {
      if (filterMode === "with_due") return view.duePending > 0;
      if (filterMode === "with_credit") return view.creditBalance > 0;
      return true;
    });

    return [...rows].sort((left, right) => {
      if (sortMode === "name") return left.agent.agent_name.localeCompare(right.agent.agent_name);
      if (sortMode === "credit") return right.creditBalance - left.creditBalance;
      const dueDiff = right.duePending - left.duePending;
      if (dueDiff !== 0) return dueDiff;
      return left.creditBalance - right.creditBalance;
    });
  }, [agentViews, filterMode, query, sortMode]);

  const activeView = agentViews.find(({ agent }) => agent.agent_id === activeAgentId) || null;
  const deleteAgentView = confirmDialog?.type === "delete-agent"
    ? agentViews.find(({ agent }) => agent.agent_id === confirmDialog.agentId) || null
    : null;
  const deleteAgentNameMatches = deleteAgentView
    ? deleteAgentNameInput.trim() === textValue(deleteAgentView.agent.agent_name).trim()
    : confirmDialog?.type !== "delete-agent";
  const activeCreditRows = activeView?.rows.filter((row) => row.section === "order-payment") || [];
  const activeAdvanceRows = activeView?.rows.filter((row) => row.section === "funding") || [];
  const editPaymentRow = activeAdvanceRows.find((row) => row.paymentRecordId === editPaymentRecordId) || null;
  const editPaymentRecord = paymentAgentPayments.find((payment) => textValue(payment.payment_record_id) === editPaymentRecordId) || null;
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

  useEffect(() => {
    if (!paymentModalAgent) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPaymentModalAgentId(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [paymentModalAgent]);

  useEffect(() => {
    if (!createAgentOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCreateAgentOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [createAgentOpen]);

  useEffect(() => {
    if (!editAgent) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEditAgentId(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [editAgent]);

  useEffect(() => {
    if (!editPaymentRow) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEditPaymentRecordId(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [editPaymentRow]);

  const openCreateModal = () => {
    setCreateForm({
      agent_name: "",
      agent_code: "",
      wechat_id: "",
      phone: "",
      balance: "",
      notes: "",
    });
    setCreateAgentOpen(true);
    setErrorMessage("");
  };

  const saveNewPaymentAgent = async () => {
    if (savingCreate) return;
    const nextName = createForm.agent_name.trim();
    if (!nextName) {
      setErrorMessage("Agent name is required.");
      return;
    }
    const openingBalance = Number(createForm.balance || 0);
    if (!Number.isFinite(openingBalance) || openingBalance < 0) {
      setErrorMessage("Balance must be zero or greater.");
      return;
    }
    setSavingCreate(true);
    setErrorMessage("");
    try {
      const now = new Date().toISOString();
      const agentId = `pa-${Date.now()}`;
      const created = await createRecord<PrototypePaymentAgent>("/api/payment-agents", {
        agent_id: agentId,
        agent_name: nextName,
        agent_code: createForm.agent_code.trim(),
        wechat_id: createForm.wechat_id.trim(),
        phone: createForm.phone.trim(),
        notes: createForm.notes.trim(),
        payments_json: [],
        created_at: now,
        updated_at: now,
      });
      if (openingBalance > 0) {
        await createRecord<PrototypePaymentAgentPayment>("/api/payment-agent-payments", {
          payment_record_id: `opening-${agentId}-${Date.now()}`,
          agent_id: agentId,
          payment_record_type: "opening_balance",
          event_date: now,
          event_source: "Payment Agent",
          event_type: "Opening Balance",
          amount: String(openingBalance),
          note: createForm.notes.trim() || "Opening balance",
          running_balance_after_entry: String(openingBalance),
          order_id: "",
          order_number: "-",
        });
      }
      setPaymentAgents((current) => [created, ...current]);
      await reloadPaymentAgentData();
      setNotice(openingBalance > 0 ? "Payment agent created with opening balance." : "Payment agent created locally.");
      setCreateAgentOpen(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create payment agent.");
    } finally {
      setSavingCreate(false);
    }
  };

  const requestRemovePaymentAgent = (agentId: string) => {
    const orderReferences = orders
      .filter((order) => getOrderPaymentGroups(order).some((group) => group.payment_agent_id === agentId))
      .map((order) => order.order_number || order.order_id)
      .slice(0, 5);
    const paymentReferences = paymentAgentPayments
      .filter((payment) => payment.agent_id === agentId)
      .map((payment) => payment.payment_record_id || `${payment.event_type || "payment"} ${payment.event_date || ""}`)
      .slice(0, 5);
    if (orderReferences.length > 0 || paymentReferences.length > 0) {
      const reasons = [
        orderReferences.length > 0 ? `Active order references: ${orderReferences.join(", ")}` : "",
        paymentReferences.length > 0 ? `Payment records: ${paymentReferences.join(", ")}` : "",
      ].filter(Boolean);
      setErrorMessage(`This payment agent cannot be deleted yet. ${reasons.join(" | ")}`);
      return;
    }
    setConfirmDialog({
      type: "delete-agent",
      agentId,
      title: "Delete Payment Agent",
      message: "Review this agent's current financial breakdown, then type the exact agent name to delete.",
    });
    setDeleteAgentNameInput("");
  };

  const removePaymentAgent = async (agentId: string) => {
    try {
      await deleteRecord("/api/payment-agents", agentId);
      await reloadPaymentAgentData();
      if (activeAgentId === agentId) setActiveAgentId(null);
      setNotice("Payment agent deleted locally.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete payment agent.");
    }
  };

  const openPaymentModal = (agentId: string) => {
    setPaymentModalAgentId(agentId);
    setPaymentForm({
      date: new Date().toISOString().slice(0, 10),
      amount: "",
      note: "",
    });
    setErrorMessage("");
  };

  const openEditModal = (agent: PrototypePaymentAgent) => {
    setEditAgentId(agent.agent_id);
    setEditForm({
      agent_name: textValue(agent.agent_name),
      agent_code: textValue(agent.agent_code),
      wechat_id: textValue(agent.wechat_id),
      phone: textValue(agent.phone),
      notes: textValue(agent.notes),
    });
    setErrorMessage("");
  };

  const openEditPaymentModal = (row: LedgerRow) => {
    const payment = paymentAgentPayments.find((entry) => textValue(entry.payment_record_id) === row.paymentRecordId);
    if (!payment) {
      setErrorMessage("Unable to load this payment record.");
      return;
    }
    setEditPaymentRecordId(textValue(payment.payment_record_id));
    setEditPaymentForm({
      date: textValue(payment.event_date).slice(0, 10),
      amount: textValue(payment.amount),
      eventType: textValue(payment.event_type) || "Manual Payment",
      note: textValue(payment.note),
    });
    setErrorMessage("");
  };

  const saveAgentEdit = async () => {
    if (!editAgent || savingEdit) return;
    const nextName = editForm.agent_name.trim();
    if (!nextName) {
      setErrorMessage("Agent name is required.");
      return;
    }
    const changedFields: Partial<PrototypePaymentAgent> = {};
    const fieldEntries = [
      { formKey: "agent_name" as const, agentKey: "agent_name" as const },
      { formKey: "agent_code" as const, agentKey: "agent_code" as const },
      { formKey: "wechat_id" as const, agentKey: "wechat_id" as const },
      { formKey: "phone" as const, agentKey: "phone" as const },
      { formKey: "notes" as const, agentKey: "notes" as const },
    ];
    fieldEntries.forEach(({ formKey, agentKey }) => {
      const nextValue = editForm[formKey].trim();
      const currentValue = textValue(editAgent[agentKey]).trim();
      if (nextValue !== currentValue) {
        changedFields[agentKey] = nextValue;
      }
    });
    if (Object.keys(changedFields).length === 0) {
      setNotice("No payment-agent changes to save.");
      setEditAgentId(null);
      return;
    }
    setSavingEdit(true);
    setErrorMessage("");
    try {
      await updateRecord<PrototypePaymentAgent>("/api/payment-agents", editAgent.agent_id, {
        ...changedFields,
        updated_at: new Date().toISOString(),
      });
      await reloadPaymentAgentData();
      setNotice("Payment agent updated locally.");
      setEditAgentId(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update payment agent.");
    } finally {
      setSavingEdit(false);
    }
  };

  const savePaymentForAgent = async () => {
    if (!paymentModalAgent || savingPayment) return;
    const amount = Number(paymentForm.amount || 0);
    if (!paymentForm.date) {
      setErrorMessage("Payment date is required.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setErrorMessage("Payment amount must be greater than zero.");
      return;
    }
    setSavingPayment(true);
    setErrorMessage("");
    try {
      const projectedCredit = paymentModalAgent.creditBalance + amount;
      await createRecord<PrototypePaymentAgentPayment>("/api/payment-agent-payments", {
        payment_record_id: `payment-${paymentModalAgent.agent.agent_id}-${Date.now()}`,
        agent_id: paymentModalAgent.agent.agent_id,
        payment_record_type: "manual_payment",
        event_date: new Date(`${paymentForm.date}T00:00:00.000Z`).toISOString(),
        event_source: "Payment Agent",
        event_type: "Manual Payment",
        amount: String(amount),
        note: paymentForm.note.trim(),
        running_balance_after_entry: String(projectedCredit),
        order_id: "",
        order_number: "-",
      });
      await reloadPaymentAgentData();
      setNotice("Payment saved locally.");
      setPaymentModalAgentId(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save payment.");
    } finally {
      setSavingPayment(false);
    }
  };

  const saveEditedPayment = async () => {
    if (!editPaymentRecord || !editPaymentRow || savingPaymentEdit) return;
    const amount = Number(editPaymentForm.amount || 0);
    if (!editPaymentForm.date) {
      setErrorMessage("Payment date is required.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setErrorMessage("Payment amount must be greater than zero.");
      return;
    }
    const changes: Partial<PrototypePaymentAgentPayment> = {};
    const nextDate = new Date(`${editPaymentForm.date}T00:00:00.000Z`).toISOString();
    if (nextDate !== textValue(editPaymentRecord.event_date)) changes.event_date = nextDate;
    if (String(amount) !== textValue(editPaymentRecord.amount)) changes.amount = String(amount);
    if (editPaymentForm.eventType.trim() !== textValue(editPaymentRecord.event_type).trim()) changes.event_type = editPaymentForm.eventType.trim();
    if (editPaymentForm.note.trim() !== textValue(editPaymentRecord.note).trim()) changes.note = editPaymentForm.note.trim();
    if (Object.keys(changes).length === 0) {
      setNotice("No payment changes to save.");
      setEditPaymentRecordId(null);
      return;
    }
    setSavingPaymentEdit(true);
    setErrorMessage("");
    try {
      await updateRecord<PrototypePaymentAgentPayment>("/api/payment-agent-payments", textValue(editPaymentRecord.payment_record_id), changes);
      await reloadPaymentAgentData();
      setNotice("Payment updated locally.");
      setEditPaymentRecordId(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update payment.");
    } finally {
      setSavingPaymentEdit(false);
    }
  };

  const requestRemovePaymentRecord = (row: LedgerRow) => {
    if (!row.paymentRecordId) return;
    if (row.paymentRecordType === "opening_balance") {
      setErrorMessage("Opening balance records are protected and cannot be deleted from this modal.");
      return;
    }
    if (!row.canDelete) {
      setErrorMessage("This payment record cannot be deleted from this modal.");
      return;
    }
    setConfirmDialog({
      type: "delete-payment",
      row,
      title: "Delete Payment Record",
      message: "Delete this payment record? This cannot be undone from this screen.",
    });
  };

  const removePaymentRecord = async (row: LedgerRow) => {
    if (!row.paymentRecordId) return;
    try {
      await deleteRecord("/api/payment-agent-payments", row.paymentRecordId);
      await reloadPaymentAgentData();
      setNotice("Payment deleted locally.");
      if (editPaymentRecordId === row.paymentRecordId) setEditPaymentRecordId(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete payment.");
    }
  };

  const confirmPaymentAgentAction = async () => {
    if (!confirmDialog || confirmBusy) return;
    if (confirmDialog.type === "delete-agent" && !deleteAgentNameMatches) {
      setErrorMessage("Type the exact payment-agent name before deleting.");
      return;
    }
    setConfirmBusy(true);
    try {
      if (confirmDialog.type === "delete-agent") {
        await removePaymentAgent(confirmDialog.agentId);
      } else {
        await removePaymentRecord(confirmDialog.row);
      }
      setConfirmDialog(null);
      setDeleteAgentNameInput("");
    } finally {
      setConfirmBusy(false);
    }
  };

  if (loadingMessage) {
    return (
      <PageShell title="Payment Agents">
        <MainLoadingCircle />
      </PageShell>
    );
  }

  return (
    <PageShell title="Payment Agents">
      <div className="mx-auto flex w-full max-w-[1520px] flex-col gap-4 px-5 py-5 xl:px-6">
        {errorMessage ? <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">{errorMessage}</div> : null}
        <section className="rounded-[24px] border border-border bg-bg-card p-4 shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <div className="min-w-[280px] flex-1">
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search agent, WeChat, order no., customer, notes..."
                leadingIcon={<Search size={15} />}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3 xl:w-auto">
              <select
                value={filterMode}
                onChange={(event) => setFilterMode(event.target.value as "all" | "with_due" | "with_credit")}
                className="field-input h-10 text-[13px]"
              >
                <option value="all">Filter: All agents</option>
                <option value="with_due">Filter: With due / pending</option>
                <option value="with_credit">Filter: With available credit</option>
              </select>
              <select
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value as "due" | "name" | "credit")}
                className="field-input h-10 text-[13px]"
              >
                <option value="due">Sort: Due first, then credit left</option>
                <option value="credit">Sort: Highest credit first</option>
                <option value="name">Sort: Agent name</option>
              </select>
              <Button variant="primary" onClick={openCreateModal} className="h-10 whitespace-nowrap">
                <Plus size={14} />
                Add Payment Agent
              </Button>
            </div>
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
            <div
              key={view.agent.agent_id}
              role="button"
              tabIndex={0}
              onClick={() => setActiveAgentId(view.agent.agent_id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setActiveAgentId(view.agent.agent_id);
                }
              }}
              className="grid cursor-pointer grid-cols-[minmax(260px,1.2fr)_0.5fr_0.7fr_0.7fr_150px] items-center border-b border-border px-4 py-4 last:border-b-0 transition-colors hover:bg-bg-subtle/35"
            >
              <div>
                <div className="text-[15px] font-semibold text-fg">{view.agent.agent_name}</div>
                <div className="mt-1 text-[12.5px] text-fg-subtle">{view.agent.wechat_id || "No WeChat ID"}</div>
              </div>
              <div className="text-center text-[22px] font-semibold tabular-nums text-fg">{view.ordersCount}</div>
              <div className="text-center text-[22px] font-semibold tabular-nums text-emerald-700">{money(view.creditBalance)}</div>
              <div className="text-center text-[22px] font-semibold tabular-nums text-rose-600">{money(view.duePending)}</div>
              <div className="flex justify-center gap-2">
                <button type="button" onClick={(event) => { event.stopPropagation(); openPaymentModal(view.agent.agent_id); }} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-bg-card text-sky-700 transition-colors hover:bg-sky-50" title="Give payment">
                  <Plus size={15} />
                </button>
                <button type="button" onClick={(event) => { event.stopPropagation(); openEditModal(view.agent); }} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-bg-card transition-colors hover:bg-bg-subtle" title="Edit">
                  <SquarePen size={15} />
                </button>
                <button type="button" onClick={(event) => { event.stopPropagation(); requestRemovePaymentAgent(view.agent.agent_id); }} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-bg-card text-rose-500 transition-colors hover:bg-rose-50" title="Delete">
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
            className="mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-[1420px] flex-col overflow-hidden rounded-[24px] border border-border bg-bg-card shadow-[0_24px_72px_rgba(15,23,42,0.22)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-col gap-4 border-b border-border/80 px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="text-[28px] font-bold leading-tight tracking-tight text-fg">{activeView.agent.agent_name}</div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-fg-subtle">
                  <span>{activeView.agent.agent_code || "No Agent Code"}</span>
                  <span className="text-fg-subtle/70">|</span>
                  <span>{activeView.agent.wechat_id || "No WeChat ID"}</span>
                  <span className="text-fg-subtle/70">|</span>
                  <span>{activeView.agent.agent_id}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 self-start">
                <Button variant="secondary" className="h-10 px-4" onClick={() => setNotice("Export / Print is not available yet.")}>
                  <Download size={14} />
                  Export / Print
                </Button>
                <Button variant="primary" className="h-10 px-4" onClick={() => openPaymentModal(activeView.agent.agent_id)}>
                  <Plus size={14} />
                  Give Payment
                </Button>
                <button type="button" onClick={() => setActiveAgentId(null)} className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-bg-card text-fg-subtle transition-colors hover:bg-bg-subtle hover:text-fg">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="grid gap-3 border-b border-border/80 px-6 py-4 sm:grid-cols-2 xl:grid-cols-6">
              {[
                { label: "Advance Payments", value: activeView.opening, tone: "text-sky-700", bg: "bg-sky-50/70" },
                { label: "Order Payments", value: activeView.totalUsed, tone: "text-fg", bg: "bg-bg-card" },
                { label: "Available Credit", value: activeView.creditBalance, tone: "text-emerald-700", bg: "bg-emerald-50/70" },
                { label: "Due / Pending", value: activeView.duePending, tone: "text-rose-700", bg: "bg-rose-50/70" },
                { label: "Total Orders", value: activeView.ordersCount, tone: "text-sky-700", bg: "bg-sky-50/70", count: true },
                { label: "Ledger Entries", value: activeView.ledgerEntries, tone: "text-slate-700", bg: "bg-bg-card", count: true },
              ].map((card) => (
                <div key={card.label} className={`flex min-h-[108px] flex-col justify-between rounded-[18px] border border-border/80 px-4 py-4 ${card.bg}`}>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{card.label}</div>
                  <div className={`mt-3 text-[28px] font-bold tabular-nums ${card.tone}`}>{card.count ? card.value : money(card.value)}</div>
                </div>
              ))}
            </div>

            <div className="grid flex-1 overflow-hidden xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1.05fr)]">
              <section className="min-h-0 border-b border-border/70 xl:border-b-0 xl:border-r xl:border-r-border/70">
                <div className="flex items-end justify-between border-b border-border/70 px-6 py-4">
                  <div className="min-w-0"><div className="text-[18px] font-semibold text-fg">Credit Activity</div></div>
                  <div className="text-right">
                    <div className="text-[20px] font-semibold tabular-nums text-fg">{money(activeCreditRows.reduce((sum, row) => sum + row.amount, 0))}</div>
                  </div>
                </div>
                <div className="max-h-[52vh] overflow-y-auto overflow-x-hidden">
                  <table className="w-full table-fixed text-[15px]">
                    <thead className="sticky top-0 z-10 bg-bg-card shadow-[0_1px_0_rgba(15,23,42,0.08)]">
                      <tr className="text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
                        <th className="w-[14%] px-6 py-3 text-left">Date</th>
                        <th className="w-[26%] px-4 py-3 text-left">Order</th>
                        <th className="w-[24%] px-4 py-3 text-left">Customer</th>
                        <th className="w-[24%] px-4 py-3 text-left">Type</th>
                        <th className="w-[12%] px-6 py-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeCreditRows.map((row) => (
                        <tr key={row.id} className="border-t border-border/70 text-[15px] text-fg">
                          <td className="px-6 py-4 align-top tabular-nums">{dateLabel(row.date)}</td>
                          <td className="px-4 py-4 align-top">
                            <div className="flex items-center gap-3">
                              {row.thumbnailUrl ? (
                                <img
                                  src={row.thumbnailUrl}
                                  alt=""
                                  className="h-10 w-10 flex-none rounded-lg border border-border/80 object-cover"
                                />
                              ) : (
                                <div className="grid h-10 w-10 flex-none place-items-center rounded-lg border border-border/80 bg-bg-subtle text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                                  No Img
                                </div>
                              )}
                              <div className="min-w-0 font-medium leading-tight break-words">{row.orderNumber}</div>
                            </div>
                          </td>
                          <td className="px-4 py-4 align-top leading-tight break-words">{row.customer}</td>
                          <td className="px-4 py-4 align-top leading-tight break-words">{row.type}</td>
                          <td className="px-6 py-4 text-right font-medium tabular-nums">{money(row.amount)}</td>
                        </tr>
                      ))}
                      {activeCreditRows.length === 0 ? (
                        <tr><td colSpan={5} className="px-6 py-16 text-center text-[13px] text-fg-subtle">No ledger rows available for this payment agent.</td></tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="min-h-0">
                <div className="flex items-end justify-between border-b border-border/70 px-6 py-4">
                  <div className="text-[18px] font-semibold text-fg">Advance Payments</div>
                  <div className="text-right text-[20px] font-semibold tabular-nums text-fg">{money(activeAdvanceRows.reduce((sum, row) => sum + row.amount, 0))}</div>
                </div>
                <div className="max-h-[52vh] overflow-y-auto overflow-x-hidden">
                  <table className="w-full table-fixed text-[15px]">
                    <thead className="sticky top-0 z-10 bg-bg-card shadow-[0_1px_0_rgba(15,23,42,0.08)]">
                      <tr className="text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
                        <th className="w-[24%] px-6 py-3 text-left">Date</th>
                        <th className="w-[20%] px-4 py-3 text-right">Amount</th>
                        <th className="w-[34%] px-4 py-3 text-left">Method</th>
                        <th className="w-[22%] px-6 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeAdvanceRows.map((row) => (
                        <tr key={row.id} className="border-t border-border/70 text-[15px] text-fg">
                          <td className="px-6 py-4 tabular-nums">{dateLabel(row.date)}</td>
                          <td className="px-4 py-4 text-right font-medium tabular-nums">{money(row.amount)}</td>
                          <td className="px-4 py-4 leading-tight break-words">{row.type || "-"}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-1.5 pr-1">
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  if (row.canEdit) openEditPaymentModal(row);
                                }}
                                disabled={!row.canEdit}
                                aria-label={`Edit payment ${row.id}`}
                                title={row.canEdit ? "Edit payment" : "This record is locked"}
                                className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-bg-card text-fg transition-colors hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 disabled:cursor-not-allowed disabled:text-fg-subtle/60 disabled:hover:bg-bg-card"
                              >
                                <SquarePen size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  requestRemovePaymentRecord(row);
                                }}
                                disabled={!row.canDelete}
                                aria-label={`Delete payment ${row.id}`}
                                title={row.canDelete ? "Delete payment" : row.paymentRecordType === "opening_balance" ? "Opening balance is protected" : "This record is locked"}
                                className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-bg-card text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200 disabled:cursor-not-allowed disabled:text-fg-subtle/60 disabled:hover:bg-bg-card"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {activeAdvanceRows.length === 0 ? (
                        <tr><td colSpan={4} className="px-6 py-16 text-center text-[13px] text-fg-subtle">No payments recorded yet.</td></tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        </div>
      ) : null}

      {createAgentOpen ? (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/45 p-4" onClick={() => setCreateAgentOpen(false)}>
          <div className="w-full max-w-xl rounded-[24px] border border-border bg-bg-card p-5 shadow-[0_30px_90px_rgba(15,23,42,0.24)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <div className="text-[22px] font-semibold text-fg">Create Payment Agent</div>
                {/* <div className="mt-1 text-[13px] text-fg-subtle">Fill details first, then save.</div> */}
              </div>
              <button type="button" onClick={() => setCreateAgentOpen(false)} className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-bg-card transition-colors hover:bg-bg-subtle">
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Agent Name
                <Input className="mt-1" value={createForm.agent_name} onChange={(event) => setCreateForm((current) => ({ ...current, agent_name: event.target.value }))} placeholder="Payment agent name" />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Agent Code
                <Input className="mt-1" value={createForm.agent_code} onChange={(event) => setCreateForm((current) => ({ ...current, agent_code: event.target.value }))} placeholder="Optional code" />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                WeChat ID
                <Input className="mt-1" value={createForm.wechat_id} onChange={(event) => setCreateForm((current) => ({ ...current, wechat_id: event.target.value }))} placeholder="Optional WeChat ID" />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Phone
                <Input className="mt-1" value={createForm.phone} onChange={(event) => setCreateForm((current) => ({ ...current, phone: event.target.value }))} placeholder="Optional phone" />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Balance
                <Input
                  className="mt-1"
                  inputMode="decimal"
                  value={createForm.balance}
                  onChange={(event) => setCreateForm((current) => ({ ...current, balance: event.target.value }))}
                  placeholder="Opening balance"
                />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle sm:col-span-2">
                Notes
                <Input className="mt-1" value={createForm.notes} onChange={(event) => setCreateForm((current) => ({ ...current, notes: event.target.value }))} placeholder="Optional notes" />
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
              <Button variant="secondary" onClick={() => setCreateAgentOpen(false)} disabled={savingCreate}>Cancel</Button>
              <Button variant="primary" onClick={() => { void saveNewPaymentAgent(); }} disabled={savingCreate}>
                {savingCreate ? "Saving..." : "Save Payment Agent"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {editAgent ? (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/45 p-4" onClick={() => setEditAgentId(null)}>
          <div className="w-full max-w-xl rounded-[24px] border border-border bg-bg-card p-5 shadow-[0_30px_90px_rgba(15,23,42,0.24)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <div className="text-[22px] font-semibold text-fg">Edit Payment Agent</div>
                <div className="mt-1 text-[13px] text-fg-subtle">{editAgent.agent_id}</div>
              </div>
              <button type="button" onClick={() => setEditAgentId(null)} className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-bg-card transition-colors hover:bg-bg-subtle">
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Agent Name
                <Input className="mt-1" value={editForm.agent_name} onChange={(event) => setEditForm((current) => ({ ...current, agent_name: event.target.value }))} />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Agent Code
                <Input className="mt-1" value={editForm.agent_code} onChange={(event) => setEditForm((current) => ({ ...current, agent_code: event.target.value }))} />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                WeChat ID
                <Input className="mt-1" value={editForm.wechat_id} onChange={(event) => setEditForm((current) => ({ ...current, wechat_id: event.target.value }))} />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Phone
                <Input className="mt-1" value={editForm.phone} onChange={(event) => setEditForm((current) => ({ ...current, phone: event.target.value }))} />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle sm:col-span-2">
                Notes
                <Input className="mt-1" value={editForm.notes} onChange={(event) => setEditForm((current) => ({ ...current, notes: event.target.value }))} />
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
              <Button variant="secondary" onClick={() => setEditAgentId(null)} disabled={savingEdit}>Cancel</Button>
              <Button variant="primary" onClick={() => { void saveAgentEdit(); }} disabled={savingEdit}>
                {savingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {editPaymentRow ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/45 p-4" onClick={() => setEditPaymentRecordId(null)}>
          <div className="w-full max-w-lg rounded-[24px] border border-border bg-bg-card p-5 shadow-[0_30px_90px_rgba(15,23,42,0.24)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <div className="text-[22px] font-semibold text-fg">Edit Payment</div>
                <div className="mt-1 text-[13px] text-fg-subtle">{editPaymentRecordId}</div>
              </div>
              <button type="button" onClick={() => setEditPaymentRecordId(null)} className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-bg-card text-fg-subtle transition-colors hover:bg-bg-subtle hover:text-fg">
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 grid gap-4">
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Date
                <Input className="mt-1" type="date" value={editPaymentForm.date} onChange={(event) => setEditPaymentForm((current) => ({ ...current, date: event.target.value }))} />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Amount
                <Input className="mt-1" inputMode="decimal" value={editPaymentForm.amount} onChange={(event) => setEditPaymentForm((current) => ({ ...current, amount: event.target.value }))} />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Method / Type
                <Input className="mt-1" value={editPaymentForm.eventType} onChange={(event) => setEditPaymentForm((current) => ({ ...current, eventType: event.target.value }))} />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Note
                <Input className="mt-1" value={editPaymentForm.note} onChange={(event) => setEditPaymentForm((current) => ({ ...current, note: event.target.value }))} />
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
              <Button variant="secondary" onClick={() => setEditPaymentRecordId(null)} disabled={savingPaymentEdit}>Cancel</Button>
              <Button variant="primary" onClick={() => { void saveEditedPayment(); }} disabled={savingPaymentEdit}>
                {savingPaymentEdit ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {paymentModalAgent ? (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/45 p-4" onClick={() => setPaymentModalAgentId(null)}>
          <div className="w-full max-w-lg rounded-[24px] border border-border bg-bg-card p-5 shadow-[0_30px_90px_rgba(15,23,42,0.24)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <div className="text-[22px] font-semibold text-fg">Give Payment</div>
                <div className="mt-1 text-[13px] text-fg-subtle">{paymentModalAgent.agent.agent_name}</div>
              </div>
              <button type="button" onClick={() => setPaymentModalAgentId(null)} className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-bg-card transition-colors hover:bg-bg-subtle">
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 grid gap-4">
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Date
                <Input className="mt-1" type="date" value={paymentForm.date} onChange={(event) => setPaymentForm((current) => ({ ...current, date: event.target.value }))} />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Amount
                <Input className="mt-1" inputMode="decimal" value={paymentForm.amount} onChange={(event) => setPaymentForm((current) => ({ ...current, amount: event.target.value }))} placeholder="Enter payment amount" />
              </label>
              <label className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Note
                <Input className="mt-1" value={paymentForm.note} onChange={(event) => setPaymentForm((current) => ({ ...current, note: event.target.value }))} placeholder="Optional note" />
              </label>
              <div className="rounded-[18px] border border-border bg-bg-subtle/40 px-4 py-3 text-[13px] text-fg-subtle">
                <div>Current credit: <span className="font-semibold text-emerald-700">{money(paymentModalAgent.creditBalance)}</span></div>
                <div className="mt-1">Projected credit after save: <span className="font-semibold text-sky-700">{money(paymentModalAgent.creditBalance + Number(paymentForm.amount || 0))}</span></div>
                <div className="mt-1">Due / pending stays derived from active orders: <span className="font-semibold text-rose-600">{money(paymentModalAgent.duePending)}</span></div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
              <Button variant="secondary" onClick={() => setPaymentModalAgentId(null)} disabled={savingPayment}>Cancel</Button>
              <Button variant="primary" onClick={() => { void savePaymentForAgent(); }} disabled={savingPayment}>
                {savingPayment ? "Saving..." : "Save Payment"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirmDialog)}
        title={confirmDialog?.title || ""}
        message={confirmDialog?.message || ""}
        confirmLabel="Delete"
        destructive
        busy={confirmBusy}
        confirmDisabled={confirmDialog?.type === "delete-agent" && !deleteAgentNameMatches}
        onCancel={() => {
          setConfirmDialog(null);
          setDeleteAgentNameInput("");
        }}
        onConfirm={() => { void confirmPaymentAgentAction(); }}
      >
        {confirmDialog?.type === "delete-agent" && deleteAgentView ? (
          <div className="space-y-4">
            <div className="rounded-[18px] border border-border bg-bg-subtle/40 px-4 py-3">
              <div className="text-[13px] font-semibold text-fg">{deleteAgentView.agent.agent_name}</div>
              <div className="mt-1 text-[12px] text-fg-subtle">
                {[deleteAgentView.agent.agent_code, deleteAgentView.agent.wechat_id].filter(Boolean).join(" | ") || "No code or WeChat ID"}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Advance Payments", value: money(deleteAgentView.opening), tone: "text-sky-700" },
                { label: "Order Payments", value: money(deleteAgentView.totalUsed), tone: "text-fg" },
                { label: "Available Credit", value: money(deleteAgentView.creditBalance), tone: deleteAgentView.creditBalance === 0 ? "text-amber-700" : "text-emerald-700" },
                { label: "Due / Pending", value: money(deleteAgentView.duePending), tone: "text-rose-600" },
                { label: "Total Orders", value: String(deleteAgentView.ordersCount), tone: "text-fg" },
                { label: "Ledger Entries", value: String(deleteAgentView.ledgerEntries), tone: "text-fg" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-border bg-bg-card px-3 py-3">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-fg-subtle">{item.label}</div>
                  <div className={`mt-2 text-[18px] font-bold tabular-nums ${item.tone}`}>{item.value}</div>
                </div>
              ))}
            </div>
            <label className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
              Type Agent Name To Delete
              <Input
                className="mt-1"
                value={deleteAgentNameInput}
                onChange={(event) => setDeleteAgentNameInput(event.target.value)}
                placeholder={deleteAgentView.agent.agent_name}
              />
            </label>
            {!deleteAgentNameMatches ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] font-medium text-amber-800">
                Delete unlocks only after the typed name exactly matches.
              </div>
            ) : null}
          </div>
        ) : null}
      </ConfirmDialog>
    </PageShell>
  );
}
