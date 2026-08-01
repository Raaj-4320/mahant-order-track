"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Search, Trash2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { textValue } from "@/lib/order-utils";

type RecycledOrderRecord = {
  order_id: string;
  deleted_at: string;
  order: {
    order_id: string;
    order_number: string;
    order_date?: string;
    grand_total?: string | number | null;
    order_products_json?: Array<{ marka?: string | number | null; customer_name?: string | number | null }>;
  };
};

type RecycleConfirmState =
  | { type: "restore"; entry: RecycledOrderRecord; title: string; message: string }
  | { type: "delete"; entry: RecycledOrderRecord; title: string; message: string };

const loadRecycledOrders = async () => {
  const response = await fetch("/api/recycle-bin/orders");
  if (!response.ok) throw new Error("Unable to load recycled orders.");
  return await response.json() as RecycledOrderRecord[];
};

const restoreOrder = async (id: string) => {
  const response = await fetch("/api/recycle-bin/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (!response.ok) throw new Error("Unable to restore order.");
  return await response.json() as RecycledOrderRecord["order"];
};

const permanentlyDeleteOrder = async (id: string) => {
  const response = await fetch("/api/recycle-bin/orders", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (!response.ok) throw new Error("Unable to permanently delete recycled order.");
};

export default function RecycleBinPage() {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<RecycledOrderRecord[]>([]);
  const [loadingMessage, setLoadingMessage] = useState("Loading recycled orders...");
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmDialog, setConfirmDialog] = useState<RecycleConfirmState | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadRecycledOrders()
      .then((nextOrders) => {
        if (cancelled) return;
        setOrders(nextOrders);
        setLoadingMessage("");
        setErrorMessage("");
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadingMessage("");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load recycled orders.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredOrders = orders.filter((entry) => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return true;
    return [
      entry.order.order_number,
      entry.order.order_id,
      entry.order.order_products_json?.map((line) => `${textValue(line.marka)} ${textValue(line.customer_name)}`).join(" "),
    ].join(" ").toLowerCase().includes(normalizedQuery);
  });

  const confirmRecycleAction = async () => {
    if (!confirmDialog || confirmBusy) return;
    setConfirmBusy(true);
    try {
      if (confirmDialog.type === "restore") {
        await restoreOrder(confirmDialog.entry.order_id);
      } else {
        await permanentlyDeleteOrder(confirmDialog.entry.order_id);
      }
      setOrders((current) => current.filter((order) => order.order_id !== confirmDialog.entry.order_id));
      setConfirmDialog(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : confirmDialog.type === "restore" ? "Unable to restore order." : "Unable to permanently delete recycled order.");
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <PageShell title="Recycle Bin">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-5 py-5 xl:px-6">
        {loadingMessage ? <div className="rounded-2xl border border-border bg-bg-card px-4 py-3 text-[13px] text-fg-subtle">{loadingMessage}</div> : null}
        {errorMessage ? <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">{errorMessage}</div> : null}

        <section className="card rounded-[24px] p-4 shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[280px] flex-1">
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search recycled orders..." leadingIcon={<Search size={15} />} />
            </div>
            <div className="rounded-full border border-border px-3 py-1.5 text-[12px] font-medium text-fg-subtle">
              {filteredOrders.length} order{filteredOrders.length === 1 ? "" : "s"}
            </div>
          </div>
        </section>

        <section className="card overflow-hidden rounded-[24px] shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-[13px]">
              <thead className="border-b border-border bg-bg-card/95 text-[12px] uppercase tracking-[0.03em] text-fg-subtle">
                <tr>
                  <th className="px-3 py-3 text-left">Order</th>
                  <th className="px-3 py-3 text-left">Deleted At</th>
                  <th className="px-3 py-3 text-left">Marka</th>
                  <th className="px-3 py-3 text-left">Customer</th>
                  <th className="px-3 py-3 text-right">Amount</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((entry) => {
                  const firstLine = entry.order.order_products_json?.[0];
                  return (
                    <tr key={entry.order_id} className="border-b border-border transition-colors hover:bg-bg-subtle/30">
                      <td className="px-3 py-3">
                        <div className="font-semibold">{entry.order.order_number}</div>
                        <div className="mt-1 text-[11px] text-fg-subtle">{entry.order.order_id}</div>
                      </td>
                      <td className="px-3 py-3">{entry.deleted_at ? new Date(entry.deleted_at).toLocaleString("en-GB") : "-"}</td>
                      <td className="px-3 py-3">{textValue(firstLine?.marka) || "-"}</td>
                      <td className="px-3 py-3">{textValue(firstLine?.customer_name) || "-"}</td>
                      <td className="px-3 py-3 text-right font-semibold">{Number(entry.order.grand_total || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setConfirmDialog({
                              type: "restore",
                              entry,
                              title: "Restore Order",
                              message: `Restore order ${entry.order.order_number}?`,
                            })}
                          >
                            <RotateCcw size={13} />
                            Restore
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setConfirmDialog({
                              type: "delete",
                              entry,
                              title: "Permanently Delete Order",
                              message: `Permanently delete recycled order ${entry.order.order_number}? This cannot be undone.`,
                            })}
                          >
                            <Trash2 size={13} />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredOrders.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-fg-subtle">Recycle Bin is empty.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDialog)}
        title={confirmDialog?.title || ""}
        message={confirmDialog?.message || ""}
        confirmLabel={confirmDialog?.type === "restore" ? "Restore" : "Delete"}
        destructive={confirmDialog?.type === "delete"}
        busy={confirmBusy}
        onCancel={() => setConfirmDialog(null)}
        onConfirm={() => { void confirmRecycleAction(); }}
      />
    </PageShell>
  );
}
