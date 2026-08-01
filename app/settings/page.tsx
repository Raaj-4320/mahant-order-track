"use client";

import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { clearRecordsCache } from "@/components/prototype/localApi";

type ResetApplicationDataResult = {
  ok?: boolean;
  databaseName?: string;
  targetCollections?: readonly string[];
  beforeCounts?: Record<string, number>;
  deletedCounts?: Record<string, number>;
  afterCounts?: Record<string, number>;
  error?: string;
};

type DbJsonPayload = {
  ok?: boolean;
  databaseName?: string;
  collections?: Record<string, unknown[]>;
  error?: string;
};

const confirmationText = "RESET ALL APPLICATION DATA";

export default function SettingsPage() {
  const [resetting, setResetting] = useState(false);
  const [result, setResult] = useState<ResetApplicationDataResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [typedConfirmation, setTypedConfirmation] = useState("");
  const [dbJsonOpen, setDbJsonOpen] = useState(false);
  const [dbJsonLoading, setDbJsonLoading] = useState(false);
  const [dbJsonPayload, setDbJsonPayload] = useState<DbJsonPayload | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const resetApplicationData = async () => {
    if (typedConfirmation.trim() !== confirmationText) return;

    setResetting(true);
    setResult(null);
    setErrorMessage("");
    try {
      const response = await fetch("/api/reset-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmationText }),
      });
      const payload = await response.json() as ResetApplicationDataResult;
      setResult(payload);
      if (!response.ok || !payload.ok) {
        setErrorMessage(payload.error || "Unable to reset application data.");
        return;
      }
      clearRecordsCache();
      setResetModalOpen(false);
      setTypedConfirmation("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to reset application data.");
    } finally {
      setResetting(false);
    }
  };

  const showDbJson = async () => {
    setDbJsonOpen(true);
    setDbJsonLoading(true);
    setDbJsonPayload(null);
    setCopyState("idle");
    setErrorMessage("");
    try {
      const response = await fetch("/api/orders-db-json", { cache: "no-store" });
      const payload = await response.json() as DbJsonPayload;
      setDbJsonPayload(payload);
      if (!response.ok) {
        setErrorMessage(payload.error || "Unable to load DB JSON.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load DB JSON.";
      setErrorMessage(message);
      setDbJsonPayload({ ok: false, error: message });
    } finally {
      setDbJsonLoading(false);
    }
  };

  const copyDbJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(dbJsonPayload, null, 2));
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <PageShell title="Settings">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-4">
        {errorMessage ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">
            {errorMessage}
          </div>
        ) : null}

        {result?.ok ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
            Application data reset completed for {result.databaseName || "database"}.
            Deleted counts: {JSON.stringify(result.deletedCounts || {})}.
          </div>
        ) : null}

        <section className="rounded-[24px] border border-border bg-bg-card p-5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">Database Debug</div>
              <h2 className="mt-2 text-[24px] font-semibold text-fg">Show DB JSON</h2>
              <p className="mt-1 max-w-2xl text-[13px] leading-6 text-fg-subtle">
                Opens a read-only view of the documents returned by the database debug endpoint.
              </p>
            </div>
            <Button variant="secondary" onClick={() => { void showDbJson(); }} disabled={dbJsonLoading}>
              {dbJsonLoading ? "Loading..." : "Show DB JSON"}
            </Button>
          </div>
        </section>

        <section className="rounded-[24px] border border-rose-200 bg-rose-50/60 p-5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-rose-700">Danger Zone</div>
              <h2 className="mt-2 text-[24px] font-semibold text-fg">Reset Application Data</h2>
              <p className="mt-1 max-w-2xl text-[13px] leading-6 text-fg-subtle">
                Deletes orders, customers, products, payment agents, payment records, and recycle-bin records.
                It does not drop the database.
              </p>
            </div>
            <Button
              variant="primary"
              className="bg-rose-600 hover:bg-rose-700"
              onClick={() => {
                setTypedConfirmation("");
                setResetModalOpen(true);
              }}
              disabled={resetting}
            >
              Reset Data
            </Button>
          </div>
          <div className="mt-4 rounded-2xl border border-rose-200 bg-white/70 px-4 py-3 text-[12px] text-fg-subtle">
            Required typed text: <span className="font-mono font-semibold text-fg">{confirmationText}</span>
          </div>
        </section>
      </div>

      {resetModalOpen ? (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-black/45 p-4" onClick={() => !resetting && setResetModalOpen(false)}>
          <div className="w-full max-w-xl rounded-[26px] border border-rose-200 bg-bg-card p-5 shadow-[0_30px_90px_rgba(15,23,42,0.24)]" onClick={(event) => event.stopPropagation()}>
            <div className="border-b border-border pb-4">
              <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-rose-700">Confirm Reset</div>
              <h3 className="mt-2 text-[24px] font-semibold text-fg">Delete application data?</h3>
              <p className="mt-2 text-[13px] leading-6 text-fg-subtle">
                This deletes orders, customers, products, payment agents, payment records, and recycle-bin records.
                Type the phrase below to enable the final delete button.
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-2xl border border-border bg-bg-subtle px-4 py-3 font-mono text-[13px] font-semibold text-fg">
                {confirmationText}
              </div>
              <input
                value={typedConfirmation}
                onChange={(event) => setTypedConfirmation(event.target.value)}
                disabled={resetting}
                autoFocus
                placeholder="Type confirmation text here"
                className="field-input w-full rounded-2xl"
              />
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => setResetModalOpen(false)} disabled={resetting}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300"
                onClick={() => { void resetApplicationData(); }}
                disabled={resetting || typedConfirmation.trim() !== confirmationText}
              >
                {resetting ? "Deleting..." : "Delete Everything"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {dbJsonOpen ? (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-black/45 p-4" onClick={() => setDbJsonOpen(false)}>
          <div className="flex max-h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-[26px] border border-border bg-bg-card shadow-[0_30px_90px_rgba(15,23,42,0.24)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <div className="text-[22px] font-semibold text-fg">MongoDB Plain JSON</div>
                <div className="mt-1 text-[12px] text-fg-subtle">Data fetched directly from the configured database.</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => { void copyDbJson(); }} disabled={dbJsonLoading || !dbJsonPayload}>
                  {copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy Failed" : "Copy"}
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setDbJsonOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
            <pre className="m-4 max-h-[65vh] overflow-auto rounded-[14px] border border-border bg-slate-950 p-4 text-[12px] leading-5 text-slate-100">
              {dbJsonLoading ? "Loading DB JSON..." : JSON.stringify(dbJsonPayload, null, 2)}
            </pre>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}
