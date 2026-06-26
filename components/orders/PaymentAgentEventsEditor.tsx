"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatAmount } from "@/lib/data";
import type { PaymentAgent, PaymentAgentPaymentEvent } from "@/lib/types";
import { cn } from "@/lib/cn";

type Props = {
  events: PaymentAgentPaymentEvent[];
  paymentAgents: PaymentAgent[];
  totalAmount: number;
  onChange: (events: PaymentAgentPaymentEvent[]) => void;
  createEvent: (seed?: Partial<PaymentAgentPaymentEvent>) => PaymentAgentPaymentEvent;
  title?: string;
  compact?: boolean;
};

const normalizeValue = (value?: string | null) => (value || "").trim().toLowerCase();

const getEventAgentKey = (event: PaymentAgentPaymentEvent) =>
  event.paymentAgentId?.trim()
  || event.paymentBy?.trim()
  || event.paymentAgentSnapshot?.id?.trim()
  || event.paymentAgentName?.trim()
  || `ungrouped-${event.id}`;

const getEventLabel = (event: PaymentAgentPaymentEvent) =>
  event.paymentAgentSnapshot?.name?.trim()
  || event.paymentAgentName?.trim()
  || event.paymentBy?.trim()
  || event.paymentAgentId?.trim()
  || "New Payment Agent";

export function PaymentAgentEventsEditor({
  events,
  paymentAgents,
  totalAmount,
  onChange,
  createEvent,
  title = "Payment Agent Payments",
  compact = false,
}: Props) {
  const paymentAgentOptions = useMemo(
    () => paymentAgents
      .filter((agent) => agent.status !== "inactive" && agent.lifecycle?.status !== "deleted")
      .sort((left, right) => left.name.localeCompare(right.name, undefined, { sensitivity: "base", numeric: true })),
    [paymentAgents],
  );

  const groupedEvents = useMemo(() => {
    const groups = new Map<string, { key: string; label: string; eventIds: string[]; total: number }>();
    events.forEach((event) => {
      const key = getEventAgentKey(event);
      const existing = groups.get(key);
      if (!existing) {
        groups.set(key, {
          key,
          label: getEventLabel(event),
          eventIds: [event.id],
          total: Number(event.amount) || 0,
        });
        return;
      }
      existing.eventIds.push(event.id);
      existing.total += Number(event.amount) || 0;
    });
    return Array.from(groups.values());
  }, [events]);

  const totalPaid = useMemo(
    () => events.reduce((sum, event) => sum + (Number(event.amount) || 0), 0),
    [events],
  );
  const remaining = Math.max(0, totalAmount - totalPaid);

  const updateEvent = (eventId: string, updater: (event: PaymentAgentPaymentEvent) => PaymentAgentPaymentEvent) => {
    onChange(events.map((event) => (event.id === eventId ? updater(event) : event)));
  };

  return (
    <div className={cn("rounded-2xl border border-border/60 bg-bg-card p-3", compact && "p-2.5")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-fg-subtle">{title}</div>
          <div className="mt-1 text-[12px] text-fg-subtle">Every payment stays as its own editable record.</div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-full border border-border/60 bg-bg-subtle px-3 py-1 font-medium text-fg">Total: {formatAmount(totalAmount)}</span>
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-700">Paid: {formatAmount(totalPaid)}</span>
          <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 font-medium text-amber-700">Remaining: {formatAmount(remaining)}</span>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {groupedEvents.map((group) => {
          const groupEvents = group.eventIds
            .map((eventId) => events.find((event) => event.id === eventId))
            .filter((event): event is PaymentAgentPaymentEvent => Boolean(event));

          return (
            <section key={group.key} className="rounded-xl border border-border/60 bg-bg-subtle/10 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[14px] font-semibold text-fg">{group.label}</div>
                  <div className="mt-0.5 text-[11px] text-fg-subtle">Group total: {formatAmount(group.total)}</div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="h-8 rounded-xl px-3 text-[12px]"
                  onClick={() => onChange([...events, createEvent({
                    paymentAgentId: groupEvents[0]?.paymentAgentId || "",
                    paymentBy: groupEvents[0]?.paymentBy || groupEvents[0]?.paymentAgentId || "",
                    paymentAgentName: groupEvents[0]?.paymentAgentName || groupEvents[0]?.paymentAgentSnapshot?.name || "",
                    paymentAgentSnapshot: groupEvents[0]?.paymentAgentSnapshot,
                  })])}
                >
                  + Add More
                </Button>
              </div>

              <div className="space-y-2">
                {groupEvents.map((event) => (
                  <div key={event.id} className="grid gap-2 rounded-xl border border-border/60 bg-bg-card p-2.5 md:grid-cols-[minmax(220px,1.3fr)_120px_minmax(0,1fr)_72px]">
                    <div className="min-w-0">
                      <Input
                        list={`payment-agent-options-${event.id}`}
                        value={getEventLabel(event)}
                        onChange={(inputEvent) => {
                          const rawValue = inputEvent.target.value;
                          const matchedAgent =
                            paymentAgentOptions.find((agent) => agent.id === rawValue)
                            ?? paymentAgentOptions.find((agent) => normalizeValue(agent.name) === normalizeValue(rawValue))
                            ?? null;
                          updateEvent(event.id, (current) => ({
                            ...current,
                            paymentAgentId: matchedAgent?.id || "",
                            paymentBy: matchedAgent?.id || "",
                            paymentAgentName: matchedAgent?.name || rawValue.trim(),
                            paymentAgentSnapshot: matchedAgent ? { id: matchedAgent.id, name: matchedAgent.name, code: matchedAgent.agentCode } : undefined,
                          }));
                        }}
                        placeholder="Search payment agent"
                        className="h-10 rounded-xl text-[13px]"
                      />
                      <datalist id={`payment-agent-options-${event.id}`}>
                        {paymentAgentOptions.map((agent) => (
                          <option key={agent.id} value={agent.name} />
                        ))}
                      </datalist>
                    </div>

                    <Input
                      type="text"
                      inputMode="decimal"
                      value={event.amount ? String(event.amount) : ""}
                      onChange={(inputEvent) => {
                        const rawValue = inputEvent.target.value;
                        if (rawValue === "" || /^\d*\.?\d*$/.test(rawValue)) {
                          updateEvent(event.id, (current) => ({
                            ...current,
                            amount: rawValue === "" ? 0 : Number(rawValue),
                          }));
                        }
                      }}
                      placeholder="0"
                      className="h-10 rounded-xl text-[13px]"
                    />

                    <Input
                      value={event.note || ""}
                      onChange={(inputEvent) => {
                        updateEvent(event.id, (current) => ({
                          ...current,
                          note: inputEvent.target.value,
                        }));
                      }}
                      placeholder="Note"
                      className="h-10 rounded-xl text-[13px]"
                    />

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="h-10 rounded-xl px-3 text-[12px] text-[var(--danger)]"
                      onClick={() => onChange(events.filter((entry) => entry.id !== event.id))}
                    >
                      Delete
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {events.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-3 py-5 text-center text-[12px] text-fg-subtle">
            No payment-agent payments added yet.
          </div>
        ) : null}

        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="h-10 rounded-xl px-4 text-[13px]"
          onClick={() => onChange([...events, createEvent()])}
        >
          + Add New Payment Agent
        </Button>
      </div>
    </div>
  );
}
